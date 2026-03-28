window.FarmPages = window.FarmPages || {};

window.FarmPages.custom = (() => {
  const { Catalogs, DataStore, Helpers } = window.FarmCore;
  const UI = window.FarmUI;

  let context = null;
  let elements = null;

  function collectElements() {
    elements = {
      customStudentCount: document.getElementById("customStudentCount"),
      customPlantCount: document.getElementById("customPlantCount"),
      customGroupCount: document.getElementById("customGroupCount"),
      customStudentName: document.getElementById("customStudentName"),
      customStudentAvatar: document.getElementById("customStudentAvatar"),
      customStudentGroup: document.getElementById("customStudentGroup"),
      customStudentPlant: document.getElementById("customStudentPlant"),
      addStudentBtn: document.getElementById("addStudentBtn"),
      customPlantName: document.getElementById("customPlantName"),
      customPlantEmoji: document.getElementById("customPlantEmoji"),
      customPlantColor: document.getElementById("customPlantColor"),
      customPlantSoft: document.getElementById("customPlantSoft"),
      customPlantNote: document.getElementById("customPlantNote"),
      customPlantEmojiPicker: document.getElementById("customPlantEmojiPicker"),
      emojiOptionCount: document.getElementById("emojiOptionCount"),
      addPlantBtn: document.getElementById("addPlantBtn"),
      customGroupName: document.getElementById("customGroupName"),
      customGroupBadge: document.getElementById("customGroupBadge"),
      customGroupPlant: document.getElementById("customGroupPlant"),
      addGroupBtn: document.getElementById("addGroupBtn"),
      customFeedback: document.getElementById("customFeedback"),
      customStudentList: document.getElementById("customStudentList"),
      customPlantList: document.getElementById("customPlantList"),
      customGroupList: document.getElementById("customGroupList"),
    };
  }

  function clearStudentForm() {
    elements.customStudentName.value = "";
    elements.customStudentAvatar.value = "";
  }

  function clearPlantForm() {
    elements.customPlantName.value = "";
    elements.customPlantEmoji.value = "";
    elements.customPlantColor.value = "";
    elements.customPlantSoft.value = "";
    elements.customPlantNote.value = "";
  }

  function clearGroupForm() {
    elements.customGroupName.value = "";
    elements.customGroupBadge.value = "";
  }

  function renderEmojiPicker(currentEmoji) {
    const options = Catalogs.plantEmojiOptions || [];
    UI.updateText(elements.emojiOptionCount, `${options.length} 个`);

    elements.customPlantEmojiPicker.innerHTML = options.map((emoji) => `
      <button
        class="emoji-option ${currentEmoji === emoji ? "active" : ""}"
        type="button"
        data-emoji-value="${Helpers.escapeHtml(emoji)}"
        aria-pressed="${currentEmoji === emoji ? "true" : "false"}"
      >
        ${Helpers.escapeHtml(emoji)}
      </button>
    `).join("");
  }

  function renderManagementList(container, rows, emptyText) {
    if (!rows.length) {
      UI.renderEmptyState(container, emptyText);
      return;
    }

    container.innerHTML = rows.join("");
  }

  function createStudentManageRow(student, totalStudents) {
    const groupName = DataStore.getGroupById(student.groupId)?.name || "未分组";
    const plantName = DataStore.getPlantById(student.plantId)?.name || "未播种";
    const typeLabel = student.isCustom ? "自定义" : "默认";

    return `
      <article class="manage-row">
        <div class="manage-main">
          <strong>${Helpers.escapeHtml(student.name)}</strong>
          <p class="manage-subtitle">${Helpers.escapeHtml(`${groupName} · ${plantName} · ${typeLabel}学生`)}</p>
        </div>
        <div class="manage-actions">
          <span class="manage-pill">总分 ${student.totalPoints}</span>
          <button
            class="danger-button"
            type="button"
            data-remove-student-id="${Helpers.escapeHtml(student.id)}"
            data-remove-student-name="${Helpers.escapeHtml(student.name)}"
            ${totalStudents <= 1 ? "disabled" : ""}
          >
            删除学生
          </button>
        </div>
      </article>
    `;
  }

  function createGroupManageRow(group, totalGroups) {
    const plantName = DataStore.getPlantById(group.plantId)?.name || "未绑定植物";
    const memberCount = DataStore.getGroupMembers(group.id).length;
    const typeLabel = group.isCustom ? "自定义" : "默认";

    return `
      <article class="manage-row">
        <div class="manage-main">
          <strong>${Helpers.escapeHtml(group.name)}</strong>
          <p class="manage-subtitle">${Helpers.escapeHtml(`${group.badge} · ${plantName} · ${typeLabel}小组`)}</p>
        </div>
        <div class="manage-actions">
          <span class="manage-pill">${memberCount} 人</span>
          <button
            class="danger-button"
            type="button"
            data-remove-group-id="${Helpers.escapeHtml(group.id)}"
            data-remove-group-name="${Helpers.escapeHtml(group.name)}"
            data-remove-group-members="${memberCount}"
            ${totalGroups <= 1 ? "disabled" : ""}
          >
            删除小组
          </button>
        </div>
      </article>
    `;
  }

  function bindEvents() {
    elements.customPlantEmoji.addEventListener("input", () => {
      renderEmojiPicker(elements.customPlantEmoji.value.trim());
    });

    elements.customPlantEmojiPicker.addEventListener("click", (event) => {
      const button = event.target.closest("[data-emoji-value]");
      if (!button) return;

      elements.customPlantEmoji.value = button.dataset.emojiValue;
      renderEmojiPicker(button.dataset.emojiValue);
      elements.customPlantEmoji.focus();
    });

    elements.addStudentBtn.addEventListener("click", () => {
      const result = DataStore.addStudent({
        name: elements.customStudentName.value,
        avatar: elements.customStudentAvatar.value,
        groupId: elements.customStudentGroup.value,
        plantId: elements.customStudentPlant.value,
      });

      if (result.ok) {
        clearStudentForm();
      }

      UI.setFeedback(elements.customFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.addPlantBtn.addEventListener("click", () => {
      const result = DataStore.addPlant({
        name: elements.customPlantName.value,
        emoji: elements.customPlantEmoji.value,
        color: elements.customPlantColor.value,
        soft: elements.customPlantSoft.value,
        note: elements.customPlantNote.value,
      });

      if (result.ok) {
        clearPlantForm();
      }

      UI.setFeedback(elements.customFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.addGroupBtn.addEventListener("click", () => {
      const result = DataStore.addGroup({
        name: elements.customGroupName.value,
        badge: elements.customGroupBadge.value,
        plantId: elements.customGroupPlant.value,
      });

      if (result.ok) {
        clearGroupForm();
      }

      UI.setFeedback(elements.customFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.customStudentList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-student-id]");
      if (!button) return;

      const confirmed = window.confirm(`确定删除学生“${button.dataset.removeStudentName}”吗？`);
      if (!confirmed) return;

      const result = DataStore.removeStudent(button.dataset.removeStudentId);
      UI.setFeedback(elements.customFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.customGroupList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-group-id]");
      if (!button) return;

      const memberCount = Number(button.dataset.removeGroupMembers) || 0;
      const message = memberCount
        ? `确定删除小组“${button.dataset.removeGroupName}”吗？该组 ${memberCount} 名学生会自动转入其他小组。`
        : `确定删除小组“${button.dataset.removeGroupName}”吗？`;
      const confirmed = window.confirm(message);
      if (!confirmed) return;

      const result = DataStore.removeGroup(button.dataset.removeGroupId);
      UI.setFeedback(elements.customFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });
  }

  function init(nextContext) {
    context = nextContext;
    collectElements();
    renderEmojiPicker("");
    bindEvents();
  }

  function render(nextContext) {
    context = nextContext;
    const state = context.getState();
    const plants = DataStore.getAllPlants();
    const customStudents = state.students.filter((student) => student.isCustom);
    const customGroups = state.groups.filter((group) => group.isCustom);

    UI.updateText(elements.customStudentCount, `${customStudents.length} 张`);
    UI.updateText(elements.customPlantCount, `${state.customPlants.length} 张`);
    UI.updateText(elements.customGroupCount, `${customGroups.length} 张`);
    renderEmojiPicker(elements.customPlantEmoji.value.trim());

    UI.renderSelectOptions(
      elements.customStudentGroup,
      state.groups.map((group) => ({ value: group.id, label: group.name })),
      "选择所属小组"
    );
    UI.renderSelectOptions(
      elements.customStudentPlant,
      plants.map((plant) => ({ value: plant.id, label: `${plant.emoji} ${plant.name}` })),
      "选择初始植物"
    );
    UI.renderSelectOptions(
      elements.customGroupPlant,
      plants.map((plant) => ({ value: plant.id, label: `${plant.emoji} ${plant.name}` })),
      "选择绑定植物"
    );

    renderManagementList(
      elements.customStudentList,
      state.students.map((student) => createStudentManageRow(student, state.students.length)),
      "还没有学生卡。"
    );

    UI.renderInfoRows(
      elements.customPlantList,
      state.customPlants.map((plant) => ({
        title: `${plant.emoji} ${plant.name}`,
        subtitle: plant.note,
        value: plant.color,
      })),
      "还没有自定义植物卡。"
    );

    renderManagementList(
      elements.customGroupList,
      state.groups.map((group) => createGroupManageRow(group, state.groups.length)),
      "还没有小组卡。"
    );
  }

  return { init, render };
})();
