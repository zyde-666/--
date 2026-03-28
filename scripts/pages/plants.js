window.FarmPages = window.FarmPages || {};

window.FarmPages.plants = (() => {
  const { DataStore, GrowthService } = window.FarmCore;
  const UI = window.FarmUI;

  let context = null;
  let elements = null;

  function collectElements() {
    elements = {
      plantTypeCount: document.getElementById("plantTypeCount"),
      plantInUseCount: document.getElementById("plantInUseCount"),
      plantReadyCount: document.getElementById("plantReadyCount"),
      plantGallery: document.getElementById("plantGallery"),
      plantUsageList: document.getElementById("plantUsageList"),
      plantSnapshotList: document.getElementById("plantSnapshotList"),
      plantThresholdSummary: document.getElementById("plantThresholdSummary"),
    };
  }

  function init(nextContext) {
    context = nextContext;
    collectElements();
  }

  function render(nextContext) {
    context = nextContext;
    const state = context.getState();
    const plants = DataStore.getAllPlants();
    const thresholds = state.settings.thresholds;
    const usageRows = plants.map((plant) => {
      const studentCount = state.students.filter((student) => student.plantId === plant.id).length;
      const groupCount = state.groups.filter((group) => group.plantId === plant.id).length;
      const readyCount = state.students.filter(
        (student) => student.plantId === plant.id && GrowthService.canHarvest(student, thresholds)
      ).length;

      return {
        plant,
        studentCount,
        groupCount,
        readyCount,
        totalUsage: studentCount + groupCount,
      };
    });

    UI.updateText(elements.plantTypeCount, `${plants.length} 种`);
    UI.updateText(
      elements.plantInUseCount,
      `${usageRows.filter((item) => item.totalUsage > 0).length} 种在用`
    );
    UI.updateText(
      elements.plantReadyCount,
      `${usageRows.reduce((sum, item) => sum + item.readyCount, 0)} 株可采摘`
    );

    elements.plantGallery.innerHTML = plants.map((plant) => UI.createPlantCard(plant, state)).join("");

    UI.renderLeaderboard(
      elements.plantUsageList,
      [...usageRows]
        .sort((left, right) => right.totalUsage - left.totalUsage)
        .map((item) => ({
          title: `${item.plant.emoji} ${item.plant.name}`,
          subtitle: `${item.studentCount} 名学生 · ${item.groupCount} 个小组`,
          value: `${item.totalUsage} 次使用`,
        })),
      "还没有植物使用数据。"
    );

    UI.renderInfoRows(
      elements.plantSnapshotList,
      [
        {
          title: "默认植物",
          subtitle: "系统初始自带",
          value: `${plants.filter((plant) => !plant.isCustom).length} 种`,
        },
        {
          title: "自定义植物",
          subtitle: "在自定义卡页面新增",
          value: `${plants.filter((plant) => plant.isCustom).length} 种`,
        },
        {
          title: "已播种学生",
          subtitle: "已经选择植物的学生数量",
          value: `${state.students.filter((student) => student.plantId).length} 人`,
        },
        {
          title: "待播种学生",
          subtitle: "还没有植物的学生数量",
          value: `${state.students.filter((student) => !student.plantId).length} 人`,
        },
      ],
      "暂无图鉴摘要。"
    );

    UI.renderGrowthSummary(elements.plantThresholdSummary, thresholds);
  }

  return { init, render };
})();
