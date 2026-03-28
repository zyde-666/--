window.FarmPages = window.FarmPages || {};

window.FarmPages.shop = (() => {
  const { DataStore, Helpers } = window.FarmCore;
  const UI = window.FarmUI;

  let context = null;
  let elements = null;

  function collectElements() {
    elements = {
      shopCurrentGroupLabel: document.getElementById("shopCurrentGroupLabel"),
      shopGroupPicker: document.getElementById("shopGroupPicker"),
      shopBalanceValue: document.getElementById("shopBalanceValue"),
      totalHarvested: document.getElementById("totalHarvested"),
      shopSpentValue: document.getElementById("shopSpentValue"),
      shopAvailableCount: document.getElementById("shopAvailableCount"),
      shopNextGoal: document.getElementById("shopNextGoal"),
      shopHistoryCount: document.getElementById("shopHistoryCount"),
      shopItemList: document.getElementById("shopItemList"),
      shopRedeemCount: document.getElementById("shopRedeemCount"),
      shopHistoryList: document.getElementById("shopHistoryList"),
      shopGuideList: document.getElementById("shopGuideList"),
      shopActivityList: document.getElementById("shopActivityList"),
      shopFeedback: document.getElementById("shopFeedback"),
      customShopCount: document.getElementById("customShopCount"),
      customShopName: document.getElementById("customShopName"),
      customShopCost: document.getElementById("customShopCost"),
      customShopNote: document.getElementById("customShopNote"),
      addShopItemBtn: document.getElementById("addShopItemBtn"),
      customShopList: document.getElementById("customShopList"),
    };
  }

  function clearShopForm() {
    elements.customShopName.value = "";
    elements.customShopCost.value = "";
    elements.customShopNote.value = "";
  }

  function renderCustomShopList(items) {
    if (!items.length) {
      UI.renderEmptyState(elements.customShopList, "还没有自定义货物，先添加一个试试看。");
      return;
    }

    elements.customShopList.innerHTML = items.map((item) => `
      <article class="manage-row">
        <div class="manage-main">
          <strong>${Helpers.escapeHtml(item.name)}</strong>
          <p class="manage-subtitle">${Helpers.escapeHtml(item.note)}</p>
        </div>
        <div class="manage-actions">
          <span class="manage-pill">${item.cost} 果实</span>
          <button
            class="danger-button"
            type="button"
            data-remove-shop-item-id="${Helpers.escapeHtml(item.id)}"
            data-remove-shop-item-name="${Helpers.escapeHtml(item.name)}"
          >
            删除货物
          </button>
        </div>
      </article>
    `).join("");
  }

  function bindEvents() {
    elements.shopGroupPicker.addEventListener("click", (event) => {
      const button = event.target.closest("[data-shop-group-id]");
      if (!button) return;

      DataStore.setActiveShopGroup(button.dataset.shopGroupId);
      context.refreshAll();
    });

    elements.shopItemList.addEventListener("click", (event) => {
      const removeButton = event.target.closest("[data-remove-shop-id]");
      if (removeButton) {
        const confirmed = window.confirm(`确定删除商品“${removeButton.dataset.removeShopName}”吗？`);
        if (!confirmed) return;

        const result = DataStore.removeShopItem(removeButton.dataset.removeShopId);
        UI.setFeedback(elements.shopFeedback, result.message, result.ok ? "success" : "error");
        context.refreshAll();
        return;
      }

      const button = event.target.closest("[data-shop-id]");
      if (!button) return;

      const result = DataStore.redeemShopItem(button.dataset.shopId, DataStore.getState().ui.activeShopGroupId);
      UI.setFeedback(elements.shopFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.addShopItemBtn.addEventListener("click", () => {
      const result = DataStore.addShopItem({
        name: elements.customShopName.value,
        cost: elements.customShopCost.value,
        note: elements.customShopNote.value,
      });

      if (result.ok) {
        clearShopForm();
      }

      UI.setFeedback(elements.shopFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
    });

    elements.customShopList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-shop-item-id]");
      if (!button) return;

      const confirmed = window.confirm(`确定删除自定义货物“${button.dataset.removeShopItemName}”吗？`);
      if (!confirmed) return;

      const result = DataStore.removeShopItem(button.dataset.removeShopItemId);
      UI.setFeedback(elements.shopFeedback, result.message, result.ok ? "success" : "error");
      context.refreshAll();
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
    const allItems = DataStore.getAllShopItems();
    const customItems = state.customShopItems || [];
    const activeGroupId = state.ui.activeShopGroupId || (state.groups[0] ? state.groups[0].id : null);
    const activeGroup = activeGroupId ? DataStore.getGroupById(activeGroupId) : null;
    const groupWallet = activeGroupId ? DataStore.getGroupWallet(activeGroupId) : null;
    const groupHistory = state.shopHistory.filter((record) => record.groupId === activeGroupId);
    const wallet = groupWallet || { fruitBalance: 0, totalHarvested: 0, spentFruits: 0 };
    const affordableItems = allItems.filter((item) => wallet.fruitBalance >= item.cost);
    const nextGoal = allItems
      .filter((item) => item.cost > wallet.fruitBalance)
      .sort((left, right) => left.cost - right.cost)[0] || null;

    UI.updateText(
      elements.shopCurrentGroupLabel,
      activeGroup ? `当前：${activeGroup.name}` : "当前：未选择"
    );
    UI.updateText(elements.shopBalanceValue, `${wallet.fruitBalance}`);
    UI.updateText(elements.totalHarvested, `${wallet.totalHarvested}`);
    UI.updateText(elements.shopSpentValue, `${wallet.spentFruits}`);
    UI.updateText(elements.shopAvailableCount, `${affordableItems.length} 个可兑`);
    UI.updateText(
      elements.shopNextGoal,
      !allItems.length
        ? "暂无商品"
        : nextGoal
          ? `${nextGoal.name} · 还差 ${nextGoal.cost - wallet.fruitBalance} 果实`
          : "全部奖励都可兑换"
    );
    UI.updateText(elements.shopHistoryCount, `${groupHistory.length} 条记录`);
    UI.updateText(elements.shopRedeemCount, `${groupHistory.length} 次兑换`);
    UI.updateText(elements.customShopCount, `自定义 ${customItems.length} 个`);

    elements.shopGroupPicker.innerHTML = state.groups.map((group) => `
      <button
        class="group-switch-button ${group.id === activeGroupId ? "active" : ""}"
        type="button"
        data-shop-group-id="${Helpers.escapeHtml(group.id)}"
      >
        <span>${Helpers.escapeHtml(group.badge)}</span>
        <strong>${Helpers.escapeHtml(group.name)}</strong>
      </button>
    `).join("");

    if (allItems.length) {
      elements.shopItemList.innerHTML = allItems.map((item) => UI.createShopItemCard(item, wallet)).join("");
    } else {
      UI.renderEmptyState(elements.shopItemList, "商店暂时没有商品，先在右侧添加一个吧。");
    }
    UI.renderShopHistory(elements.shopHistoryList, groupHistory.slice(0, 20));
    renderCustomShopList(customItems);

    UI.renderInfoRows(
      elements.shopGuideList,
      (affordableItems.length ? affordableItems : allItems.slice(0, 3)).map((item) => ({
        title: item.name,
        subtitle: affordableItems.length
          ? `${activeGroup ? activeGroup.name : "当前小组"}的果实已经足够，可以直接兑换。`
          : `还差 ${Math.max(0, item.cost - wallet.fruitBalance)} 果实`,
        value: `${item.cost} 果实`,
      })),
      "暂无商店建议。"
    );

    UI.renderActivityList(
      elements.shopActivityList,
      state.logs.filter((log) => (
        log.deltaLabel.includes("果实") &&
        (!activeGroup || log.subtitle.includes(activeGroup.name))
      )).slice(0, 8)
    );
  }

  return { init, render };
})();
