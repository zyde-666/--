window.FarmPages = window.FarmPages || {};

(() => {
  const { DataStore } = window.FarmCore;
  const UI = window.FarmUI;

  let currentPageId = "";
  let currentPage = null;
  let hasRendered = false;

  function createContext() {
    return {
      pageId: currentPageId,
      getState: DataStore.getState,
      refreshAll,
    };
  }

  function refreshAll() {
    const state = DataStore.getState();
    UI.applyTheme(state.settings.theme);
    UI.renderSharedStats(state);

    if (currentPage && typeof currentPage.render === "function") {
      currentPage.render(createContext());
    }

    UI.applyPageMotion({ firstRender: !hasRendered });
    hasRendered = true;
  }

  function init() {
    DataStore.init();
    UI.applyPerformanceMode();
    currentPageId = document.body.dataset.page || "home";
    currentPage = window.FarmPages[currentPageId] || null;

    if (currentPage && typeof currentPage.init === "function") {
      currentPage.init(createContext());
    }

    refreshAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
