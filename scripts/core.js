window.FarmCore = (() => {
  const Catalogs = (() => {
    const defaultPlants = [
      { id: "strawberry", name: "草莓", emoji: "🍓", color: "#ff7f98", soft: "#ffe5ec", note: "甜甜红果，适合奖励展示。", isCustom: false },
      { id: "grape", name: "葡萄", emoji: "🍇", color: "#8f78d8", soft: "#ece4ff", note: "串串葡萄，象征稳定积累。", isCustom: false },
      { id: "pumpkin", name: "南瓜", emoji: "🎃", color: "#ef9b52", soft: "#ffe9d6", note: "南瓜敦实，适合阶段冲刺。", isCustom: false },
      { id: "sunflower", name: "向日葵", emoji: "🌻", color: "#f0c64f", soft: "#fff4cc", note: "明亮温暖，很适合课堂榜样。", isCustom: false },
      { id: "corn", name: "玉米", emoji: "🌽", color: "#e8c95b", soft: "#fff5cf", note: "节节长高，适合持续进步。", isCustom: false },
      { id: "tomato", name: "番茄", emoji: "🍅", color: "#ef6d57", soft: "#ffe0da", note: "颜色活泼，适合作业展示。", isCustom: false },
      { id: "cabbage", name: "白菜", emoji: "🥬", color: "#7fbe73", soft: "#e6f5e0", note: "层层舒展，适合日常积累。", isCustom: false },
      { id: "rice", name: "稻谷", emoji: "🌾", color: "#dbc65f", soft: "#f9f0c9", note: "稻穗成熟，象征丰收与坚持。", isCustom: false },
      { id: "blueberry", name: "蓝莓", emoji: "🫐", color: "#5c6fd6", soft: "#e2e6ff", note: "小巧耐看，适合连续进步奖励。", isCustom: false },
      { id: "carrot", name: "胡萝卜", emoji: "🥕", color: "#ef8a42", soft: "#ffe7d2", note: "活力十足，适合晨读和值日表现。", isCustom: false },
      { id: "eggplant", name: "茄子", emoji: "🍆", color: "#8d66c8", soft: "#ede2ff", note: "颜色特别，适合个性化小组展示。", isCustom: false },
      { id: "pepper", name: "甜椒", emoji: "🫑", color: "#df5f52", soft: "#ffe1db", note: "亮眼饱满，适合课堂参与冲刺。", isCustom: false },
      { id: "cucumber", name: "黄瓜", emoji: "🥒", color: "#7bbd68", soft: "#e5f6de", note: "清爽稳定，适合日常规范养成。", isCustom: false },
      { id: "cherry", name: "樱桃", emoji: "🍒", color: "#da4e63", soft: "#ffe0e6", note: "成双成对，适合合作加分情境。", isCustom: false },
      { id: "apple", name: "苹果", emoji: "🍎", color: "#e45e57", soft: "#ffe2de", note: "经典醒目，很适合当作榜样奖励。", isCustom: false },
      { id: "pear", name: "梨子", emoji: "🍐", color: "#bccb63", soft: "#f2f7d7", note: "柔和清新，适合稳步成长型学生。", isCustom: false },
      { id: "lemon-fruit", name: "柠檬", emoji: "🍋", color: "#e7c949", soft: "#fff5c9", note: "明快亮眼，适合活跃课堂氛围。", isCustom: false },
      { id: "watermelon", name: "西瓜", emoji: "🍉", color: "#e87078", soft: "#ffe4e1", note: "夏日感十足，适合节日主题活动。", isCustom: false },
      { id: "melon", name: "甜瓜", emoji: "🍈", color: "#9fc36a", soft: "#edf7da", note: "圆润饱满，适合阶段丰收展示。", isCustom: false },
      { id: "kiwi", name: "猕猴桃", emoji: "🥝", color: "#84a54b", soft: "#edf4da", note: "外朴内秀，适合鼓励默默努力的同学。", isCustom: false },
    ];

    const plantEmojiOptions = [
      "🌱", "🌿", "🪴", "🌵", "🎋", "🍄", "🌾", "🌽",
      "🥕", "🍅", "🍆", "🥬", "🥒", "🫑", "🎃", "🌻",
      "🍓", "🫐", "🍇", "🍒", "🍎", "🍐", "🍊", "🍋",
      "🍉", "🍈", "🥝", "🍍",
    ];

    const rules = [
      { id: "homework-missing", label: "不完成作业", delta: -2, description: "课堂作业或家庭作业未完成。", tone: "negative" },
      { id: "late-arrival", label: "迟到", delta: -1, description: "进入教室迟到或准备不充分。", tone: "negative" },
      { id: "stairs-talking", label: "上下楼间操说话/违纪", delta: -3, description: "公共秩序表现不佳。", tone: "negative" },
      { id: "class-contribution", label: "为班级做贡献", delta: 2, description: "主动值日、整理物品或帮助同学。", tone: "positive" },
      { id: "active-speaking", label: "积极发言", delta: 1, description: "课堂参与度高，发言认真。", tone: "positive" },
      { id: "neat-homework", label: "作业整洁", delta: 1, description: "书写整洁、订正及时。", tone: "positive" },
    ];

    const themes = [
      { id: "meadow", label: "青草", swatches: ["#fff2cb", "#7cb765", "#efb25f"] },
      { id: "sky", label: "晴空", swatches: ["#e6f4ff", "#5aa6c8", "#f5bc68"] },
      { id: "apricot", label: "杏桃", swatches: ["#fff0d9", "#e39067", "#f2b24e"] },
      { id: "forest", label: "森林", swatches: ["#eef4de", "#6aa268", "#daa75a"] },
      { id: "lake", label: "湖汐", swatches: ["#e9f6f2", "#58a8a3", "#f0c46d"] },
      { id: "blossom", label: "樱桃", swatches: ["#fff1f3", "#d97b97", "#f1b05c"] },
      { id: "lemon", label: "柠光", swatches: ["#fff8d8", "#99ba4a", "#f2ce58"] },
      { id: "cocoa", label: "可可", swatches: ["#f6eadf", "#a77054", "#deb07e"] },
    ];

    const shopItems = [
      { id: "sticker-pack", name: "贴纸小包", cost: 3, note: "可兑换一张表扬贴纸。", isCustom: false },
      { id: "reading-pass", name: "阅读角体验券", cost: 5, note: "课间优先进入阅读角一次。", isCustom: false },
      { id: "helper-badge", name: "小助手徽章", cost: 7, note: "当天担任课堂小助手。", isCustom: false },
      { id: "praise-card", name: "表扬卡", cost: 9, note: "由老师发放一张专属表扬卡。", isCustom: false },
      { id: "team-star", name: "小组加星卡", cost: 12, note: "为所在小组增加一次展示机会。", isCustom: false },
      { id: "mystery-box", name: "神秘奖励盒", cost: 15, note: "班级内自定义小惊喜奖励。", isCustom: false },
    ];

    const defaultGroupTemplates = [
      { id: "group-sun", name: "向阳组", badge: "阳", plantId: "sunflower", isCustom: false },
      { id: "group-field", name: "田野组", badge: "田", plantId: "corn", isCustom: false },
      { id: "group-fruit", name: "果园组", badge: "果", plantId: "strawberry", isCustom: false },
      { id: "group-rice", name: "稻香组", badge: "稻", plantId: "rice", isCustom: false },
    ];

    const defaultStudentNames = [
      "林小满",
      "陈知禾",
      "周星雨",
      "许安安",
      "何景行",
      "沈语晨",
      "顾书宁",
      "宋清禾",
      "程乐乐",
      "唐予安",
      "魏知夏",
      "苏一诺",
    ];

    return {
      defaultPlants,
      plantEmojiOptions,
      rules,
      themes,
      shopItems,
      defaultGroupTemplates,
      defaultStudentNames,
    };
  })();

  const Helpers = (() => {
    function uid(prefix) {
      return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    }

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    function escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function formatTime(iso) {
      const date = new Date(iso);
      return date.toLocaleString("zh-CN", {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    function normalizeText(value, fallback = "") {
      if (typeof value !== "string") return fallback;
      const trimmed = value.trim();
      return trimmed || fallback;
    }

    function toPositiveInt(value, fallback = 0) {
      const next = Math.round(Number(value));
      return Number.isFinite(next) && next >= 0 ? next : fallback;
    }

    function pickAvatar(rawValue, fallbackName = "学") {
      const text = normalizeText(rawValue, fallbackName);
      return Array.from(text)[0] || Array.from(fallbackName)[0] || "学";
    }

    function isHexColor(value) {
      return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim());
    }

    function formatGap(value) {
      const safe = Math.max(0, Number(value) || 0);
      return Number.isInteger(safe) ? `${safe}` : safe.toFixed(1);
    }

    return {
      uid,
      clamp,
      escapeHtml,
      formatTime,
      normalizeText,
      toPositiveInt,
      pickAvatar,
      isHexColor,
      formatGap,
    };
  })();

  const StorageService = (() => {
    const STORAGE_KEY = "classPointsFarm.v2";

    function load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (error) {
        console.warn("读取本地数据失败", error);
        return null;
      }
    }

    function save(data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function clear() {
      localStorage.removeItem(STORAGE_KEY);
    }

    return { load, save, clear };
  })();

  const GrowthService = (() => {
    const fallback = { sprout: 5, bloom: 10, fruit: 15, mature: 20 };

    function normalizeThresholds(thresholds) {
      if (!thresholds) return fallback;

      const next = {
        sprout: Number(thresholds.sprout),
        bloom: Number(thresholds.bloom),
        fruit: Number(thresholds.fruit),
        mature: Number(thresholds.mature),
      };

      if (
        !Number.isInteger(next.sprout) ||
        !Number.isInteger(next.bloom) ||
        !Number.isInteger(next.fruit) ||
        !Number.isInteger(next.mature) ||
        next.sprout <= 0 ||
        next.sprout >= next.bloom ||
        next.bloom >= next.fruit ||
        next.fruit >= next.mature
      ) {
        return fallback;
      }

      return next;
    }

    function getStage(score, thresholds) {
      const safeScore = Math.max(0, Number(score) || 0);
      if (safeScore >= thresholds.mature) return { key: "mature", label: "成熟" };
      if (safeScore >= thresholds.fruit) return { key: "fruit", label: "结果" };
      if (safeScore >= thresholds.bloom) return { key: "bloom", label: "开花" };
      if (safeScore >= thresholds.sprout) return { key: "sprout", label: "发芽" };
      return { key: "soil", label: "整地" };
    }

    function getProgress(score, thresholds) {
      return Helpers.clamp(Math.round((Math.max(0, Number(score) || 0) / thresholds.mature) * 100), 0, 100);
    }

    function getNextTarget(score, thresholds) {
      const safeScore = Math.max(0, Number(score) || 0);
      if (safeScore < thresholds.sprout) return { label: "发芽", value: thresholds.sprout };
      if (safeScore < thresholds.bloom) return { label: "开花", value: thresholds.bloom };
      if (safeScore < thresholds.fruit) return { label: "结果", value: thresholds.fruit };
      if (safeScore < thresholds.mature) return { label: "成熟", value: thresholds.mature };
      return { label: "采摘", value: thresholds.mature };
    }

    function canHarvest(student, thresholds) {
      return Boolean(student.plantId) && Math.max(0, student.currentScore) >= thresholds.mature;
    }

    return {
      normalizeThresholds,
      getStage,
      getProgress,
      getNextTarget,
      canHarvest,
    };
  })();

  const Defaults = (() => {
    function createDefaultGroups() {
      return Catalogs.defaultGroupTemplates.map((group) => ({ ...group }));
    }

    function createDefaultStudents(groups) {
      return Catalogs.defaultStudentNames.map((name, index) => ({
        id: `student-${index + 1}`,
        name,
        avatar: Array.from(name)[0],
        groupId: groups[index % groups.length].id,
        plantId: null,
        currentScore: 0,
        totalPoints: 0,
        fruitCount: 0,
        isCustom: false,
      }));
    }

    function createState() {
      const groups = createDefaultGroups();
      return {
        students: createDefaultStudents(groups),
        groups,
        customPlants: [],
        customShopItems: [],
        removedShopItemIds: [],
        logs: [],
        shopHistory: [],
        groupWallets: groups.map((group) => ({
          groupId: group.id,
          fruitBalance: 0,
          totalHarvested: 0,
          spentFruits: 0,
        })),
        wallet: {
          fruitBalance: 0,
          totalHarvested: 0,
          spentFruits: 0,
        },
        settings: {
          thresholds: { sprout: 5, bloom: 10, fruit: 15, mature: 20 },
          theme: "meadow",
        },
        ui: {
          selectionMode: "single",
          selectedIds: [],
          activeModal: null,
          activeShopGroupId: groups[0] ? groups[0].id : null,
        },
      };
    }

    return {
      createDefaultGroups,
      createDefaultStudents,
      createState,
    };
  })();

  const DataStore = (() => {
    let state = Defaults.createState();

    function getAllPlantsFromState(nextState = state) {
      return [...Catalogs.defaultPlants, ...(Array.isArray(nextState.customPlants) ? nextState.customPlants : [])];
    }

    function getAllShopItemsFromState(nextState = state) {
      const removedIds = new Set(Array.isArray(nextState.removedShopItemIds) ? nextState.removedShopItemIds : []);
      return [...Catalogs.shopItems, ...(Array.isArray(nextState.customShopItems) ? nextState.customShopItems : [])]
        .filter((item) => !removedIds.has(item.id));
    }

    function getPlantMap(nextState = state) {
      return new Map(getAllPlantsFromState(nextState).map((plant) => [plant.id, plant]));
    }

    function getShopItemMap(nextState = state) {
      return new Map(getAllShopItemsFromState(nextState).map((item) => [item.id, item]));
    }

    function createEmptyGroupWallet(groupId) {
      return {
        groupId,
        fruitBalance: 0,
        totalHarvested: 0,
        spentFruits: 0,
      };
    }

    function summarizeWallets(groupWallets) {
      return (Array.isArray(groupWallets) ? groupWallets : []).reduce((summary, wallet) => ({
        fruitBalance: summary.fruitBalance + Helpers.toPositiveInt(wallet && wallet.fruitBalance, 0),
        totalHarvested: summary.totalHarvested + Helpers.toPositiveInt(wallet && wallet.totalHarvested, 0),
        spentFruits: summary.spentFruits + Helpers.toPositiveInt(wallet && wallet.spentFruits, 0),
      }), {
        fruitBalance: 0,
        totalHarvested: 0,
        spentFruits: 0,
      });
    }

    function normalizeCustomPlants(rawPlants) {
      if (!Array.isArray(rawPlants)) return [];

      const used = new Set(Catalogs.defaultPlants.map((plant) => plant.id));

      return rawPlants.reduce((list, rawPlant, index) => {
        const fallbackId = `custom-plant-${index + 1}`;
        const rawId = Helpers.normalizeText(rawPlant && rawPlant.id, fallbackId);
        const id = used.has(rawId) ? `${fallbackId}-${index}` : rawId;
        used.add(id);

        list.push({
          id,
          name: Helpers.normalizeText(rawPlant && rawPlant.name, `自定义植物${index + 1}`),
          emoji: Helpers.normalizeText(rawPlant && rawPlant.emoji, "🌱"),
          color: Helpers.isHexColor(rawPlant && rawPlant.color) ? rawPlant.color : "#79b86b",
          soft: Helpers.isHexColor(rawPlant && rawPlant.soft) ? rawPlant.soft : "#e6f4df",
          note: Helpers.normalizeText(rawPlant && rawPlant.note, "自定义植物卡"),
          isCustom: true,
        });

        return list;
      }, []);
    }

    function normalizeCustomShopItems(rawItems) {
      if (!Array.isArray(rawItems)) return [];

      const used = new Set(Catalogs.shopItems.map((item) => item.id));

      return rawItems.reduce((list, rawItem, index) => {
        const fallbackId = `custom-shop-${index + 1}`;
        const rawId = Helpers.normalizeText(rawItem && rawItem.id, fallbackId);
        const id = used.has(rawId) ? `${fallbackId}-${index}` : rawId;
        used.add(id);

        list.push({
          id,
          name: Helpers.normalizeText(rawItem && rawItem.name, `自定义奖励${index + 1}`),
          cost: Math.max(1, Helpers.toPositiveInt(rawItem && rawItem.cost, 1)),
          note: Helpers.normalizeText(rawItem && rawItem.note, "自定义商店货物"),
          isCustom: true,
        });

        return list;
      }, []);
    }

    function normalizeRemovedShopItemIds(rawItemIds) {
      if (!Array.isArray(rawItemIds)) return [];

      const defaultItemIds = new Set(Catalogs.shopItems.map((item) => item.id));
      const uniqueIds = new Set();

      rawItemIds.forEach((rawId) => {
        const itemId = Helpers.normalizeText(rawId);
        if (defaultItemIds.has(itemId)) {
          uniqueIds.add(itemId);
        }
      });

      return [...uniqueIds];
    }

    function normalizeGroups(rawGroups, plants) {
      const fallbackGroups = Defaults.createDefaultGroups();
      const source = Array.isArray(rawGroups) && rawGroups.length ? rawGroups : fallbackGroups;
      const plantIds = new Set(plants.map((plant) => plant.id));
      const used = new Set();

      return source.map((rawGroup, index) => {
        const fallback = fallbackGroups[index % fallbackGroups.length];
        const rawId = Helpers.normalizeText(rawGroup && rawGroup.id, `group-${index + 1}`);
        const id = used.has(rawId) ? `${rawId}-${index}` : rawId;
        used.add(id);
        const name = Helpers.normalizeText(rawGroup && rawGroup.name, fallback ? fallback.name : `第${index + 1}组`);

        return {
          id,
          name,
          badge: Helpers.pickAvatar(rawGroup && rawGroup.badge, name),
          plantId: plantIds.has(rawGroup && rawGroup.plantId) ? rawGroup.plantId : (fallback ? fallback.plantId : plants[0].id),
          isCustom: Boolean(rawGroup && rawGroup.isCustom) || !Catalogs.defaultGroupTemplates.some((group) => group.id === rawId),
        };
      });
    }

    function normalizeStudents(rawStudents, groups, plants) {
      const source = Array.isArray(rawStudents) && rawStudents.length ? rawStudents : Defaults.createDefaultStudents(groups);
      const groupIds = groups.map((group) => group.id);
      const plantIds = new Set(plants.map((plant) => plant.id));

      return source.map((rawStudent, index) => {
        const fallbackName = Catalogs.defaultStudentNames[index] || `同学${index + 1}`;
        const name = Helpers.normalizeText(rawStudent && rawStudent.name, fallbackName);

        return {
          id: Helpers.normalizeText(rawStudent && rawStudent.id, `student-${index + 1}`),
          name,
          avatar: Helpers.pickAvatar(rawStudent && rawStudent.avatar, name),
          groupId: groupIds.includes(rawStudent && rawStudent.groupId) ? rawStudent.groupId : groupIds[index % groupIds.length],
          plantId: plantIds.has(rawStudent && rawStudent.plantId) ? rawStudent.plantId : null,
          currentScore: Helpers.toPositiveInt(rawStudent && rawStudent.currentScore, 0),
          totalPoints: Helpers.toPositiveInt(rawStudent && rawStudent.totalPoints, 0),
          fruitCount: Helpers.toPositiveInt(rawStudent && rawStudent.fruitCount, 0),
          isCustom: Boolean(rawStudent && rawStudent.isCustom) || index >= Catalogs.defaultStudentNames.length,
        };
      });
    }

    function normalizeLogs(rawLogs) {
      if (!Array.isArray(rawLogs)) return [];

      return rawLogs.slice(0, 60).map((rawLog, index) => ({
        id: Helpers.normalizeText(rawLog && rawLog.id, `log-${index + 1}`),
        title: Helpers.normalizeText(rawLog && (rawLog.title || rawLog.studentName), "班级动态"),
        subtitle: Helpers.normalizeText(rawLog && (rawLog.subtitle || rawLog.ruleName), "操作记录"),
        deltaLabel: Helpers.normalizeText(
          rawLog && rawLog.deltaLabel,
          Number.isFinite(rawLog && rawLog.delta) ? `${rawLog.delta > 0 ? "+" : ""}${rawLog.delta}分` : ""
        ),
        tone: Helpers.normalizeText(
          rawLog && rawLog.tone,
          Number(rawLog && rawLog.delta) > 0 ? "positive" : Number(rawLog && rawLog.delta) < 0 ? "negative" : ""
        ),
        time: Helpers.normalizeText(rawLog && rawLog.time, new Date().toISOString()),
      }));
    }

    function normalizeShopHistory(rawHistory, groups) {
      if (!Array.isArray(rawHistory)) return [];

      const groupIds = new Set(groups.map((group) => group.id));
      const fallbackGroupId = groups[0] ? groups[0].id : null;

      return rawHistory.slice(0, 60).map((record, index) => ({
        id: Helpers.normalizeText(record && record.id, `shop-${index + 1}`),
        itemName: Helpers.normalizeText(record && record.itemName, "课堂奖励"),
        cost: Helpers.toPositiveInt(record && record.cost, 0),
        groupId: groupIds.has(record && record.groupId) ? record.groupId : fallbackGroupId,
        time: Helpers.normalizeText(record && record.time, new Date().toISOString()),
      }));
    }

    function normalizeWallet(rawWallet, students, shopHistory) {
      const harvestedFromStudents = students.reduce((sum, student) => sum + student.fruitCount, 0);
      const spentFromHistory = shopHistory.reduce((sum, record) => sum + record.cost, 0);
      const totalHarvested = Math.max(harvestedFromStudents, Helpers.toPositiveInt(rawWallet && rawWallet.totalHarvested, harvestedFromStudents));
      const spentFruits = Math.max(spentFromHistory, Helpers.toPositiveInt(rawWallet && rawWallet.spentFruits, spentFromHistory));
      const ledgerBalance = Math.max(0, totalHarvested - spentFruits);
      const storedBalance = Helpers.toPositiveInt(rawWallet && rawWallet.fruitBalance, ledgerBalance);

      return {
        fruitBalance: Math.min(storedBalance, ledgerBalance),
        totalHarvested,
        spentFruits,
      };
    }

    function normalizeGroupWallets(rawGroupWallets, groups, students, shopHistory, legacyWallet) {
      const groupIds = groups.map((group) => group.id);
      if (!groupIds.length) return [];

      const harvestedByGroup = new Map(groupIds.map((groupId) => [groupId, 0]));
      const spentByGroup = new Map(groupIds.map((groupId) => [groupId, 0]));

      students.forEach((student) => {
        if (harvestedByGroup.has(student.groupId)) {
          harvestedByGroup.set(student.groupId, harvestedByGroup.get(student.groupId) + student.fruitCount);
        }
      });

      shopHistory.forEach((record) => {
        if (spentByGroup.has(record.groupId)) {
          spentByGroup.set(record.groupId, spentByGroup.get(record.groupId) + record.cost);
        }
      });

      const totalHarvestedFromStudents = [...harvestedByGroup.values()].reduce((sum, value) => sum + value, 0);
      const totalSpentFromHistory = [...spentByGroup.values()].reduce((sum, value) => sum + value, 0);
      const extraHarvest = Math.max(0, legacyWallet.totalHarvested - totalHarvestedFromStudents);
      const extraSpent = Math.max(0, legacyWallet.spentFruits - totalSpentFromHistory);
      const rawWalletMap = new Map(
        Array.isArray(rawGroupWallets)
          ? rawGroupWallets
            .filter((wallet) => wallet && groupIds.includes(wallet.groupId))
            .map((wallet) => [wallet.groupId, wallet])
          : []
      );
      const fallbackGroupId = groupIds[0];

      return groupIds.map((groupId) => {
        const rawWallet = rawWalletMap.get(groupId);
        let totalHarvested = harvestedByGroup.get(groupId) || 0;
        let spentFruits = spentByGroup.get(groupId) || 0;

        if (groupId === fallbackGroupId) {
          totalHarvested += extraHarvest;
          spentFruits += extraSpent;
        }

        totalHarvested = Math.max(totalHarvested, Helpers.toPositiveInt(rawWallet && rawWallet.totalHarvested, totalHarvested));
        spentFruits = Math.max(spentFruits, Helpers.toPositiveInt(rawWallet && rawWallet.spentFruits, spentFruits));

        const ledgerBalance = Math.max(0, totalHarvested - spentFruits);
        const storedBalance = Helpers.toPositiveInt(rawWallet && rawWallet.fruitBalance, ledgerBalance);

        return {
          groupId,
          fruitBalance: Math.min(storedBalance, ledgerBalance),
          totalHarvested,
          spentFruits,
        };
      });
    }

    function normalizeUi(rawUi, students, groups) {
      const validIds = new Set(students.map((student) => student.id));
      const validGroupIds = new Set(groups.map((group) => group.id));
      const selectionMode = rawUi && rawUi.selectionMode === "multi" ? "multi" : "single";
      let selectedIds = Array.isArray(rawUi && rawUi.selectedIds) ? rawUi.selectedIds.filter((id) => validIds.has(id)) : [];

      if (selectionMode === "single" && selectedIds.length > 1) {
        selectedIds = selectedIds.slice(0, 1);
      }

      return {
        selectionMode,
        selectedIds,
        activeModal: null,
        activeShopGroupId: validGroupIds.has(rawUi && rawUi.activeShopGroupId)
          ? rawUi.activeShopGroupId
          : (groups[0] ? groups[0].id : null),
      };
    }

    function normalizeState(rawState) {
      const customPlants = normalizeCustomPlants(rawState && rawState.customPlants);
      const customShopItems = normalizeCustomShopItems(rawState && rawState.customShopItems);
      const removedShopItemIds = normalizeRemovedShopItemIds(rawState && rawState.removedShopItemIds);
      const plants = [...Catalogs.defaultPlants, ...customPlants];
      const groups = normalizeGroups(rawState && rawState.groups, plants);
      const students = normalizeStudents(rawState && rawState.students, groups, plants);
      const shopHistory = normalizeShopHistory(rawState && rawState.shopHistory, groups);
      const legacyWallet = normalizeWallet(rawState && rawState.wallet, students, shopHistory);
      const groupWallets = normalizeGroupWallets(rawState && rawState.groupWallets, groups, students, shopHistory, legacyWallet);

      return {
        students,
        groups,
        customPlants,
        customShopItems,
        removedShopItemIds,
        logs: normalizeLogs(rawState && rawState.logs),
        shopHistory,
        groupWallets,
        wallet: summarizeWallets(groupWallets),
        settings: {
          thresholds: GrowthService.normalizeThresholds(rawState && rawState.settings && rawState.settings.thresholds),
          theme: Catalogs.themes.some((theme) => theme.id === rawState?.settings?.theme) ? rawState.settings.theme : "meadow",
        },
        ui: normalizeUi(rawState && rawState.ui, students, groups),
      };
    }

    function persist() {
      StorageService.save({
        ...state,
        ui: {
          ...state.ui,
          activeModal: null,
        },
      });
    }

    function addLog({ title, subtitle, deltaLabel = "", tone = "" }) {
      state.logs.unshift({
        id: Helpers.uid("log"),
        title,
        subtitle,
        deltaLabel,
        tone,
        time: new Date().toISOString(),
      });
      state.logs = state.logs.slice(0, 60);
    }

    function syncWalletTotals() {
      state.wallet = summarizeWallets(state.groupWallets);
    }

    function init() {
      state = normalizeState(StorageService.load());
      persist();
    }

    function getState() {
      return state;
    }

    function getAllPlants() {
      return getAllPlantsFromState();
    }

    function getAllShopItems() {
      return getAllShopItemsFromState();
    }

    function getPlantById(plantId) {
      return getPlantMap().get(plantId) || null;
    }

    function getShopItemById(itemId) {
      return getShopItemMap().get(itemId) || null;
    }

    function getGroupWallet(groupId) {
      return state.groupWallets.find((wallet) => wallet.groupId === groupId) || null;
    }

    function ensureGroupWallet(groupId) {
      let wallet = getGroupWallet(groupId);
      if (!wallet) {
        wallet = createEmptyGroupWallet(groupId);
        state.groupWallets.push(wallet);
        syncWalletTotals();
      }
      return wallet;
    }

    function getGroupById(groupId) {
      return state.groups.find((group) => group.id === groupId) || null;
    }

    function getStudentById(studentId) {
      return state.students.find((student) => student.id === studentId) || null;
    }

    function getSelectedStudents() {
      return state.students.filter((student) => state.ui.selectedIds.includes(student.id));
    }

    function getGroupMembers(groupId) {
      return state.students.filter((student) => student.groupId === groupId);
    }

    function getGroupSummary(groupId) {
      const group = getGroupById(groupId);
      const members = getGroupMembers(groupId);
      const thresholds = state.settings.thresholds;
      const groupWallet = ensureGroupWallet(groupId);
      const totalPoints = members.reduce((sum, student) => sum + student.totalPoints, 0);
      const totalCurrent = members.reduce((sum, student) => sum + student.currentScore, 0);
      const averageScore = members.length ? Number((totalCurrent / members.length).toFixed(1)) : 0;
      const stage = GrowthService.getStage(averageScore, thresholds);
      const progress = GrowthService.getProgress(averageScore, thresholds);
      const nextTarget = GrowthService.getNextTarget(averageScore, thresholds);

      return {
        group,
        members,
        memberCount: members.length,
        totalPoints,
        totalCurrent,
        fruitBalance: groupWallet.fruitBalance,
        totalHarvested: groupWallet.totalHarvested,
        spentFruits: groupWallet.spentFruits,
        averageScore,
        stage,
        progress,
        nextText: stage.key === "mature"
          ? "小组植物已成熟，可以继续保持高分表现。"
          : members.length
            ? `平均再增加 ${Helpers.formatGap(nextTarget.value - averageScore)} 分即可${nextTarget.label}。`
            : "先把学生加入这个小组，植物才会开始成长。",
      };
    }

    function setSelectionMode(mode) {
      state.ui.selectionMode = mode === "multi" ? "multi" : "single";
      if (state.ui.selectionMode === "single" && state.ui.selectedIds.length > 1) {
        state.ui.selectedIds = state.ui.selectedIds.slice(0, 1);
      }
      persist();
    }

    function toggleStudent(studentId) {
      if (!getStudentById(studentId)) return;

      if (state.ui.selectionMode === "single") {
        state.ui.selectedIds = state.ui.selectedIds[0] === studentId ? [] : [studentId];
      } else if (state.ui.selectedIds.includes(studentId)) {
        state.ui.selectedIds = state.ui.selectedIds.filter((id) => id !== studentId);
      } else {
        state.ui.selectedIds = [...state.ui.selectedIds, studentId];
      }

      persist();
    }

    function clearSelection() {
      state.ui.selectedIds = [];
      persist();
    }

    function setActiveShopGroup(groupId) {
      if (!getGroupById(groupId)) return;
      state.ui.activeShopGroupId = groupId;
      persist();
    }

    function setActiveModal(name) {
      state.ui.activeModal = name;
    }

    function closeModal() {
      state.ui.activeModal = null;
    }

    function plantSelected(plantId) {
      const plant = getPlantById(plantId);
      const selected = getSelectedStudents();
      if (!plant || !selected.length) {
        return { ok: false, message: "请先选择学生，再播种植物。" };
      }

      selected.forEach((student) => {
        student.plantId = plant.id;
      });

      addLog({
        title: "种子仓库",
        subtitle: `为 ${selected.length} 名学生播种 ${plant.name}`,
      });

      persist();
      return { ok: true, message: `已为 ${selected.length} 名学生播种 ${plant.name}。` };
    }

    function applyRule(ruleId) {
      const rule = Catalogs.rules.find((item) => item.id === ruleId);
      const selected = getSelectedStudents();
      if (!rule || !selected.length) {
        return { ok: false, message: "请先选择学生，再应用积分规则。" };
      }

      selected.forEach((student) => {
        student.currentScore = Math.max(0, student.currentScore + rule.delta);
        student.totalPoints = Math.max(0, student.totalPoints + rule.delta);
        addLog({
          title: student.name,
          subtitle: rule.label,
          deltaLabel: `${rule.delta > 0 ? "+" : ""}${rule.delta}分`,
          tone: rule.delta > 0 ? "positive" : rule.delta < 0 ? "negative" : "",
        });
      });

      persist();
      return { ok: true, message: `已对 ${selected.length} 名学生应用规则：${rule.label}。` };
    }

    function harvest(studentId) {
      const student = getStudentById(studentId);
      if (!student || !GrowthService.canHarvest(student, state.settings.thresholds)) {
        return { ok: false, message: "该学生当前还不能采摘。" };
      }

      const plant = getPlantById(student.plantId);
      const group = getGroupById(student.groupId);
      const groupWallet = ensureGroupWallet(student.groupId);
      student.currentScore = 0;
      student.fruitCount += 1;
      groupWallet.fruitBalance += 1;
      groupWallet.totalHarvested += 1;
      syncWalletTotals();

      addLog({
        title: student.name,
        subtitle: `采摘${plant ? plant.name : "作物"} · ${group ? group.name : "未分组"}`,
        deltaLabel: "+1果实",
        tone: "positive",
      });

      persist();
      return { ok: true, message: "采摘成功。" };
    }

    function addStudent(payload) {
      const name = Helpers.normalizeText(payload.name);
      const group = getGroupById(payload.groupId);

      if (!name) {
        return { ok: false, message: "学生姓名不能为空。" };
      }

      if (!group) {
        return { ok: false, message: "请选择一个有效的小组。" };
      }

      const plant = payload.plantId ? getPlantById(payload.plantId) : null;

      state.students.push({
        id: Helpers.uid("student"),
        name,
        avatar: Helpers.pickAvatar(payload.avatar, name),
        groupId: group.id,
        plantId: plant ? plant.id : null,
        currentScore: 0,
        totalPoints: 0,
        fruitCount: 0,
        isCustom: true,
      });

      addLog({
        title: "自定义卡",
        subtitle: `添加学生卡：${name}`,
      });

      persist();
      return { ok: true, message: `已添加学生卡：${name}` };
    }

    function removeStudent(studentId) {
      const student = getStudentById(studentId);
      if (!student) {
        return { ok: false, message: "未找到要删除的学生。" };
      }

      if (state.students.length <= 1) {
        return { ok: false, message: "至少需要保留 1 名学生。" };
      }

      state.students = state.students.filter((item) => item.id !== studentId);
      state.ui.selectedIds = state.ui.selectedIds.filter((id) => id !== studentId);

      addLog({
        title: "自定义卡",
        subtitle: `删除学生：${student.name}`,
      });

      persist();
      return { ok: true, message: `已删除学生：${student.name}` };
    }

    function addPlant(payload) {
      const name = Helpers.normalizeText(payload.name);
      const emoji = Helpers.normalizeText(payload.emoji);

      if (!name) {
        return { ok: false, message: "植物名称不能为空。" };
      }

      if (!emoji) {
        return { ok: false, message: "请填写一个植物表情。" };
      }

      state.customPlants.push({
        id: Helpers.uid("plant"),
        name,
        emoji,
        color: Helpers.isHexColor(payload.color) ? payload.color : "#79b86b",
        soft: Helpers.isHexColor(payload.soft) ? payload.soft : "#e6f4df",
        note: Helpers.normalizeText(payload.note, "自定义植物卡"),
        isCustom: true,
      });

      addLog({
        title: "自定义卡",
        subtitle: `添加植物卡：${name}`,
      });

      persist();
      return { ok: true, message: `已添加植物卡：${name}` };
    }

    function addGroup(payload) {
      const name = Helpers.normalizeText(payload.name);
      const plant = getPlantById(payload.plantId);

      if (!name) {
        return { ok: false, message: "小组名称不能为空。" };
      }

      if (!plant) {
        return { ok: false, message: "请为小组选择一株植物。" };
      }

      state.groups.push({
        id: Helpers.uid("group"),
        name,
        badge: Helpers.pickAvatar(payload.badge, name),
        plantId: plant.id,
        isCustom: true,
      });
      state.groupWallets.push(createEmptyGroupWallet(state.groups[state.groups.length - 1].id));
      syncWalletTotals();

      addLog({
        title: "自定义卡",
        subtitle: `添加小组卡：${name}`,
      });

      persist();
      return { ok: true, message: `已添加小组卡：${name}` };
    }

    function removeGroup(groupId) {
      const group = getGroupById(groupId);
      if (!group) {
        return { ok: false, message: "未找到要删除的小组。" };
      }

      if (state.groups.length <= 1) {
        return { ok: false, message: "至少需要保留 1 个小组。" };
      }

      const fallbackGroup = state.groups.find((item) => item.id !== groupId);
      if (!fallbackGroup) {
        return { ok: false, message: "没有可转入的备用小组。" };
      }

      const affectedStudents = state.students.filter((student) => student.groupId === groupId);
      affectedStudents.forEach((student) => {
        student.groupId = fallbackGroup.id;
      });
      const removedWallet = ensureGroupWallet(groupId);
      const fallbackWallet = ensureGroupWallet(fallbackGroup.id);
      fallbackWallet.fruitBalance += removedWallet.fruitBalance;
      fallbackWallet.totalHarvested += removedWallet.totalHarvested;
      fallbackWallet.spentFruits += removedWallet.spentFruits;
      state.groupWallets = state.groupWallets.filter((wallet) => wallet.groupId !== groupId);
      state.shopHistory = state.shopHistory.map((record) => (
        record.groupId === groupId ? { ...record, groupId: fallbackGroup.id } : record
      ));
      state.groups = state.groups.filter((item) => item.id !== groupId);
      if (state.ui.activeShopGroupId === groupId) {
        state.ui.activeShopGroupId = fallbackGroup.id;
      }
      syncWalletTotals();

      addLog({
        title: "自定义卡",
        subtitle: `删除小组：${group.name}，${affectedStudents.length} 名学生转入 ${fallbackGroup.name}`,
      });

      persist();
      return {
        ok: true,
        message: `已删除小组：${group.name}${affectedStudents.length ? `，并将 ${affectedStudents.length} 名学生转入 ${fallbackGroup.name}` : ""}`,
      };
    }

    function addShopItem(payload) {
      const name = Helpers.normalizeText(payload.name);
      const note = Helpers.normalizeText(payload.note, "自定义商店货物");
      const cost = Number(payload.cost);

      if (!name) {
        return { ok: false, message: "货物名称不能为空。" };
      }

      if (!Number.isInteger(cost) || cost <= 0) {
        return { ok: false, message: "兑换果实必须填写大于 0 的整数。" };
      }

      state.customShopItems.push({
        id: Helpers.uid("shop-item"),
        name,
        cost,
        note,
        isCustom: true,
      });

      addLog({
        title: "果实商店",
        subtitle: `添加自定义货物：${name}`,
      });

      persist();
      return { ok: true, message: `已添加自定义货物：${name}` };
    }

    function removeShopItem(itemId) {
      const item = getShopItemById(itemId);
      if (!item) {
        return { ok: false, message: "未找到要删除的货物。" };
      }

      if (item.isCustom) {
        state.customShopItems = state.customShopItems.filter((shopItem) => shopItem.id !== itemId);
      } else if (!state.removedShopItemIds.includes(itemId)) {
        state.removedShopItemIds = [...state.removedShopItemIds, itemId];
      }

      addLog({
        title: "果实商店",
        subtitle: `删除商品：${item.name}`,
      });

      persist();
      return { ok: true, message: `已删除商品：${item.name}` };
    }

    function redeemShopItem(itemId, groupId = state.ui.activeShopGroupId) {
      const item = getShopItemById(itemId);
      const group = getGroupById(groupId);
      const groupWallet = group ? ensureGroupWallet(group.id) : null;
      if (!item) {
        return { ok: false, message: "未找到要兑换的奖励。" };
      }

      if (!group || !groupWallet) {
        return { ok: false, message: "请先选择一个小组，再进行兑换。" };
      }

      if (groupWallet.fruitBalance < item.cost) {
        return { ok: false, message: "可用果实不足，暂时不能兑换这个奖励。" };
      }

      groupWallet.fruitBalance -= item.cost;
      groupWallet.spentFruits += item.cost;
      syncWalletTotals();
      state.shopHistory.unshift({
        id: Helpers.uid("shop"),
        itemName: item.name,
        cost: item.cost,
        groupId: group.id,
        time: new Date().toISOString(),
      });
      state.shopHistory = state.shopHistory.slice(0, 60);

      addLog({
        title: "果实商店",
        subtitle: `${group.name} 兑换 ${item.name}`,
        deltaLabel: `-${item.cost}果实`,
        tone: "negative",
      });

      persist();
      return { ok: true, message: `已兑换：${item.name}` };
    }

    function updateThresholds(nextThresholds) {
      const thresholds = GrowthService.normalizeThresholds(nextThresholds);
      const raw = {
        sprout: Number(nextThresholds.sprout),
        bloom: Number(nextThresholds.bloom),
        fruit: Number(nextThresholds.fruit),
        mature: Number(nextThresholds.mature),
      };

      const valid =
        Number.isInteger(raw.sprout) &&
        Number.isInteger(raw.bloom) &&
        Number.isInteger(raw.fruit) &&
        Number.isInteger(raw.mature) &&
        raw.sprout > 0 &&
        raw.sprout < raw.bloom &&
        raw.bloom < raw.fruit &&
        raw.fruit < raw.mature;

      if (!valid) {
        return { ok: false, message: "门槛必须是递增的正整数，例如 5 / 10 / 15 / 20。" };
      }

      state.settings.thresholds = thresholds;
      addLog({
        title: "系统设置",
        subtitle: `更新成长门槛：${thresholds.sprout}/${thresholds.bloom}/${thresholds.fruit}/${thresholds.mature}`,
      });
      persist();
      return { ok: true, message: "成长门槛已保存。" };
    }

    function setTheme(themeId) {
      const theme = Catalogs.themes.find((item) => item.id === themeId);
      if (!theme) {
        return { ok: false, message: "未找到这个主题。" };
      }

      state.settings.theme = theme.id;
      persist();
      return { ok: true, message: `已切换主题：${theme.label}。` };
    }

    function resetAll() {
      state = Defaults.createState();
      StorageService.clear();
      persist();
    }

    return {
      init,
      getState,
      getAllPlants,
      getAllShopItems,
      getPlantById,
      getShopItemById,
      getGroupById,
      getGroupWallet,
      getStudentById,
      getSelectedStudents,
      getGroupMembers,
      getGroupSummary,
      setSelectionMode,
      toggleStudent,
      clearSelection,
      setActiveShopGroup,
      setActiveModal,
      closeModal,
      plantSelected,
      applyRule,
      harvest,
      addStudent,
      removeStudent,
      addPlant,
      addGroup,
      removeGroup,
      addShopItem,
      removeShopItem,
      redeemShopItem,
      updateThresholds,
      setTheme,
      resetAll,
    };
  })();

  return {
    Catalogs,
    Helpers,
    GrowthService,
    DataStore,
  };
})();
