window.FarmPages = window.FarmPages || {};

window.FarmPages.home = (() => {
  const { Catalogs, DataStore } = window.FarmCore;
  const UI = window.FarmUI;

  let context = null;
  let elements = null;
  let thresholdError = "";

  function collectElements() {
    elements = {
      summaryStudents: document.getElementById("selectedCount"),
      summaryPoints: document.getElementById("classTotalPoints"),
      summaryFruits: document.getElementById("totalFruits"),
      actionFeedback: document.getElementById("actionFeedback"),
      selectionHint: document.getElementById("selectionHint"),
      thresholdPreview: document.getElementById("thresholdPreview"),
      clearSelectionBtn: document.getElementById("clearSelectionBtn"),
      studentGrid: document.getElementById("studentGrid"),
      leaderboardList: document.getElementById("leaderboardList"),
      activityList: document.getElementById("activityList"),
      growthRuleSummary: document.getElementById("growthRuleSummary"),
      modalLayer: document.getElementById("modalLayer"),
      seedModalHint: document.getElementById("seedModalHint"),
      seedOptionGrid: document.getElementById("seedOptionGrid"),
      ruleModalHint: document.getElementById("ruleModalHint"),
      ruleList: document.getElementById("ruleList"),
      thresholdInputs: {
        sprout: document.getElementById("thresholdSprout"),
        bloom: document.getElementById("thresholdBloom"),
        fruit: document.getElementById("thresholdFruit"),
        mature: document.getElementById("thresholdMature"),
      },
      thresholdError: document.getElementById("thresholdError"),
      saveThresholdBtn: document.getElementById("saveThresholdBtn"),
      themeSwitcher: document.getElementById("themeSwitcher"),
      resetDataBtn: document.getElementById("resetDataBtn"),
      modeButtons: Array.from(document.querySelectorAll("[data-selection-mode]")),
      modalButtons: Array.from(document.querySelectorAll("[data-modal-target]")),
    };
  }

  function bindEvents() {
    elements.modeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        DataStore.setSelectionMode(button.dataset.selectionMode);
        context.refreshAll();
      });
    });

    elements.clearSelectionBtn.addEventListener("click", () => {
      DataStore.clearSelection();
      UI.setFeedback(elements.actionFeedback, "已清空当前选择。", "success");
      context.refreshAll();
    });

    elements.studentGrid.addEventListener("click", (event) => {
      const harvestButton = event.target.closest("[data-action='harvest']");
      if (harvestButton) {
        event.stopPropagation();
        const result = DataStore.harvest(harvestButton.dataset.studentId);
        UI.setFeedback(elements.actionFeedback, result.message, result.ok ? "success" : "error");
        context.refreshAll();
        return;
      }

      const card = event.target.closest("[data-student-id]");
      if (!card) return;
      DataStore.toggleStudent(card.dataset.studentId);
      context.refreshAll();
    });

    elements.studentGrid.addEventListener("keydown", (event) => {
      const card = event.target.closest("[data-student-id]");
      if (!card || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      DataStore.toggleStudent(card.dataset.studentId);
      context.refreshAll();
    });

    elements.modalButtons.forEach((button) => {
      button.addEventListener("click", () => {
        DataStore.setActiveModal(button.dataset.modalTarget);
        context.refreshAll();
      });
    });

    elements.modalLayer.addEventListener("click", (event) => {
      if (event.target === elements.modalLayer || event.target.closest("[data-close-modal]")) {
        DataStore.closeModal();
        context.refreshAll();
      }
    });

    elements.seedOptionGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-plant-id]");
      if (!button) return;
      const result = DataStore.plantSelected(button.dataset.plantId);
      if (result.ok) {
        DataStore.closeModal();
      }
      UI.setFeedback(elements.actionFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.ruleList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-rule-id]");
      if (!button) return;
      const result = DataStore.applyRule(button.dataset.ruleId);
      if (result.ok) {
        DataStore.closeModal();
      }
      UI.setFeedback(elements.actionFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.saveThresholdBtn.addEventListener("click", () => {
      const result = DataStore.updateThresholds({
        sprout: elements.thresholdInputs.sprout.value,
        bloom: elements.thresholdInputs.bloom.value,
        fruit: elements.thresholdInputs.fruit.value,
        mature: elements.thresholdInputs.mature.value,
      });

      thresholdError = result.ok ? "" : result.message;
      UI.setFeedback(elements.actionFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.themeSwitcher.addEventListener("click", (event) => {
      const button = event.target.closest("[data-theme-id]");
      if (!button) return;

      const result = DataStore.setTheme(button.dataset.themeId);
      UI.setFeedback(elements.actionFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.resetDataBtn.addEventListener("click", () => {
      const confirmed = window.confirm("确定要清空本地数据并恢复默认内容吗？");
      if (!confirmed) return;

      thresholdError = "";
      DataStore.resetAll();
      UI.setFeedback(elements.actionFeedback, "本地数据已恢复默认。", "success");
      context.refreshAll();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && DataStore.getState().ui.activeModal) {
        DataStore.closeModal();
        context.refreshAll();
      }
    });
  }

  function init(nextContext) {
    context = nextContext;
    collectElements();
    bindEvents();
  }

  function render(nextContext) {
    context = nextContext;
    const state = context.getState();
    const selectedStudents = DataStore.getSelectedStudents();
    const thresholds = state.settings.thresholds;

    UI.renderPageSummary(
      {
        summaryStudents: elements.summaryStudents,
        summaryPoints: elements.summaryPoints,
        summaryFruits: elements.summaryFruits,
      },
      state
    );

    UI.updateText(elements.summaryStudents, `${selectedStudents.length}`);
    UI.updateText(
      elements.selectionHint,
      state.ui.selectionMode === "multi" ? "当前为多选模式" : "当前为单选模式"
    );
    UI.updateText(
      elements.thresholdPreview,
      `成长门槛：${thresholds.sprout} / ${thresholds.bloom} / ${thresholds.fruit} / ${thresholds.mature}`
    );
    UI.updateText(
      elements.seedModalHint,
      selectedStudents.length
        ? `已选中 ${selectedStudents.length} 名学生，点击植物即可统一播种。`
        : "请先选择学生，再为他们播种一种植物。"
    );
    UI.updateText(
      elements.ruleModalHint,
      selectedStudents.length
        ? `已选中 ${selectedStudents.length} 名学生，点击规则会批量加减分。`
        : "点击规则后，会对当前选中的学生批量加分或减分。"
    );

    elements.modeButtons.forEach((button) => {
      const isActive = button.dataset.selectionMode === state.ui.selectionMode;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    elements.studentGrid.innerHTML = state.students.map((student) => UI.createStudentCard(student, state)).join("");

    UI.renderLeaderboard(
      elements.leaderboardList,
      [...state.students]
        .sort((left, right) => right.totalPoints - left.totalPoints)
        .slice(0, 8)
        .map((student) => ({
          title: student.name,
          subtitle: `${DataStore.getGroupById(student.groupId)?.name || "未分组"} · 当前 ${student.currentScore} 分`,
          value: `${student.totalPoints} 分`,
        })),
      "还没有积分榜数据。"
    );

    UI.renderActivityList(elements.activityList, state.logs.slice(0, 12));
    UI.renderGrowthSummary(elements.growthRuleSummary, thresholds);
    elements.seedOptionGrid.innerHTML = DataStore.getAllPlants().map(UI.createSeedOptionCard).join("");
    elements.ruleList.innerHTML = Catalogs.rules.map(UI.createRuleCard).join("");
    UI.renderThemeOptions(elements.themeSwitcher, state.settings.theme);
    UI.setModalState(elements.modalLayer, state.ui.activeModal);

    elements.thresholdInputs.sprout.value = thresholds.sprout;
    elements.thresholdInputs.bloom.value = thresholds.bloom;
    elements.thresholdInputs.fruit.value = thresholds.fruit;
    elements.thresholdInputs.mature.value = thresholds.mature;

    UI.setFeedback(elements.thresholdError, thresholdError, thresholdError ? "error" : "");
  }

  return { init, render };
})();
