window.FarmPages = window.FarmPages || {};

window.FarmPages.groups = (() => {
  const { DataStore } = window.FarmCore;
  const UI = window.FarmUI;

  let context = null;
  let elements = null;

  function collectElements() {
    elements = {
      groupCountStat: document.getElementById("groupCountStat"),
      bestGroupStat: document.getElementById("bestGroupStat"),
      groupFruitStat: document.getElementById("groupFruitStat"),
      groupGrid: document.getElementById("groupGrid"),
      groupLeaderboardList: document.getElementById("groupLeaderboardList"),
      groupInsightList: document.getElementById("groupInsightList"),
      groupStageList: document.getElementById("groupStageList"),
    };
  }

  function init(nextContext) {
    context = nextContext;
    collectElements();
  }

  function render(nextContext) {
    context = nextContext;
    const state = context.getState();
    const summaries = state.groups.map((group) => DataStore.getGroupSummary(group.id));
    const bestByAverage = [...summaries].sort((left, right) => right.averageScore - left.averageScore)[0] || null;
    const mostFruits = [...summaries].sort((left, right) => right.fruitBalance - left.fruitBalance)[0] || null;
    const mostMembers = [...summaries].sort((left, right) => right.memberCount - left.memberCount)[0] || null;
    const needsHelp = [...summaries].sort((left, right) => left.averageScore - right.averageScore)[0] || null;

    UI.updateText(elements.groupCountStat, `${state.groups.length} 个`);
    UI.updateText(
      elements.bestGroupStat,
      bestByAverage ? `${bestByAverage.group.name} · ${bestByAverage.averageScore} 分` : "暂无小组"
    );
    UI.updateText(
      elements.groupFruitStat,
      `${summaries.reduce((sum, item) => sum + item.fruitBalance, 0)} 果实`
    );

    elements.groupGrid.innerHTML = summaries.map(UI.createGroupCard).join("");

    UI.renderLeaderboard(
      elements.groupLeaderboardList,
      [...summaries]
        .sort((left, right) => right.averageScore - left.averageScore)
        .map((summary) => ({
          title: summary.group.name,
          subtitle: `${summary.memberCount} 人 · ${summary.stage.label}`,
          value: `${summary.averageScore} 分`,
        })),
      "还没有小组数据。"
    );

    UI.renderInfoRows(
      elements.groupInsightList,
      [
        bestByAverage && {
          title: "组均分最高",
          subtitle: bestByAverage.group.name,
          value: `${bestByAverage.averageScore} 分`,
        },
        mostFruits && {
          title: "果实最多",
          subtitle: mostFruits.group.name,
          value: `${mostFruits.fruitBalance} 果实`,
        },
        mostMembers && {
          title: "成员最多",
          subtitle: mostMembers.group.name,
          value: `${mostMembers.memberCount} 人`,
        },
        needsHelp && {
          title: "需要加油",
          subtitle: needsHelp.group.name,
          value: `${needsHelp.averageScore} 分`,
        },
      ].filter(Boolean),
      "暂无小组洞察。"
    );

    UI.renderInfoRows(
      elements.groupStageList,
      summaries.map((summary) => ({
        title: summary.group.name,
        subtitle: `${summary.stage.label} · 进度 ${summary.progress}%`,
        value: `${summary.memberCount} 人`,
      })),
      "暂无成长阶段信息。"
    );
  }

  return { init, render };
})();
