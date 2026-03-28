window.FarmUI = (() => {
  const { Catalogs, DataStore, GrowthService, Helpers } = window.FarmCore;
  let motionObserver = null;
  let performanceProfile = null;

  function applyTheme(themeId) {
    document.body.dataset.theme = themeId;
  }

  function readMediaQuery(query) {
    try {
      return Boolean(window.matchMedia && window.matchMedia(query).matches);
    } catch (error) {
      return false;
    }
  }

  function detectGpuHint() {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        powerPreference: "low-power",
        stencil: false,
      }) || canvas.getContext("experimental-webgl");

      if (!gl) {
        return { level: "low", reason: "no-webgl" };
      }

      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = String(
        debugInfo
          ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ""
          : gl.getParameter(gl.RENDERER) || ""
      ).toLowerCase();
      const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0;
      const maxRenderBufferSize = Number(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)) || 0;
      const softwareKeywords = [
        "swiftshader",
        "llvmpipe",
        "softpipe",
        "software",
        "mesa offscreen",
        "basic render",
      ];
      const virtualKeywords = ["virtualbox", "vmware", "parallels"];

      if (softwareKeywords.some((keyword) => renderer.includes(keyword))) {
        return { level: "low", reason: "software-renderer" };
      }

      if (virtualKeywords.some((keyword) => renderer.includes(keyword))) {
        return { level: "balanced", reason: "virtual-renderer" };
      }

      if ((maxTextureSize && maxTextureSize <= 2048) || (maxRenderBufferSize && maxRenderBufferSize <= 2048)) {
        return { level: "low", reason: "small-gpu-budget" };
      }

      if ((maxTextureSize && maxTextureSize <= 4096) || (maxRenderBufferSize && maxRenderBufferSize <= 4096)) {
        return { level: "balanced", reason: "limited-gpu-budget" };
      }

      return { level: "full", reason: "gpu-ok" };
    } catch (error) {
      return { level: "full", reason: "gpu-unknown" };
    }
  }

  function detectPerformanceProfile() {
    const reasons = [];
    let score = 0;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const deviceMemory = Number(navigator.deviceMemory || 0);
    const hardwareConcurrency = Number(navigator.hardwareConcurrency || 0);
    const gpuHint = detectGpuHint();

    if (readMediaQuery("(prefers-reduced-motion: reduce)")) {
      score += 3;
      reasons.push("reduced-motion");
    }

    if (readMediaQuery("(prefers-reduced-data: reduce)")) {
      score += 2;
      reasons.push("reduced-data");
    }

    if (connection && connection.saveData) {
      score += 2;
      reasons.push("save-data");
    }

    if (connection && typeof connection.effectiveType === "string" && /(^2g$|slow-2g)/.test(connection.effectiveType)) {
      score += 1;
      reasons.push("slow-network-profile");
    }

    if (deviceMemory && deviceMemory <= 2) {
      score += 3;
      reasons.push("low-memory");
    } else if (deviceMemory && deviceMemory <= 4) {
      score += 1;
      reasons.push("mid-memory");
    }

    if (hardwareConcurrency && hardwareConcurrency <= 2) {
      score += 3;
      reasons.push("few-cores");
    } else if (hardwareConcurrency && hardwareConcurrency <= 4) {
      score += 1;
      reasons.push("limited-cores");
    }

    if (!("IntersectionObserver" in window)) {
      score += 1;
      reasons.push("legacy-browser");
    }

    if (gpuHint.level === "low") {
      score += 3;
      reasons.push(gpuHint.reason);
    } else if (gpuHint.level === "balanced") {
      score += 1;
      reasons.push(gpuHint.reason);
    }

    const tier = score >= 5 ? "low" : score >= 2 ? "balanced" : "full";

    return {
      tier,
      score,
      reasons,
      deviceMemory,
      hardwareConcurrency,
      gpuHint: gpuHint.reason,
    };
  }

  function getPerformanceProfile() {
    if (!performanceProfile) {
      performanceProfile = detectPerformanceProfile();
    }

    return performanceProfile;
  }

  function applyPerformanceMode() {
    const profile = getPerformanceProfile();
    if (!document.body) {
      return profile;
    }

    document.body.dataset.performance = profile.tier;
    document.body.classList.toggle("performance-reduced", profile.tier !== "full");
    document.body.classList.toggle("performance-low", profile.tier === "low");
    return profile;
  }

  function updateText(element, value) {
    if (element) {
      element.textContent = value;
    }
  }

  function setFeedback(element, message, tone) {
    if (!element) return;

    element.textContent = message || "";
    element.classList.remove("success", "error", "hidden");

    if (!message) {
      element.classList.add("hidden");
      return;
    }

    if (tone === "success" || tone === "error") {
      element.classList.add(tone);
    }
  }

  function renderSharedStats(state) {
    updateText(document.getElementById("sharedStudentCount"), `${state.students.length}`);
    updateText(
      document.getElementById("sharedTotalPoints"),
      `${state.students.reduce((sum, student) => sum + student.totalPoints, 0)}`
    );
    updateText(document.getElementById("sharedFruitBalance"), `${state.wallet.fruitBalance}`);
  }

  function renderPageSummary(elements, state) {
    if (!elements) return;

    updateText(elements.summaryStudents, `${state.students.length}`);
    updateText(
      elements.summaryPoints,
      `${state.students.reduce((sum, student) => sum + student.totalPoints, 0)}`
    );
    updateText(elements.summaryFruits, `${state.wallet.totalHarvested}`);
  }

  function getStageClass(key) {
    return key === "soil" || key === "empty" ? "empty" : key;
  }

  function getStudentStage(student, thresholds) {
    if (!student.plantId) {
      return {
        key: "empty",
        label: "未播种",
        progress: 0,
        nextText: "先去种子仓库为这名学生播种。",
      };
    }

    const stage = GrowthService.getStage(student.currentScore, thresholds);
    const progress = GrowthService.getProgress(student.currentScore, thresholds);
    const nextTarget = GrowthService.getNextTarget(student.currentScore, thresholds);

    return {
      key: stage.key,
      label: stage.label,
      progress,
      nextText: stage.key === "mature"
        ? "已成熟，可以点击采摘。"
        : `距离${nextTarget.label}还差 ${Helpers.formatGap(nextTarget.value - student.currentScore)} 分。`,
    };
  }

  function renderGrowthSummary(container, thresholds) {
    if (!container) return;

    const rows = [
      { label: "发芽", value: thresholds.sprout, note: "达到后显示嫩芽阶段" },
      { label: "开花", value: thresholds.bloom, note: "达到后进入开花阶段" },
      { label: "结果", value: thresholds.fruit, note: "达到后可以看到果实" },
      { label: "成熟", value: thresholds.mature, note: "达到后可以立即采摘" },
    ];

    container.innerHTML = rows.map((row) => `
      <div class="growth-row">
        <span>${row.label} · ${row.note}</span>
        <strong>${row.value} 分</strong>
      </div>
    `).join("");
  }

  function renderThemeOptions(container, currentTheme) {
    if (!container) return;

    container.innerHTML = Catalogs.themes.map((theme) => {
      const isActive = theme.id === currentTheme;
      const swatches = theme.swatches
        .map((swatch) => `<span style="background: ${swatch};"></span>`)
        .join("");

      return `
        <button
          class="theme-option ${isActive ? "active" : ""}"
          type="button"
          data-theme-id="${Helpers.escapeHtml(theme.id)}"
          aria-pressed="${isActive ? "true" : "false"}"
        >
          <div class="theme-strip">${swatches}</div>
          <strong>${Helpers.escapeHtml(theme.label)}</strong>
          <span class="muted">点击切换主题</span>
        </button>
      `;
    }).join("");
  }

  function renderSelectOptions(element, options, placeholder) {
    if (!element) return;

    const previousValue = element.value;
    const placeholderMarkup = placeholder
      ? `<option value="">${Helpers.escapeHtml(placeholder)}</option>`
      : "";

    element.innerHTML = `${placeholderMarkup}${options.map((option) => `
      <option value="${Helpers.escapeHtml(option.value)}">${Helpers.escapeHtml(option.label)}</option>
    `).join("")}`;

    if (options.some((option) => option.value === previousValue)) {
      element.value = previousValue;
    } else if (placeholder) {
      element.value = "";
    }
  }

  function renderActivityList(container, logs) {
    if (!container) return;

    if (!logs.length) {
      container.innerHTML = '<div class="activity-empty">还没有积分动态，先操作一次试试看。</div>';
      return;
    }

    container.innerHTML = logs.map((log) => `
      <article class="activity-item">
        <div class="activity-top">
          <strong>${Helpers.escapeHtml(log.title)}</strong>
          <span class="activity-delta ${log.tone === "positive" ? "positive" : log.tone === "negative" ? "negative" : ""}">
            ${Helpers.escapeHtml(log.deltaLabel || "记录")}
          </span>
        </div>
        <div class="activity-bottom">${Helpers.escapeHtml(log.subtitle)}</div>
        <div class="activity-bottom">${Helpers.formatTime(log.time)}</div>
      </article>
    `).join("");
  }

  function renderLeaderboard(container, items, emptyText) {
    if (!container) return;

    if (!items.length) {
      container.innerHTML = `<li class="leaderboard-item leaderboard-empty">${Helpers.escapeHtml(emptyText || "暂无榜单数据。")}</li>`;
      return;
    }

    container.innerHTML = items.map((item, index) => `
      <li class="leaderboard-item">
        <span class="leaderboard-rank">${index + 1}</span>
        <div class="leaderboard-meta">
          <strong>${Helpers.escapeHtml(item.title)}</strong>
          <span>${Helpers.escapeHtml(item.subtitle)}</span>
        </div>
        <span class="leaderboard-score">${Helpers.escapeHtml(item.value)}</span>
      </li>
    `).join("");
  }

  function renderEmptyState(container, text) {
    if (!container) return;
    container.innerHTML = `<div class="empty-panel">${Helpers.escapeHtml(text)}</div>`;
  }

  function renderInfoRows(container, rows, emptyText) {
    if (!container) return;

    if (!rows.length) {
      renderEmptyState(container, emptyText || "暂无内容。");
      return;
    }

    container.innerHTML = rows.map((row) => `
      <article class="info-row">
        <div>
          <strong>${Helpers.escapeHtml(row.title)}</strong>
          <p>${Helpers.escapeHtml(row.subtitle || "")}</p>
        </div>
        <span>${Helpers.escapeHtml(row.value || "")}</span>
      </article>
    `).join("");
  }

  function createStudentCard(student, state) {
    const thresholds = state.settings.thresholds;
    const selectedIds = new Set(state.ui.selectedIds);
    const plant = DataStore.getPlantById(student.plantId);
    const group = DataStore.getGroupById(student.groupId);
    const stage = getStudentStage(student, thresholds);
    const isSelected = selectedIds.has(student.id);
    const canHarvest = GrowthService.canHarvest(student, thresholds);
    const plantMain = plant ? plant.color : "var(--accent)";
    const plantSoft = plant ? plant.soft : "var(--accent-soft)";
    const plantName = plant ? plant.name : "未播种";
    const plantEmoji = plant ? plant.emoji : "🌱";
    const groupName = group ? group.name : "未分组";
    const selectLabel = isSelected
      ? "已选中"
      : state.ui.selectionMode === "multi"
        ? "加入多选"
        : "点击选择";

    return `
      <article
        class="student-card ${isSelected ? "selected" : ""}"
        data-student-id="${Helpers.escapeHtml(student.id)}"
        tabindex="0"
        role="button"
        aria-pressed="${isSelected ? "true" : "false"}"
        style="--plant-main: ${plantMain}; --plant-soft: ${plantSoft};"
      >
        <div class="card-top">
          <div class="student-meta">
            <div class="avatar-badge">${Helpers.escapeHtml(student.avatar)}</div>
            <div>
              <h3 class="student-name">${Helpers.escapeHtml(student.name)}</h3>
              <p class="student-plant">${Helpers.escapeHtml(groupName)} · ${Helpers.escapeHtml(plantName)}</p>
            </div>
          </div>
          <span class="select-badge">${selectLabel}</span>
        </div>

        <div class="card-chip-row">
          <span class="card-chip">当前阶段：${Helpers.escapeHtml(stage.label)}</span>
          <span class="card-chip">累计果实：${student.fruitCount}</span>
        </div>

        <div class="plant-plate">
          <div class="plant-illustration">
            <span class="stage-pill stage-${getStageClass(stage.key)}">${Helpers.escapeHtml(stage.label)}</span>
            <span class="fruit-pill">果实 ${student.fruitCount}</span>
            <div class="plant-emoji ${plant ? "" : "empty"}">${Helpers.escapeHtml(plantEmoji)}</div>
          </div>
        </div>

        <div class="card-stats">
          <article class="stat-box">
            <span>当前积分</span>
            <strong>${student.currentScore}</strong>
          </article>
          <article class="stat-box">
            <span>累计积分</span>
            <strong>${student.totalPoints}</strong>
          </article>
        </div>

        <div class="card-progress">
          <div class="progress-track">
            <div class="progress-fill" style="width: ${stage.progress}%;"></div>
          </div>
          <p class="progress-text">${Helpers.escapeHtml(stage.nextText)}</p>
        </div>

        <div class="card-footer">
          <span class="plant-tag">${Helpers.escapeHtml(plantEmoji)} ${Helpers.escapeHtml(plantName)}</span>
          <button
            class="harvest-button"
            type="button"
            data-action="harvest"
            data-student-id="${Helpers.escapeHtml(student.id)}"
            ${canHarvest ? "" : "disabled"}
          >
            ${canHarvest ? "立即采摘" : "暂未成熟"}
          </button>
        </div>
      </article>
    `;
  }

  function createGroupCard(summary) {
    const { group, members, memberCount, totalPoints, fruitBalance, totalHarvested, spentFruits, averageScore, stage, progress, nextText } = summary;
    const plant = DataStore.getPlantById(group.plantId);
    const plantMain = plant ? plant.color : "var(--accent)";
    const plantSoft = plant ? plant.soft : "var(--accent-soft)";
    const memberText = members.length ? members.slice(0, 4).map((member) => member.name).join("、") : "暂无组员";

    return `
      <article class="group-card" style="--plant-main: ${plantMain}; --plant-soft: ${plantSoft};">
        <div class="group-top">
          <div class="student-meta">
            <div class="group-badge">${Helpers.escapeHtml(group.badge)}</div>
            <div>
              <h3 class="group-name">${Helpers.escapeHtml(group.name)}</h3>
              <p class="group-meta">${Helpers.escapeHtml(plant ? plant.name : "未绑定植物")} · ${group.isCustom ? "自定义小组" : "默认小组"}</p>
            </div>
          </div>
          <span class="group-label">${memberCount} 人</span>
        </div>

        <div class="group-meta-row">
          <span class="card-chip">平均积分 ${averageScore}</span>
          <span class="card-chip">当前果实 ${fruitBalance}</span>
        </div>

        <div class="group-body">
          <div class="group-illustration">
            <span class="stage-pill stage-${getStageClass(stage.key)}">${Helpers.escapeHtml(stage.label)}</span>
            <span class="fruit-pill">可兑 ${fruitBalance}</span>
            <div class="group-emoji">${Helpers.escapeHtml(plant ? plant.emoji : "🌿")}</div>
          </div>
        </div>

        <div class="group-stats">
          <article class="stat-box">
            <span>组内总积分</span>
            <strong>${totalPoints}</strong>
          </article>
          <article class="stat-box">
            <span>当前平均分</span>
            <strong>${averageScore}</strong>
          </article>
        </div>

        <div class="group-progress">
          <div class="progress-track">
            <div class="progress-fill" style="width: ${progress}%;"></div>
          </div>
          <p class="progress-text">${Helpers.escapeHtml(nextText)}</p>
          <p class="progress-text">累计采摘 ${totalHarvested}，累计兑换 ${spentFruits}</p>
          <p class="progress-text">组员：${Helpers.escapeHtml(memberText)}</p>
        </div>
      </article>
    `;
  }

  function createPlantCard(plant, state) {
    const studentCount = state.students.filter((student) => student.plantId === plant.id).length;
    const groupCount = state.groups.filter((group) => group.plantId === plant.id).length;
    const readyCount = state.students.filter(
      (student) => student.plantId === plant.id && GrowthService.canHarvest(student, state.settings.thresholds)
    ).length;

    return `
      <article class="plant-card" style="--plant-main: ${plant.color}; --plant-soft: ${plant.soft};">
        <div class="plant-card-top">
          <div class="student-meta">
            <div class="plant-card-emoji">${Helpers.escapeHtml(plant.emoji)}</div>
            <div>
              <h3>${Helpers.escapeHtml(plant.name)}</h3>
              <p>${Helpers.escapeHtml(plant.note)}</p>
            </div>
          </div>
          <span class="plant-status">${plant.isCustom ? "自定义" : "默认"}</span>
        </div>

        <div class="plant-card-stats">
          <div class="plant-counts">
            <span>已种学生</span>
            <strong>${studentCount} 人</strong>
          </div>
          <div class="plant-counts">
            <span>绑定小组</span>
            <strong>${groupCount} 组</strong>
          </div>
          <div class="plant-counts">
            <span>可采摘</span>
            <strong>${readyCount} 株</strong>
          </div>
        </div>
      </article>
    `;
  }

  function createSeedOptionCard(plant) {
    return `
      <button
        class="seed-card"
        type="button"
        data-plant-id="${Helpers.escapeHtml(plant.id)}"
        style="--plant-main: ${plant.color}; --plant-soft: ${plant.soft};"
      >
        <span class="seed-emoji">${Helpers.escapeHtml(plant.emoji)}</span>
        <strong>${Helpers.escapeHtml(plant.name)}</strong>
        <span>${Helpers.escapeHtml(plant.note)}</span>
      </button>
    `;
  }

  function createRuleCard(rule) {
    const toneClass = rule.tone === "positive" ? "positive" : "negative";
    const deltaLabel = `${rule.delta > 0 ? "+" : ""}${rule.delta} 分`;

    return `
      <button class="rule-card ${toneClass}" type="button" data-rule-id="${Helpers.escapeHtml(rule.id)}">
        <div class="rule-top">
          <strong>${Helpers.escapeHtml(rule.label)}</strong>
          <span>${Helpers.escapeHtml(deltaLabel)}</span>
        </div>
        <p>${Helpers.escapeHtml(rule.description)}</p>
      </button>
    `;
  }

  function createShopItemCard(item, wallet) {
    const affordable = wallet.fruitBalance >= item.cost;
    const sourceLabel = item.isCustom ? "自定义商品" : "默认商品";
    return `
      <article class="shop-card ${affordable ? "available" : ""}">
        <div class="shop-card-top">
          <div>
            <h3>${Helpers.escapeHtml(item.name)}</h3>
            <p>${Helpers.escapeHtml(item.note)}</p>
          </div>
        </div>
        <div class="shop-card-meta">
          <span class="shop-source">${Helpers.escapeHtml(sourceLabel)}</span>
          <span class="shop-cost">${item.cost} 果实</span>
        </div>
        <div class="shop-card-actions">
          <button
            class="primary-button"
            type="button"
            data-shop-id="${Helpers.escapeHtml(item.id)}"
            ${affordable ? "" : "disabled"}
          >
            ${affordable ? "立即兑换" : "果实不足"}
          </button>
          <button
            class="ghost-button shop-delete-button"
            type="button"
            data-remove-shop-id="${Helpers.escapeHtml(item.id)}"
            data-remove-shop-name="${Helpers.escapeHtml(item.name)}"
          >
            删除商品
          </button>
        </div>
      </article>
    `;
  }

  function renderShopHistory(container, records) {
    if (!container) return;

    if (!records.length) {
      renderEmptyState(container, "还没有兑换记录，先去攒一些果实吧。");
      return;
    }

    container.innerHTML = records.map((record) => `
      <article class="history-item">
        <div>
          <strong>${Helpers.escapeHtml(record.itemName)}</strong>
          <p>${Helpers.formatTime(record.time)}</p>
        </div>
        <span>-${record.cost} 果实</span>
      </article>
    `).join("");
  }

  function setModalState(layer, activeModal) {
    if (!layer) return;

    layer.classList.toggle("hidden", !activeModal);
    layer.setAttribute("aria-hidden", activeModal ? "false" : "true");

    layer.querySelectorAll(".modal-shell").forEach((modal) => {
      const visible = modal.dataset.modal === activeModal;
      modal.classList.toggle("hidden", !visible);
    });
  }

  function ensureMotionObserver() {
    if (motionObserver || !("IntersectionObserver" in window)) {
      return;
    }

    motionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("motion-in");
        motionObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.14,
      rootMargin: "0px 0px -8% 0px",
    });
  }

  function registerMotionItem(element, index = 0) {
    if (!element || element.dataset.motionPrepared === "true") {
      return;
    }

    element.dataset.motionPrepared = "true";
    element.style.setProperty("--stagger-index", `${index}`);
    element.classList.add("motion-item");

    if (motionObserver) {
      motionObserver.observe(element);
    } else {
      element.classList.add("motion-in");
    }
  }

  function registerDirectSelector(selector, startIndex = 0) {
    document.querySelectorAll(selector).forEach((element, index) => {
      registerMotionItem(element, startIndex + index);
    });
  }

  function registerContainerChildren(selector, cap = 10) {
    document.querySelectorAll(selector).forEach((container) => {
      Array.from(container.children).forEach((child, index) => {
        registerMotionItem(child, Math.min(index, cap));
      });
    });
  }

  function applyPageMotion({ firstRender = false } = {}) {
    if (!firstRender) return;

    const profile = getPerformanceProfile();
    if (profile.tier !== "full") {
      document.body.classList.remove("motion-enabled");
      return;
    }

    ensureMotionObserver();
    document.body.classList.add("motion-enabled");

    registerDirectSelector(".site-header", 0);
    registerDirectSelector(".page-hero", 1);
    registerDirectSelector(".board-section, .panel", 2);
    registerDirectSelector(".tool-card", 1);

    registerContainerChildren(".shared-summary", 4);
    registerContainerChildren(".hero-summary", 5);
    registerContainerChildren(".hero-action-grid", 4);
    registerContainerChildren(".student-grid, .group-grid, .plant-gallery, .shop-item-list", 11);
    registerContainerChildren(".leaderboard-list, .activity-list, .growth-rule-summary, .info-stack, .manage-list, .mini-history", 10);
    registerContainerChildren(".plant-option-grid, .rule-list, .theme-switcher", 8);
    registerContainerChildren(".custom-grid, .collection-grid, .quick-stat-strip", 6);

    if (!motionObserver) {
      requestAnimationFrame(() => {
        document.querySelectorAll(".motion-item").forEach((element) => {
          element.classList.add("motion-in");
        });
      });
    }
  }

  return {
    applyTheme,
    updateText,
    setFeedback,
    renderSharedStats,
    renderPageSummary,
    getStudentStage,
    renderGrowthSummary,
    renderThemeOptions,
    renderSelectOptions,
    renderActivityList,
    renderLeaderboard,
    renderEmptyState,
    renderInfoRows,
    createStudentCard,
    createGroupCard,
    createPlantCard,
    createSeedOptionCard,
    createRuleCard,
    createShopItemCard,
    renderShopHistory,
    setModalState,
    applyPageMotion,
    applyPerformanceMode,
    getPerformanceProfile,
  };
})();
