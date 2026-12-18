// ==UserScript==
// @name         Poke'Catch 观星
// @namespace    local.pokecatch.guanxing
// @version      2.96
// @updateURL    https://raw.githubusercontent.com/ARIA0514/pokecatch-guanxing/main/pokecatch-guanxing.user.js
// @downloadURL  https://raw.githubusercontent.com/ARIA0514/pokecatch-guanxing/main/pokecatch-guanxing.user.js
// @description  Mega 石条件与预计次数、地下探险方案与战利品预览、野生闪光预测、刺刺耳皮丘预测、蛋闪预测、彩虹方块糖果预测、当日团体战读取、团战配队与战斗模拟、糖果工厂队伍优化、宝可方块首领模拟
// @match        https://pokecatch-online.app/*
// @match        https://*.pokecatch-online.app/*
// @match        https://pokecatch-online.pages.dev/*
// @match        https://*.pokecatch-online.pages.dev/*
// @match        https://pokecatch-online.netlify.app/*
// @match        https://*.pokecatch-online.netlify.app/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  // 让同文件后段嵌入的糖果工厂脚本以标签页形式挂载，而不是再生成悬浮面板。
  var ITEM_CN = {
    'rare-candy': '神奇糖果', 'exp-candy-s': '经验糖果S', 'exp-candy-m': '经验糖果M',
    'exp-candy-xl': '经验糖果XL', 'exp-candy-big': '经验糖果大',
    'enigma-berry': '谜之果', 'starf-berry': '星桃果', 'lansat-berry': '兰萨果', 'nanab-berry': '蕉香果',
    'bluk-berry': '墨莓果', 'pinap-berry': '凤梨果', 'cheri-berry': '樱子果',
    'golden-razz-berry': '金色蔓莓果', 'electirizer': '电击增幅器', 'magmarizer': '熔岩增幅器',
    'protector': '护具', 'dawn-stone': '觉醒之石', 'moon-stone': '月之石', 'ice-stone': '冰之石',
    'razor-claw': '锋利之爪', 'reaper-cloth': '灵界之布', 'dragon-scale': '龙之鳞片',
    'deep-sea-scale': '深海鳞片', 'deep-sea-tooth': '深海之牙', 'dubious-disc': '可疑光盘',
    'metal-coat': '金属膜', 'kings-rock': '王者之证', 'up-grade': '升级数据',
    'oval-stone': '浑圆之石', 'shiny-stone': '光之石', 'dusk-stone': '暗之石',
    'sun-stone': '日之石', 'fire-stone': '火之石', 'water-stone': '水之石',
    'thunder-stone': '雷之石', 'leaf-stone': '叶之石', 'link-cable': '连接线',
    'prism-scale': '美丽鳞片', 'sachet': '香袋', 'whipped-dream': '泡沫奶油'
  };
  try { localStorage.removeItem('pclt-fsafari-cache'); } catch (e) { }
  var FOSSIL_CN = {
    140: '菊石兽', 142: '化石翼龙', 138: '菊石兽', 139: '多刺菊石兽',
    345: '触手百合', 346: '摇篮百合', 347: '太古羽虫', 348: '太古盔甲',
    408: '头盖龙', 409: '战槌龙', 410: '盾甲龙', 411: '护城龙',
    564: '原盖海龟', 565: '肋骨海龟', 566: '始祖小鸟', 567: '始祖大鸟',
    696: '宝宝暴龙', 697: '怪颚龙', 698: '冰雪龙', 699: '冰雪巨龙'
  };
  var GEODE_CN = ['普通晶洞', '少见晶洞', '稀有晶洞', '传说晶洞', '至高晶洞'];
  var tabName = 'mega';
  var groupName = 'predict';
  var lastGroupTab = { predict: 'mega', team: 'super' };
  var slotIdx = 0;
  var UNDER_OPT = { busy: false, busyBay: -1, start: 1, progress: '', objective: 'floors', result: null, resultBay: -1, resultObjective: '', results: {}, error: '', errorBay: -1, applying: false, applyError: '', applyNotice: '' };
  var UG_THEME_CN = { volcanic: '火山', crystal: '水晶', flooded: '水淹', dark: '暗黑', ancient: '远古', galleries: '坑道' };
  var VERSION = '2.96';
  var CHANGELOG = [
    '本脚本为非官方工具，出于个人兴趣制作并免费分享。',
    '使用中遇到问题，欢迎在 B 站私信「云潭影」。',
    '@@DATA_CHECK@@',
    '',
    '【2.95 更新说明】', '1.新增循环章节功能。', '2.优化了部分Mega 石的提醒。', '3.Mega 石计数现在会随进度自动刷新了。', '4.修复部分已知BUG。', '5.地下通道模拟现在需要手动选择起始层数了，推荐队伍及预测会更接近实际结果。', '6.去除团战模拟页面的超级团体战提醒，以游戏为准。', '7.当进入传说/团战BOSS队伍编辑界面时，团战模拟页面会自动填入当前BOSS和难度。', '',
    '【2.85 更新说明】',
    '1.修复部分已知BUG。',
    '2.调整优化了UI。',
    '3.新增团战模拟功能（测试中）。',
    '',
    '【2.72 更新说明】',
    '1. 地下探险、团战配队、糖果工厂、宝可方块首领统一按游戏规则配队：同一种宝可梦的多个形态不会同时推荐（如雷电云与雷电云·灵兽形态），普通/异色与传说宝可梦等限制与游戏一致。',
    '2. 地下探险修复会推荐多只超级进化（含原始回归等 Mega 形态）的问题，现在每队最多一只，并遵守游戏中的不可同队组合。',
    '3. Mega 石算法已全部对齐游戏 v0.6.252。',
    '',
    '【2.6.8 更新说明】',
    '1. 调整优化了UI。',
    '2. 现在脚本面板的背景色会随游戏改变了。',
    '3. 同步游戏 Mega Boss 异色保底起点，三种地下特殊石连续未出时会提升概率，最高到 100%。',
    '4. 删除预测朋友狩猎功能',
    '5. 新增查看当日团体战功能，读取后显示当日首抽和重抽结果。',
    '',
    '【2.6.5 更新说明】',
    '1. 新增蛋闪预测功能，可预测寄养屋现有蛋及后续闪光蛋。',
    '2. 优化界面显示与移动端操作体验。',
    '3. 新增地下探险推荐方案与一键上阵，支持最高层数/战利品价值模拟（测试中）。'
  ].join('\n');
  var SAVE_KEY = 'gachamon-save-v1';
  var UPDATE_URL = 'https://raw.githubusercontent.com/ARIA0514/pokecatch-guanxing/main/pokecatch-guanxing.user.js';
  var SEEDNUM = [24348, 41597, 15337, 49222];
  // ============ 数据 ============
  // 无固定地点的石头：按图鉴遭遇点列出所有可刷地区
  var DROP_ENCOUNTERS = {
    houndoominite: [
      { region: 'sinnoh', chapter: 52, label: '神奥·湿地徽章' }
    ],
    tyranitarite: [
      { region: 'johto', chapter: 30, label: '城都·白银山' },
      { region: 'unova', chapter: 83, label: '合众·15号道路' },
      { region: 'kalos', chapter: 94, label: '卡洛斯·18号道路' }
    ],
    mawilite: [
      { region: 'hoenn', chapter: 42, label: '丰缘·冠军之路' },
      { region: 'hoenn', chapter: 32, label: '丰缘·石之洞窟' },
      { region: 'hoenn', chapter: 41, label: '丰缘·觉醒祠堂' }
    ]
  };
  var MEGA_KEYS = ['venusaurite', 'charizardite-x', 'charizardite-y', 'blastoisinite',
    'beedrillite', 'pidgeotite', 'alakazite', 'slowbronite', 'gengarite', 'kangaskhanite',
    'pinsirite', 'gyaradosite', 'aerodactylite', 'ampharosite', 'steelixite', 'scizorite',
    'heracronite', 'houndoominite', 'tyranitarite', 'sceptilite', 'blazikenite', 'swampertite',
    'gardevoirite', 'sablenite', 'mawilite', 'aggronite', 'medichamite', 'manectite',
    'sharpedonite', 'cameruptite', 'altarianite', 'banettite', 'absolite', 'glalitite',
    'salamencite', 'metagrossite', 'lopunnite', 'garchompite', 'lucarionite', 'abomasite',
    'galladite', 'audinite'];
  var DROPS = [
    { gem: "venusaurite", fam: [1, 2, 3], rate: .01, at: ["kanto:Forêt de Jade"] },
    { gem: ["charizardite-x", "charizardite-y"], tag: "charizardite", fam: [4, 5, 6], rate: .01, when: "night", at: ["kanto:Route 3", "kanto:Route 9"] },
    { gem: "blastoisinite", fam: [7, 8, 9], rate: .01, when: "rain", at: ["kanto:Route 1", "kanto:Pont Pépite"] },
    { gem: "beedrillite", fam: [13, 14, 15], rate: .01, when: "day", at: ["kanto:Forêt de Jade"] },
    { gem: "pinsirite", fam: [127], rate: .03, when: "day", at: ["johto:Parc Naturel", "Parc Safari"] },
    { gem: "scizorite", fam: [123, 212], rate: .03, when: "day", at: ["johto:Parc Naturel"] },
    { gem: "heracronite", fam: [214], rate: .03, when: "day", at: ["johto:Route 33", "johto:Route 42"] },
    { gem: "houndoominite", fam: [228, 229], rate: .015, when: "night" },
    { gem: "tyranitarite", fam: [246, 247, 248], rate: .03 },
    { gem: "sceptilite", fam: [252, 253, 254], rate: .01, at: ["hoenn:Route 101", "hoenn:Route 119"] },
    { gem: "blazikenite", fam: [255, 256, 257], rate: .01, when: "night", at: ["hoenn:Routes 102-103"] },
    { gem: "swampertite", fam: [258, 259, 260], rate: .01, when: "rain", at: ["hoenn:Route 104"] },
    { gem: "mawilite", fam: [303], rate: .03 },
    { gem: "aggronite", fam: [304, 305, 306], rate: .01, at: ["hoenn:Grotte Granite"] },
    { gem: "lopunnite", fam: [427, 428], rate: .01, at: ["sinnoh:Square Paisible", "sinnoh:Pré de Floraville"] }
  ];
  var SPOTS = [
    { gem: "gengarite", at: "kanto:Tour Pokémon", team: [94] },
    { gem: "ampharosite", at: "johto:Phare d'Oliville", team: [181] },
    { gem: "medichamite", at: "hoenn:Sommet du Mont Mémoria", when: "fog", team: [308] },
    { gem: "cameruptite", at: "hoenn:Route 112", when: "sun", team: [323] },
    { gem: "banettite", at: "hoenn:Sommet du Mont Mémoria", when: "night", team: [354] },
    { gem: "galladite", at: "sinnoh:Route 209", team: [475, 282] }
  ];
  var BOSSES = [
    { key: "slowbronite", reg: "kanto", chapter: "Badge Âme", at: ["Route 12-13"], when: "rain" },
    { key: "gyaradosite", reg: "johto", chapter: "Lac Colère", at: ["Lac Colère"], when: "storm" },
    { key: "absolite", reg: "hoenn", chapter: "Badge Plume", at: ["Route 120"], when: "storm" },
    { key: "abomasite", reg: "sinnoh", chapter: "Badge Glaçon", at: ["Route 216", "Route 217"], when: "blizzard" },
    { key: "pidgeotite", reg: "kanto", chapter: "Badge Roche", at: ["Route 1", "Route 2"], when: "gale" },
    { key: "manectite", reg: "hoenn", chapter: "Badge Dynamo", at: ["Route 110"], when: "storm" },
    { key: "altarianite", reg: "hoenn", chapter: "Mont Chimnée", at: ["Route 114"], when: "gale" },
    { key: "glalitite", reg: "hoenn", chapter: "Mont Mémoria", at: ["Sommet du Mont Mémoria"], when: "snow" },
    { key: "sharpedonite", reg: "hoenn", chapter: "Badge Esprit", at: ["Route 124"], when: "rain" },
    { key: "lucarionite", reg: "kalos", chapter: "Badge Végétal", at: ["Tour Maîtrise"], shiny: true, gem: 1 }
  ];
  var SPECIALS = [
    { key: 'aerodactylite', short: '至高晶洞 10%', cond: '地下探险挖到「至高晶洞」时 10% 开出，连续未出后概率递增（最高 100%）' },
    { key: 'steelixite', short: '至高晶洞 10%', cond: '地下探险挖到「至高晶洞」时 10% 开出，连续未出后概率递增（最高 100%）' },
    { key: 'sablenite', short: '至高晶洞 10%', cond: '地下探险挖到「至高晶洞」时 10% 开出，连续未出后概率递增（最高 100%）' },
    { key: 'gardevoirite', short: '沙奈朵 阶5', cond: '沙奈朵 阶5（Rank 5）达标奖励' },
    { key: 'salamencite', short: '暴飞龙 阶5', cond: '暴飞龙 阶5（Rank 5）达标奖励' },
    { key: 'garchompite', short: '烈咬陆鲨 阶5', cond: '烈咬陆鲨 阶5（Rank 5）达标奖励' },
    { key: 'metagrossite', short: '对战塔 165 层', cond: '对战塔 165 层（异色版 200 层）' },
    { key: 'kangaskhanite', short: '孵化袋兽蛋', cond: '寄养屋孵出袋兽蛋：普通袋兽给普通石，异色袋兽给异色石' },
    { key: 'audinite', short: '差不多娃娃寄养', cond: '寄养屋放「差不多娃娃」，每孵 1 颗蛋 +1（普通/异色分开计，各上限 25）' },
  { key: 'alakazite', short: '推币机', cond: '推币机超级槽：每 3300 次计数出现一枚；首枚 10% 直接出异色，已有普通版则下一枚必出异色' }
  ];
  var NAMES = {
    venusaurite: "妙蛙花", "charizardite-x": "喷火龙X", "charizardite-y": "喷火龙Y",
    blastoisinite: "水箭龟", beedrillite: "大针蜂", pinsirite: "凯罗斯",
    scizorite: "巨钳螳螂", heracronite: "赫拉克罗斯", houndoominite: "黑鲁加",
    tyranitarite: "班基拉斯", sceptilite: "蜥蜴王", blazikenite: "火焰鸡",
    swampertite: "巨沼怪", mawilite: "大嘴娃", aggronite: "波士可多拉",
    lopunnite: "长耳兔", gengarite: "耿鬼", ampharosite: "电龙",
    medichamite: "恰雷姆", cameruptite: "喷火驼", banettite: "诅咒娃娃",
    galladite: "艾路雷朵", slowbronite: "呆壳兽", gyaradosite: "暴鲤龙",
    absolite: "阿勃梭鲁", abomasite: "暴雪王", pidgeotite: "大比鸟",
    manectite: "雷电兽", altarianite: "七夕青鸟", glalitite: "冰鬼护",
    sharpedonite: "巨牙鲨", lucarionite: "路卡利欧",
    alakazite: "胡地", kangaskhanite: "袋兽", gardevoirite: "沙奈朵",
    salamencite: "暴飞龙", garchompite: "烈咬陆鲨", metagrossite: "巨金怪",
    audinite: "差不多娃娃", aerodactylite: "化石翼龙", steelixite: "大钢蛇",
    sablenite: "勾魂眼"
  };
  var WEATHER_CN = { night: "夜晚", day: "白天", rain: "下雨", storm: "暴风雨", sun: "晴天", fog: "雾", snow: "雪", blizzard: "暴风雪", gale: "强风" };
  var PLACE_CN = {
    "Forêt de Jade": "常磐森林", "Route 1": "1号道路", "Route 2": "2号道路",
    "Route 3": "3号道路", "Route 9": "9号道路", "Route 12-13": "12/13号道路",
    "Pont Pépite": "金黄大桥", "Tour Pokémon": "宝可梦塔",
    "Parc Naturel": "自然公园", "Parc Safari": "狩猎区", "Route 33": "33号道路",
    "Route 42": "42号道路", "Lac Colère": "愤怒之湖", "Phare d'Oliville": "浅葱灯塔",
    "Route 101": "101号道路", "Route 104": "104号道路", "Route 110": "110号道路",
    "Route 112": "112号道路", "Route 114": "114号道路", "Route 119": "119号道路",
    "Route 120": "120号道路", "Route 124": "124号道路", "Routes 102-103": "102/103号道路",
    "Grotte Granite": "岩石洞窟", "Sommet du Mont Mémoria": "送神山顶",
    "Square Paisible": "静谧广场", "Pré de Floraville": "花苑花田",
    "Route 209": "209号道路", "Route 216": "216号道路", "Route 217": "217号道路",
    "Tour Maîtrise": "精炼塔", "Parc Safari": "狩猎地带"
  };
  var POKE_CN = { 94: "耿鬼", 181: "电龙", 308: "恰雷姆", 323: "喷火驼", 354: "诅咒娃娃", 475: "艾路雷朵", 282: "沙奈朵" };
  var MEGA_ID = {70031:'venusaurite',70061:'charizardite-x',70062:'charizardite-y',70091:'blastoisinite',70151:'beedrillite',70181:'pidgeotite',70651:'alakazite',70801:'slowbronite',70941:'gengarite',71151:'kangaskhanite',71271:'pinsirite',71301:'gyaradosite',71421:'aerodactylite',71811:'ampharosite',72081:'steelixite',72121:'scizorite',72141:'heracronite',72291:'houndoominite',72481:'tyranitarite',72541:'sceptilite',72571:'blazikenite',72601:'swampertite',72821:'gardevoirite',73021:'sablenite',73031:'mawilite',73061:'aggronite',73081:'medichamite',73101:'manectite',73191:'sharpedonite',73231:'cameruptite',73341:'altarianite',73541:'banettite',73591:'absolite',73621:'glalitite',73731:'salamencite',73761:'metagrossite',74281:'lopunnite',74451:'garchompite',74481:'lucarionite',74601:'abomasite',74751:'galladite',75311:'audinite'};
  var BOSS_CN = {
    71501: '超级超梦X', 71502: '超级超梦Y', 73801: '超级拉帝亚斯', 73811: '超级拉帝欧斯',
    73821: '原始盖欧卡', 73831: '原始固拉多', 73841: '超级烈空坐', 77191: '超级蒂安希'
  }; window.__pcltBossCn = BOSS_CN;
  var MON_CN = ["妙蛙种子","妙蛙草","妙蛙花","小火龙","火恐龙","喷火龙","杰尼龟","卡咪龟","水箭龟","绿毛虫","铁甲蛹","巴大蝶","独角虫","铁壳蛹","大针蜂","波波","比比鸟","大比鸟","小拉达","拉达","烈雀","大嘴雀","阿柏蛇","阿柏怪","皮卡丘","雷丘","穿山鼠","穿山王","尼多兰","尼多娜","尼多后","尼多朗","尼多力诺","尼多王","皮皮","皮可西","六尾","九尾","胖丁","胖可丁","超音蝠","大嘴蝠","走路草","臭臭花","霸王花","派拉斯","派拉斯特","毛球","摩鲁蛾","地鼠","三地鼠","喵喵","猫老大","可达鸭","哥达鸭","猴怪","火爆猴","卡蒂狗","风速狗","蚊香蝌蚪","蚊香君","蚊香泳士","凯西","勇基拉","胡地","腕力","豪力","怪力","喇叭芽","口呆花","大食花","玛瑙水母","毒刺水母","小拳石","隆隆石","隆隆岩","小火马","烈焰马","呆呆兽","呆壳兽","小磁怪","三合一磁怪","大葱鸭","嘟嘟","嘟嘟利","小海狮","白海狮","臭泥","臭臭泥","大舌贝","刺甲贝","鬼斯","鬼斯通","耿鬼","大岩蛇","催眠貘","引梦貘人","大钳蟹","巨钳蟹","霹雳电球","顽皮雷弹","蛋蛋","椰蛋树","卡拉卡拉","嘎啦嘎啦","飞腿郎","快拳郎","大舌头","瓦斯弹","双弹瓦斯","独角犀牛","钻角犀兽","吉利蛋","蔓藤怪","袋兽","墨海马","海刺龙","角金鱼","金鱼王","海星星","宝石海星","魔墙人偶","飞天螳螂","迷唇姐","电击兽","鸭嘴火兽","凯罗斯","肯泰罗","鲤鱼王","暴鲤龙","拉普拉斯","百变怪","伊布","水伊布","雷伊布","火伊布","多边兽","菊石兽","多刺菊石兽","化石盔","镰刀盔","化石翼龙","卡比兽","急冻鸟","闪电鸟","火焰鸟","迷你龙","哈克龙","快龙","超梦","梦幻","菊草叶","月桂叶","大菊花","火球鼠","火岩鼠","火暴兽","小锯鳄","蓝鳄","大力鳄","尾立","大尾立","咕咕","猫头夜鹰","芭瓢虫","安瓢虫","线球","阿利多斯","叉字蝠","灯笼鱼","电灯怪","皮丘","皮宝宝","宝宝丁","波克比","波克基古","天然雀","天然鸟","咩利羊","绵绵","电龙","美丽花","玛力露","玛力露丽","树才怪","蚊香蛙皇","毽子草","毽子花","毽子绵","长尾怪手","向日种子","向日花怪","阳阳玛","乌波","沼王","太阳精灵","月精灵","黑暗鸦","河马王","梦妖","未知图腾","果然翁","麒麟奇","榛果球","佛烈托斯","土龙弟弟","天蝎","大钢蛇","布卢","布卢皇","千针鱼","巨钳螳螂","壶壶","赫拉克罗斯","狃拉","熊宝宝","圈圈熊","熔岩虫","熔岩蜗牛","小山猪","长毛猪","太阳珊瑚","铁炮鱼","章鱼桶","信使鸟","巨翅飞鱼","盔甲鸟","戴鲁比","黑鲁加","刺龙王","小小象","顿甲","3D龙II","惊角鹿","图图犬","巴尔郎","柯波朗","迷唇娃","电击怪","小鸭嘴龙","大奶罐","幸福蛋","雷公","炎帝","水君","由基拉","沙基拉","班吉拉","洛奇亚","凤王","雪拉比","木守宫","森林蜥蜴","蜥蜴王","火稚鸡","力壮鸡","火焰鸡","水跃鱼","沼跃鱼","巨沼怪","土狼犬","大狼犬","蛇纹熊","直冲熊","刺尾虫","甲壳蛹","狩猎凤蝶","盾甲茧","毒粉蝶","莲叶童子","莲帽小童","乐天河童","橡实果","长鼻叶","狡猾天狗","傲骨燕","大王燕","长翅鸥","大嘴鸥","拉鲁拉丝","奇鲁莉安","沙奈朵","溜溜糖球","雨翅蛾","蘑蘑菇","斗笠菇","懒人翁","过动猿","请假王","土居忍士","铁面忍者","脱壳忍者","咕妞妞","吼爆弹","爆音怪","幕下力士","铁掌力士","露力丽","朝北鼻","向尾喵","优雅猫","勾魂眼","大嘴娃","可可多拉","可多拉","波士可多拉","玛沙那","恰雷姆","落雷兽","雷电兽","正电拍拍","负电拍拍","电萤虫","甜甜萤","毒蔷薇","溶食兽","吞食兽","利牙鱼","巨牙鲨","吼吼鲸","吼鲸王","呆火驼","喷火驼","煤炭龟","跳跳猪","噗噗猪","晃晃斑","大颚蚁","超音波幼虫","沙漠蜻蜓","沙漠奈亚","梦歌奈亚","青绵鸟","七夕青鸟","猫鼬斩","饭匙蛇","月石","太阳岩","泥泥鳅","鲶鱼王","龙虾小兵","铁螯龙虾","天秤偶","念力土偶","触手百合","摇篮百合","太古羽虫","太古盔甲","笨笨鱼","美纳斯","漂浮泡泡","变隐龙","怨影娃娃","诅咒娃娃","夜骷颅","夜巨人","热带龙","风铃铃","阿勃梭鲁","小果然","雪童子","冰鬼护","海豹球","海魔狮","帝牙海狮","珍珠贝","猎斑鱼","樱花鱼","古空棘鱼","爱心鱼","宝贝龙","甲壳龙","暴飞龙","铁哑铃","金属怪","巨金怪","雷吉洛克","雷吉艾斯","雷吉斯奇鲁","拉帝亚斯","拉帝欧斯","盖欧卡","固拉多","烈空坐","基拉祈","代欧奇希斯","草苗龟","树林龟","土台龟","小火焰猴","猛火猴","烈焰猴","波加曼","波皇子","帝王拿波","姆克儿","姆克鸟","姆克鹰","大牙狸","大尾狸","圆法师","音箱蟀","小猫怪","勒克猫","伦琴猫","含羞苞","罗丝雷朵","头盖龙","战槌龙","盾甲龙","护城龙","结草儿","结草贵妇","绅士蛾","三蜜蜂","蜂后","帕奇利兹","泳气鼬","浮潜鼬","樱花宝","樱花儿","无壳海牛","海牛兽","双尾怪手","飘飘球","附和气球","卷卷耳","长耳兔","梦妖魔","乌鸦头头","魅力喵","东施喵","铃铛响","臭鼬噗","坦克臭鼬","铜镜怪","青铜钟","爱哭树","魔尼尼","好运蛋","聒噪鸟","花岩怪","圆陆鲨","尖牙陆鲨","烈咬陆鲨","小卡比兽","利欧路","路卡利欧","怪河马","河马兽","紫天蝎","龙王蝎","不良蛙","毒骷蛙","尖牙笼","萤光鱼","霓虹鱼","小球飞鱼","雪笠怪","暴雪王","玛狃拉","自爆磁怪","大舌舔","超铁暴龙","巨蔓藤","电击魔兽","鸭嘴焰龙","波克基斯","梅卡阳玛","叶精灵","冰精灵","天蝎王","象牙猪","3D龙Z","艾路雷朵","大朝北鼻","夜黑魔人","雪妖女","洛托姆","由克希","艾姆利多","亚克诺姆","帝牙卢卡","帕路奇犽","席多蓝恩","雷吉奇卡斯","骑拉帝纳","克雷色利亚","霏欧纳","玛纳霏","达克莱伊","谢米","阿尔宙斯","比克提尼","藤藤蛇","青藤蛇","君主蛇","暖暖猪","炒炒猪","炎武王","水水獭","双刃丸","大剑鬼","探探鼠","步哨鼠","小约克","哈约克","长毛狗","扒手猫","酷豹","花椰猴","花椰猿","爆香猴","爆香猿","冷水猴","冷水猿","食梦梦","梦梦蚀","豆豆鸽","波波鸽","轰隆雉鸡","斑斑马","雷电斑马","石丸子","地幔岩","庞岩怪","滚滚蝙蝠","心蝙蝠","螺钉地鼠","龙头地鼠","差不多娃娃","搬运小匠","铁骨土人","修缮老头","圆蝌蚪","蓝蟾蜍","蟾蜍王","投射鬼","打击鬼","虫宝包","宝包茧","保母虫","百足蜈蚣","车轮球","蜈蚣王","木棉球","风妖精","百合根娃娃","裙儿小姐","勇士鲈鱼","黑眼鳄","混混鳄","流氓鳄","火红不倒翁","达摩狒狒","街头沙铃","石居蟹","岩殿居蟹","滑头小子","头巾混混","象征鸟","哭哭面具","死神棺","原盖海龟","肋骨海龟","始祖小鸟","始祖大鸟","破破袋","灰尘山","索罗亚","索罗亚克","泡沫栗鼠","奇诺栗鼠","哥德宝宝","哥德小童","哥德小姐","单卵细胞球","双卵细胞球","人造细胞卵","鸭宝宝","首席天鹅","迷你冰","多多冰","双倍多多冰","四季鹿","芽吹鹿","电飞鼠","盖盖虫","骑士蜗牛","宝贝球菇","暴露菇","轻飘飘","胖嘟嘟","保母曼波","电电虫","电蜘蛛","种子铁球","坚果哑铃","齿轮儿","齿轮组","齿轮怪","麻麻小鱼","麻麻鳗","麻麻鳗鱼王","小灰怪","大宇怪","烛光灵","灯火幽灵","水晶灯火灵","牙牙","斧牙龙","双斧战龙","喷嚏熊","冻原熊","几何雪花","小嘴蜗","敏捷虫","泥巴鱼","功夫鼬","师父鼬","赤面龙","泥偶小人","泥偶巨人","驹刀小兵","劈斩司令","爆爆头水牛","毛头小鹰","勇士鹰","秃鹰小子","秃鹰娜","食蚁炉","铁蚁","单首龙","双头龙","三头龙","燃烧虫","火神虫","勾帕路翁","代拉基翁","毕力吉翁","龙卷云","雷电云","雷希拉姆","捷克罗姆","土地云","酋雷姆","凯路迪欧","美洛耶塔","盖诺赛克特","哈力栗","胖胖哈力","布里卡隆","火狐狸","长尾火狐","妖火红狐","呱呱泡蛙","呱头蛙","甲贺忍蛙","掘掘兔","攉土兔","小箭雀","火箭雀","烈箭鹟","粉蛹","粉蝶蛹","彩粉蝶","小狮狮","火炎狮","花蓓蓓","花叶蒂","花洁夫人","咩咩羊","坐骑山羊","顽皮熊猫","流氓熊猫","多丽米亚","妙喵","超能妙喵","独剑鞘","双剑鞘","坚盾剑怪","粉香香","芳香精","绵绵泡芙","胖甜妮","好啦鱿","乌贼王","龟脚脚","龟足巨铠","垃垃藻","毒拉蜜妮","铁臂枪虾","钢炮臂虾","伞电蜥","电伞查特","宝宝暴龙","怪颚龙","冰雪龙","冰雪巨龙","仙子精灵","摔角鹰人","咚咚鼠","小碎钻","黏黏宝","黏美伊儿","黏美龙","钥圈兒","小木灵","朽木妖","南瓜精","南瓜怪人","冰宝","冰岩怪","嗡蝠","音波龙","哲尔尼亚斯","伊裴尔塔尔","基格尔德","蒂安希","胡帕","波尔凯尼恩","木木枭","投羽枭","狙射树枭","火斑喵","炎热喵","炽焰咆哮虎","球球海獅","花漾海狮","西狮海壬","小笃儿","喇叭啄鸟","铳嘴大鸟","猫鼬少","猫鼬探长","强颚鸡母虫","虫电宝","锹农炮虫","好胜蟹","好胜毛蟹","花舞鸟","萌虻","蝶结萌虻","岩狗狗","鬃岩狼人","弱丁鱼","好坏星","超坏星","泥驴仔","重泥挽马","滴蛛","滴蛛霸","伪螳草","兰螳花","睡睡菇","灯罩夜菇","夜盗火蜥","焰后蜥","童偶熊","穿着熊","甜竹竹","甜舞妮","甜冷美后","花疗环环","智挥猩","投掷猴","胆小虫","具甲武者","沙丘娃","噬沙堡爷","拳海参","属性：空","银伴战兽","小陨星","树枕尾熊","爆焰龟兽","托戈德玛尔","谜拟Ｑ","磨牙彩皮鱼","老翁龙","破破舵轮","心鳞宝","鳞甲龙","杖尾鳞甲龙","卡璞・鸣鸣","卡璞・蝶蝶","卡璞・哞哞","卡璞・鳍鳍","科斯莫古","科斯莫姆","索尔迦雷欧","露奈雅拉","虚吾伊德","爆肌蚊","费洛美螂","电束木","铁火辉夜","纸御剑","恶食大王","奈克洛兹玛","瑪機雅娜","玛夏多","毒贝比","四颚针龙","垒磊石","砰头小丑","捷拉奥拉","美录坦","美录梅塔","敲音猴","啪咚猴","轰擂金刚猩","炎兔儿","腾蹴小将","闪焰王牌","泪眼蜥","变涩蜥","千面避役","贪心栗鼠","藏饱栗鼠","稚山雀","蓝鸦","钢铠鸦","索侦虫","天罩虫","以欧路普","狡小狐","猾大狐","幼棉棉","白蓬蓬","毛辫羊","毛毛角羊","咬咬龟","暴噬龟","来电汪","逐电犬","小炭仔","大炭车","巨炭山","啃果虫","苹裹龙","丰蜜龙","沙包蛇","沙螺蟒","古月鸟","刺梭鱼","戽斗尖梭","电音婴","颤弦蝾螈","烧火蚣","焚焰蚣","拳拳蛸","八爪武师","来悲茶","怖思壶","迷布莉姆","提布莉姆","布莉姆温","捣蛋小妖","诈唬魔","长毛巨魔","堵拦熊","喵头目","魔灵珊瑚","葱游兵","踏冰人偶","迭失板","小仙奶","霜奶仙","列阵兵","啪嚓海胆","雪吞虫","雪绒蛾","巨石丁","冰砌鹅","爱管侍","莫鲁贝可","铜象","大王铜象","雷鸟龙","雷鸟海兽","鳃鱼龙","鳃鱼海兽","铝钢龙","多龙梅西亚","多龙奇","多龙巴鲁托","苍响","藏玛然特","无极汰那","熊徒弟","武道熊师","萨戮德","雷吉艾勒奇","雷吉铎拉戈","雪暴马","灵幽马","蕾冠王","诡角鹿","劈斧螳螂","月月熊","幽尾玄鱼","大狃拉","万针鱼","眷恋云","新叶喵","蒂蕾喵","魔幻假面喵","呆火鳄","炙烫鳄","骨纹巨声鳄","润水鸭","涌跃鸭","狂欢浪舞鸭","爱吃豚","飘香豚","团珠蛛","操陷蛛","豆蟋蟀","烈腿蝗","布拨","布土拨","巴布土拨","一对鼠","一家鼠","狗仔包","麻花犬","迷你芙","奥利纽","奥利瓦","怒鹦哥","盐石宝","盐石垒","盐石巨灵","炭小侍","红莲铠骑","苍炎刃鬼","光蚪仔","电肚蛙","电海燕","大电海燕","偶叫獒","獒教父","滋汁鼹","涂标客","纳噬草","怖纳噬草","原野水母","陆地水母","毛崖蟹","热辣娃","狠辣椒","虫滚泥","虫甲圣","飘飘雏","超能艳鸵","小锻匠","巧锻匠","巨锻匠","海地鼠","三海地鼠","下石鸟","波普海豚","海豚侠","噗隆隆","普隆隆姆","摩托蜥","拖拖蚓","晶光芽","晶光花","墓仔狗","墓扬犬","缠红鹤","走鲸","浩大鲸","轻身鳕","吃吼霸","米立龙","弃世猴","土王","奇麒麟","土龙节节","仆刀将军","雄伟牙","吼叫尾","猛恶菇","振翼发","爬地翅","沙铁皮","铁辙迹","铁包袱","铁臂膀","铁脖颈","铁毒蛾","铁荆棘","凉脊龙","冻脊龙","戟脊龙","索财灵","赛富豪","古简蜗","古剑豹","古鼎鹿","古玉鱼","轰鸣月","铁武者","故勒顿","密勒顿","波荡水","铁斑叶","裹蜜虫","斯魔茶","来悲粗茶","够赞狗","愿增猿","吉雉鸡","厄诡椪","铝钢桥龙","蜜集大蛇","破空焰","猛雷鼓","铁磐岩","铁头壳","太乐巴戈斯","桃歹郎"]; window.__pcltSpeciesNames = MON_CN;
  var REGION_CN = { kanto: '关都', johto: '城都', hoenn: '丰缘', sinnoh: '神奥', unova: '合众', kalos: '卡洛斯' };
  var CH_PLACE = {
    "kanto|Forêt de Jade": 0, "kanto|Route 3": 1, "kanto|Route 9": 3, "kanto|Route 1": 0,
    "kanto|Pont Pépite": 1, "johto|Parc Naturel": 17, "johto|Route 33": 15, "johto|Route 42": 20,
    "hoenn|Route 101": 31, "hoenn|Route 119": 37, "hoenn|Routes 102-103": 31, "hoenn|Route 104": 31,
    "hoenn|Grotte Granite": 32, "sinnoh|Square Paisible": 50, "sinnoh|Pré de Floraville": 49,
    "kanto|Tour Pokémon": 4, "johto|Phare d'Oliville": 19, "hoenn|Sommet du Mont Mémoria": 38,
    "hoenn|Route 112": 34, "sinnoh|Route 209": 51
  };
  var CH_NAME = {
    "kanto|Badge Âme": 4, "johto|Lac Colère": 20, "hoenn|Badge Plume": 37,
    "sinnoh|Badge Glaçon": 55, "kanto|Badge Roche": 0, "hoenn|Badge Dynamo": 33,
    "hoenn|Mont Chimnée": 35, "hoenn|Mont Mémoria": 38, "hoenn|Badge Esprit": 39,
    "kalos|Badge Végétal": 89
  };
  // ============ 工具 ============
  function u32(x) { return x >>> 0; }
  function imul(a, b) { return (Math.imul(a, b) >>> 0); }
  function hash(str) {
    var qe = u32(1779033703 ^ ((SEEDNUM[0] << 16) | SEEDNUM[1]));
    var fe = u32(3144134277 ^ ((SEEDNUM[2] << 16) | SEEDNUM[3]));
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      qe = imul(qe ^ c, 2654435761);
      fe = imul(fe ^ c, 1597334677);
    }
    qe = imul(qe ^ (qe >>> 16), 2246822507) ^ imul(fe ^ (fe >>> 13), 3266489909);
    fe = imul(fe ^ (fe >>> 16), 2246822507) ^ imul(qe ^ (qe >>> 13), 3266489909);
    return (4294967296 * (2097151 & fe) + (qe >>> 0)) / 9007199254740992;
  }
  var SEED = null;
  function roll(tag, counter, idx) { return hash(SEED + '|' + tag + '|' + counter + '|' + idx); }
  // ===== Mega Boss 天气时段（与游戏 weather.chance 一致） =====
  var SLOT_MS = 3600000;
  var MEGA_EVENT = 0.075;
  function wHash(str) {
    var X = 2166136261;
    for (var i = 0; i < str.length; i++) {
      X = Math.imul(X ^ str.charCodeAt(i), 16777619);
    }
    X ^= X >>> 16; X = Math.imul(X, 2246822507);
    X ^= X >>> 13; X = Math.imul(X, 3266489909);
    X ^= X >>> 16;
    return (X >>> 0) / 4294967296;
  }
  function megaOn(key, slot) {
    var n = 0;
    while (n < 16 && wHash('mraid:' + key + '|' + (slot - n)) < MEGA_EVENT) n++;
    return n % 2 === 1;
  }
  function slotNow() { return Math.floor(Date.now() / SLOT_MS); }
  function todayWindows(key) {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    var base = d.getTime();
    var out = [];
    var start = null;
    for (var h = 0; h < 24; h++) {
      var slot = Math.floor((base + h * SLOT_MS) / SLOT_MS);
      var on = megaOn(key, slot);
      if (on && start === null) start = h;
      if (!on && start !== null) { out.push([start, h]); start = null; }
    }
    if (start !== null) out.push([start, 24]);
    return out;
  }
  function aliveWin(ranges) {
    var h = new Date().getHours();
    return ranges.filter(function (r) { return r[1] > h; });
  }
  function fmtWin(ranges) {
    return ranges.map(function (r) {
      var a = (r[0] < 10 ? '0' : '') + r[0] + ':00';
      var b = (r[1] < 10 ? '0' : '') + r[1] + ':00';
      return a + '–' + b;
    }).join('、');
  }
  // ===== 普通天气（野生掉落 / 定点仪式用） =====
  var WX_PLACES = {"Lac Colère":{"ch":20,"name":"Lac Colère","bg":"lake","indoor":false,"forced":["storm"],"V":{"rain":3.0,"storm":1.0},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"Parc Safari":{"ch":4,"name":"Parc Safari","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"storm":0.5},"B":{"rain":8.0,"storm":2.0}},"Route 1":{"ch":0,"name":"Route 1","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"Route 110":{"ch":33,"name":"Route 110","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":2.0,"storm":0.5},"B":{"rain":6.0,"sun":6.0,"storm":2.0}},"Route 114":{"ch":35,"name":"Route 114","bg":"mountain","indoor":false,"forced":null,"V":{"sun":1.0,"rain":2.0,"storm":0.5},"B":{"sun":3.0,"rain":5.0,"storm":1.5}},"Route 12-13":{"ch":4,"name":"Route 12-13","bg":"lake","indoor":false,"forced":null,"V":{"rain":3.0,"storm":1.0},"B":{"rain":8.0,"storm":2.0}},"Route 120":{"ch":37,"name":"Route 120","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"sun":1.0,"storm":0.5},"B":{"rain":15.0,"sun":5.0,"storm":4.5}},"Route 124":{"ch":39,"name":"Route 124","bg":"pier","indoor":false,"forced":null,"V":{"rain":3.0,"sun":1.0,"storm":1.0},"B":{"rain":6.0,"sun":5.0,"storm":1.5}},"Route 2":{"ch":0,"name":"Route 2","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"Route 216":{"ch":55,"name":"Route 216","bg":"mountain","indoor":false,"forced":null,"V":{"snow":8.0,"blizzard":1.0},"B":{"snow":16.0,"blizzard":17.0}},"Route 217":{"ch":55,"name":"Route 217","bg":"mountain","indoor":false,"forced":null,"V":{"blizzard":6.0,"snow":2.0},"B":{"snow":16.0,"blizzard":17.0}},"Sommet du Mont Mémoria":{"ch":38,"name":"Sommet du Mont Mémoria","bg":"mountain","indoor":false,"forced":null,"V":{"fog":3.0,"rain":1.0,"snow":1.0},"B":{"rain":8.0,"sun":5.0,"storm":2.0,"fog":3.0,"snow":1.0}},"Tour Maîtrise":{"ch":89,"name":"Tour Maîtrise","bg":"town","indoor":false,"forced":null,"V":{"rain":2.0,"sun":1.0},"B":{"sun":7.0,"rain":4.0,"storm":1.0}},"hoenn:Grotte Granite":{"ch":32,"name":"Grotte Granite","bg":"cave","indoor":false,"forced":null,"V":null,"B":{"rain":5.0,"sun":3.0,"storm":1.5}},"hoenn:Route 101":{"ch":31,"name":"Route 101","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":2.0,"storm":0.5},"B":{"rain":8.0,"sun":8.0,"storm":2.0}},"hoenn:Route 104":{"ch":31,"name":"Route 104","bg":"beach","indoor":false,"forced":null,"V":{"sun":3.0,"rain":1.0,"storm":0.5},"B":{"rain":8.0,"sun":8.0,"storm":2.0}},"hoenn:Route 112":{"ch":34,"name":"Route 112","bg":"mountain","indoor":false,"forced":null,"V":{"sun":2.0,"rain":1.0,"storm":0.5},"B":{"rain":4.0,"sun":7.0,"storm":1.5,"ash":4.0}},"hoenn:Route 119":{"ch":37,"name":"Route 119","bg":"forest","indoor":false,"forced":null,"V":{"rain":4.0,"storm":1.5,"sun":0.5},"B":{"rain":15.0,"sun":5.0,"storm":4.5}},"hoenn:Routes 102-103":{"ch":31,"name":"Routes 102-103","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":2.0,"storm":0.5},"B":{"rain":8.0,"sun":8.0,"storm":2.0}},"hoenn:Sommet du Mont Mémoria":{"ch":38,"name":"Sommet du Mont Mémoria","bg":"mountain","indoor":false,"forced":null,"V":{"fog":3.0,"rain":1.0,"snow":1.0},"B":{"rain":8.0,"sun":5.0,"storm":2.0,"fog":3.0,"snow":1.0}},"johto:Parc Naturel":{"ch":17,"name":"Parc Naturel","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"johto:Phare d'Oliville":{"ch":19,"name":"Phare d'Oliville","bg":"town","indoor":true,"forced":null,"V":{"rain":2.0},"B":{"rain":2.0,"storm":0.5}},"johto:Route 33":{"ch":15,"name":"Route 33","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":4.0,"storm":1.0}},"johto:Route 42":{"ch":20,"name":"Route 42","bg":"mountain","indoor":false,"forced":["storm"],"V":{"rain":2.0,"snow":1.0,"storm":0.5},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"kanto:Forêt de Jade":{"ch":0,"name":"Forêt de Jade","bg":"forest","indoor":false,"forced":null,"V":{"rain":3.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"kanto:Pont Pépite":{"ch":1,"name":"Pont Pépite","bg":"lake","indoor":false,"forced":null,"V":{"rain":3.0,"storm":1.0},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"kanto:Route 1":{"ch":0,"name":"Route 1","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"storm":0.5},"B":{"rain":7.0,"storm":1.5}},"kanto:Route 3":{"ch":1,"name":"Route 3","bg":"mountain","indoor":false,"forced":null,"V":{"rain":2.0,"snow":1.0,"storm":0.5},"B":{"rain":7.0,"snow":1.0,"storm":2.0}},"kanto:Route 9":{"ch":3,"name":"Route 9","bg":"mountain","indoor":false,"forced":null,"V":{"rain":2.0,"snow":1.0,"storm":0.5},"B":{"rain":8.0,"snow":2.0,"storm":2.0}},"kanto:Tour Pokémon":{"ch":4,"name":"Tour Pokémon","bg":"cave","indoor":false,"forced":null,"V":null,"B":{"rain":8.0,"storm":2.0}},"sinnoh:Pré de Floraville":{"ch":49,"name":"Pré de Floraville","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":1.0,"storm":0.5},"B":{"rain":16.0,"sun":4.75,"storm":5.0}},"sinnoh:Route 209":{"ch":51,"name":"Route 209","bg":"prairie","indoor":false,"forced":null,"V":{"rain":2.0,"sun":1.0,"storm":0.5},"B":{"rain":10.0,"sun":2.0,"storm":1.0,"fog":1.0}},"sinnoh:Square Paisible":{"ch":50,"name":"Square Paisible","bg":"town","indoor":false,"forced":null,"V":{"rain":2.0,"sun":0.5},"B":{"rain":8.0,"sun":2.5,"snow":4.0,"storm":1.5}}};
  var WX_TRANSLATE = {"rain":["snow"],"storm":["rain","snow"],"snow":["rain","blizzard"],"sun":[],"sand":[],"ash":[],"fog":[],"blizzard":["snow","rain"],"breeze":[],"gale":[]};
  var WX_TYPES = {"rain":{"daylight":false},"storm":{"daylight":false},"sun":{"daylight":true},"sand":{"daylight":false},"snow":{"daylight":false},"ash":{"daylight":false},"fog":{"daylight":false},"blizzard":{"daylight":false},"breeze":{"daylight":false},"gale":{"daylight":false}};
  var WX_CHANCE = 0.54;
  var WX_WEATHER = { rain: 1, storm: 1, sun: 1, fog: 1, snow: 1, blizzard: 1, gale: 1, sand: 1, ash: 1, breeze: 1 };
  function wxNightSlot(slot) {
    var h = new Date(slot * SLOT_MS).getHours();
    return h >= 20 || h < 8;
  }
  function wxPick(type, V, night) {
    function ok(t) { return !!(V[t] && !(night && WX_TYPES[t] && WX_TYPES[t].daylight)); }
    if (ok(type)) return type;
    var tr = WX_TRANSLATE[type] || [];
    for (var i = 0; i < tr.length; i++) if (ok(tr[i])) return tr[i];
    return null;
  }
  function wxAt(key, slot) {
    var p = WX_PLACES[key];
    if (!p || !p.V || p.indoor) return null;
    if (p.forced && p.forced.length) {
      return p.forced[((slot % p.forced.length) + p.forced.length) % p.forced.length];
    }
    var z = 'ch' + p.ch;
    var n = 0;
    while (n < 64 && wHash(z + '|' + (slot - n)) < WX_CHANCE) n++;
    if (n % 2 === 0) return null;
    var night = wxNightSlot(slot);
    var y = p.B || p.V;
    var keys = Object.keys(y).filter(function (k) { return !(night && WX_TYPES[k] && WX_TYPES[k].daylight); });
    if (!keys.length) return null;
    var total = keys.reduce(function (a, k) { return a + y[k]; }, 0);
    var r = wHash(slot + '|' + z) * total;
    var pick = keys[0];
    for (var i = 0; i < keys.length; i++) {
      r -= y[keys[i]];
      if (r <= 0) { pick = keys[i]; break; }
    }
    return wxPick(pick, p.V, night);
  }
  function wxWindows(key, target) {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    var base = d.getTime();
    var out = [];
    var start = null;
    for (var h = 0; h < 24; h++) {
      var slot = Math.floor((base + h * SLOT_MS) / SLOT_MS);
      var on = wxAt(key, slot) === target;
      if (on && start === null) start = h;
      if (!on && start !== null) { out.push([start, h]); start = null; }
    }
    if (start !== null) out.push([start, 24]);
    return out;
  }
  var lastRowEl = null;
  function clearWarn() {
    if (!statusEl) return;
    statusEl.classList.remove('warn');
    clearTimeout(warnStatus._t);
  }
  function sayWarn(t) {
    say(t);
    warnStatus();
  }
  function sayLongWarn(t) {
    sayLong(t);
    warnStatus();
  }
  function warnStatus() {
    if (!statusEl) return;
    statusEl.classList.add('warn');
    clearTimeout(warnStatus._t);
    warnStatus._t = setTimeout(function () { statusEl.classList.remove('warn'); }, 3000);
  }
  function sayLong(t) {
    if (!statusEl) return;
    clearWarn();
    statusEl.textContent = t;
    clearTimeout(sayLong._t);
    sayLong._t = setTimeout(function () {
      if (statusEl.textContent === t) defaultStatus();
    }, 10000);
  }
  function readSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function hasGem(kind, gem, save) {
    var store = (save.mega || {})[kind] || {};
    var v = store[gem];
    return v ? (Number(v[0]) || 0) + (Number(v[1]) || 0) > 0 : false;
  }
  function ownBoth(gem, save) { return hasGem('g', gem, save) && hasGem('s', gem, save); }
  function nextWild(e, save) {
    var tag = e.tag || (Array.isArray(e.gem) ? e.gem[0] : e.gem);
    var start = Number((((save.mega || {}).n || {})[tag]) || 0);
    var list = [].concat(e.gem);
    var ndStore = (save.mega || {}).nd || {};
    var fromMap = { 0.01: 100, 0.015: 75, 0.03: 50 };
    var from = fromMap[e.rate] != null ? fromMap[e.rate] : Math.round(1.5 / e.rate);
    var dry = ndStore[tag] != null && isFinite(+ndStore[tag]) ? Number(ndStore[tag]) : (list.some(function (g) { return hasGem('g', g, save) || hasGem('s', g, save); }) ? 0 : start);
    for (var c = start; c < start + 20000; c++) {
      // v0.6.252 野生掉落保底：连续未出后按档位提升，每次 +0.5%
      var chance = Math.min(1, e.rate + Math.max(0, dry + 2 - from) * 0.005);
      if (roll('gem:' + tag, c, 0) >= chance) { dry++; continue; }
      var pool = list.filter(function (g) { return !ownBoth(g, save); });
      if (!pool.length) return null;
      var g = pool[Math.min(pool.length - 1, Math.floor(roll('gem:' + tag, c, 1) * pool.length))];
      var shiny = hasGem('g', g, save) ? true : hasGem('s', g, save) ? false : roll('gem:' + tag, c, 2) < 0.1;
      return { dist: c - start, gem: g, shiny: shiny };
    }
    return null;
  }
  function nextSpot(e, save) {
    var gem = e.gem;
    var start = Number((((save.mega || {}).q || {})[gem]) || 0);
    var qdRaw = ((save.mega || {}).qd || {})[gem];
    var ownedAny = hasGem('g', gem, save) || hasGem('s', gem, save);
    var qd = qdRaw != null && isFinite(+qdRaw) ? Number(qdRaw) : (ownedAny ? 0 : Math.max(0, Math.floor(start)));
    for (var c = start; c < start + 20000; c++) {
      // v0.6.252 定点仪式保底：FROM 35，每次 +0.5%
      var chance = Math.min(1, 0.01 + Math.max(0, qd + 2 - 35) * 0.005);
      if (roll('spot:' + gem, c, 0) >= chance) { qd++; continue; }
      var shiny = hasGem('g', gem, save) ? true : hasGem('s', gem, save) ? false : roll('spot:' + gem, c, 1) < 0.1;
      if (hasGem(shiny ? 's' : 'g', gem, save)) continue;
      var qb = Number((((save.mega || {}).qb || {})[gem]) || 0);
      var battles = Number((save.stats || {}).battles || 0);
      return { dist: c - start, gem: gem, shiny: shiny, waitBattles: Math.max(0, qb + 15 - battles) };
    }
    return null;
  }
  function nextBoss(e, save) {
    var key = e.key;
    var start = Number((((save.mega || {}).r || {})[key]) || 0);
    var dry = (((save.mega || {}).dry || {})[key]) || null;
    var n = dry ? (Number(dry.n) || 0) : start;
    var sDry = dry ? (Number(dry.s) || 0) : Math.floor(start * 0.1);
    var ownN = hasGem('g', key, save), ownS = hasGem('s', key, save);
    if (ownN && ownS) return null;
    for (var c = start; c < start + 20000; c++) {
      // 找到普通石之后，Boss 必定异色
      var bs = ownN || !!e.shiny || roll('mraid:' + key, c, 0) < 0.1;
      var chance;
      if (e.gem != null) {
        chance = e.gem;
      } else {
        var me = (bs ? sDry : n) + 2;
        var from = bs ? 10 : 30, step = bs ? 0.01 : 0.005;
        chance = Math.min(1, 0.03 + Math.max(0, me - from) * step);
      }
      var hit = roll('mraid:' + key, c, 1) < chance;
      var owned = bs ? ownS : ownN;
      if (hit && !owned) return { dist: c - start, gem: key, shiny: bs };
      if (!owned) {
        if (hit) { if (bs) sDry = 0; else n = 0; }
        else { if (bs) sDry++; else n++; }
      }
    }
    return null;
  }
  var GEODE_KEYS = ['aerodactylite', 'steelixite', 'sablenite'];
  function simulateGeodes(save, maxOpens) {
    var under = save.under || {};
    var opened = Number((under.opened || [])[4]) || 0;
    var owned = {};
    GEODE_KEYS.forEach(function (k) {
      owned[k] = { g: hasGem('g', k, save), s: hasGem('s', k, save) };
    });
    var anyOwned = GEODE_KEYS.some(function (k) { return owned[k].g || owned[k].s; });
    var stoneDry = anyOwned ? 0 : opened;
    if (typeof under.stoneDry === 'number' && isFinite(under.stoneDry)) stoneDry = under.stoneDry;
    var out = [];
    for (var i = 0; i < maxOpens; i++) {
      var k = opened + i;
      var chance = Math.min(1, 0.1 + Math.max(0, stoneDry + 2 - 10) * 0.025);
      if (roll('geode4', k, 20) >= chance) { stoneDry++; continue; }
      stoneDry = 0;
      var pool = GEODE_KEYS.filter(function (x) { return !(owned[x].g && owned[x].s); });
      if (!pool.length) break;
      var pick = pool[Math.min(pool.length - 1, Math.floor(roll('geode4', k, 21) * pool.length))];
      var shiny = owned[pick].g ? true : owned[pick].s ? false : roll('geode4', k, 22) < 0.1;
      owned[pick][shiny ? 's' : 'g'] = true;
      out.push({ key: pick, shiny: shiny, n: i + 1 });
    }
    return out;
  }
  function placeName(p) {
    if (PLACE_CN[p]) return PLACE_CN[p];
    var m = /^Route (.+)$/.exec(p);
    if (m) return m[1] + "号道路";
    return p;
  }
  function locFromAt(atArr) {
    var first = null;
    for (var i = 0; i < atArr.length; i++) {
      var p = atArr[i];
      var idx = p.indexOf(':');
      var region = idx > 0 ? p.slice(0, idx) : null;
      var place = idx > 0 ? p.slice(idx + 1) : p;
      var chapter = region ? CH_PLACE[region + '|' + place] : undefined;
      var o = { region: region, chapter: chapter != null ? chapter : null, place: place };
      if (!first) first = o;
      if (o.chapter != null) return o;
    }
    return first || { region: null, chapter: null, place: null };
  }
  // ============ 分组 ============
  function buildGroups(save) {
    var groups = [
      { title: '超级 Boss', rows: [] },
      { title: '野生掉落', rows: [] },
      { title: '定点仪式', rows: [] },
      { title: '特殊途径', rows: [] }
    ];
    var st = function (key) { return { g: hasGem('g', key, save), s: hasGem('s', key, save) }; };
    BOSSES.forEach(function (e) {
      var o = st(e.key);
      var cond = (e.when ? (WEATHER_CN[e.when] || e.when) + '，' : '') + e.at.map(placeName).join('、');
      var ch = CH_NAME[e.reg + '|' + e.chapter];
      groups[0].rows.push({
        label: NAMES[e.key] || e.key, cond: cond,
        owned: o, unit: '场', next: (o.g && o.s) ? null : nextBoss(e, save),
        region: e.reg || null, chapter: ch != null ? ch : null,
        bossKey: e.key, when: e.when
      });
    });
    DROPS.forEach(function (e) {
      var keys = [].concat(e.gem);
      var o = {
        g: keys.every(function (k) { return hasGem('g', k, save); }),
        s: keys.every(function (k) { return hasGem('s', k, save); })
      };
      var loc = e.at ? locFromAt(e.at) : { region: null, chapter: null };
      var alts = [];
      var gkey = e.tag || keys[0];
      if (!e.at) {
        alts = (DROP_ENCOUNTERS[gkey] || []).slice();
      } else {
        var seenCh = {};
        e.at.forEach(function (x) {
          var l = locFromAt([x]);
          var label = placeName(x.split(':').pop());
          if (l.chapter != null) {
            if (seenCh[l.chapter]) return;
            seenCh[l.chapter] = 1;
          }
          var aRegion = l.region || (alts[0] && alts[0].region) || null;
          var aChapter = l.chapter;
          var aLabel = label;
          if (aChapter == null && label === '狩猎地带') {
            aRegion = 'hoenn';
            aChapter = 38;
            aLabel = '丰缘·狩猎地带';
          }
          alts.push({ region: aRegion, chapter: aChapter, label: aLabel, raw: x });
        });
      }
      var isAny = !e.at && alts.length > 0;
      var cond = (e.when ? (WEATHER_CN[e.when] || e.when) + '，' : '') +
        (isAny ? '任意地点，' + alts.map(function (a) { return a.label; }).join('、')
               : (alts.length ? alts.map(function (a) { return a.label; }).join('、') : '任意地点'));
      // 同一滴落来源有多种石头（如喷火龙 X/Y）：仍合并为一行，标注下一枚形态
      var gemSuffix = '';
      if (keys.length > 1) {
        var nv = (o.g && o.s) ? null : nextWild(e, save);
        gemSuffix = nv && nv.gem ? (/[-_]x$/i.test(nv.gem) ? 'X' : /[-_]y$/i.test(nv.gem) ? 'Y' : '') : '';
        groups[1].rows.push({
          key: gkey, anywhere: isAny,
          label: keys.map(function (k) { return NAMES[k] || k; }).join('/'),
          cond: cond, owned: o, unit: '场', when: e.when, alts: alts,
          multiGem: true, gemSuffix: gemSuffix, fam: e.fam, famName: MON_CN[e.fam[e.fam.length - 1] - 1] || gkey,
          next: nv,
          region: loc.region, chapter: loc.chapter
        });
        return;
      }
      groups[1].rows.push({
        key: gkey, anywhere: isAny,
        label: keys.map(function (k) { return NAMES[k] || k; }).join('/'),
        cond: cond, owned: o, unit: '场', when: e.when, alts: alts, fam: e.fam, famName: NAMES[keys[0]] || MON_CN[e.fam[e.fam.length - 1] - 1] || gkey,
        next: (o.g && o.s) ? null : nextWild(e, save),
        region: loc.region, chapter: loc.chapter
      });
    });
    SPOTS.forEach(function (e) {
      var o = st(e.gem);
      var loc = locFromAt([e.at]);
      var cond = (e.when ? (WEATHER_CN[e.when] || e.when) + '，' : '') +
        placeName(e.at.split(':').pop()) +
        '，带队 ' + e.team.map(function (id) { return POKE_CN[id] || id; }).join('和');
      groups[2].rows.push({
        label: NAMES[e.gem] || e.gem, cond: cond, owned: o, unit: '次',
        next: (o.g && o.s) ? null : nextSpot(e, save),
        region: loc.region, chapter: loc.chapter,
        when: e.when, wxKey: e.at, team: e.team
      });
    });
    var geoNext = {};
    simulateGeodes(save, 5000).forEach(function (d) { if (!geoNext[d.key]) geoNext[d.key] = d; });
    SPECIALS.forEach(function (e) {
      var o = st(e.key);
      var row = { label: NAMES[e.key] || e.key, cond: e.cond, short: e.short || e.cond, owned: o, next: null, region: null, chapter: null, noHot: true };
      if (e.key === 'audinite') {
        var au = ((save.mega || {}).au) || [0, 0];
        row.prog = { g: Number(au[0]) || 0, s: Number(au[1]) || 0, need: 25 };
      }
      if (e.key === 'alakazite' && !(o.g && o.s)) {
        var mc = Number(((save.casino || {}).push || {}).mc) || 0;
        var remain = Math.max(0, 3300 - mc);
        var target = o.g ? '必出异色' : (o.s ? '必出普通' : '进化石');
        row.next = { dist: remain };
        row.nextText = remain === 0
          ? ('下一枚 → ' + target)
          : ('差 ' + remain + ' 次计数 → ' + target);
      }
      if (GEODE_KEYS.indexOf(e.key) >= 0 && !(o.g && o.s)) {
        var gd = geoNext[e.key];
        if (gd) { row.next = { dist: gd.n - 1, shiny: gd.shiny }; row.unit = '个至尊晶洞'; }
      }
      groups[3].rows.push(row);
    });
    groups.forEach(function (g) {
      g.rows.sort(function (a, b) {
        var ao = a.owned.g && a.owned.s, bo = b.owned.g && b.owned.s;
        if (ao !== bo) return ao ? 1 : -1;
        if (a.next && b.next) return a.next.dist - b.next.dist;
        if (a.next) return -1;
        if (b.next) return 1;
        return 0;
      });
    });
    return groups;
  }
  function nowPhase() {
    var h = new Date().getHours();
    return (h >= 20 || h < 8) ? 'night' : (h >= 10 ? 'day' : 'morning');
  }
  function curWeather() {
    try {
      var el = document.querySelector('#screen-adventure.active [data-weather]');
      return el && el.dataset ? (el.dataset.weather || null) : null;
    } catch (e) { return null; }
  }
  function curChapter() {
    try {
      var s2 = readSave();
      var adv = s2 && s2.adv;
      if (!adv) return null;
      var n = adv.nodes && adv.nodes[adv.node];
      if (n && n.ch != null) return n.ch;
      return adv.chapter != null ? adv.chapter : null;
    } catch (e) { return null; }
  }
  var altChoice = {};
  var ROW_ALTS = {};
  var LOOP_ORDER = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos'], LOOP_CAT = '', loopLiveSig = '';
  var LOOP_LEAGUE_CN = { kanto: '关都联盟 · 四天王＋冠军', johto: '城都联盟 · 四天王＋冠军', hoenn: '丰缘联盟 · 四天王＋冠军', sinnoh: '神奥联盟 · 四天王＋冠军', unova: '合众联盟 · N之城与盖奇斯', kalos: '卡洛斯联盟 · 四天王＋冠军' }; var LOOP_LEAGUE_AV = { kanto: 13, johto: 29, hoenn: 47, sinnoh: 64, unova: 82, kalos: 100 };
  var LOOP_CN = { 0: "灰色徽章·小刚", 1: "蓝色徽章·小霞", 2: "橙色徽章·马志士", 3: "彩虹徽章·莉佳", 4: "粉红徽章·阿桔", 5: "金色徽章·娜姿", 6: "深红徽章·夏伯", 7: "绿色徽章·坂木", 8: "关都冠军之路", 14: "飞翼徽章·阿速", 15: "昆虫徽章·阿笔", 16: "平原徽章·小茜", 17: "雾徽章·松叶", 18: "冲击徽章·阿四", 19: "钢铁徽章·阿蜜", 20: "愤怒之湖", 21: "冰河徽章·柳伯", 22: "广播塔·火箭队干部", 23: "升龙徽章·小椿", 24: "城都冠军之路", 30: "白银山·赤红", 31: "原石徽章·杜娟", 32: "拳头徽章·藤树", 33: "发电徽章·铁旋", 34: "热量徽章·亚莎", 35: "烟囱山·首领赤焰松", 36: "平衡徽章·千里", 37: "羽毛徽章·娜琪", 38: "送神山·海洋队干部", 39: "心灵徽章·小枫与小南", 40: "危机·首领水梧桐", 41: "雨滴徽章·亚当", 42: "丰缘冠军之路", 48: "煤炭徽章·瓢太", 49: "森林徽章·菜种", 50: "遗迹徽章·梅丽莎", 51: "铺石徽章·阿李", 52: "湿地徽章·吉宪", 53: "矿山徽章·东瓜", 54: "三座湖·伙星", 55: "冰河徽章·小菘", 56: "银河队基地·镇星", 57: "毁坏的世界·赤日", 58: "灯塔徽章·电次", 59: "神奥冠军之路", 65: "严酷山·冥王", 66: "三元徽章·天桐", 67: "基础徽章·芦荟", 68: "甲虫徽章·亚堤", 69: "古代城·黑连", 70: "伏特徽章·小菊儿", 71: "震动徽章·菊老大", 72: "喷射徽章·风露", 73: "冰柱徽章·哈奇库", 74: "龙螺旋之塔·白露", 75: "传说徽章·夏卡", 76: "合众冠军之路", 83: "巨人洞窟·阿戴克", 84: "虫虫徽章·紫罗兰", 85: "密阿雷市", 86: "巴尔法姆香殿", 87: "岩壁徽章·查克洛", 88: "战斗徽章·可尔妮", 89: "植物徽章·福爷", 90: "电压徽章·希特隆", 91: "妖精徽章·玛绣", 92: "超能徽章·葛吉花", 93: "闪焰队", 94: "冰山徽章·得抚", 95: "卡洛斯冠军之路", 101: "打败联盟后·ＡＺ" };
  function condHtmlFor(r, sel) {
    if (!r.alts || !r.alts.length) return esc(r.short || r.cond);
    if (r.alts.length === 1) return (r.when ? esc(WEATHER_CN[r.when] || r.when) + '，' : '') + esc(r.alts[0].label);
    var parts = r.alts.map(function (a, i) {
      return i === sel ? '<span class="g-sel">' + esc(a.label) + '</span>' : esc(a.label);
    });
    return (r.when ? esc(WEATHER_CN[r.when] || r.when) + '，' : '') + parts.join('、');
  }
  function statusOf(r) {
    if (r.owned.g && r.owned.s) return { t: '已获得', cls: 'ok' };
    var parts = [];
    if (r.prog) {
      parts.push(r.owned.g ? '已得普通' : ('普通 ' + r.prog.g + '/' + r.prog.need));
      parts.push(r.owned.s ? '已得异色' : ('异色 ' + r.prog.s + '/' + r.prog.need));
      return { t: parts.join(' · '), cls: 'part' };
    }
    if (r.owned.g) parts.push('已得普通');
    if (r.owned.s) parts.push('已得异色');
    if (r.next && r.nextText) {
      parts.push(r.nextText);
    } else if (r.next) {
      var u = r.unit || '场';
      var d = r.next.dist === 0 ? ('下一' + u) : ('差' + r.next.dist + u);
      parts.push(d + '→' + (r.next.shiny ? '异色' : '普通') + (r.gemSuffix || ''));
    } else if (!parts.length) {
      parts.push(r.cond);
    } else {
      parts.push('缺' + (r.owned.g ? '异色' : '普通'));
    }
    return { t: parts.join(' · '), cls: (r.owned.g || r.owned.s) ? 'part' : '' };
  }
  // ============ UI ============
  var CSS = [
    '#pclt-mg{position:fixed;z-index:2147483647;top:70px;left:352px;width:360px;', 'font:12px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;', 'background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;', 'box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column;max-height:80vh}', '#pclt-mg .hd{display:flex;align-items:center;gap:6px;padding:7px 10px;background:rgba(255,255,255,.06);cursor:move}', '#pclt-mg .hd b{flex:1;font-size:12px;color:#9fd0ff;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}', '#pclt-mg .hd button{all:unset;cursor:pointer;padding:0 4px;color:#9aa7b8}', '#pclt-mg .hd .m-close{flex:0 0 auto}',
    '#pclt-mg .bar{display:flex;flex-wrap:wrap;gap:6px;padding:6px 10px;border-bottom:1px solid rgba(255,255,255,.08)}', '#pclt-mg .bar .m-refresh{margin-left:auto;background:#b5761f;color:#fff}', '#pclt-mg .bar button{padding:3px 10px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-size:12px}', '#pclt-mg .bar .m-tab{background:#2a3242;color:#9fb2cf}', '#pclt-mg .bar .m-tab.on{background:#2f6fe4;color:#fff}', '#pclt-mg .gbar{display:flex;gap:6px;padding:6px 10px 0}', '#pclt-mg .gbar .m-group{padding:2px 12px;border:1px solid rgba(255,255,255,.16);border-radius:999px;background:rgba(255,255,255,.04);color:#9fb2cf;cursor:pointer;font:inherit;font-size:12px}', '#pclt-mg .gbar .m-group.on{background:#2f6fe4;border-color:#2f6fe4;color:#fff;font-weight:600}',
    '#pclt-mg .ul-pick{padding:8px 10px;color:#93a2b8;font-size:12px;border-bottom:1px solid rgba(255,255,255,.06)}', '#pclt-mg .ul-sel{font:12px system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:#1b2130;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:1px 4px;color-scheme:dark}', '#pclt-mg .ul-sel option{background:#1b2130;color:#e9eef5}', '#pclt-mg .ul-sel option:checked{background:#31415f;color:#fff}', '#pclt-mg select,#pccandy select,#pcra select,#pcbloc select{color-scheme:dark} #pclt-mg select option,#pccandy select option,#pcra select option,#pcbloc select option{background:#1b2130;color:#e9eef5} #pclt-mg select option:checked,#pccandy select option:checked,#pcra select option:checked,#pcbloc select option:checked{background:#31415f;color:#fff}', '#pclt-mg .ug-opt-btn{padding:3px 10px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-size:11px}', '#pclt-mg .ug-opt-btn[disabled]{opacity:.5;cursor:default}', '#pclt-mg .ul-row{display:flex;justify-content:space-between;padding:4px 10px;font-size:12px;color:#93a2b8}', '#pclt-mg .ul-row b{color:#ffd479;font-weight:600}',
    '#pclt-mg .ul-info{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;margin-left:4px;border:1px solid #7fa9e8;border-radius:50%;color:#9fc4ff;font:700 11px/1 system-ui,"Microsoft YaHei",sans-serif;cursor:help;vertical-align:1px;outline:none;user-select:none}', '#pclt-mg .ul-info:focus{border-color:#ffd479;color:#ffd479}', '#pclt-mg-tip{position:fixed;z-index:2147483647;display:none;width:310px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:9px 11px;background:rgba(15,20,30,.98);border:1px solid rgba(127,169,232,.55);border-radius:8px;box-shadow:0 10px 26px rgba(0,0,0,.55);color:#c9d3e2;font:11px/1.55 system-ui,"Microsoft YaHei",sans-serif;pointer-events:none}', '#pclt-mg-tip .tip-h{margin-bottom:4px;color:#9fd0ff;font-weight:700;font-size:12px}', '#pclt-mg-tip .tip-sub{padding:3px 0 2px;color:#9fb2cf}', '#pclt-mg-tip .tip-row{display:flex;justify-content:space-between;gap:10px;padding:2px 0;border-bottom:1px solid rgba(255,255,255,.06)}', '#pclt-mg-tip .tip-row b{color:#ffd479;font-weight:600;text-align:right}', '#pclt-mg-tip .tip-note{padding:3px 0 0;color:#8b99ae}',
    '#pclt-mg .ul-sec{padding:6px 10px 2px;color:#8fb8ff;font-size:12px}', '#pclt-mg .sh-block{margin:6px 10px;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.03);border-left:3px solid transparent}', '#pclt-mg .sh-block.on{background:rgba(79,191,114,.18);border-left-color:#4fbf72}', '#pclt-mg .sh-h{color:#9fb2cf;font-size:12px;margin-bottom:2px}', '#pclt-mg .sh-big{padding:0;color:#ffd479;font-size:18px;font-weight:600}', '#pclt-mg .muted{color:#7d8798;font-size:12px}', '#pclt-mg .sh-big2{padding:0;color:#8fe0ab;font-size:18px;font-weight:600}', '#pclt-mg .sh-dim{padding:0;color:#7d8798;font-size:18px;font-weight:600}',
    '#pclt-mg .fos-shiny{color:#ffd479}', '#pclt-mg .sh-bar{display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:12px;color:#9aa4b2}', '#pclt-mg .sh-bar .sh-btn{margin-left:auto;background:#2a3242;color:#9fb2cf;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:2px 10px;font-size:12px;cursor:pointer}', '#pclt-mg .sh-bar .sh-btn.on{background:#b5761f;color:#fff;border-color:#b5761f}', '#pclt-mg .sh-off{padding:10px;color:#7d8798;font-size:12px}', '#pclt-mg .sh-confirm{display:flex;align-items:center;gap:8px;padding:8px 10px;font-size:12px;color:#e9eef5}', '#pclt-mg .sh-confirm span{flex:1}', '#pclt-mg .sh-confirm button{background:#2a3242;color:#9fb2cf;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:3px 10px;font-size:12px;cursor:pointer}',
    '#pclt-mg .sh-confirm .sh-yes{background:#b5761f;color:#fff;border-color:#b5761f}', '#pclt-mg .ul-warn{margin:8px 10px;padding:8px 10px;border-radius:8px;background:rgba(255,212,121,.14);border-left:3px solid #ffd479;color:#ffd479;font-size:12px;line-height:1.7}', '#pclt-mg .ul-items{padding:0 10px 6px;color:#cfe0ff;font-size:12px;line-height:1.6}', '#pclt-mg .ul-next-egg{margin:0 10px 4px;padding:4px 8px;border-radius:6px;background:rgba(255,212,121,.07);border-left:3px solid rgba(255,212,121,.42);color:#d0c5a5;font-size:13px;font-weight:400;line-height:1.6}', '#pclt-mg .ul-next-shiny{margin:0 10px 8px;padding:6px 8px;border-radius:6px;background:rgba(255,212,121,.20);border-left:3px solid #ffd479;color:#ffe08a;font-size:16px;font-weight:800;line-height:1.6;letter-spacing:.2px}', '#pclt-mg .mg-sec-h .ul-info{margin-left:6px;vertical-align:-2px;font-weight:700}', '#pclt-mg .ul-row.next{background:rgba(255,212,121,.14);border-left:3px solid #ffd479;padding-left:7px}', '#pclt-mg .mg-list{overflow:auto;flex:1}', '#pclt-mg .mg-sec-h{display:flex;justify-content:space-between;align-items:center;padding:5px 10px;margin-top:2px;background:rgba(255,255,255,.05);color:#8fb8ff;font-size:12px;border-top:1px solid rgba(255,255,255,.08);cursor:pointer;user-select:none}', '#pclt-mg .mg-sec-r{display:flex;align-items:center;gap:6px}', '#pclt-mg .mg-sec-h small{color:#7d8798}',
    '#pclt-mg .mg-tog{all:unset;cursor:pointer;padding:0 4px;color:#9fb2cf;font-size:12px;line-height:1}', '#pclt-mg .g-row{display:flex;gap:6px;align-items:baseline;padding:3px 10px;cursor:pointer;border-top:1px solid rgba(255,255,255,.03)}', '#pclt-mg .g-row:hover{background:rgba(255,255,255,.05)}', '#pclt-mg .g-row.flash{background:rgba(47,111,228,.25)}', '#pclt-mg .g-row.owned{opacity:.6}', '#pclt-mg .g-row.hot{background:rgba(255,176,80,.16);box-shadow:inset 3px 0 0 #ffc46b;color:#ffe9c2;font-weight:600}', '#pclt-mg .g-row.warn{background:rgba(255,72,72,.34);box-shadow:inset 4px 0 0 #ff5a5a;color:#ffe1e1;font-weight:600}', '#pclt-mg .st.warn{background:rgba(255,72,72,.34);color:#ffe1e1;border-radius:4px;padding:1px 4px;font-weight:600}',
    '#pclt-mg .ta-box{padding:8px 10px;font-size:12px}', '#pclt-mg .ta-mon{font-size:12px;color:#ffe9c2;margin-bottom:5px}', '#pclt-mg .ta-mon small{color:#7d8798;margin-left:6px;font-size:12px}', '#pclt-mg .ta-cur{color:#7d8798;font-size:12px;margin-bottom:5px}', '#pclt-mg .ta-line{display:flex;align-items:center;gap:6px;margin:5px 0;color:#9aa4b2}', '#pclt-mg .ta-line select{flex:1;background:#20263a;color:#e9eef5;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:2px 4px;font-size:12px}', '#pclt-mg .ta-res{margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(255,150,0,.18);color:#ffd479;line-height:1.6}', '#pclt-mg .ta-res.none{background:rgba(255,255,255,.06);color:#9aa4b2}',
    '#pclt-mg .ta-res b{color:#fff3d6}', '#pclt-mg .ta-note{margin-top:6px;color:#7d8798;font-size:12px;line-height:1.6}', '#pclt-mg .g-here{font-style:normal;font-size:12px;margin-right:2px}', '#pclt-mg .g-n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}', '#pclt-mg .g-left{flex:1;display:flex;align-items:center;gap:2px;min-width:0}', '#pclt-mg .g-n.g-any{white-space:normal;overflow:visible;text-overflow:clip;flex:1;line-height:1.5}', '#pclt-mg .g-left .g-n{flex:0 1 auto;max-width:60%;}', '#pclt-mg .g-cond{color:#7d8798;font-size:12px;font-style:normal}', '#pclt-mg .g-sel{color:#8fe0ab;font-style:normal}', '#pclt-mg .g-loc{max-width:140px;font:12px system-ui,"Microsoft YaHei",sans-serif;color:#cfe0ff;background:#1b2130;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:0 2px;margin:0 2px;vertical-align:middle}',
    '#pclt-mg .g-t{flex:0 0 auto;font-size:12px;color:#9fb2cf;white-space:nowrap}', '#pclt-mg .g-t.ok{color:#8fe0ab}', '#pclt-mg .g-t.part{color:#ffd479}', '#pclt-mg .st{white-space:normal;line-height:1.5}', '#pclt-mg .raid-host{display:none;min-height:0;overflow:auto;flex:1}', '#pclt-mg .raid-host #pcra{position:static;width:auto;background:transparent;border:0;box-shadow:none;border-radius:0;overflow:visible;display:block}', '#pclt-mg .raid-host #pcra .body{max-height:none;overflow:visible}', '#pclt-mg .raid-host #pcra .simout{max-height:none;overflow:visible}',
    '#pclt-mg .candy-host{display:none;min-height:0;overflow:auto;flex:1}', '#pclt-mg .candy-host #pccandy{position:static;width:auto;max-width:none;background:transparent;border:0;box-shadow:none;border-radius:0;overflow:visible;display:block}', '#pclt-mg .candy-host #pccandy .bd{max-height:none;overflow:visible;padding:0}', '#pclt-mg .candy-host #pccandy .ft{position:sticky;bottom:0;background:rgba(18,22,30,.98);z-index:2}', '#pclt-mg .bloc-host{display:none;min-height:0;overflow:auto;flex:1}', '#pclt-mg .bloc-host #pcbloc{position:static;width:auto;max-width:none;background:transparent;border:0;box-shadow:none;border-radius:0;overflow:visible;display:block}', '#pclt-mg .bloc-host #pcbloc .bd{max-height:none;overflow:visible;padding:0}', '#pclt-mg .bloc-host #pcbloc .ft{position:sticky;bottom:0;background:rgba(18,22,30,.98);z-index:2}',
    '#pclt-mg .raid-warn{display:none;padding:6px 10px;color:#ffd479;background:rgba(181,118,31,.22);border-top:1px solid rgba(255,196,90,.45);font-size:12px;font-weight:700;text-align:center;line-height:1.45}', '#pclt-mg .mg-foot{padding:5px 10px;color:#95a3ba;font-size:12px;border-top:1px solid rgba(255,255,255,.08);display:flex;justify-content:space-between;gap:8px}', '#pclt-mg .hdr-r{color:#7d8798;font-size:12px;white-space:nowrap;margin-right:2px;display:inline-flex;align-items:center;gap:2px;flex:0 0 auto}', '#pclt-mg .hd .m-refresh{margin-left:0;background:transparent;color:#b7a6ff;border:0;padding:0 2px;font-size:0;line-height:0;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;flex:0 0 auto;cursor:pointer}', '#pclt-mg .hd .m-refresh svg{width:18px;height:18px;display:block;pointer-events:none}', '#pclt-mg .hd .m-refresh:hover{color:#dcd2ff}', '#pclt-mg .hd .hdr-r{margin-left:6px}', '#pclt-mg .hdr-r .chg-link{color:#9fd0ff;text-decoration:none;cursor:pointer;touch-action:manipulation;padding:2px 4px}',
    '#pclt-mg .hdr-r .chg-link:hover{text-decoration:underline}', '#pclt-mg .upd-bar{display:none;align-items:center;justify-content:center;gap:4px;padding:4px 10px;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(143,240,168,.06)}', '#pclt-mg .upd-bar .upd-link{color:#8ff0a8;text-decoration:none;font-weight:600;padding:2px 4px;border:1px solid rgba(143,240,168,.5);border-radius:4px;touch-action:manipulation}', '#pclt-mg .upd-bar .upd-link:hover{text-decoration:underline}', '#pclt-mg .chg{position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(18,22,30,.98);z-index:5;display:flex;flex-direction:column}', '#pclt-mg .chg-h{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:rgba(255,255,255,.06);font-size:12px;color:#ffe08a}', '#pclt-mg .chg-h .chg-x{background:none;border:0;color:#9aa4b2;font-size:15px;cursor:pointer;padding:0 2px}', '#pclt-mg .chg-body{padding:10px;overflow:auto;white-space:pre-wrap;color:#c9d2df;font-size:12px;line-height:1.7}',
    '#pclt-mg .chg-meta{margin-top:10px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.15);color:#7d8798;font-size:12px}', '#pclt-mg .diag-link{color:#7d8798;text-decoration:none;cursor:pointer}', '#pclt-mg .diag-link:hover{color:#9fd0ff}', '#pclt-mg,#pclt-mg *{font-family:system-ui,"Microsoft YaHei",sans-serif}', '#pclt-mg-tab{position:fixed;z-index:2147483000;top:70px;left:352px;width:40px;height:40px;padding:0;box-sizing:border-box;background:#fff;color:#1c2130;border:2px solid #fff;border-radius:8px;cursor:pointer;font:12px system-ui,"Microsoft YaHei",sans-serif;box-shadow:0 0 0 1px rgba(0,0,0,.35),0 4px 12px rgba(0,0,0,.45);display:none}', '#pclt-mg-tab img{width:32px;height:32px;display:block;margin:auto;pointer-events:none}', '@media (max-width:900px),(pointer:coarse){#pclt-mg{left:8px;top:60px;width:min(88vw,340px);max-height:min(72vh,620px);max-height:min(72dvh,620px);background:#12161e}#pclt-mg-tab{left:8px;top:60px}#pclt-mg .hd{padding:6px 8px}#pclt-mg .bar{gap:4px;padding:5px 8px}#pclt-mg .bar .m-tab{padding:3px 6px;font-size:12px}#pclt-mg .g-row{padding:2px 8px}#pclt-mg .mg-sec-h{padding:4px 8px}#pclt-mg.lc-mode{left:8px!important;right:8px!important;top:auto!important;bottom:8px!important;width:auto;max-width:none;background:rgba(15,21,33,.99);height:min(92vh,820px);height:min(92dvh,820px);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);border-radius:18px;box-shadow:0 18px 48px rgba(0,0,0,.58)}#pclt-mg.lc-mode .hd{padding:12px 15px 8px;cursor:default}#pclt-mg.lc-mode .hd b{font-size:14px}#pclt-mg.lc-mode .gbar{padding:8px 13px 0;gap:6px}#pclt-mg.lc-mode .m-group{padding:7px 15px;font-size:14px}#pclt-mg.lc-mode .bar{gap:6px;padding:8px 13px 9px}#pclt-mg.lc-mode .bar .m-tab{padding:7px 10px;font-size:13px;border-radius:8px}#pclt-mg.lc-mode .mg-list{overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#45576f transparent}#pclt-mg.lc-mode .mg-list::-webkit-scrollbar{width:4px}#pclt-mg.lc-mode .mg-list::-webkit-scrollbar-thumb{background:#45576f;border-radius:4px}#pclt-mg.lc-mode .mg-list::-webkit-scrollbar-track{background:transparent}#pclt-mg.lc-mode .lc{padding:0 13px 10px}#pclt-mg.lc-mode .lc-m-head{display:flex;align-items:flex-end;gap:9px;padding:12px 2px 4px}#pclt-mg.lc-mode .lc-m-head h1{margin:0;font-size:21px;line-height:1.2;color:#f2f6fc;letter-spacing:.5px;font-weight:700}#pclt-mg.lc-mode .lc-m-head span{font-size:12px;color:#8ea1ba;padding-bottom:2px}#pclt-mg.lc-mode .lc-m-sum{display:flex;align-items:center;gap:7px;height:34px;margin:6px 2px 10px;padding:0 12px;border-radius:10px;color:#a8ebc4;background:linear-gradient(90deg,rgba(38,145,101,.27),rgba(38,145,101,.08));border:1px solid rgba(75,198,143,.26);font-size:13px}#pclt-mg.lc-mode .lc-m-sum i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#58d89c;box-shadow:0 0 8px #45c68a}#pclt-mg.lc-mode .lc-m-sum b{font-size:15px}#pclt-mg.lc-mode .lc-cats{gap:8px;padding:8px 0 10px;border-radius:0}#pclt-mg.lc-mode .lc-cats label{font-size:14px}#pclt-mg.lc-mode .lc-region{height:50px;font-size:15px;border-radius:11px;padding:0 32px 0 13px}#pclt-mg.lc-mode .lc-head{padding:4px 3px 8px}#pclt-mg.lc-mode .lc-head b{font-size:16px}#pclt-mg.lc-mode .lc-head small{font-size:12px}#pclt-mg.lc-mode .lc-list{gap:7px}#pclt-mg.lc-mode .lc-row{min-height:64px;gap:10px;padding:8px 11px;border-radius:12px}#pclt-mg.lc-mode .lc-ava{--s:44;flex-basis:44px;width:44px;height:44px;border-radius:10px}#pclt-mg.lc-mode .lc-txt b{font-size:15px;line-height:1.25}#pclt-mg.lc-mode .lc-txt small{font-size:11px;margin-top:3px}#pclt-mg.lc-mode .lc-sw{gap:6px;padding:0 2px;margin:0;min-height:44px}#pclt-mg.lc-mode .lc-sw i{width:48px;height:28px}#pclt-mg.lc-mode .lc-sw i:after{top:3px;left:3px;width:22px;height:22px}#pclt-mg.lc-mode .lc-row.on .lc-sw i:after{left:23px}#pclt-mg.lc-mode .lc-sw em{font-size:11px;min-width:36px}#pclt-mg.lc-mode .mg-foot{padding:10px 15px 20px;font-size:12px;line-height:1.55;background:#101622;flex:0 0 auto}#pclt-mg.lc-mode .st{padding:0 15px 14px!important;font-size:12px!important;background:#101622}#pclt-mg .mg-list .g-row{flex-direction:column;align-items:stretch;gap:3px;padding:7px 9px;line-height:1.5}#pclt-mg .mg-list .g-row .g-left{flex-wrap:wrap;gap:4px 6px;align-items:center}#pclt-mg .mg-list .g-row .g-n{flex:none;max-width:100%;width:auto;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;font-size:13px;line-height:1.5}#pclt-mg .mg-list .g-row .g-left .g-n{flex:0 1 auto;max-width:100%}#pclt-mg .mg-list .g-row .g-t{white-space:normal;line-height:1.45;font-size:12px}#pclt-mg .mg-list .g-row .g-loc{flex:0 1 auto;min-width:0;max-width:100%;height:30px;min-height:30px;line-height:28px;font-size:12px;padding:0 24px 0 7px;border-radius:6px;box-sizing:border-box}#pclt-mg .mg-list .g-row.owned{opacity:.72}#pclt-mg .mg-list .mg-sec-h{padding:7px 9px;font-size:13px}}',
    'html[data-theme="light"] #pclt-mg,html[data-theme="light"] #pclt-mg-tip,html[data-theme="light"] #pcra:not(.embed),html[data-theme="light"] #pccandy:not(.embed),html[data-theme="light"] #pcbloc:not(.embed){filter:invert(1) hue-rotate(180deg)} html[data-theme="light"] #pclt-mg select,html[data-theme="light"] #pccandy select,html[data-theme="light"] #pcra select,html[data-theme="light"] #pcbloc select{filter:invert(1) hue-rotate(180deg);color-scheme:light!important;background-color:#fff!important;color:#1f2937!important;border-color:rgba(15,23,42,.25)!important} html[data-theme="light"] #pclt-mg select option,html[data-theme="light"] #pccandy select option,html[data-theme="light"] #pcra select option,html[data-theme="light"] #pcbloc select option{background:#fff;color:#1f2937} html[data-theme="light"] #pclt-mg select option:checked,html[data-theme="light"] #pccandy select option:checked,html[data-theme="light"] #pcra select option:checked,html[data-theme="light"] #pcbloc select option:checked{background:#dbeafe;color:#1f2937} html[data-theme="light"] #pclt-mg .lc-ava{filter:invert(1) hue-rotate(180deg)}',
    '#pclt-mg .dr-wrap{padding:8px 0}', '#pclt-mg .dr-center{text-align:center;margin:8px 0}', '#pclt-mg .dr-btn{display:inline-block;padding:6px 18px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-weight:600;font-size:12px}', '#pclt-mg .dr-btn[disabled]{opacity:.5;cursor:default}', '#pclt-mg .dr-hint{padding:0 10px;color:#7d8798;font-size:12px;line-height:1.6;text-align:center}', '#pclt-mg .dr-tag{display:inline-block;margin-left:4px;padding:0 4px;border-radius:3px;color:#fff;font-style:normal;font-size:11px;line-height:1.5;font-weight:600}', '#pclt-mg .dr-tag.first{background:#2f6fe4}', '#pclt-mg .dr-tag.reroll{background:#2a8f62}',
    '#pclt-mg .lc{padding:0 10px 6px;color:#e9eef5}', '#pclt-mg .lc-m-head,#pclt-mg .lc-m-sum{display:none}', '#pclt-mg .lc-note{padding:7px 9px;margin-bottom:8px;border:1px solid rgba(127,169,232,.28);border-radius:7px;background:rgba(47,111,228,.09);color:#aebdd4;font-size:12px;line-height:1.55}', '#pclt-mg .lc-note b{color:#d9e7ff;font-weight:700}', '#pclt-mg .lc-cats{display:flex;align-items:center;gap:8px;position:sticky;top:0;z-index:4;background:rgba(18,22,30,.985);padding:8px 0 7px;margin:0;box-shadow:0 5px 8px -7px rgba(0,0,0,.8)}', '#pclt-mg .lc-cats label{font-size:13px;font-weight:700;color:#9fb2cf;white-space:nowrap}', '#pclt-mg .lc-region{flex:1;min-width:0;height:38px;padding:0 32px 0 11px;border:1px solid rgba(127,169,232,.38);border-radius:8px;background:#182338;color:#e9eef5;font:600 13px system-ui,"Microsoft YaHei",sans-serif;cursor:pointer;outline:none}', '#pclt-mg .lc-region:focus{border-color:#6fa4ff;box-shadow:0 0 0 2px rgba(47,111,228,.22)}', '#pclt-mg .lc-region option{background:#182338;color:#e9eef5}', '#pclt-mg .lc-cat{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:7px 8px;border:1px solid rgba(255,255,255,.14);border-radius:6px;background:#182031;color:#c8d4e6;font:600 13px system-ui,"Microsoft YaHei",sans-serif;cursor:pointer}', '#pclt-mg .lc-cat:hover{border-color:rgba(127,169,232,.65)}', '#pclt-mg .lc-cat.sel{background:#2f6fe4;border-color:#6fa4ff;color:#fff;box-shadow:0 0 0 1px rgba(111,164,255,.2)}', '#pclt-mg .lc-cat span{font:11px/1.2 system-ui,"Microsoft YaHei",sans-serif;color:#8292a9;white-space:nowrap}', '#pclt-mg .lc-cat.has:not(.sel) span{color:#8fe0ab}', '#pclt-mg .lc-cat.sel span{color:#dbe9ff}', '#pclt-mg .lc-head{padding:5px 1px 4px}', '#pclt-mg .lc-head b{font-size:14px;color:#ffd479}', '#pclt-mg .lc-head small{margin-left:7px;color:#9aa9bf;font-size:12px}', '#pclt-mg .lc-bulk{display:flex;gap:6px;margin-bottom:7px}', '#pclt-mg .lc-bulk button{flex:1;padding:7px 6px;border-radius:6px;border:1px solid rgba(255,255,255,.14);font:600 12px system-ui,"Microsoft YaHei",sans-serif;cursor:pointer}', '#pclt-mg .lc-on{background:#1f7a54;color:#eafff4;border-color:#36a776!important}', '#pclt-mg .lc-off{background:#252d3c;color:#d4ddec}', '#pclt-mg .lc-bulk button[disabled]{opacity:.38;cursor:default}', '#pclt-mg .lc-list{display:flex;flex-direction:column;gap:5px}', '#pclt-mg .lc-row{display:flex;align-items:center;gap:7px;width:100%;padding:7px 8px;border:1px solid rgba(255,255,255,.09);border-radius:7px;background:rgba(255,255,255,.025);color:#dfe8f4;text-align:left;cursor:default;font:inherit}', '#pclt-mg .lc-row:not(.locked) .lc-sw:hover i{box-shadow:0 0 0 3px rgba(111,164,255,.18)}', '#pclt-mg .lc-row.on{border-color:rgba(56,178,124,.65);background:rgba(34,143,98,.16)}', '#pclt-mg .lc-row.locked{opacity:.45;cursor:default}', '#pclt-mg .lc-ava{--s:38;--k:calc(var(--s)/36);position:relative;flex:0 0 calc(var(--s)*1px);width:calc(var(--s)*1px);height:calc(var(--s)*1px);display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:9px;background:#d9e2ef;box-shadow:inset 0 0 0 2px #3b4d67,inset 0 0 0 3px rgba(255,255,255,.3);box-sizing:border-box}', '#pclt-mg .lc-ava img{position:absolute;left:50%;top:calc(var(--k)*3px);width:auto;height:auto;max-width:none;max-height:none;margin:0;display:block;image-rendering:pixelated;transform-origin:50% 0;transform:translate(-50%) scale(var(--k))}', '#pclt-mg .lc-ava img.ac-mon{position:static;left:auto;top:auto;width:100%;height:100%;object-fit:contain;transform:none;transform-origin:center}', '#pclt-mg .lc-ava b{color:#8ca0bd;font:700 12px/1.4 system-ui,"Microsoft YaHei",sans-serif}', '#pclt-mg .lc-row.on .lc-ava{box-shadow:inset 0 0 0 2px #6fdca8,inset 0 0 0 3px rgba(255,255,255,.24)}', '#pclt-mg .lc-txt{flex:1;min-width:0}', '#pclt-mg .lc-txt b{display:block;font-size:13px;color:#e9eef5;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}', '#pclt-mg .lc-txt small{display:block;font-size:11px;color:#8393a9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}', '#pclt-mg .lc-sw{display:inline-flex;align-items:center;justify-content:flex-end;gap:5px;flex:0 0 auto;appearance:none;-webkit-appearance:none;border:0;background:transparent;padding:5px 3px;margin:-5px -3px;border-radius:8px;color:inherit;font:inherit;cursor:pointer}', '#pclt-mg .lc-sw i{position:relative;display:inline-block;width:30px;height:17px;border-radius:999px;background:#3b4556}', '#pclt-mg .lc-sw i:after{content:"";position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#c3ccd9;transition:left .15s}', '#pclt-mg .lc-row.on .lc-sw i{background:#2aa66f}', '#pclt-mg .lc-row.on .lc-sw i:after{left:15px;background:#fff}', '#pclt-mg .lc-sw em{font:600 11px system-ui,"Microsoft YaHei",sans-serif;color:#8f9db1;font-style:normal;min-width:38px;text-align:right}', '#pclt-mg .lc-row.on .lc-sw em{color:#8fe0ab}', '#pclt-mg .lc-empty{padding:14px 10px;text-align:center;color:#93a2b8}',
  ].join('');
  var box, tabBtn, listEl, footEl, statusEl, secCollapsed = [true, true, true, true];
  var tasteUid = '', tasteLike = '', tasteHate = '', tasteForm = '', tasteSig = '', tasteSelAt = 0;
  function defaultStatus() {
    if (!statusEl) return;
    statusEl.textContent = '';
    clearWarn();
  }
  function say(t) {
    if (!statusEl) return;
    clearWarn();
    statusEl.textContent = t;
    clearTimeout(say._t);
    say._t = setTimeout(function () { if (statusEl.textContent === t) defaultStatus(); }, 10000);
  }
  function copyText(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); return; }
    } catch (e) { }
    try {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    } catch (e) { }
  }
  function activeScreenId() {
    var el = document.querySelector('[id^="screen-"].active');
    return el ? el.id : '';
  }
  var LEGEND_RAID_ZONES = [71501, 73801, 73821, 77191, 71502, 73841, 73811, 73831];
  function inRaidRun() {
    try {
      var s = readSave();
      if (!s || !s.adv) return false;
      var a = s.adv;
      if (a.event || a.tower) return true;          // 活动 / 团战 / 糖果工厂 / 对战塔
      var z = a.zone;
      if (!z) return false;
      if (LEGEND_RAID_ZONES.indexOf(+z.id) >= 0) return true;   // 传说超级团战（原始盖欧卡等）
      if (z.elite || z.mcap) return true;
      if (+z.id === 493 || z.wb || z.mega) return true;  // 世界 Boss / 超级团战
      return false;                                 // 其他传说区域允许跳转
    } catch (e) { return false; }
  }
  function openMap(region, chapter, teamText) {
    if (inRaidRun() || document.querySelector('#screen-raid.active')) {
      return sayWarn('活动进行中，暂时无法跳转！');
    }
    var tries = 0;
    var seq = [];
    var step = function () {
      tries++;
      var mapEl = document.querySelector('#screen-map.active');
      if (mapEl) {
        if (chapter != null) {
          var row = mapEl.querySelector('.mp-row[data-ch="' + chapter + '"]');
          if (!row && region) {
            var rg = mapEl.querySelector('.rg[data-rg="' + region + '"]');
            if (rg && !rg.classList.contains('active')) rg.click();
          }
          if (row) {
            if (!row.classList.contains('sel')) row.click();
            var jmsg = '已打开地图 · ' + (REGION_CN[region] || region || '') + ' · 章节 ' + chapter +
              (teamText ? ' · 队伍中请携带 ' + teamText + '！' : '');
            return teamText ? sayWarn(jmsg) : say(jmsg);
          }
          if (tries < 4) return setTimeout(step, 250);
          return say('地图已打开，但没找到章节 ' + chapter);
        }
        if (region) {
          var rg2 = mapEl.querySelector('.rg[data-rg="' + region + '"]');
          if (rg2 && !rg2.classList.contains('active')) rg2.click();
        }
        return say('已打开地图' + (region ? ' · ' + (REGION_CN[region] || region) : ''));
      }
      var cur = activeScreenId();
      seq.push(cur);
      var repeated = cur && seq.filter(function (x) { return x === cur; }).length >= 3;
      var pingpong = seq.length >= 4 && seq[seq.length - 4] === cur;
      if (tries > 6 || repeated || pingpong) {
        return say('当前在活动/团战界面，先退出再点跳转', true);
      }
      if (document.querySelector('#screen-adventure.active')) {
        var cb = document.querySelector('#chapter-btn');
        if (cb) cb.click();
      } else {
        var advTab = document.querySelector('#tabs [data-screen="adventure"]');
        if (advTab) advTab.click();
      }
      setTimeout(step, 250);
    };
    try { step(); } catch (e) { say('打开地图失败：' + e.message); }
  }
  function aggUnder(slot) {
    var res = slot.res || {};
    var out = { money: 0, shards: 0, items: {}, geodes: [0, 0, 0, 0, 0], fossils: [], floors: res.floors || 0 };
    ((res.loot) || []).forEach(function (grp) {
      (grp || []).forEach(function (it) {
        if (!it) return;
        if (it.k === 'money') out.money += it.n || 0;
        else if (it.k === 'shards') out.shards += it.n || 0;
        else if (it.k === 'item') out.items[it.id] = (out.items[it.id] || 0) + 1;
        else if (it.k === 'geode') out.geodes[it.t] = (out.geodes[it.t] || 0) + 1;
        else if (it.k === 'fossil') out.fossils.push({ id: it.id, reg: it.reg || 'kanto' });
      });
    });
    return out;
  }
  function underMonName(id) {
    try { if (window.__pcRaid && window.__pcRaid.name) return window.__pcRaid.name(id); } catch (e) { }
    return monName ? monName(id) : String(id);
  }
  function underThemeName(key) {
    return UG_THEME_CN[key] || key || '未知';
  }
  function underFmt(v) {
    return Number(v || 0).toLocaleString();
  }
  function underLootText(l) {
    if (!l) return '';
    var geodes = (l.geodes || [0, 0, 0, 0, 0]).map(function (n, i) {
      return n ? (GEODE_CN[i] || ('晶洞' + i)) + '×' + n : '';
    }).filter(Boolean).join('、') || '0';
    return '金币 ' + underFmt(l.money) + ' · 碎片 ' + underFmt(l.shards) +
      ' · 晶洞 ' + geodes + ' · 稀有糖 ' + underFmt(l.rareCandy);
  }
  function underValueLabel() {
    return '战利品价值<span class="ul-info" tabindex="0" aria-label="战利品价值算法说明">?</span>';
  }
  function underValueTipHtml() {
    return '<div class="tip-h">战利品价值算法</div>' +
      '<div class="tip-sub">价值 = 碎片×1 + 金币÷5000 + 晶洞折算 + 稀有糖×20</div>' +
      '<div class="tip-row"><span>碎片</span><b>每个 1</b></div>' +
      '<div class="tip-row"><span>金币</span><b>每 5000 计 1</b></div>' +
      '<div class="tip-row"><span>晶洞</span><b>按宝石价的一半</b></div>' +
      '<div class="tip-sub">普通 50 · 少见 85 · 稀有 170 · 传说 500 · 至高 2500</div>' +
      '<div class="tip-row"><span>稀有糖</span><b>每个 20</b></div>' +
      '<div class="tip-note">其他道具、化石、石板等不计入。</div>' +
      '<div class="tip-note">内部保留 2 位小数，界面四舍五入显示；最高层数目标下，价值只在层数相同时作次级比较。</div>';
  }
  function megaCatTipHtml(ci) {
    var tips = [
      '对应章节开启后，多数是只在特定天气下出现的章节团战 BOSS；每击败一次，计数 +1（预测次数 -1）。路卡利欧石是例外：没有天气要求，且固定为异色奖励。',
      '卡洛斯地区通关后，只在普通野生战斗胜利时计数：满足该条目的天气/昼夜与地点要求（部分条目无要求或不限地点），击败对应进化家族的野生宝可梦，计数 +1（预测次数 -1）。训练家、Boss、活动等战斗不计数。',
      '卡洛斯地区通关后，若条目有天气/昼夜要求则需满足；在对应章节生成时，队伍需携带该条目指定的全部宝可梦。同一颗石每次判定至少间隔 15 场战斗，每判定一次计数 +1（预测次数 -1）。',
      '卡洛斯地区通关后，通过其他途径获得的超级进化石：地下至高晶洞随机开出（有连续未出保底）、阶位达标奖励、对战塔层数奖励、寄养屋孵化或累计、推币机计数等。'
    ];
    return '<div class="tip-h">' + ['超级 BOSS', '野生掉落', '定点仪式', '特殊途径'][ci] + '说明</div>' +
      '<div class="tip-sub">' + tips[ci] + '</div>';
  }
  function underOptimizePc(args, onProgress) { if (!window.__pcltSim) return Promise.reject(new Error('模拟组件尚未就绪')); return window.__pcltSim.request('under', args || {}, { onProgress: onProgress }); }
  window.__pcUnder = underOptimizePc;
  function underResultKey(bay, objective) { return bay + '|' + String(Number(UNDER_OPT.start) || 1) + '|' + (objective === 'loot' ? 'loot' : 'floors'); }
  function underShowCached(bay, objective) { var res = UNDER_OPT.results[underResultKey(bay, objective)] || null; UNDER_OPT.result = res; UNDER_OPT.resultBay = res ? bay : -1; UNDER_OPT.resultObjective = res ? (objective === 'loot' ? 'loot' : 'floors') : ''; return res; }
  function computeUnderOpt(bay) {
    if (UNDER_OPT.busy || UNDER_OPT.applying) return;
    var objective = UNDER_OPT.objective === 'loot' ? 'loot' : 'floors';
    UNDER_OPT.busy = true;
    UNDER_OPT.busyBay = bay;
    UNDER_OPT.progress = '准备模拟…';
    UNDER_OPT.result = null;
    UNDER_OPT.resultBay = -1;
    UNDER_OPT.resultObjective = '';
    UNDER_OPT.error = '';
    UNDER_OPT.errorBay = -1;
    UNDER_OPT.applyError = '';
    UNDER_OPT.applyNotice = '';
    render();
    underOptimizePc({ bay: bay, start: Number(UNDER_OPT.start) || 1, objective: objective }, function (m) { if (!UNDER_OPT.busy) return; if (m && m.label) { UNDER_OPT.progress = String(m.label); render(); } }).then(function (res) {
      UNDER_OPT.busy = false;
      UNDER_OPT.busyBay = -1; UNDER_OPT.progress = '';
      UNDER_OPT.resultBay = bay;
      UNDER_OPT.resultObjective = objective;
      var rkey = underResultKey(bay, objective);
      if (res && res.error) {
        delete UNDER_OPT.results[rkey];
        UNDER_OPT.result = null;
        UNDER_OPT.error = String(res.error);
        UNDER_OPT.errorBay = bay;
      } else {
        UNDER_OPT.results[rkey] = res;
        UNDER_OPT.result = res;
        UNDER_OPT.error = '';
        UNDER_OPT.errorBay = -1;
      }
      render();
    }, function (err) {
      UNDER_OPT.busy = false;
      UNDER_OPT.busyBay = -1; UNDER_OPT.progress = '';
      delete UNDER_OPT.results[underResultKey(bay, objective)];
      UNDER_OPT.result = null;
      UNDER_OPT.error = String((err && err.message) || err);
      UNDER_OPT.errorBay = bay;
      render();
    });
  }
  function underResultHtml(r) {
    var avg = Number(r && r.avgRuns) > 1;
    var loot = (r && r.loot) || {};
    var floors = Number(r && r.floors) || 0;
    var value = r && r.lootValue != null ? r.lootValue : loot.value;
    var out = ['<div class="ul-sec">模拟方案' + (avg ? '（' + esc(String(r.avgRuns)) + '次平均）' : '（模拟）') + '</div>'];
    out.push('<div class="ul-row"><span>' + (avg ? '平均最高层数' : '最高层数') + '</span><b>' + esc(String(floors)) + '</b></div>');
    out.push('<div class="ul-row"><span>' + (avg ? '平均' : '') + underValueLabel() + '</span><b>' + esc(underFmt(Math.round(Number(value) || 0))) + '</b></div>');
    if (avg) out.push('<div class="ul-row"><span>样本最低层数（' + esc(String(r.avgRuns)) + '次）</span><b>' + esc(String(r.worst != null ? r.worst : '-')) + '</b></div><div class="ul-row"><span>层数标准差</span><b>' + esc(String(r.stdFloors != null ? r.stdFloors : '-')) + '</b></div><div class="ul-row"><span>稳健层数评分</span><b>' + esc(String(r.riskFloors != null ? r.riskFloors : '-')) + '</b></div><div class="ul-row"><span>稳健收益评分</span><b>' + esc(String(r.riskValue != null ? r.riskValue : '-')) + '</b></div>');
    out.push('<div class="ul-row"><span>起始层<b style="color:#ffd479">（已固定）</b></span><b>' + esc(String(r.start)) +
      (Number(r.startBonus) > 1 ? '（加成 ×' + esc(String(r.startBonus)) + '）' : '') + '</b></div>');
    if (Number(r.left) <= 0) {
      out.push('<div class="ul-items">今日探险次数已用完；方案仅用于预先配置队伍。</div>');
    }
    (r.team || []).forEach(function (m, i) {
      out.push('<div class="ul-row"><span>' + (i + 1) + '.</span><b>' + esc(underMonName(m.id)) +
        (m.shiny ? ' ✨' : '') + ' Lv.' + esc(String(m.level)) + ' · 阶' + esc(String(m.rank || 0)) + '</b></div>');
    });
    var teamNo = (Number(r.bay) || 0) + 1;
    out.push('<div class="ul-pick"><button class="ug-opt-btn ug-apply-btn"' + (UNDER_OPT.applying ? ' disabled' : '') + '>' +
      (UNDER_OPT.applying ? '上阵中…' : '一键上阵') + '</button></div>');
    out.push('<div class="ul-items">上阵前请打开游戏内「队伍' + teamNo +
      ' · 地下通道」的队伍编辑界面；会核对队伍编号，打开其他队伍时不会上阵。只替换队伍，不会自动开始探险；请在游戏内也选择<b style="color:#ffd479">起始层' + esc(String(r.start)) + '</b>。</div>');
    if (UNDER_OPT.applyNotice) out.push('<div class="ul-items" style="color:#7fe0a0">' + esc(UNDER_OPT.applyNotice) + '</div>');
    if (UNDER_OPT.applyError) out.push('<div class="ul-items" style="color:#ff8c8c">' + esc(UNDER_OPT.applyError) + '</div>');
    if (r.loot) out.push('<div class="ul-items">' + esc(underLootText(r.loot)) + '</div>');
    out.push('<div class="ul-items">只从当前可上场宝可梦（未出发、未在其他探险队、未在糖果工厂）中选择；只给方案，不会自动派出。' + (avg ? '先按所选起始层单种子初筛，前2名各模拟' + r.avgRuns + '次，按稳健层数评分（平均层数－0.5×层数标准差）排名，同时显示稳健收益评分；实际层数与掉落仍有浮动。' : '单次模拟，实际层数与掉落会有浮动。') + '</div>');
    return out.join('');
  }
  function underEditorInfo() {
    var root = document.getElementById('evt-pick');
    if (!root || !root.classList.contains('open')) return null;
    var head = document.getElementById('evt-pick-head');
    if (!head || !head.querySelector('.ug-leg')) return null;
    var h2 = head.querySelector('h2');
    var text = String((h2 && h2.textContent) || head.textContent || '').trim();
    var m = text.match(/\d+/);
    return { team: m ? Number(m[0]) : 0, text: text };
  }
  function applyUnderTeam(result) {
    if (!result || UNDER_OPT.applying) return;
    var bay = Number(result.bay);
    if (!isFinite(bay)) {
      UNDER_OPT.applyError = '方案缺少队伍编号，已取消上阵';
      UNDER_OPT.applyNotice = '';
      render();
      return;
    }
    var expected = bay + 1;
    var info = underEditorInfo();
    if (!info) {
      UNDER_OPT.applyError = '请先打开游戏内「队伍' + expected + ' · 地下通道」的队伍编辑界面';
      UNDER_OPT.applyNotice = '';
      render();
      return;
    }
    if (!info.team) {
      UNDER_OPT.applyError = '无法识别当前队伍编号，已取消上阵';
      UNDER_OPT.applyNotice = '';
      render();
      return;
    }
    if (info.team !== expected) {
      UNDER_OPT.applyError = '当前打开的是队伍' + info.team + ' · 地下通道，不是队伍' + expected + ' · 地下通道，已取消上阵';
      UNDER_OPT.applyNotice = '';
      render();
      return;
    }
    var API = window.__pcAPI || null;
    var G = API && API.Game;
    if (!G || !G.S || !Array.isArray(G.S.mons)) {
      UNDER_OPT.applyError = '读不到游戏存档，请刷新页面后再试';
      UNDER_OPT.applyNotice = '';
      render();
      return;
    }
    var team = result.team || [];
    if (team.length !== 3 || team.some(function (m) { return !m || !m.uid; })) {
      UNDER_OPT.applyError = '推荐队伍数据不完整';
      UNDER_OPT.applyNotice = '';
      render();
      return;
    }
    var want = team.map(function (m) { return m.uid; });
    var by = {};
    G.S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
    if (want.some(function (u) { return !by[u]; })) {
      UNDER_OPT.applyError = '推荐队伍中有宝可梦已不在当前 PC 中';
      UNDER_OPT.applyNotice = '';
      render();
      return;
    }
    function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
    function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
    function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    function waitFor(fn, ms) {
      return new Promise(function (resolve) {
        var t0 = Date.now();
        (function tick() {
          var v = null;
          try { v = fn(); } catch (e) { }
          if (v) return resolve(v);
          if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
          setTimeout(tick, 30);
        })();
      });
    }
    function setField(el, v) {
      if (!el) return;
      try {
        var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        d.set.call(el, v);
      } catch (e) { el.value = v; }
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function tap(el) {
      if (!el) return;
      var r = el.getBoundingClientRect();
      var x = r.x + r.width / 2, y = r.y + r.height / 2;
      var base = {
        bubbles: true, cancelable: true, composed: true, pointerId: 7,
        pointerType: 'mouse', isPrimary: true, button: 0, clientX: x, clientY: y
      };
      el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ buttons: 1 }, base)));
      el.dispatchEvent(new PointerEvent('pointerup', Object.assign({ buttons: 0 }, base)));
    }
    function currentInfo() {
      var x = underEditorInfo();
      return x && x.team === expected ? x : null;
    }
    function teamNow() {
      var cells = qa('#evt-team .slot[data-uid]');
      cells.sort(function (a, b) {
        var sa = Number(a.getAttribute('data-slot')), sb = Number(b.getAttribute('data-slot'));
        if (isNaN(sa) || isNaN(sb)) return 0;
        return sa - sb;
      });
      var out = [];
      cells.forEach(function (el) {
        var u = el.getAttribute('data-uid');
        if (u && out.indexOf(u) < 0) out.push(u);
      });
      return out;
    }
    function slotEl(uid) {
      return qa('#evt-team .slot[data-uid]').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
    }
    function cellEl(uid) {
      return qa('#evt-pc .pc-cell:not(.evt-lock)').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
    }
    async function closeFilters() {
      if (q('#evt-shiny.on')) {
        var sh = q('#evt-shiny');
        if (sh) sh.click();
        await sleep(40);
      }
      for (var i = 0; i < 12; i++) {
        var all = q('#evt-active [data-clear="all"]');
        if (all) { all.click(); await sleep(40); continue; }
        var pills = qa('#evt-active [data-clear]');
        if (pills.length) { pills[0].click(); await sleep(40); continue; }
        break;
      }
      var search = q('#evt-search');
      if (search) setField(search, '');
    }
    function gameNames(id) {
      var out = [];
      function add(v) {
        if (v == null) return;
        v = String(v).trim();
        if (v && out.indexOf(v) < 0) out.push(v);
      }
      try { add(G.DEX && G.DEX[id] && G.DEX[id].name); } catch (e) { }
      add(underMonName(id));
      try {
        if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
          var base = API.FORMS.baseOf(id);
          if (base) {
            add(G.DEX && G.DEX[base] && G.DEX[base].name);
            add(underMonName(base));
            var lab = API.FORMS.label ? API.FORMS.label(id) : '';
            if (lab) {
              var bn = (G.DEX && G.DEX[base] && G.DEX[base].name) || underMonName(base);
              add(bn + '·' + lab);
              add(lab);
            }
          }
        }
      } catch (e) { }
      return out;
    }
    async function findCell(uid) {
      var cell = cellEl(uid);
      if (cell) return cell;
      var m = by[uid];
      var names = gameNames(m.id);
      var search = q('#evt-search');
      for (var i = 0; i < names.length; i++) {
        if (!search) break;
        setField(search, names[i]);
        await sleep(90);
        cell = await waitFor(function () { return cellEl(uid); }, 1600);
        if (cell) return cell;
      }
      if (search) { setField(search, ''); await sleep(90); }
      cell = cellEl(uid);
      if (cell) return cell;
      var grid = q('#evt-pc');
      if (!grid) return null;
      var sc = grid;
      while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      sc = sc || document.scrollingElement;
      if (!sc) return null;
      var y0 = sc.scrollTop;
      for (var j = 0; j < 60 && !cell; j++) {
        sc.scrollTop = y0 + j * Math.max(200, sc.clientHeight * 0.7);
        await sleep(110);
        cell = cellEl(uid);
        if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
      }
      return cell;
    }
    async function takeOut(uid) {
      var s = slotEl(uid);
      if (!s) throw new Error(underMonName(by[uid].id) + ' 不在当前队伍槽位里');
      s.scrollIntoView({ block: 'center' });
      await sleep(40);
      tap(s);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
      await sleep(60);
      if (!ok) throw new Error(underMonName(by[uid].id) + ' 从队伍里移出失败');
    }
    async function putIn(uid) {
      var cell = await findCell(uid);
      if (!cell) throw new Error(underMonName(by[uid].id) + ' 在队伍编辑界面中找不到（可能在别的队伍或今日已出发）');
      cell.scrollIntoView({ block: 'center' });
      await sleep(70);
      cell = cellEl(uid) || cell;
      tap(cell);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
      await sleep(60);
      if (!ok) throw new Error(underMonName(by[uid].id) + ' 没有进入队伍（可能在别的队伍或今日已出发）');
    }
    async function clearTeam() {
      var guard = 0;
      while (teamNow().length && guard++ < 10) {
        await takeOut(teamNow()[0]);
      }
      if (teamNow().length) throw new Error('清空当前队伍失败');
    }
    async function setTeamOrder(list) {
      await clearTeam();
      for (var i = 0; i < list.length; i++) {
        await putIn(list[i]);
      }
      var now = teamNow();
      for (var j = 0; j < list.length; j++) {
        if (now[j] !== list[j]) throw new Error('上阵后队伍顺序不一致');
      }
    }
    var prev = teamNow();
    UNDER_OPT.applying = true;
    UNDER_OPT.applyError = '';
    UNDER_OPT.applyNotice = '正在通过队伍' + expected + ' · 地下通道的队伍编辑界面上阵…';
    render();
    (async function () {
      try {
        if (!currentInfo()) throw new Error('当前队伍编辑界面已切换，已取消上阵');
        if (prev.join('|') === want.join('|')) {
          UNDER_OPT.applyNotice = '队伍已经是推荐阵容';
          return;
        }
        await closeFilters();
        if (!currentInfo()) throw new Error('当前队伍编辑界面已切换，已取消上阵');
        await setTeamOrder(want);
        if (!currentInfo()) throw new Error('当前队伍编辑界面已切换，已停止上阵');
        UNDER_OPT.applyNotice = '已上阵到队伍' + expected + ' · 地下通道';
        UNDER_OPT.applyError = '';
      } catch (e) {
        var restored = '';
        try {
          if (currentInfo() && prev.length) {
            await setTeamOrder(prev);
            restored = '，已恢复原队伍';
          }
        } catch (e2) {
          restored = '，恢复原队伍失败';
        }
        UNDER_OPT.applyError = String((e && e.message) || e) + restored;
        UNDER_OPT.applyNotice = '';
      } finally {
        UNDER_OPT.applying = false;
        render();
      }
    })();
  }
  var BAY_CN = ['第一队', '第二队', '第三队', '第四队'];
  function renderUnder(save) {
    setStatus('');
    var all = (save && save.under && save.under.slots) || [], UC = (window.__pcAPI && window.__pcAPI.CONFIG && window.__pcAPI.CONFIG.UNDERGROUND) || {}; var ugStarts = [1].concat((UC.START_FLOORS || [25, 50, 75, 100, 150]).filter(function (f) { return (Number(save && save.under && save.under.best) || 0) >= f; })); if (ugStarts.indexOf(Number(UNDER_OPT.start) || 0) < 0) UNDER_OPT.start = ugStarts[0];
    var maxExtra = Array.isArray(UC.SLOT_BUY) ? UC.SLOT_BUY.length : 3;
    var cap = Math.max(Number(UC.SLOTS) || 1, 1) + Math.min(Math.max(0, Number(save && save.under && save.under.extra) || 0), maxExtra);
    cap = Math.max(cap, all.length); all.forEach(function (sl) { if (sl.bay != null) cap = Math.max(cap, sl.bay + 1); });
    var bays = [];
    for (var i = 0; i < cap; i++) {
      bays.push(all.filter(function (sl) { return sl.bay === i; })[0] || null);
    }
    if (slotIdx >= bays.length) slotIdx = 0;
    var opts = bays.map(function (sl, i) {
      return '<option value="' + i + '"' + (i === slotIdx ? ' selected' : '') + '>' + (BAY_CN[i] || ('位置 ' + (i + 1))) + '</option>';
    }).join('');
    var sl = bays[slotIdx];
    var h = [];
    h.push('<div class="ul-pick">查看：<select class="ul-sel"' + (UNDER_OPT.applying ? ' disabled' : '') + '>' + opts + '</select></div>');
    if (!sl) {
      var themeKey = (save && save.under && save.under.next && save.under.next[slotIdx]) || '';
      var underStatus = '当前未派出';
      if (UNDER_OPT.applying) underStatus = '正在上阵队伍…';
      else if (UNDER_OPT.busy && UNDER_OPT.busyBay === slotIdx) underStatus = UNDER_OPT.progress || '正在模拟候选队伍并复测，约 1 分钟…';
      h.push('<div class="ul-row"><span>状态 / 主题</span><b>' + underStatus + ' · ' + esc(underThemeName(themeKey)) + '</b></div>');
      h.push('<div class="ul-pick">起始层：<select class="ul-sel ul-start"' + ((UNDER_OPT.busy || UNDER_OPT.applying) ? ' disabled' : '') + '>' + ugStarts.map(function (f) { return '<option value="' + f + '"' + (Number(UNDER_OPT.start) === Number(f) ? ' selected' : '') + '>' + f + ' 层</option>'; }).join('') + '</select></div>');
      h.push('<div class="ul-pick"><button class="ug-opt-btn"' + ((UNDER_OPT.busy || UNDER_OPT.applying) ? ' disabled' : '') + '>' +
        (UNDER_OPT.applying ? '上阵中…' :
          (UNDER_OPT.busy ? (UNDER_OPT.busyBay === slotIdx ? '计算中…' : '其他位置计算中…') : '计算推荐队伍')) + '</button></div>');
      if (UNDER_OPT.error && UNDER_OPT.errorBay === slotIdx) {
        h.push('<div class="ul-row"><span>错误</span><b>' + esc(UNDER_OPT.error) + '</b></div>');
      }
      if (UNDER_OPT.result && UNDER_OPT.resultBay === slotIdx && UNDER_OPT.resultObjective === UNDER_OPT.objective) {
        h.push(underResultHtml(UNDER_OPT.result));
      }
      listEl.innerHTML = h.join('');
      var selEl0 = listEl.querySelector('.ul-sel');
      if (selEl0) selEl0.onchange = function () {
        if (UNDER_OPT.applying) return;
        slotIdx = Number(selEl0.value) || 0;
        UNDER_OPT.error = '';
        UNDER_OPT.errorBay = -1;
        UNDER_OPT.applyError = '';
        UNDER_OPT.applyNotice = '';
        underShowCached(slotIdx, UNDER_OPT.objective);
        render();
      };
      var startEl = listEl.querySelector('.ul-start'); if (startEl) startEl.onchange = function () { if (UNDER_OPT.applying) return; UNDER_OPT.start = Number(startEl.value) || 1; UNDER_OPT.error = ''; UNDER_OPT.errorBay = -1; UNDER_OPT.applyError = ''; UNDER_OPT.applyNotice = ''; underShowCached(slotIdx, UNDER_OPT.objective); render(); };
      var optBtn = listEl.querySelector('.ug-opt-btn');
      if (optBtn) optBtn.onclick = function () { computeUnderOpt(slotIdx); };
      var applyBtn = listEl.querySelector('.ug-apply-btn');
      if (applyBtn) applyBtn.onclick = function () { applyUnderTeam(UNDER_OPT.result); };
      if (UNDER_OPT.applying) {
        setFoot('地下探险 · 正在上阵队伍…');
      } else if (UNDER_OPT.busy) {
        setFoot('地下探险 · ' + (UNDER_OPT.progress || '正在模拟队伍方案…'));
      } else if (UNDER_OPT.error && UNDER_OPT.errorBay === slotIdx) {
        setFoot('地下探险 · 模拟失败');
      } else if (UNDER_OPT.result && UNDER_OPT.resultBay === slotIdx && UNDER_OPT.resultObjective === UNDER_OPT.objective) {
        setFoot('地下探险 · 队伍方案（模拟）');
      } else {
        setFoot('地下探险 · 选择起始层后计算推荐队伍');
      }
      return;
    }
    var a = aggUnder(sl);
    var left = Math.max(0, (Number(sl.end) || 0) - Date.now());
    var mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
    var timeTxt = left > 0 ? (mm + ' 分 ' + (ss < 10 ? '0' : '') + ss + ' 秒') : '已完成';
    var items = Object.keys(a.items).map(function (id) {
      return (ITEM_CN[id] || id) + ' ×' + a.items[id];
    });
    var geo = a.geodes.map(function (n, t) {
      return n ? (GEODE_CN[t] || ('晶洞' + t)) + ' ×' + n : '';
    }).filter(Boolean);
    h.push('<div class="ul-row"><span>状态 / 主题</span><b>' + (left > 0 ? '进行中' : '已完成') + ' · ' + esc(underThemeName(sl.theme)) + '</b></div>');
    h.push('<div class="ul-row"><span>预计层数</span><b>' + a.floors + '</b></div>');
    h.push('<div class="ul-row"><span>剩余时间</span><b>' + timeTxt + '</b></div>');
    h.push('<div class="ul-row"><span>金币</span><b>' + Number(a.money).toLocaleString() + '</b></div>');
    if (a.shards) h.push('<div class="ul-row"><span>碎片</span><b>' + a.shards + '</b></div>');
    if (items.length) h.push('<div class="ul-sec">道具</div><div class="ul-items">' + items.join('、') + '</div>');
    if (geo.length) h.push('<div class="ul-sec">晶洞</div><div class="ul-items">' + geo.join('、') + '</div>');
    if (a.fossils.length) {
      var baseN = Number(save.fossilN) || 0;
      var fosHtml = a.fossils.map(function (f, i) {
        var regObj = null;
        for (var ri = 0; ri < W_REGIONS.length; ri++) {
          if (W_REGIONS[ri].key === f.reg) { regObj = W_REGIONS[ri]; break; }
        }
        var rate = Math.min(1, (1 / 2048) * (regObj && wDexDone(save, regObj) ? 2 : 1));
        var shiny = roll('fossil', baseN + i, 0) < rate;
        var nm = FOSSIL_CN[f.id] || ('#' + f.id);
        return shiny ? ('<b class="fos-shiny">' + nm + ' ★</b>') : nm;
      }).join('、');
      h.push('<div class="ul-sec">化石 <span class="muted">（异色按现在收取计算）</span></div><div class="ul-items">' + fosHtml + '</div>');
    }
    listEl.innerHTML = h.join('');
    var selEl = listEl.querySelector('.ul-sel');
    if (selEl) selEl.onchange = function () {
      slotIdx = Number(selEl.value) || 0;
      underShowCached(slotIdx, UNDER_OPT.objective);
      render();
    };
    setFoot('地下探险 · 数据来自已结算的探险结果');
  }
  function setFoot(left) {
    footEl.textContent = left;
  }
  var W_REGIONS = [
    { key: 'kanto', cn: '关都', ch: [0, 13], dex: [1, 151] },
    { key: 'johto', cn: '城都', ch: [14, 30], dex: [152, 251] },
    { key: 'hoenn', cn: '丰缘', ch: [31, 47], dex: [252, 386] },
    { key: 'sinnoh', cn: '神奥', ch: [48, 65], dex: [387, 493] },
    { key: 'unova', cn: '合众', ch: [66, 83], dex: [494, 649] },
    { key: 'kalos', cn: '卡洛斯', ch: [84, 101], dex: [650, 721] }
  ];
  function wRegion(save) {
    var ch = ((save || {}).adv || {}).chapter;
    if (ch == null) return W_REGIONS[0];
    for (var i = 0; i < W_REGIONS.length; i++) {
      if (ch >= W_REGIONS[i].ch[0] && ch <= W_REGIONS[i].ch[1]) return W_REGIONS[i];
    }
    return W_REGIONS[0];
  }
  function wDexDone(save, reg) {
    var dex = (save && save.dex) || {};
    for (var id = reg.dex[0]; id <= reg.dex[1]; id++) {
      if (!dex[id]) return false;
    }
    return true;
  }
  function wBuff(save) {
    try {
      var b = ((save || {}).buffs || {}).shiny;
      if (!b || !b.until) return { on: false, left: 0 };
      var left = Number(b.until) - Date.now();
      return { on: left > 0, left: Math.max(0, left) };
    } catch (e) { return { on: false, left: 0 }; }
  }
  function wScan(save, mode) {
    var start = Number(save && save.wildN) || 0;
    var reg = wRegion(save);
    var rate = Math.min(1, (1 / 2048) * (wDexDone(save, reg) ? 2 : 1));
    var sb = wBuff(save);
    var useBuff = mode === 'on' ? true : (mode === 'off' ? false : sb.on);
    if (useBuff) rate = Math.min(1, rate * 2);
    var hits = [];
    for (var k = start; k < start + 300000 && hits.length < 5; k++) {
      if (roll('wild', k, 0) < rate) hits.push(k);
    }
    return { start: start, reg: reg, rate: rate, buff: sb.on ? 2 : 1, buffLeft: sb.left, hits: hits };
  }
  var shinyOn = false;
  var shinyConfirm = false;
  var eggShinyOn = false;
  var eggShinyConfirm = false;
  var FURFROU_TRIMS = {
    spe: { atk: 67601, spd: 67601, def: 67604, spa: 67604 },
    atk: { spe: 67608, spd: 67608, def: 67606, spa: 67606 },
    spa: { spe: 67609, def: 67609, atk: 67603, spd: 67603 },
    def: { spe: 67602, spa: 67602, atk: 67603, spd: 67603 },
    spd: { spe: 67605, atk: 67605, def: 67607, spa: 67607 }
  };
  var TRIM_CN = {
    67601: '心形', 67602: '星形', 67603: '菱形', 67604: '淑女', 67605: '贵妇',
    67606: '绅士', 67607: '女王', 67608: '歌舞伎', 67609: '法老'
  };
  var TASTE_FLAVORS = ['atk', 'def', 'spa', 'spd', 'spe'];
  var TASTE_CN = { atk: '辣', def: '酸', spa: '涩', spd: '苦', spe: '甜' };
  var TASTE_STAT = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度' };
  function tastePct(v) {
    var o = Math.min(Math.max(Number(v) || 0, 0), 25) / 25;
    var e = 0.2 * (0.6 * (1 - Math.pow(1 - o, 2)) + 0.4 * o);
    return (e * 100).toFixed(1);
  }
  function monName(id) {
    if (BOSS_CN[id]) return BOSS_CN[id];
    if (MEGA_ID[id]) return '超级' + (NAMES[MEGA_ID[id]] || MEGA_ID[id]);
    if (id > 1000) {
      var b = Math.floor(id / 100), f = id % 100;
      var n = MON_CN[b - 1] || ('No.' + id);
      if (f) n += '·形' + f;
      return n;
    }
    return MON_CN[id - 1] || ('No.' + id);
  }
  function tasteNext(uid, td, curHate) {
    var key = uid + ':' + td;
    var pool1 = TASTE_FLAVORS.filter(function (f) { return f !== curHate; });
    var dislike = pool1[Math.min(pool1.length - 1, Math.floor(roll('taste', key, 0) * pool1.length))];
    var pool2 = TASTE_FLAVORS.filter(function (f) { return f !== dislike; });
    var like = pool2[Math.min(pool2.length - 1, Math.floor(roll('taste', key, 1) * pool2.length))];
    return { dislike: dislike, like: like };
  }
  function tasteFormOf(like, hate) {
    return (FURFROU_TRIMS[like] || {})[hate] || 0;
  }
  function formNeeded(mon, target) {
    var taste = mon.taste || {};
    var td = Number(mon.td) || 0;
    var h = taste.h || null;
    for (var i = 0; i < 5000; i++) {
      var d = tasteNext(mon.uid, td + i, h);
      h = d.dislike;
      if (tasteFormOf(d.like, d.dislike) === target) {
        return { n: i + 1, hit: d };
      }
    }
    return { n: -1, hit: null };
  }
  function tasteNeeded(mon, likeT, hateT) {
    if (!likeT && !hateT) return { n: 0, hit: null };
    var taste = mon.taste || {};
    var td = Number(mon.td) || 0;
    var h = taste.h || null;
    for (var i = 0; i < 5000; i++) {
      var d = tasteNext(mon.uid, td + i, h);
      h = d.dislike;
      if ((!likeT || d.like === likeT) && (!hateT || d.dislike === hateT)) {
        return { n: i + 1, hit: d };
      }
    }
    return { n: -1, hit: null };
  }
  // 从打开的宝可梦详情里识别当前显示的是哪一只
  function detailCandidates(save) {
    var modal = document.querySelector('.dexcard-modal');
    if (!modal) return null;
    var card = modal.querySelector('.mon-card') || modal;
    var txt = card.textContent || '';
    var lv = null, m = txt.match(/(?:Nv\.|Lv\.|等级)\s*(\d+)/);
    if (m) lv = Number(m[1]);
    // 主立绘：assets/pokemon/art/636.gif 或 assets/pokemon/shiny/636.png 等
    var id = 0;
    function pickId(root) {
      var imgs = root.querySelectorAll('img[src*="pokemon"]');
      for (var i = 0; i < imgs.length; i++) {
        var src = imgs[i].getAttribute('src') || '';
        var mm = src.match(/(\d+)\.(?:png|gif)(?:\?|$)/);
        if (mm) return Number(mm[1]);
      }
      return 0;
    }
    var hero = card.querySelector('.dc-hero');
    if (hero) id = pickId(hero);
    if (!id) id = pickId(card);
    if (!id) return null;
    // 异色：h2 里的 .shiny-mk 或立绘路径带 /shiny/
    var shiny = !!card.querySelector('.shiny-mk') ||
      !!(hero && /\/shiny\//.test(hero.innerHTML || ''));
    var all = (save.mons || []).filter(function (x) {
      return Number(x.id) === id && (!!x.shiny) === shiny;
    });
    var list = lv == null ? all.slice() : all.filter(function (x) { return Number(x.level) === lv; });
    if (!list.length) list = all.slice();
    if (!list.length) return null;
    // 用当前经验值区分（详情：经验值 3,162 / 29,041）
    var xpm = txt.match(/经验值\s*([\d,]+)/);
    if (xpm && list.length > 1) {
      var xp = Number(xpm[1].replace(/,/g, ''));
      var xf = list.filter(function (x) { return (Number(x.xp) || 0) === xp; });
      if (xf.length) list = xf;
    }
    // 用当前 HP 区分（详情：HP 131/131）
    var hpm = card.querySelector('.hp-now');
    if (hpm && list.length > 1) {
      var hm = (hpm.textContent || '').match(/(\d+)/);
      if (hm) {
        var hp = Number(hm[1]);
        var hf = list.filter(function (x) { return Number(x.hp) === hp; });
        if (hf.length) list = hf;
      }
    }
    // 收藏状态
    var favBtn = card.querySelector('.dc-fav');
    if (favBtn && list.length > 1) {
      var fav = favBtn.getAttribute('aria-pressed') === 'true';
      var ff = list.filter(function (x) { return !!x.fav === fav; });
      if (ff.length) list = ff;
    }
    // 用详情里「Goûts」格子显示的喜欢口味缩小范围
    var tile = modal.querySelector('.gt-tile b');
    var tileTxt = tile ? (tile.textContent || '').trim() : '';
    if (tileTxt && tileTxt !== '???' && list.length > 1) {
      var filtered = list.filter(function (x) {
        var t = x.taste || {};
        var keys = t.up ? Object.keys(t.up).filter(function (k) { return t.up[k] > 0; })
          .sort(function (a, b) { return t.up[b] - t.up[a]; }) : [];
        return keys.length && TASTE_CN[keys[0]] === tileTxt;
      });
      if (filtered.length) list = filtered;
    }
    return list;
  }
  function detectDetailMon(save) {
    var list = detailCandidates(save);
    if (!list || !list.length) return null;
    for (var j = 0; j < list.length; j++) {
      if (list[j].uid === tasteUid) return list[j];
    }
    return list[0];
  }
  function syncDetailMon(save) {
    var m = detectDetailMon(save);
    if (!m) return false;
    if (m.uid !== tasteUid) {
      tasteUid = m.uid; tasteSig = '';        // 保留已选口味，只重算
      if (tabName === 'taste') render();
      return true;
    }
    return false;
  }
  var DAILY = { busy: false, data: null, error: '', day: '' };
  function dailyParisDate() {
    try {
      var p = {};
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return p.year + '-' + p.month + '-' + p.day;
    } catch (e) {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
  }
  function dailyFileUrl(day) {
    var base = '';
    try {
      var API = window.__pcAPI;
      base = API && API.CONFIG && API.CONFIG.DAY_FILE && API.CONFIG.DAY_FILE.URL;
    } catch (e) { }
    if (!base) base = 'https://qglircqqrtgdvxawisoz.supabase.co/storage/v1/object/public/day/';
    return String(base).replace(/\/?$/, '/') + day + '.json';
  }
  function dailyMonName(id) {
    try { if (window.__pcltMonName) return window.__pcltMonName(id); } catch (e) { }
    return monName(id);
  }
  function dailyPlayerId() {
    try {
      var API = window.__pcAPI;
      if (API && API.Game && API.Game.S && API.Game.S.trainer && API.Game.S.trainer.id) return String(API.Game.S.trainer.id);
      if (API && API.Cloud && API.Cloud.user && API.Cloud.user.id) return String(API.Cloud.user.id);
    } catch (e) { }
    var save = readSave();
    return save && save.trainer && save.trainer.id ? String(save.trainer.id) : '';
  }
  function dailyDrawRegions() {
    try {
      var API = window.__pcAPI;
      if (API && API.Game && typeof API.Game.regionDone === 'function') {
        var list = API.Raids && typeof API.Raids.REGIONS === 'function' ? API.Raids.REGIONS() : null;
        if (Array.isArray(list) && list.length) {
          return list.filter(function (r) { return r && r.key && r.open !== false && API.Game.regionDone(r.key); })
            .map(function (r) { return r.key; });
        }
        return Object.keys(REGION_CN).filter(function (k) { return API.Game.regionDone(k); });
      }
    } catch (e) { }
    return Object.keys(REGION_CN);
  }
  function dailyHash(v) {
    var h = 2166136261;
    v = String(v);
    for (var i = 0; i < v.length; i++) h = Math.imul(h ^ v.charCodeAt(i), 16777619) >>> 0;
    return h;
  }
  function dailyDraw(seed, pid, regions) {
    if (!seed || !regions || !regions.length) return { first: '', reroll: '' };
    var first = regions.slice().sort(function (a, b) {
      var d = dailyHash(seed + '|' + pid + '|' + a) - dailyHash(seed + '|' + pid + '|' + b);
      return d || a.localeCompare(b);
    })[0] || '';
    var rest = regions.filter(function (x) { return x !== first; });
    var reroll = rest.sort(function (a, b) {
      var d = dailyHash(seed + '|' + pid + '|' + a + '|reroll') - dailyHash(seed + '|' + pid + '|' + b + '|reroll');
      return d || a.localeCompare(b);
    })[0] || '';
    return { first: first, reroll: reroll };
  }
  function readDailyRaids() {
    if (DAILY.busy) return;
    var day = dailyParisDate();
    DAILY.busy = true; DAILY.error = ''; DAILY.data = null; DAILY.day = day;
    if (tabName === 'daily') render();
    fetch(dailyFileUrl(day), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) {
          throw new Error(r.status === 400 || r.status === 404 ? '当天文件尚未生成（可能还没到巴黎 0 点）' : 'HTTP ' + r.status);
        }
        return r.json();
      })
      .then(function (obj) {
        var d = obj && obj.raids && obj.raids.days && obj.raids.days[day];
        if (!d) throw new Error('当日文件里没有团战数据');
        var bosses = {};
        Object.keys(REGION_CN).forEach(function (k) { if (d[k] != null) bosses[k] = d[k]; });
        var draw = { first: '', reroll: '' };
        var seed = obj.raids && obj.raids.seed;
        var from = obj.raids && obj.raids.drawFrom;
        var pid = dailyPlayerId();
        if (seed && pid && (!from || day >= from)) draw = dailyDraw(seed, pid, dailyDrawRegions());
        DAILY.data = { day: day, bosses: bosses, first: draw.first, reroll: draw.reroll };
        DAILY.busy = false;
        if (tabName === 'daily') render();
      })
      .catch(function (err) {
        DAILY.busy = false;
        DAILY.error = String((err && err.message) || err || '读取失败');
        if (tabName === 'daily') render();
      });
  }
  function renderDailyRaids() {
    setFoot('当日团体战 · 更新数据可能存在延迟，请注意当日时间。');
    setStatus('');
    var today = dailyParisDate();
    if (!DAILY.busy && DAILY.day && DAILY.day !== today) {
      DAILY.data = null; DAILY.error = ''; DAILY.day = '';
    }
    var h = '<div class="dr-wrap">' +
      '<div class="dr-center"><button class="dr-btn" id="pclt-daily-read"' + (DAILY.busy ? ' disabled' : '') + '>' +
      (DAILY.busy ? '读取中…' : '读取当日团体战') + '</button></div>' +
      '<div class="dr-hint">读取当天（巴黎日期）的六区每日团体战。</div>';
    if (DAILY.error) h += '<div class="ul-warn">' + esc(DAILY.error) + '</div>';
    if (DAILY.data) {
      h += '<div class="ul-row"><span>游戏日期</span><b>' + esc(DAILY.data.day) + '（巴黎）</b></div>';
      Object.keys(REGION_CN).forEach(function (k) {
        var id = DAILY.data.bosses[k];
        var tags = '';
        if (DAILY.data.first === k) tags += '<i class="dr-tag first">首抽</i>';
        if (DAILY.data.reroll === k) tags += '<i class="dr-tag reroll">重抽</i>';
        h += '<div class="ul-row"><span>' + esc(REGION_CN[k]) + tags + '</span><b>' +
          (id ? esc(dailyMonName(id)) + ' · 闪光' : '—') + '</b></div>';
      });
    }
    h += '</div>';
    listEl.innerHTML = h;
    var b = listEl.querySelector('#pclt-daily-read');
    if (b) b.onclick = readDailyRaids;
  }
  function renderTaste(save) {
    setFoot('方块糖果 · 根据你所选择的期望口味，预测所需彩虹方块的数量');
    var mon = null;
    if (tasteUid) {
      for (var i = 0; i < (save.mons || []).length; i++) {
        if (save.mons[i].uid === tasteUid) { mon = save.mons[i]; break; }
      }
    }
    if (!mon) {
      listEl.innerHTML = '<div style="padding:10px;color:#8a94a6">请先在游戏内选择一只宝可梦。</div>';
      setStatus('');
      return;
    }
    var taste = mon.taste || {};
    var td = Number(mon.td) || 0;
    var sig = [tasteUid, td, taste.h || '', tasteLike, tasteHate, tasteForm].join('|');
    tasteSig = sig;
    var opts = function (cur) {
      return '<option value="">任意</option>' + TASTE_FLAVORS.map(function (f) {
        return '<option value="' + f + '"' + (cur === f ? ' selected' : '') + '>' +
          TASTE_CN[f] + '（' + TASTE_STAT[f] + '）</option>';
      }).join('');
    };
    var mid = Number(mon.id) || 0;
    var isFurfrou = mid === 676 || (mid >= 67601 && mid <= 67609);
    var html = '<div class="ta-box">';
    html += '<div class="ta-mon">' + esc(monName(mid)) + (mon.shiny ? ' ✨' : '') +
      ' <small>Lv.' + (mon.level || '?') + '</small></div>';
    var upKeys = taste.up ? Object.keys(taste.up).filter(function (k) { return taste.up[k] > 0; })
      .sort(function (a, b) { return taste.up[b] - taste.up[a]; }) : [];
    var curLikeTop = upKeys[0] || '';
    if (taste.h) {
      var upTxt = upKeys.map(function (k) {
        return TASTE_STAT[k] + ' +' + tastePct(taste.up[k]) + '%';
      }).join('、');
      var curTrim = tasteFormOf(curLikeTop, taste.h);
      html += '<div class="ta-cur">当前：讨厌 ' + TASTE_CN[taste.h] + '（' + TASTE_STAT[taste.h] + ' −20%）' +
        (upTxt ? '，喜欢 ' + TASTE_CN[curLikeTop] + '（' + upTxt + '）' : '') +
        (isFurfrou ? '，形态 ' + (TRIM_CN[curTrim] || (curTrim ? 'No.' + curTrim : '原始')) : '') + '</div>';
    } else {
      html += '<div class="ta-cur">还没喂过彩虹方块，当前口味未知。</div>';
    }
    html += '<div class="ta-line">讨厌 <select class="ta-hate">' + opts(tasteHate) + '</select></div>';
    html += '<div class="ta-line">喜欢 <select class="ta-like">' + opts(tasteLike) + '</select></div>';
    if (isFurfrou) {
      var fopts = '<option value="">无</option>' + Object.keys(TRIM_CN).map(function (id) {
        return '<option value="' + id + '"' + (String(tasteForm) === id ? ' selected' : '') + '>' + TRIM_CN[id] + '</option>';
      }).join('');
      html += '<div class="ta-line">目标形态 <select class="ta-form">' + fopts + '</select></div>';
    }
    if (tasteLike || tasteHate) {
      var curLikes = curLikeTop ? [curLikeTop] : [];
      var curHate = taste.h || '';
      var already = (!tasteLike || curLikes.indexOf(tasteLike) >= 0) &&
        (!tasteHate || curHate === tasteHate);
      if (tasteLike && tasteHate && tasteLike === tasteHate) {
        html += '<div class="ta-res none">喜欢的口味和讨厌的口味不能一样！</div>';
      } else
      if (already) {
        var doneParts = [];
        if (tasteHate && curHate === tasteHate) {
          doneParts.push('讨厌 ' + TASTE_CN[tasteHate] + '（' + TASTE_STAT[tasteHate] + ' −20%）');
        }
        if (tasteLike && curLikes.indexOf(tasteLike) >= 0) {
          var upTxt2 = upKeys.map(function (k) {
            return TASTE_STAT[k] + ' +' + tastePct(taste.up[k]) + '%';
          }).join('、');
          doneParts.push('喜欢 ' + TASTE_CN[tasteLike] + '（' + upTxt2 + '）');
        }
        html += '<div class="ta-res">已经是目标口味：' + doneParts.join(' · ') + '</div>';
      } else {
        var r = tasteNeeded(mon, tasteLike, tasteHate);
        if (r.n === 0) {
          html += '<div class="ta-res none">请先选择至少一个口味。</div>';
        } else if (r.n < 0) {
          html += '<div class="ta-res none">接下来 5000 颗内没有符合条件的组合。</div>';
        } else {
          html += '<div class="ta-res">再喂 <b>' + r.n + '</b> 颗会出现：<br>' +
            '讨厌 <b>' + TASTE_CN[r.hit.dislike] + '</b>（' + TASTE_STAT[r.hit.dislike] + ' −20%）' +
            ' · 喜欢 <b>' + TASTE_CN[r.hit.like] + '</b>（' + TASTE_STAT[r.hit.like] + ' +10%）</div>';
        }
      }
    } else {
      html += '<div class="ta-res none">选择讨厌的口味、喜欢的口味，或只选一项（另一项选任意）。</div>';
    }
    if (isFurfrou && tasteForm) {
      var target = Number(tasteForm) || 0;
      var curForm = taste.h ? tasteFormOf(curLikeTop, taste.h) : 0;
      if (curForm === target) {
        html += '<div class="ta-res">已经是目标形态：' + (TRIM_CN[target] || target) + '</div>';
      } else {
        var fr = formNeeded(mon, target);
        if (fr.n < 0) {
          html += '<div class="ta-res none">接下来 5000 颗内无法变成 ' + (TRIM_CN[target] || target) + '</div>';
        } else {
          html += '<div class="ta-res">再喂 <b>' + fr.n + '</b> 颗会出现目标形态：<b>' + (TRIM_CN[target] || target) + '</b><br>' +
            '（讨厌 ' + TASTE_CN[fr.hit.dislike] + ' · 喜欢 ' + TASTE_CN[fr.hit.like] + '）</div>';
        }
      }
    }
    html += '</div>';
    listEl.innerHTML = html;
    var likeEl = listEl.querySelector('.ta-like');
    var hateEl = listEl.querySelector('.ta-hate');
    if (likeEl) likeEl.onchange = function (e) { tasteLike = e.target.value; tasteSig = ''; render(); };
    if (hateEl) hateEl.onchange = function (e) { tasteHate = e.target.value; tasteSig = ''; render(); };
    var formEl = listEl.querySelector('.ta-form');
    if (formEl) formEl.onchange = function (e) { tasteForm = e.target.value; tasteSig = ''; render(); };
    setStatus('');
  }
  function renderShiny(save) {
    SEED = save.trainer.since + ':' + save.trainer.id;
    var bar = '<div class="sh-bar"><span>野生闪光预测</span><button class="sh-btn' +
      (shinyOn ? ' on' : '') + '">' + (shinyOn ? '关闭' : '开启') + '</button></div>';
    function bindToggle() {
      var b = listEl.querySelector('.sh-btn');
      if (b) b.onclick = function () {
        if (shinyOn) {
          shinyOn = false;
          shinyConfirm = false;
          render();
          return;
        }
        shinyConfirm = true;
        render();
      };
      var yes = listEl.querySelector('.sh-yes');
      if (yes) yes.onclick = function () {
        shinyOn = true;
        shinyConfirm = false;
        render();
      };
      var no = listEl.querySelector('.sh-no');
      if (no) no.onclick = function () {
        shinyConfirm = false;
        render();
      };
    }
    if (!shinyOn) {
      listEl.innerHTML = bar +
        (shinyConfirm
          ? '<div class="sh-confirm"><span>是否开启野生闪光预测？</span>' +
            '<button class="sh-yes">确定</button><button class="sh-no">取消</button></div>'
          : '');
      bindToggle();
      setFoot('野生闪光 · 已关闭');
      setStatus('');
      return;
    }
    shinyConfirm = false;
    var sb = wBuff(save);
    var rOff = wScan(save, 'off');
    var rOn = wScan(save, 'on');
    var active = sb.on;
    var mins = Math.ceil(sb.left / 60000);
    var leftTxt = mins >= 60 ? (Math.floor(mins / 60) + ' 小时 ' + (mins % 60) + ' 分') : (mins + ' 分钟');
    var curRate = active ? rOn.rate : rOff.rate;
    function block(r, title, sub, on, cls) {
      var out = ['<div class="sh-block' + (on ? ' on' : '') + '">'];
      out.push('<div class="sh-h">' + title + (sub ? ' <span class="muted">' + sub + '</span>' : '') + '</div>');
      if (!r.hits.length) {
        out.push('<div class="ul-items">30 万场内没有命中</div>');
      } else {
        var d = r.hits[0] - r.start;
        out.push('<div class="' + (on ? cls : 'sh-dim') + '">' + (d === 0 ? '就是下一只！' : '再 ' + Number(d).toLocaleString() + ' 只') + '</div>');
        if (r.hits.length > 1) {
          var rest = r.hits.slice(1).map(function (k) { return '+' + Number(k - r.start).toLocaleString(); }).join('、');
          out.push('<div class="ul-items">之后：' + rest + '</div>');
        }
      }
      out.push('</div>');
      return out.join('');
    }
    var h = [];
    h.push('<div class="ul-row"><span>地区/概率</span><b>' + rOff.reg.cn + ' · 1/' + Math.round(1 / curRate) + '</b></div>');
    h.push(block(rOff, '未使用星桃果', '', !active, 'sh-big'));
    h.push(block(rOn, '已使用星桃果', '（' + (active ? '剩 ' + leftTxt : '未生效') + '）', active, 'sh-big'));
    listEl.innerHTML = bar + h.join('');
    bindToggle();
    setFoot('野生闪光 · 只算普通野生遭遇');
    setStatus('');
  }
  // ===== 刺刺耳皮丘 =====
  var SPIKY_PARENTS = [25, 26];
  var SPIKY_EGG = 172;
  var SPIKY_FORM = 17201;
  var POKE_SMALL = { 25: '皮卡丘', 26: '雷丘', 132: '百变怪', 172: '皮丘', 17201: '刺刺耳皮丘' };
  function pensionList(save) {
    var pen = save.pension || {};
    return (pen.mons || []).filter(function (x) { return x && x.mon && !x.mon.noEgg; });
  }
  function nextPichu(save, maxScan) {
    var pen = save.pension || {};
    var list = pensionList(save);
    var start = Number(pen.laid) || 0;
    var res = { laid: start, roster: list.map(function (x) { return x.mon.id; }), hit: null };
    if (!list.length) return res;
    var limit = start + (maxScan || 20000);
    for (var k = start; k < limit; k++) {
      var idx = Math.floor(roll('egg', k, 1) * list.length);
      var parent = list[idx].mon.id;
      if (SPIKY_PARENTS.indexOf(parent) < 0) continue;
      if (roll('egg', k, 2) < 0.01) {
        res.hit = { k: k, dist: k - start, parent: parent };
        break;
      }
    }
    return res;
  }
  function goodEggs(save, n) {
    var pen = save.pension || {};
    var start = Number(pen.laid) || 0;
    var out = [];
    for (var k = start; k < start + 20000 && out.length < n; k++) {
      if (roll('egg', k, 2) < 0.01) out.push({ k: k, dist: k - start });
    }
    return out;
  }
  function renderSpiky(save) {
    SEED = save.trainer.since + ':' + save.trainer.id;
    setStatus('');
    var pen = save.pension || {};
    var list = pensionList(save);
    var r = nextPichu(save);
    var owned = (save.mons || []).some(function (m) { return m.id === SPIKY_FORM; });
    var spikyEggs = (pen.eggs || []).filter(function (e) { return e.id === SPIKY_FORM; });
    var hasParent = r.roster.some(function (id) { return SPIKY_PARENTS.indexOf(id) >= 0; });
    var h = [];
    function nm(id) { return POKE_SMALL[id] || ('#' + id); }
    if (owned) {
      listEl.innerHTML = '<div class="ul-sec">状态</div>' +
        '<div class="sh-big" style="color:#ffd479;padding-left:10px">你已拥有刺刺耳皮丘！</div>' +
        '<div class="ul-items">该形态只能获得一只</div>';
      setFoot('刺刺耳 · 已获得');
      return;
    }
    if (!owned) {
      var warn = null;
      for (var wk = r.laid; wk < r.laid + 10; wk++) {
        if (roll('egg', wk, 2) >= 0.01) continue;
        var widx = list.length ? Math.floor(roll('egg', wk, 1) * list.length) : 0;
        var wmon = list[widx] ? list[widx].mon.id : null;
        if (wmon == null || SPIKY_PARENTS.indexOf(wmon) < 0) {
          warn = { k: wk, idx: widx };
          break;
        }
      }
      if (warn && !spikyEggs.length) {
        h.push('<div class="ul-warn">接下来 10 颗蛋内（第 ' + warn.k + ' 号）会出刺刺耳<br>' +
          '请把寄养屋第 ' + (warn.idx + 1) + ' 只换成「皮卡丘」或「雷丘」</div>');
      }
    }
    h.push('<div class="ul-row"><span>寄养屋亲代</span><b>' +
      (r.roster.length ? r.roster.map(nm).join(' + ') : '空') + '</b></div>');
    h.push('<div class="ul-row"><span>下一颗蛋编号</span><b>' + r.laid + '</b></div>');
    if (spikyEggs.length) {
      h.push('<div class="ul-sec">状态</div><div class="ul-items">寄养屋已有刺刺耳蛋：第 ' +
        spikyEggs.map(function (e) { return e.k; }).join('、') + ' 号</div>');
    } else if (!hasParent) {
      h.push('<div class="ul-sec">状态</div><div class="ul-items">寄养屋需要皮卡丘或雷丘，才会出刺刺耳</div>');
    }
    if (r.hit && !owned && !spikyEggs.length) {
      h.push('<div class="ul-sec">下一只刺刺耳</div>');
      h.push('<div class="sh-big">再 ' + Number(r.hit.dist) + ' 颗蛋</div>');
      h.push('<div class="ul-items">第 ' + r.hit.k + ' 号蛋 · 抽中亲代 ' + nm(r.hit.parent) + '</div>');
    } else if (!owned && !spikyEggs.length && hasParent) {
      h.push('<div class="ul-sec">下一只刺刺耳</div><div class="ul-items">2 万颗内没有命中（可按「刷新」再试）</div>');
    }
    var eggs = pen.eggs || [];
    if (eggs.length) {
      h.push('<div class="ul-sec">寄养屋现有的蛋</div>');
      h.push('<div class="ul-items">' + eggs.map(function (e) {
        return (e.id === SPIKY_FORM ? '<b class="fos-shiny">' + e.k + ' 号 刺刺耳 ★</b>' : (e.k + ' 号'));
      }).join('、') + '</div>');
    }
    if (!owned) {
      var goods = goodEggs(save, 5);
      if (goods.length) {
        h.push('<div class="ul-sec">后续会出刺刺耳的蛋号</div>');
        h.push('<div class="ul-items">' + goods.map(function (x) {
          return '+' + x.dist + '（' + x.k + '）';
        }).join('、') + '</div>');
      }
    }
    listEl.innerHTML = h.join('');
    setFoot('刺刺耳 · 按寄养屋当前阵容推算');
  }
  function renderEggShiny(save) {
    setStatus('');
    var bar = '<div class="sh-bar"><span>蛋闪预测</span><button class="sh-btn' +
      (eggShinyOn ? ' on' : '') + '">' + (eggShinyOn ? '关闭' : '开启') + '</button></div>';
    function bindToggle() {
      var b = listEl.querySelector('.sh-btn');
      if (b) b.onclick = function () {
        if (eggShinyOn) {
          eggShinyOn = false;
          eggShinyConfirm = false;
          render();
          return;
        }
        eggShinyConfirm = true;
        render();
      };
      var yes = listEl.querySelector('.sh-yes');
      if (yes) yes.onclick = function () {
        eggShinyOn = true;
        eggShinyConfirm = false;
        render();
      };
      var no = listEl.querySelector('.sh-no');
      if (no) no.onclick = function () {
        eggShinyConfirm = false;
        render();
      };
    }
    if (!eggShinyOn) {
      listEl.innerHTML = bar + (eggShinyConfirm
        ? '<div class="sh-confirm"><span>是否开启蛋闪预测？</span>' +
          '<button class="sh-yes">确定</button><button class="sh-no">取消</button></div>'
        : '');
      bindToggle();
      setFoot('蛋闪 · 已关闭');
      setStatus('');
      return;
    }
    eggShinyConfirm = false;
    if (save && save.trainer) SEED = save.trainer.since + ':' + save.trainer.id;
    var API = window.__pcAPI || null;
    var G = API && API.Game;
    var serverEgg = false;
    try { serverEgg = !!(API && API.Cloud && API.Cloud.eggServer); } catch (e) { }
    var P = (API && API.CONFIG && API.CONFIG.PENSION) || {};
    function eggRateOf(egg) {
      try {
        if (G && typeof G.eggRate === 'function') {
          var r = Number(G.eggRate(egg));
          if (isFinite(r) && r > 0) return r;
        }
      } catch (e) { }
      var base = Number(P.SHINY_RATE) || (1 / 512);
      try { if (G && typeof G.pensionShinyRate === 'function') base = Number(G.pensionShinyRate(egg.reg)) || base; } catch (e) { }
      var parent = egg.sp && (Number(egg.sp) === 2 ? (Number(P.SHINY_PARENT_RATE) || (1 / 16)) : (Number(P.SHINY_PARENT_RATE_OLD) || 0.1));
      var rate = parent ? Math.max(parent, base) : base;
      return rate * (egg.bx ? (Number(P.SHINY_BERRY_MULT) || 2) : 1);
    }
    function eggPrediction(egg) {
      try {
        if (egg && Object.prototype.hasOwnProperty.call(egg, 'shiny')) return { known: true, shiny: !!egg.shiny };
        if (egg && Number.isInteger(egg.so)) return { known: true, shiny: egg.so === 1 };
        if (!egg || !Number.isInteger(egg.k)) return { known: false, shiny: false };
        return { known: true, shiny: roll('egg', egg.k, 0) < eggRateOf(egg) };
      } catch (e) {
        return { known: false, shiny: false };
      }
    }
    function scanFutureTargets(save) {
      var pen = save.pension || {};
      var base = Number(P.SHINY_RATE) || (1 / 512);
      var parentRate = Math.max(Number(P.SHINY_PARENT_RATE) || (1 / 16), base);
      var berryRate = base * (Number(P.SHINY_BERRY_MULT) || 2);
      var bothRate = parentRate * (Number(P.SHINY_BERRY_MULT) || 2);
      var start = Number(pen.laid);
      if (!isFinite(start)) start = (Number(save.stats && save.stats.hatched) || 0) + ((pen.eggs && pen.eggs.length) || 0);
      var targets = [];
      for (var k = start; k < start + 2000 && targets.length < 6; k++) {
        var r = roll('egg', k, 0);
        var need = '';
        if (r < base) need = '无条件闪';
        else if (r < berryRate) need = '靛莓果闪';
        else if (r < parentRate) need = '亲代闪';
        else if (r < bothRate) need = '靛莓果亲代闪';
        else continue;
        targets.push({ k: k, need: need });
      }
      return { start: start, targets: targets };
    }
    var h = [];
    if (!API) {
      h.push('<div class="ul-items">还没捕获到游戏接口，预测可能不完整；请刷新游戏后再试。</div>');
    } else if (serverEgg) {
      h.push('<div class="ul-items">当前游戏启用了服务器孵化校验，本地预测仅供参考；实际结果以服务器为准。</div>');
    }
    var baseRate = Number(P.SHINY_RATE) || (1 / 512);
    var future = scanFutureTargets(save);
    h.push('<div class="ul-items">基础 1/' + Math.round(1 / baseRate) +
      '；闪光亲代与靛莓果会影响蛋闪概率。</div>');
    h.push('<div class="ul-next-egg">你的下一颗蛋为第' + esc(String(future.start)) + '号蛋</div>');
    h.push(future.targets.length
      ? '<div class="ul-next-shiny">下一颗蛋闪为第' + esc(String(future.targets[0].k)) + '号蛋</div>'
      : '<div class="ul-next-shiny">接下来 2000 颗蛋内未预测到可闪目标</div>');
    var eggs = save && save.pension && Array.isArray(save.pension.eggs) ? save.pension.eggs : [];
    if (!eggs.length) {
      h.push('<div class="ul-items">寄养屋当前没有蛋。</div>');
    } else {
      h.push('<div class="ul-sec">寄养屋现有的蛋</div>');
      eggs.forEach(function (egg) {
        var res = eggPrediction(egg);
        var num = egg && Number.isFinite(Number(egg.k)) ? Number(egg.k) : '?';
        var name = '未知';
        try { name = monName(Number(egg.id) || 0); } catch (e) { name = '#' + (egg && egg.id); }
        var label = !res.known ? '无法预测' : (res.shiny ? '✨ 闪光' : '非闪光');
        h.push('<div class="ul-row"><span>第 ' + num + ' 号蛋 · ' + esc(name) +
          (egg && egg.bx ? ' <span class="muted">靛莓果加成</span>' : '') + '</span><b' +
          (res.shiny ? ' class="fos-shiny"' : '') + '>' + label + '</b></div>');
      });
      if (serverEgg && eggs.some(function (egg) { return egg && !Number.isInteger(egg.so); })) {
        h.push('<div class="ul-items">部分蛋尚未获得服务器结果，上表为本地预测。</div>');
      }
    }
    h.push('<div class="ul-sec">未来可闪蛋号</div>');
    h.push('<div class="ul-items">按顺序列出前 6 个可闪蛋；括号内为可闪条件。</div>');
    h.push('<div class="ul-items">亲代闪=闪光亲代；靛莓果闪=靛莓果；靛莓果亲代闪=两者；无条件闪=直接闪。</div>');
    if (!future.targets.length) {
      h.push('<div class="ul-items">接下来 2000 颗蛋内没有可闪目标。</div>');
    } else {
      var nextTarget = future.targets.filter(function (x) { return x.k === future.start; })[0];
      var nearTargets = future.targets.filter(function (x) {
        return x.k >= future.start && x.k < future.start + 4;
      });
      if (nextTarget) {
        h.push('<div class="ul-warn">下1只内有闪蛋：' + nextTarget.k + '号蛋（' + nextTarget.need + '）</div>');
      } else if (nearTargets.length) {
        var nearest = nearTargets[0];
        h.push('<div class="ul-warn">下' + (nearest.k - future.start + 1) +
          '只内有闪蛋：' + nearest.k + '号蛋（' + nearest.need + '）</div>');
      }
      future.targets.forEach(function (x) {
        h.push('<div class="ul-row' + (x.k === future.start ? ' next' : '') +
          '"><span>' + x.k + '号蛋</span><b>（' + x.need + '）</b></div>');
      });
    }
    listEl.innerHTML = bar + h.join('');
    bindToggle();
    setFoot('蛋闪 · ' + (serverEgg ? '服务器校验开启' : '本地预测'));
  }
  function setStatus(t) {
    if (!statusEl) return;
    clearTimeout(say._t);
    clearTimeout(sayLong._t);
    statusEl.textContent = t;
  }
  function renderRaidTab() {
    if (!box || !listEl) return;
    var host = box.querySelector('#pclt-mg-raid');
    if (!host) {
      host = document.createElement('div');
      host.id = 'pclt-mg-raid';
      host.className = 'raid-host';
      box.insertBefore(host, listEl);
    }
    listEl.style.display = 'none';
    if (footEl) footEl.style.display = 'none';
    if (statusEl) statusEl.style.display = 'none';
    host.style.display = 'block';
    var warn = box.querySelector('#pclt-mg-raid-warn');
    if (!warn) {
      warn = document.createElement('div');
      warn.id = 'pclt-mg-raid-warn';
      warn.className = 'raid-warn';
      warn.textContent = '推荐队伍及评分最高队伍仅提供参考，非最优解！';
      box.appendChild(warn);
    }
    warn.style.display = 'block';
    try { if (window.__pcRaid) window.__pcRaid.showSuper(host); } catch (e) { }
  }
  function hideRaidTab() {
    if (!box) return;
    var host = box.querySelector('#pclt-mg-raid');
    if (host) host.style.display = 'none';
    if (listEl) listEl.style.display = '';
    if (footEl) footEl.style.display = '';
    if (statusEl) statusEl.style.display = '';
    var warn = box.querySelector('#pclt-mg-raid-warn');
    if (warn) warn.style.display = 'none';
    try { if (window.__pcRaid) window.__pcRaid.hide(); } catch (e) { }
  }
  function renderCandyTab() {
    if (!box || !listEl) return;
    var host = box.querySelector('#pclt-mg-candy');
    if (!host) {
      host = document.createElement('div');
      host.id = 'pclt-mg-candy';
      host.className = 'candy-host';
      box.insertBefore(host, listEl);
    }
    listEl.style.display = 'none';
    if (footEl) footEl.style.display = 'none';
    if (statusEl) statusEl.style.display = 'none';
    host.style.display = 'block';
    try { if (window.__pcCandy) window.__pcCandy.show(host); } catch (e) { }
  }
  function hideCandyTab() {
    if (!box) return;
    var host = box.querySelector('#pclt-mg-candy');
    if (host) host.style.display = 'none';
    if (listEl) listEl.style.display = '';
    if (footEl) footEl.style.display = '';
    if (statusEl) statusEl.style.display = '';
    try { if (window.__pcCandy) window.__pcCandy.hide(); } catch (e) { }
  }
  function renderBlocTab() {
    if (!box || !listEl) return;
    var host = box.querySelector('#pclt-mg-bloc');
    if (!host) {
      host = document.createElement('div');
      host.id = 'pclt-mg-bloc';
      host.className = 'bloc-host';
      box.insertBefore(host, listEl);
    }
    listEl.style.display = 'none';
    if (footEl) footEl.style.display = 'none';
    if (statusEl) statusEl.style.display = 'none';
    host.style.display = 'block';
    try { if (window.__pcBloc) window.__pcBloc.show(host); } catch (e) { }
  }
  function hideBlocTab() {
    if (!box) return;
    var host = box.querySelector('#pclt-mg-bloc');
    if (host) host.style.display = 'none';
    if (listEl) listEl.style.display = '';
    if (footEl) footEl.style.display = '';
    if (statusEl) statusEl.style.display = '';
    try { if (window.__pcBloc) window.__pcBloc.hide(); } catch (e) { }
  }
  function render() { if (box) box.classList.toggle('lc-mode', tabName === 'loop');
    if (tabName === 'super') { hideCandyTab(); hideBlocTab(); renderRaidTab(); return; }
    if (tabName === 'candy') { hideRaidTab(); hideBlocTab(); renderCandyTab(); return; }
    if (tabName === 'bloc') { hideRaidTab(); hideCandyTab(); renderBlocTab(); return; }
    hideRaidTab();
    hideCandyTab();
    hideBlocTab();
    var save = readSave();
    if (save && save.trainer && tabName === 'under') {
      SEED = save.trainer.since + ':' + save.trainer.id;
      return renderUnder(save);
    }
    if (save && save.trainer && tabName === 'shiny') {
      return renderShiny(save);
    }
    if (save && save.trainer && tabName === 'spiky') {
      return renderSpiky(save);
    }
    if (save && save.trainer && tabName === 'egg') {
      SEED = save.trainer.since + ':' + save.trainer.id;
      return renderEggShiny(save);
    }
    if (save && save.trainer && tabName === 'taste') {
      SEED = save.trainer.since + ':' + save.trainer.id;
      return renderTaste(save);
    }
    if (tabName === 'daily') {
      return renderDailyRaids();
    }
    if (tabName === 'loop') return renderChapterLoops();
    return renderMega();
  }
  function megaFamState(r, sel) {
    try { var API = window.__pcAPI, A = API && API.Adventure, ST = API && API.STORY, C = ST && ST.CHAPTERS, alt = r.alts && (r.alts[sel] || r.alts[0]); if (!A || !C || !alt) return { known: false, ok: true }; var raw = String(alt.raw || ''), p = raw.indexOf(':'), rg = p > 0 ? raw.slice(0, p) : '', place = p > 0 ? raw.slice(p + 1) : raw, seen = 0;
      for (var i = 0; i < C.length; i++) { if (raw ? (rg && ST.regionOf(i).key !== rg) : (alt.chapter == null || i !== Number(alt.chapter))) continue; var steps = C[i].steps || []; for (var j = 0; j < steps.length; j++) { var st = steps[j]; if (st.kind !== 'route' || !st.areas || (raw && st.name !== place)) continue; var pool = A.zonePool(Object.assign({}, st, { ch: i }), i, true); for (var k = 0; k < pool.length; k++) { var x = pool[k]; if (r.fam.indexOf(x.id) < 0) continue; seen++; if (x.on !== false) return { known: true, ok: true }; } } }
      return { known: seen > 0, ok: seen === 0 };
    } catch (e) { return { known: false, ok: true }; }
  }
  function rowHot(r, sel, famSt) {
    if (r.noHot) return false;
    if (r.owned && r.owned.g && r.owned.s) return false; if (r.fam && famSt && famSt.known && !famSt.ok) return false;
    if (r.bossKey) return megaOn(r.bossKey, slotNow());
    var w = r.when;
    if (!w) return true;   // 无天气/昼夜限制 = 随时可刷
    if (w === 'day' || w === 'night') {
      var h = new Date().getHours();
      return (w === 'day') === (h >= 8 && h < 20);
    }
    var key = r.wxKey || (r.alts && r.alts[sel] && r.alts[sel].raw) || '';
    return !!key && wxAt(key, slotNow()) === w;
  }
  function renderMega(keepStatus) {
    var save = readSave();
    if (!save || !save.trainer) { listEl.innerHTML = '<div style="padding:8px 10px;color:#8a94a6">还没读到存档</div>'; return; }
    megaLiveSig = megaLiveSignature(save); megaLiveRaw = ''; try { megaLiveRaw = localStorage.getItem(SAVE_KEY) || ''; } catch (e) { }
    SEED = save.trainer.since + ':' + save.trainer.id;
    var groups = buildGroups(save);
    var mg = save.mega || {};
    var mgG = mg.g || {}, mgS = mg.s || {};
    var ownG = 0, ownS = 0;
    MEGA_KEYS.forEach(function (k) {
      var a = mgG[k], b = mgS[k];
      if (a && (+a[0] || 0) + (+a[1] || 0) > 0) ownG++;
      if (b && (+b[0] || 0) + (+b[1] || 0) > 0) ownS++;
    });
    var doneAll = ownG, totalAll = MEGA_KEYS.length;
    var html = groups.map(function (g) {
      var ci = groups.indexOf(g);
      var done = 0;
      g.rows.forEach(function (r) { if (r.owned.g && r.owned.s) done++; });
      var collapsed = !!secCollapsed[ci];
      var head = '<div class="mg-sec-h" data-sec="' + ci + '"><span>' + g.title + '<span class="ul-info mg-cat-info" tabindex="0" data-tip="mega-cat" data-cat="' + ci + '" aria-label="' + g.title + '说明">?</span></span>' +
        '<span class="mg-sec-r"><small>' + done + '/' + g.rows.length + '</small>' +
        '<button class="mg-tog" data-sec="' + ci + '">' + (collapsed ? '▸' : '▾') + '</button></span></div>';
      var body = g.rows.map(function (r) {
        var st = statusOf(r);
        var owned = r.owned.g && r.owned.s;
        var sel = (r.alts && r.alts.length) ? (altChoice[r.key] || 0) % r.alts.length : 0; var famSt = r.fam ? megaFamState(r, sel) : null;
        var alt = (r.alts && r.alts[sel]) ? r.alts[sel] : null;
        var region = alt ? alt.region : r.region;
        var chapter = alt ? alt.chapter : r.chapter;
        var altBtn = '';
        if (r.alts && r.alts.length > 1) {
          if (!ROW_ALTS[r.key]) ROW_ALTS[r.key] = r.alts;
          var opts = r.alts.map(function (a, i) {
            return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(a.label) + '</option>';
          }).join('');
          altBtn = '<select class="g-loc" data-key="' + esc(r.key || '') + '">' + opts + '</select>';
        }
        var condHtml;
        if (r.anywhere) {
          var w0 = r.when ? esc(WEATHER_CN[r.when] || r.when) + '，' : '';
          if (altBtn) {
            condHtml = '<em class="g-cond">（' + w0 + '任意地点）</em>';
          } else {
            var only = (r.alts && r.alts[0]) ? esc(r.alts[0].label) : '';
            condHtml = '<em class="g-cond">（' + w0 + '任意地点' + (only ? '，' + only : '') + '）</em>';
          }
        } else if (r.alts && r.alts.length > 1) {
          var cw = r.when ? esc(WEATHER_CN[r.when] || r.when) : '';
          condHtml = cw ? '<em class="g-cond">（' + cw + '）</em>' : '';
        } else {
          condHtml = '<em class="g-cond">（' + condHtmlFor(r, sel) + '）</em>';
        }
        var effCh = (alt ? alt.chapter : r.chapter);
        var here = (effCh != null && curChapter() === effCh);
        var nameHtml = (here ? '<i class="g-here">📍</i>' : '') + esc(r.label) + condHtml;
        if (r.anywhere && !altBtn) {
          nameHtml = '<span class="g-n g-any">' + nameHtml + '</span>';
        } else if (altBtn) {
          nameHtml = '<span class="g-left"><span class="g-n">' + nameHtml + '</span>' + altBtn + '</span>';
        } else {
          nameHtml = '<span class="g-n">' + nameHtml + '</span>';
        }
        return '<div class="g-row' + (owned ? ' owned' : '') +
          (rowHot(r, sel, famSt) ? ' hot' : '') + '"' + (famSt && famSt.known && !famSt.ok ? ' data-famfail="' + esc('现在不是' + r.famName + '家族出现时间') + '"' : '') + ' title="' + esc(r.cond) + '"' +
          ' data-label="' + esc(r.label) + '" data-cond="' + esc(r.cond) + '"' +
          ' data-key="' + esc(r.key || '') + '" data-altn="' + (r.alts ? r.alts.length : 0) + '"' +
          (r.bossKey ? ' data-boss="' + esc(r.bossKey) + '" data-when="' + esc(r.when || '') + '"' : '') +
          (r.wxKey && r.when && WX_WEATHER[r.when] ? ' data-wx="' + esc(r.wxKey) + '" data-when="' + esc(r.when) + '"' : '') +
          (r.when === 'day' || r.when === 'night' ? ' data-time="' + esc(r.when) + '"' : '') +
          (r.alts && r.when && WX_WEATHER[r.when] ? ' data-wx="' + esc((r.alts[sel] || {}).raw || '') + '" data-wxalt="1" data-when="' + esc(r.when) + '"' : '') +
          ' data-team="' + esc((r.team || []).map(function (id) { return POKE_CN[id] || id; }).join('和')) + '"' +
          (r.noHot ? ' data-nohot="1"' : '') +
          ' data-region="' + esc(region || '') + '" data-chapter="' + (chapter != null ? chapter : '') + '">' +
          nameHtml +
          '<span class="g-t ' + st.cls + '">' + esc(st.t) + '</span>' +
          '</div>';
      }).join('');
      return head + '<div class="mg-sec-body" data-sec="' + ci + '"' + (collapsed ? ' style="display:none"' : '') + '>' + body + '</div>';
    }).join('');
    listEl.innerHTML = html;
    listEl.querySelectorAll('.g-row').forEach(function (el) {
      el.onclick = function (ev) {
        if (ev && ev.target && ev.target.closest && ev.target.closest('.g-loc')) return;
        lastRowEl = el;
        var full = el.dataset.label + '（' + el.dataset.cond + '）';
        copyText(full);
        el.classList.add('flash');
        setTimeout(function () { el.classList.remove('flash'); }, 700);
        var ch = el.dataset.chapter === '' ? null : Number(el.dataset.chapter);
        if (el.classList.contains('owned')) {
          return sayLong('该进化石已获得（普通 + 异色），无需再刷');
        }
        if (el.dataset.famfail) return sayLongWarn(el.dataset.famfail);
        var tm = el.dataset.time;
        if (tm) {
          var isDay = (new Date().getHours() >= 8 && new Date().getHours() < 20);
          if ((tm === 'day') !== isDay) {
            return sayLongWarn(tm === 'day' ? '现在是夜晚，需要白天' : '现在是白天，需要夜晚');
          }
        }
        var wk = el.dataset.wx;
        if (wk && el.dataset.when) {
          var cur = wxAt(wk, slotNow());
          if (cur !== el.dataset.when) {
            var wsw = aliveWin(wxWindows(wk, el.dataset.when));
            var msg = wsw.length ? ('今日可打：' + fmtWin(wsw)) : '今日该地点没有所需天气';
            return sayLongWarn('现在不是' + (WEATHER_CN[el.dataset.when] || el.dataset.when) + ' · ' + msg);
          }
        }
        var bk = el.dataset.boss;
        if (bk && !megaOn(bk, slotNow())) {
          var ws = aliveWin(todayWindows(bk));
          var wtxt = ws.length ? ('今日可打：' + fmtWin(ws)) : '今日该地点没有所需天气';
          return sayLongWarn('现在不是' + (WEATHER_CN[el.dataset.when] || el.dataset.when) + ' · ' + wtxt);
        }
        if (!(el.dataset.region || ch != null)) return sayLong('获取条件：' + (el.dataset.cond || full));
        if (inRaidRun() || document.querySelector('#screen-raid.active')) {
          return sayWarn('活动进行中，暂时无法跳转！');
        }
        openMap(el.dataset.region, ch, el.dataset.team || '');
      };
    });
    listEl.querySelectorAll('.g-loc').forEach(function (selEl) {
      selEl.onclick = function (ev) { ev.stopPropagation(); };
      selEl.onchange = function () {
        var key = selEl.dataset.key;
        var i = Number(selEl.value) || 0;
        altChoice[key] = i;
        var row = selEl.closest('.g-row');
        var alts = ROW_ALTS[key] || [];
        var a = alts[i];
        if (row && a) {
          row.dataset.region = a.region || '';
          row.dataset.chapter = (a.chapter != null ? a.chapter : '');
          var sc = listEl.scrollTop; renderMega(true); listEl.scrollTop = sc;
        }
      };
    });
    listEl.querySelectorAll('.mg-sec-h').forEach(function (h) {
      h.onclick = function (ev) {
        if (ev && ev.target && ev.target.closest && ev.target.closest('.mg-cat-info')) return;
        var i = Number(h.dataset.sec);
        var body = listEl.querySelector('.mg-sec-body[data-sec="' + i + '"]');
        var btn = h.querySelector('.mg-tog');
        if (!body) return;
        var hide = body.style.display !== 'none';
        body.style.display = hide ? 'none' : '';
        secCollapsed[i] = hide;
        if (btn) btn.textContent = hide ? '▸' : '▾';
      };
    });
    var phaseCN = { night: '夜晚', day: '白天', morning: '早晨' };
    setFoot('Mega 石 · 进化石 ' + ownG + '/' + MEGA_KEYS.length + ' · 异色 ' + ownS + '/' + MEGA_KEYS.length);
    if (!keepStatus) defaultStatus();
  }
  function renderChapterLoops() {
    defaultStatus();
    var API = window.__pcAPI, A = API && API.Adventure, ST = API && API.STORY, G = API && API.Game, adv = G && G.S && G.S.adv, CH = ST && ST.CHAPTERS, SA = API.Screens && API.Screens.adventure;
    if (!A || !ST || !G || !adv || !CH) { listEl.innerHTML = '<div class="lc-empty">还没读到冒险章节，请开始冒险后再试。</div>'; setFoot('章节循环 · 等待游戏冒险数据'); return; }
    var unlocked = Number(adv.unlocked) || 0, cats = {}, leagueSeen = {}; loopLiveSig = JSON.stringify(adv.loops || []); LOOP_ORDER.forEach(function (reg) { cats[reg] = { name: REGION_CN[reg] || reg, items: [] }; });
    for (var i = 0; i < CH.length; i++) { var c = CH[i], rr = null; try { rr = ST.regionOf(i); } catch (e) { } if (!cats[rr && rr.key]) continue;
      if (c.league) { var lk = A.loopKey(i); if (!leagueSeen[rr.key]) { leagueSeen[rr.key] = 1; var lf = ''; try { lf = SA.chapterMeta(LOOP_LEAGUE_AV[rr.key]).faces[0] || ''; } catch (e) { } lf = lf.replace('assets/trainers/', 'assets/trainers/still/'); cats[rr.key].items.push({ key: lk, name: LOOP_LEAGUE_CN[rr.key] || '宝可梦联盟', raw: '游戏内按地区整组循环', ok: i <= unlocked, av: lf }); } continue; }
      var nf = ''; try { nf = SA.chapterMeta(i).faces[0] || ''; } catch (e) { } nf = nf.replace('assets/trainers/', 'assets/trainers/still/'); cats[rr.key].items.push({ key: Number(A.loopKey(i)), name: LOOP_CN[i] || c.name, raw: '', ok: i <= unlocked, av: nf }); }
    if (!LOOP_CAT || !cats[LOOP_CAT]) { LOOP_CAT = 'kanto'; try { var curR = ST.regionOf(adv.chapter); if (curR && cats[curR.key]) LOOP_CAT = curR.key; } catch (e) { } }
    function isOn(it) { try { return !!A.isLooping(it.key); } catch (e) { return false; } }
    var totalOn = 0; LOOP_ORDER.forEach(function (reg) { cats[reg].items.forEach(function (it) { if (isOn(it)) totalOn++; }); });
    var h = '<div class="lc"><div class="lc-m-head"><h1>循环章节</h1><span>选择要循环的章节</span></div><div class="lc-m-sum"><i></i>全部已循环 <b>' + totalOn + '</b> 章</div><div class="lc-cats"><label for="lc-region">地区</label><select id="lc-region" class="lc-region" aria-label="选择地区分类">';
    LOOP_ORDER.forEach(function (reg) { var cc = cats[reg], nn = cc.items.filter(isOn).length; h += '<option value="' + reg + '"' + (reg === LOOP_CAT ? ' selected' : '') + '>' + esc(cc.name + ' ' + nn + '/' + cc.items.length) + '</option>'; });
    h += '</select></div>'; var cat = cats[LOOP_CAT], available = cat.items.filter(function (it) { return it.ok; }), onN = available.filter(isOn).length;
    h += '<div class="lc-head"><b>' + esc(cat.name) + '</b><small>本分类已循环 ' + onN + ' / ' + available.length + ' 项</small></div><div class="lc-list">';
    cat.items.forEach(function (it, idx) { var on = isOn(it), lock = !it.ok; h += '<div class="lc-row' + (on ? ' on' : '') + (lock ? ' locked' : '') + '" data-k="' + esc(String(it.key)) + '"><span class="lc-ava">' + (it.av || '<b>' + (idx + 1) + '</b>') + '</span><span class="lc-txt"><b>' + esc(it.name) + '</b><small>' + esc(it.raw) + '</small></span><button type="button" class="lc-sw" aria-label="切换' + esc(it.name) + '的循环状态" aria-pressed="' + (on ? 'true' : 'false') + '"' + (lock ? ' disabled' : '') + '><i></i><em>' + (lock ? '未解锁' : on ? '循环中' : '未循环') + '</em></button></div>'; });
    h += '</div></div>'; listEl.innerHTML = h;
    var lrSel = listEl.querySelector('#lc-region'); if (lrSel) lrSel.onchange = function () { LOOP_CAT = lrSel.value; renderChapterLoops(); };
    listEl.querySelectorAll('.lc-sw').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); if (b.disabled) return; var row = b.closest('.lc-row'), k = /^\d+$/.test(row.dataset.k) ? Number(row.dataset.k) : row.dataset.k; applyLoopToggle([k], !row.classList.contains('on'), row.querySelector('.lc-txt b').textContent); }; });
    setFoot('章节循环 · 已循环 ' + totalOn + ' 章 ·点击章节即可循环或取消。');
  }
  function applyLoopToggle(keys, want, label) {
    var API = window.__pcAPI, A = API && API.Adventure, G = API && API.Game; if (!A || !G) return;
    var changed = [];
    try { keys.forEach(function (k) { if (!!A.isLooping(k) !== !!want) { A.toggleLoop(k); changed.push(k); } }); if (changed.length) { G.save(); try { if (API.App && API.App.refresh) API.App.refresh(); } catch (x) { } } } catch (e) {
      changed.forEach(function (k) { try { A.toggleLoop(k); } catch (x) { } }); renderChapterLoops(); sayWarn('保存失败，循环设置未更改'); return;
    }
    renderChapterLoops();
    if (!changed.length) return say('章节循环没有变化');
    say((want ? '已开启循环：' : '已取消循环：') + label + (changed.length > 1 ? '（' + changed.length + ' 项）' : ''));
  }
  var megaLiveSig = '', megaLiveRaw = '';
  function megaLiveSignature(sv) { var m = (sv && sv.mega) || {}, u = (sv && sv.under) || {}, c = (sv && sv.casino && sv.casino.push) || {}; return JSON.stringify([m, sv && sv.stats && sv.stats.battles, c.mc, u.opened, u.stoneDry]); }
  var gameHashTimer = null;
  function verNewer(remote, local) {
    var a = String(remote || '').split('.').map(function (x) { return parseInt(x, 10) || 0; });
    var b = String(local || '').split('.').map(function (x) { return parseInt(x, 10) || 0; });
    for (var i = 0; i < Math.max(a.length, b.length); i++) {
      var x = a[i] || 0, y = b[i] || 0;
      if (x > y) return true;
      if (x < y) return false;
    }
    return false;
  }
  var latestVer = '';
  var UPD_KEY = 'pclt-mg-upd-ver';
  function showUpdateBadge(v) {
    var el = document.getElementById('pclt-mg-upd');
    var bar = document.getElementById('pclt-mg-updbar');
    if (!el || !bar) return;
    if (v && verNewer(v, VERSION)) {
      latestVer = v;
      el.href = UPDATE_URL;
      el.innerHTML = '发现新版 v' + esc(v);
      bar.style.display = 'flex';
    } else {
      bar.style.display = 'none';
    }
  }
  function applyStoredUpdate() {
    try {
      var v = localStorage.getItem(UPD_KEY) || '';
      if (v && verNewer(v, VERSION)) showUpdateBadge(v);
    } catch (e) { }
  }
  function checkLatestVersion() {
    var attempt = 0;
    function go() {
      attempt++;
      try {
        fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.text() : ''; })
          .then(function (t) {
            if (!t) { if (attempt < 3) setTimeout(go, 8000); return; }
            var m = t.match(/@version\s+([\d.]+)/);
            if (!m) { if (attempt < 3) setTimeout(go, 8000); return; }
            latestVer = m[1];
            if (verNewer(latestVer, VERSION)) {
              try { localStorage.setItem(UPD_KEY, latestVer); } catch (e) { }
              showUpdateBadge(latestVer);
            } else {
              try { localStorage.removeItem(UPD_KEY); } catch (e) { }
              showUpdateBadge('');
            }
          })
          .catch(function () { if (attempt < 3) setTimeout(go, 8000); });
      } catch (e) {
        if (attempt < 3) setTimeout(go, 8000);
      }
    }
    go();
  }
  function checkGameHash() {
    var urls = ['/boot.js', '/'];
    function apply(html) {
      var m = html.match(/app\.[0-9a-z]{6,}\.js/);
      if (!m) return false;
      var h = m[0];
      var res = null;
      try { res = JSON.parse(localStorage.getItem(DIFF_KEY) || 'null'); } catch (e) { }
      // 已有当前版本的校验结果就直接显示，否则重新检查
      if (res && res.hash === h && res.at && res.ver === CHECK_VER) {
        renderCheckResult(res.bad || [], res.at);
        try { localStorage.setItem('pclt-mg-gamehash', h); } catch (e) { }
        return true;
      }
      var el = document.getElementById('pclt-mg-diff');
      if (el) el.textContent = '数据校验：正在检查…';
      setTimeout(function () { checkGameData(location.origin + '/bundle/' + h, h); }, 300);
      return true;
    }
    function tryUrl(i) {
      if (i >= urls.length) {
        var meta = document.getElementById('pclt-mg-gh');
        if (meta) meta.textContent = '游戏数据：读取失败（稍后自动重试）';
        return;
      }
      try {
        fetch(location.origin + urls[i], { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.text() : ''; })
          .then(function (t) { if (!apply(t || '')) tryUrl(i + 1); })
          .catch(function () { tryUrl(i + 1); });
      } catch (e) { tryUrl(i + 1); }
    }
    tryUrl(0);
  }
  var DATA_MARKERS = [
    { name: '固定随机序列', list: ['24348,41597,15337,49222'] },
    { name: '野生闪率', list: ['SHINY_RATE:1/2048'] },
    { name: 'Mega 掉落', list: ['GEM:.03', 'EVENT:.075', 'PITY:{FROM:30,STEP:.005,SHINY_FROM:10,SHINY_STEP:.01}', 'FROM:{.01:100,.015:75,.03:50}', 'FROM:35,STEP:.005'] },
    { name: '天气抽取', list: ['CHANCE:.54'] },
    { name: '刺刺耳', list: ['SPIKY_PICHU:{egg:172,form:17201,parents:[25,26],rate:.01}'] },
    { name: '特殊途径', list: ['MEGA_STONES:{KEYS:["aerodactylite","steelixite","sablenite"],RATE:.1,PITY:{FROM:10,STEP:.025}}', 'floor:165,shiny:200', '3300'] },
    { name: '当日团体战', list: ['DAY_FILE:{ON:!0,URL:"https://qglircqqrtgdvxawisoz.supabase.co/storage/v1/object/public/day/"}', 'raid_today', 'raid_reroll', 'dayDraw', 'drawFrom'] },
    { name: '蛋闪概率', list: ['SHINY_RATE:1/512', 'SHINY_PARENT_RATE:1/16', 'SHINY_PARENT_RATE_OLD:.1', 'SHINY_BERRY:"belue-berry"', 'SHINY_BERRY_MULT:2'] },
    { name: '蛋闪本地判定', list: ['SOLO:!0'] },
    { name: '昼夜时段', list: ['{key:"morning",from:8'] }
  ];
  var dataCheckBusy = false;
  var DIFF_KEY = 'pclt-mg-datacheck';
  var CHECK_VER = 8;
  function fmtCheckTime(ts) {
    try {
      var d = new Date(ts);
      var hh = ('0' + d.getHours()).slice(-2);
      var mm = ('0' + d.getMinutes()).slice(-2);
      return hh + ':' + mm;
    } catch (e) { return ''; }
  }
  function renderCheckResult(bad, at) {
    var el = document.getElementById('pclt-mg-diff');
    if (!el) return;
    var t = fmtCheckTime(at);
    if (!bad || !bad.length) {
      el.textContent = '数据校验：全部匹配' + (t ? ' · ' + t : '');
    } else {
      el.textContent = '数据校验：' + bad.map(function (n) { return n + ' ❌'; }).join(' · ') + (t ? ' · ' + t : '');
    }
  }
  function loadCheckResult() {
    try {
      var raw = localStorage.getItem(DIFF_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (!o || !o.at) return;
      renderCheckResult(o.bad || [], o.at);
    } catch (e) { }
  }
  function checkGameData(url, hash) {
    if (dataCheckBusy) return;
    dataCheckBusy = true;
    var el = document.getElementById('pclt-mg-diff');
    if (el) el.textContent = '数据校验：下载游戏包中…（约 4 MB，仅更新后一次）';
    try {
      fetch(url, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (txt) {
          dataCheckBusy = false;
          if (!txt) {
            if (el) el.textContent = '数据校验：下载失败（稍后刷新重试）';
            return;
          }
          var bad = [];
          DATA_MARKERS.forEach(function (m) {
            var ok = m.list.every(function (s) { return txt.indexOf(s) >= 0; });
            if (!ok) bad.push(m.name);
          });
          var now = Date.now();
          try { localStorage.setItem(DIFF_KEY, JSON.stringify({ bad: bad, at: now, hash: hash || '', ver: CHECK_VER })); } catch (e) { }
          try { if (hash) localStorage.setItem('pclt-mg-gamehash', hash); } catch (e) { }
          renderCheckResult(bad, now);
        })
        .catch(function () {
          dataCheckBusy = false;
          if (el) el.textContent = '数据校验：下载失败（稍后刷新重试）';
        });
    } catch (e) {
      dataCheckBusy = false;
    }
  }
  function mount() {
    if (document.getElementById('pclt-mg')) return;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    tabBtn = document.createElement('button');
    tabBtn.id = 'pclt-mg-tab';
    tabBtn.innerHTML = '<img alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAK4ElEQVR42m2Xe3Bd1XXGf2vvcx96XUlXQvITv7AjnsYPQoGCgEAgQCcFIvOYQqClUCh00ulM0mlChdLONJNpMmkbMknTpO1MSsECBjpTniUgcIJDMDLGli2Cbcm2ZKznle7z3HP2Xv3jyjJO2P+c55y1vm9969vrCEB3d3cwMDAQ33bHvY8ubS1/8xuPbK42d1y+38+/uTFp88xMjPH+vsMcPeqwgbqObLPdOZx+6m+/8+zt27d/yW7b1u/4lNXb22v6+voAfO3OtQ333rvivKE9ezIr16zpilxIAMDAAABDez5Y/uWvbqStOTYkdOPxfIrX3xjkzcEiH+wvEMeKU2fbMiVtb05+6StfeWhzT8/jg729vcHJIH19fQpoT0+P7evrcyKGKz53x+/dcFnq/rNWBle89+HMuvy6taxfs4bm5qZaAlf24gf6DEs6Kqsu+EwKIie7B19jx2ADew+0k6skkGCWROBIALkKbipfDY5O7/pLY7gL7Yt1AbUACvT397uem3rOHMuP/eNt10nPg3edw+FDH/PWHvhc9yZtqEv6Y+NjGIDHHkNB2LB2RSatJQb3HuOffrqPyEFLY4ry/AxGPQaDAHVJa9LJesIo6H74e5pRbmy94Q8fPPuu2x/ZpGSyq7pfT9+5bdsVtqHurftu3dzz4LYNnuKse3c49tfdcAcb1q+VXe/ttr98+1c2qCXQbWEgjqvRGx/PTF/yL/81qanMVqYmxsnNzVMsV4idxyCEUZV8KTQNacP61c1LtiYeGHzt2bNaE5Js9saYP7/nz2bf3/sfubd2B0s2rFtW1901EVcqcaCtN9L9+WU8/8LLPP/c/xCWK6TT6QUNLCyTbN+1Z/iEHDxUFJvei4hSn0yTsEICz8rOMul6S9e6DVx/1ZmsXdGQqE8Ha3Fl1Hu8j7Epbf2/N4utXRu2ks/t8c1rLwmCFXcQMMLj//A3PPXCKEs7W0jXpVHvawn09Q04QMbjrp/vHDx2PFZZapzzd117k9lU10qw7wAijuFj44yvKPPwwxcQT81QLh1nLh969ZGoxmSaUvLci8f04NF1et55yJoLrzZtq+8gf/Rp0vlnOX9ZnmeTddjAElcj4ijGnkTf3U3w8vMDpXKivXpGfeb6H/11n179J39kss1NnHh1gCBfoSvTQnnMM5U5yPLOiDgMCYyKsSJWrFgrvPhOQaqJ1dLZ3ind11xKaurH6NTLOBpYt6KRI8dm2D/iMEaIoqgmQoCOjh4F5JoH/3THAxdf6ztzRZM/PsbM2BjJZR1YhJLENIshERvEGFQEh0edx1phdr5KS2MDhXyewX37+dpXv8bMsXdIpbOoV7x4Hr1/BV/8/YhSeZJyuXxKAw+dc470g36W+hu7KrEd/t+X4uSu9wJm5mgoVnFGSLoExYYKq1eniKogoqcEJFApQaYhIDebJ4wmmJqq8tpggntuNoSzinPC+MfzXHNRiis31RNjTjHwRl+fB0SmZ6/3uRmYnZX4wGHM7DxxUsisOIOjxRJ+a4HOJWmiuNYVRgUQjFGKIaxd3kYYTuOd0p5t4omXSvxy9zwNdQkOj+Q5PllENGDNikY2nd10ehcAevjwaHRpEKDJFDaZpq6liWRHO5OTJXYvPcotn28kLMaIfAK8QBwp7dmAlekqLY0lxqbqaapTgqCVr393gpu7LZeeX8fqlS10tqdJpwwYnD3p2Y+9MaA7h3o+05oc/3pyNEqvTLRKMhCJgiQjczlOLB3m2juTNAYBkfNYMb/j/YFRGuuEpDhefLtApilJGM5TiWDn/pBDoxVKLmZirsK+D0Oefm3GBADnnjskIvgffy/7z3f3dLX++/ffdhMHZm0qEWAbHesutmy5oBETC1HssQiqYIyA+E/wB4VizBe6z2DfyCj/9uwhsq1Z6uoSLMvUMRUFPPM6FMt5DUwshVB+Itu399ht2/pd76N/cf8jt7f+qDVViNXnguncDLEKLQ0BCRWiEJw4EjYgnVQQS6EY1pJATqdCDJVylWdemuK5XxSYDdMYkhgCkgnvGxu8NmSW3N3f//QTQU9Pv89mr8+cs8p/s605oaXpknFRkaYghSC4iiPEgQpNGcOLr0/y0o4ct92Q5dJNbZSKMWIEQUBAVUEhnUpx45UdrF2d5N2hPEfH86xZ1chVn22SXKlRfjJw7gdR9JQEIuh992W+3L21rZMwjPH5wJp4gVLBGPAqpOsMv/h1jmVb/p4/WC/ccOt1PPmdS7nuslbKxQhjPWhtL1QBMUo2a7gs28Zlm1tJp9IgsZIyMvC2K44dKcwKqIHe4JJzW+/p7GzSsDIvRkKsEYwRjLGIGFIpy8RkhXu/8T7T+RiJpnGa4Ac/G8FHHmM83oPqgiRU8E5wTnGxJ45hPh+Sy8XqCo6J6fLxgcltJ0Qg6L72la61Z115PrZNXLTHWnSxpioeENQ7GpssLU0J7r7zTtLJKhuW1pNKCM7VhqEa84IAXgG1NTZUAY8RT5BM+HwJc2Qy8S67Loqe3N5jzcZ1q27dvPHqBLF3QhkW2qsmLcXgiWOlKZPigdvWMlOokEnV014n3NSdJZGwRBGoCurBeUW9ouoXgp/8msGp56ORIh8eqr4Oyr59ExKsW7/quqbWlUQn3kGoAimMLpQTUK+1OaAQcdfNK2jLphgenmNjV4YrLm6hVI4xEtQoON3TTnOqamyYmynYoUNhODKx4ee1B1f6YM0y3SLVjwgrIzapyRqVKjj16GIWBkXxpYgvXt6GdLcRqaNc9gtW7BcS1sXEF2cMBYdhdq7kinOxHZ9Nv/PKKz/8qLcX09fX54OW+kqS3NtoZY6qeMSDl5oOZPFrrnaNMl90oIqamv8rgje190Q/ZTQWw/R0hfxckcn5NAfGEz8AD290GxjwQUtzChdXUe9RU/N1XQyuC2SeQiZWFpI52alyWuDFcxGU2hY9k6v4VCJpf3Pc/OY/f3bGM6qIyEAMYBIJi/dVBL8oPavCJ51+wWYQZfFYo/cU3wYhUMEgWGtQhblclZnZKkbwhTDg8GTDT+Ffo9oMurB/RKUIsv40BJ/KpJ6urZMObBe4MMZgRHAeCqUq83NV5gsxUWxJBmJHjsc6Opd9FWBoqGMxhDk4miMIDF4/LeypiCIL1Isgxn+i92udq2oolT0fnygy9nGFXAEib3HeqzHIfIG590c6RgG2b+9fRGzmS6JeQwSP1ZMBpYbIGIyVhV3vpEXUhGet0FhvqU8GeC9MThYYGZ1naiaiGiuRc3gfgzhUYyJSuvWSP3a/3aJBvhS9Z0lfaKzBgHXY2rBx0gXVAG6RARUwGJ3NeYYPz/vpXNlUq0hLY0A2m0SN1H7SdAGkKiJQLoccmTvyuzPEhyPRfx+ZCLecuTSFLzofq1H/CdaNETUSoB6iKJJq5EzsVHbumiUXYld2JBGMhjHivSJojUM9hVWMJdukuuOJp3XRGBeW/dW7XbvS7a7TKusTRtKJpJhkQoxzXireS7mkZnJKzdETBTM8GsrgkLLjvXD64ATT3qX2VaXRNDZIZmmLJ3K1UpnFhnKoIqlEoMWKTQYm8+QHH/x6YqhnyA4NDSlAINJf/da3eeCFy//qW1+4qHhVpmG2I5N2F0Q+cWGxXC3NzYQHvM0Wxk9M7ks1LCkVCm17Xz64/NDyzbdUhh8/O8+WV5tvX/Pdh265TP5uzXIjURgbNafKbK0hCKy2ZIJAdSb72yX4f3MeVblLVCOEAAAAAElFTkSuQmCC">';
    document.body.appendChild(tabBtn);
    // Ensure the floating icon is visible even if a later UI step fails.
    tabBtn.style.display = 'block';
    // 图标按钮：可拖动 + 位置记忆
    try {
      var savedPos = JSON.parse(localStorage.getItem('pclt-mg-tab-pos') || 'null');
      if (savedPos && typeof savedPos.x === 'number' && typeof savedPos.y === 'number') {
        var vw = Math.max(0, window.innerWidth || 0);
        var vh = Math.max(0, window.innerHeight || 0);
        var px = Number(savedPos.x), py = Number(savedPos.y);
        if (isFinite(px) && isFinite(py)) {
          var cx = Math.max(0, Math.min(Math.max(0, vw - 44), px));
          var cy = Math.max(0, Math.min(Math.max(0, vh - 44), py));
          tabBtn.style.left = cx + 'px';
          tabBtn.style.top = cy + 'px';
          tabBtn.style.right = 'auto';
          if (cx !== px || cy !== py) {
            try { localStorage.setItem('pclt-mg-tab-pos', JSON.stringify({ x: cx, y: cy })); } catch (e) { }
          }
        }
      }
    } catch (e) { }
    var tabDrag = null, tabMoved = false;
    tabBtn.addEventListener('pointerdown', function (e) {
      var r = tabBtn.getBoundingClientRect();
      tabDrag = { x: e.clientX - r.left, y: e.clientY - r.top, sx: e.clientX, sy: e.clientY };
      tabMoved = false;
      try { tabBtn.setPointerCapture(e.pointerId); } catch (err) { }
      e.preventDefault();
    });
    window.addEventListener('pointermove', function (e) {
      if (!tabDrag) return;
      if (Math.abs(e.clientX - tabDrag.sx) > 3 || Math.abs(e.clientY - tabDrag.sy) > 3) tabMoved = true;
      var nx = Math.max(0, Math.min(window.innerWidth - 44, e.clientX - tabDrag.x));
      var ny = Math.max(0, Math.min(window.innerHeight - 44, e.clientY - tabDrag.y));
      tabBtn.style.left = nx + 'px';
      tabBtn.style.top = ny + 'px';
      tabBtn.style.right = 'auto';
    });
    window.addEventListener('pointerup', function () {
      if (!tabDrag) return;
      if (tabMoved) {
        try {
          localStorage.setItem('pclt-mg-tab-pos', JSON.stringify({
            x: parseInt(tabBtn.style.left, 10) || 0,
            y: parseInt(tabBtn.style.top, 10) || 0
          }));
        } catch (e) { }
      }
      tabDrag = null;
    });
    tabBtn.addEventListener('click', function (e) {
      if (tabMoved) { e.preventDefault(); e.stopPropagation(); tabMoved = false; }
    }, true);
    box = document.createElement('div');
    box.id = 'pclt-mg';
    box.innerHTML =
      '<div class="hd"><b>Poke\'Catch 观星</b><span class="hdr-r"><span class="chg-link" role="button">更新说明</span><button class="m-refresh" type="button" title="刷新" aria-label="刷新"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button><span class="ver">v' + VERSION + '</span></span><button class="m-close">×</button></div>' +
      '<div class="upd-bar" id="pclt-mg-updbar" style="display:none"><a class="upd-link" id="pclt-mg-upd" target="_blank" rel="noopener"></a></div>' +
      '<div class="gbar"><button class="m-group on" data-group="predict">预测</button><button class="m-group" data-group="team">配队</button></div>' +
      '<div class="bar"><button class="m-tab" data-group="predict" data-tab="mega">Mega 石</button><button class="m-tab" data-group="predict" data-tab="loop">循环章节</button><button class="m-tab" data-group="predict" data-tab="under">地下探险</button><button class="m-tab" data-group="predict" data-tab="shiny">野生闪光</button><button class="m-tab" data-group="predict" data-tab="spiky">刺刺耳</button><button class="m-tab" data-group="predict" data-tab="egg">蛋闪</button><button class="m-tab" data-group="predict" data-tab="taste">方块糖果</button><button class="m-tab" data-group="predict" data-tab="daily">当日团体战</button><button class="m-tab" data-group="team" data-tab="super">团战模拟（测试）</button><button class="m-tab" data-group="team" data-tab="candy">糖果工厂</button><button class="m-tab" data-group="team" data-tab="bloc">宝可方块首领</button></div>' +
      '<div class="chg" style="display:none"><div class="chg-h"><span>更新说明</span><button class="chg-x">×</button></div><div class="chg-body">' + esc(CHANGELOG || '').replace('@@DATA_CHECK@@', '<div class="chg-meta" id="pclt-mg-diff">数据校验：等待游戏更新时自动检查</div>') +
        '</div></div>' +
      '<div class="mg-list"></div>' +
      '<div class="mg-foot"></div>' +
      '<div class="st" style="padding:0 10px 6px;color:#98a2b3;font-size:12px;min-height:14px"></div>';
    document.body.appendChild(box);
    // Keep the 观星 window above the game's EventTeam editor, so the
    // 糖果工厂 tab's "一键上阵" stays clickable while that editor is open.
    try {
      var keepAboveEditor = new MutationObserver(function () {
        try {
          var editor = document.querySelector('#evt-pick.open');
          if (!editor || !box) return;
          if (box.parentNode !== document.body || editor.parentNode !== document.body) return;
          if (typeof box.compareDocumentPosition === 'function' &&
              (box.compareDocumentPosition(editor) & 4)) {
            document.body.appendChild(box);
            var tip = document.getElementById('pclt-mg-tip');
            if (tip && tip.style.display === 'block') document.body.appendChild(tip);
          }
        } catch (e) { }
      });
      keepAboveEditor.observe(document.body, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['class']
      });
    } catch (e) { }
    listEl = box.querySelector('.mg-list');
    footEl = box.querySelector('.mg-foot');
    statusEl = box.querySelector('.st');
    var infoTip = document.getElementById('pclt-mg-tip');
    if (!infoTip) {
      infoTip = document.createElement('div');
      infoTip.id = 'pclt-mg-tip';
      document.body.appendChild(infoTip);
    }
    var infoTipTarget = null;
    function hideInfoTip() {
      if (!infoTip) return;
      infoTip.style.display = 'none';
      infoTip.innerHTML = '';
      infoTipTarget = null;
    }
  function showInfoTip(el) {
    if (!infoTip || !el) return;
    infoTipTarget = el;
    if (infoTip.parentNode !== document.body || document.body.lastElementChild !== infoTip) {
      document.body.appendChild(infoTip);
    }
      infoTip.innerHTML = el.dataset && el.dataset.tip === 'mega-cat' ? megaCatTipHtml(Number(el.dataset.cat) || 0) : underValueTipHtml();
      infoTip.style.display = 'block';
      var r = el.getBoundingClientRect();
      var tw = infoTip.offsetWidth, th = infoTip.offsetHeight;
      var left = Math.max(8, Math.min((window.innerWidth || 0) - tw - 8, r.left - 8));
      var top = r.bottom + 8;
      if (top + th > (window.innerHeight || 0) - 8) top = Math.max(8, r.top - th - 8);
      infoTip.style.left = left + 'px';
      infoTip.style.top = top + 'px';
    }
    function infoTipFromEvent(e) {
      var t = e.target;
      return t && t.closest ? t.closest('.ul-info') : null;
    }
    listEl.addEventListener('mouseover', function (e) {
      var el = infoTipFromEvent(e);
      if (el) showInfoTip(el);
    });
    listEl.addEventListener('mouseout', function (e) {
      var el = infoTipFromEvent(e);
      if (el) hideInfoTip();
    });
    listEl.addEventListener('focusin', function (e) {
      var el = infoTipFromEvent(e);
      if (el) showInfoTip(el);
    });
    listEl.addEventListener('focusout', function (e) {
      var el = infoTipFromEvent(e);
      if (el) hideInfoTip();
    });
    listEl.addEventListener('scroll', hideInfoTip);
    window.addEventListener('resize', hideInfoTip);
    document.addEventListener('click', function (e) {
      if (!infoTip || infoTip.style.display !== 'block') return;
      var el = e.target && e.target.closest ? e.target.closest('.ul-info') : null;
      if (!el) hideInfoTip();
    }, true);
    function syncGroupUI() {
      box.querySelectorAll('.m-group').forEach(function (g) {
        g.classList.toggle('on', g.dataset.group === groupName);
      });
      box.querySelectorAll('.m-tab').forEach(function (t) {
        var g = t.dataset.group || 'predict';
        t.style.display = g === groupName ? '' : 'none';
        t.classList.toggle('on', t.dataset.tab === tabName);
      });
    }
    box.querySelectorAll('.m-tab').forEach(function (b) {
      b.onclick = function () {
        tabName = b.dataset.tab;
        groupName = b.dataset.group || groupName;
        lastGroupTab[groupName] = tabName;
        setStatus('');
        setFoot('');
        syncGroupUI();
        render();
      };
    });
    box.querySelectorAll('.m-group').forEach(function (g) {
      g.onclick = function () {
        var grp = g.dataset.group;
        if (!grp) return;
        groupName = grp;
        var want = lastGroupTab[grp];
        if (!want) {
          var first = box.querySelector('.m-tab[data-group="' + grp + '"]');
          want = first && first.dataset.tab;
        }
        if (want) tabName = want;
        setStatus('');
        setFoot('');
        syncGroupUI();
        render();
      };
    });
    box.querySelector('.chg-link').onclick = function (e) {
      e.preventDefault();
      var c = box.querySelector('.chg');
      c.style.display = c.style.display === 'none' ? 'flex' : 'none';
    };
    box.querySelector('.chg-x').onclick = function () {
      box.querySelector('.chg').style.display = 'none';
    };
    syncGroupUI();
    box.querySelector('.m-refresh').onclick = function () {
      if (tabName === 'candy' && window.__pcCandy) {
        try { window.__pcCandy.refresh(); } catch (e) { }
      }
      if (tabName === 'bloc' && window.__pcBloc) {
        try { window.__pcBloc.refresh(); } catch (e) { }
      }
      if (tabName === 'mega') { var sc = listEl.scrollTop; renderMega(true); listEl.scrollTop = sc; return; }
      render();
    };
    box.querySelector('.m-close').onclick = function () {
      box.style.display = 'none';
      tabBtn.style.display = 'block';
      try { if (window.__pcRaid) window.__pcRaid.hide(); } catch (e) { }
      try { if (window.__pcCandy) window.__pcCandy.hide(); } catch (e) { }
      try { if (window.__pcBloc) window.__pcBloc.hide(); } catch (e) { }
    };
    tabBtn.onclick = function () {
      try {
        var mobile = window.matchMedia && window.matchMedia('(max-width:900px),(pointer:coarse)').matches;
        if (!mobile) {
          var r = tabBtn.getBoundingClientRect();
          var w = 360;
          var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left));
          var top = Math.max(8, Math.min(window.innerHeight - 220, r.top));
          box.style.left = left + 'px';
          box.style.top = top + 'px';
          box.style.right = 'auto';
        }
      } catch (e) { }
      box.style.display = 'flex';
      tabBtn.style.display = 'none';
      render();
    };
    loadCheckResult();
    box.style.display = 'none';
    tabBtn.style.display = 'block';
    applyStoredUpdate();
    checkGameHash();
    checkLatestVersion();
    if (!gameHashTimer) gameHashTimer = setInterval(checkGameHash, 30 * 60 * 1000);
    setInterval(function(){if(!box||box.style.display==='none')return;if(tabName==='loop'){var LA=window.__pcAPI,A=LA&&LA.Adventure;if(!A)return;var sg='';try{sg=JSON.stringify(LA.Game.S.adv.loops||[]);}catch(e){return;}if(sg===loopLiveSig)return;var ls=listEl.scrollTop;renderChapterLoops();listEl.scrollTop=ls;return;}if(tabName==='super'){if(window.__pcltSuperWaiting){var WA=window.__pcAPI;if(WA&&WA.LegendZones){window.__pcltSuperWaiting=false;render();}}return;}if(tabName!=='mega')return;var raw='';try{raw=localStorage.getItem(SAVE_KEY)||'';}catch(e){return;}if(raw===megaLiveRaw)return;var sv=readSave();if(!sv||!sv.trainer)return;var sg=megaLiveSignature(sv);if(sg===megaLiveSig){megaLiveRaw=raw;return;}if(infoTip&&infoTip.style.display==='block')return;var ae=document.activeElement,tg=ae&&ae.tagName;if(ae&&listEl.contains(ae)&&(tg==='SELECT'||tg==='INPUT'||tg==='TEXTAREA'||ae.isContentEditable))return;var sc=listEl.scrollTop;megaLiveRaw=raw;renderMega(true);listEl.scrollTop=sc;},500);
    setInterval(function () {
      if (!box || box.style.display === 'none' || tabName !== 'mega') return;
      var t = slotNow();
      var h = new Date().getHours();
      listEl.querySelectorAll('.g-row').forEach(function (el) {
        var on = false;
        if (el.classList.contains('owned')) on = false;
        else if (el.dataset.famfail) on = false;
        else if (el.dataset.nohot) on = false;
        else if (el.dataset.boss) on = megaOn(el.dataset.boss, t);
        else {
          var w = el.dataset.when || el.dataset.time;
          if (!w && !el.dataset.wx) on = true;   // 无天气/昼夜限制
          else if (w === 'day' || w === 'night') on = (w === 'day') === (h >= 8 && h < 20);
          else if (w && el.dataset.wx) on = wxAt(el.dataset.wx, t) === w;
        }
        el.classList.toggle('hot', on);
      });
    }, 10000);
    setInterval(function () {
      if (!box || box.style.display === 'none') return;
      if (tabName === 'mega') return;
      if (tabName === 'super') return;
      if (tabName === 'candy') return;
      if (tabName === 'bloc' || tabName === 'loop') return;
      if (infoTip && infoTip.style.display === 'block') return;
      var active = document.activeElement;
      if (active && listEl.contains(active)) {
        var tag = active.tagName;
        if (tabName === 'taste' || tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA' || active.isContentEditable) return;
      }
      var sc = listEl.scrollTop;
      render();
      listEl.scrollTop = sc;
    }, 3000);
    var drag = null;
    var head = box.querySelector('.hd');
    head.style.touchAction = 'none';
    head.addEventListener('pointerdown', function (e) {
      if (e.target.tagName === 'BUTTON') return;
      if (e.target.closest && e.target.closest('.chg-link')) return;
      if (box.classList.contains('lc-mode') && window.matchMedia && window.matchMedia('(max-width:900px),(pointer:coarse)').matches) return;
      var r = box.getBoundingClientRect();
      drag = { x: e.clientX - r.left, y: e.clientY - r.top };
      e.preventDefault();
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      box.style.left = Math.max(0, e.clientX - drag.x) + 'px';
      box.style.top = Math.max(0, e.clientY - drag.y) + 'px';
    });
    window.addEventListener('pointerup', function () { drag = null; });
    head.addEventListener('touchstart', function (e) {
      if (e.target.tagName === 'BUTTON') return;
      if (e.target.closest && e.target.closest('.chg-link')) return;
      if (box.classList.contains('lc-mode') && window.matchMedia && window.matchMedia('(max-width:900px),(pointer:coarse)').matches) return;
      var t = e.touches[0];
      var r = box.getBoundingClientRect();
      drag = { x: t.clientX - r.left, y: t.clientY - r.top };
      e.preventDefault();
    }, { passive: false });
    head.addEventListener('touchmove', function (e) {
      if (!drag) return;
      var t = e.touches[0];
      box.style.left = Math.max(0, t.clientX - drag.x) + 'px';
      box.style.top = Math.max(0, t.clientY - drag.y) + 'px';
      e.preventDefault();
    }, { passive: false });
    head.addEventListener('touchend', function () { drag = null; });
    setInterval(function () {
      if (!box || box.style.display === 'none') return;
      if (tabName !== 'taste') return;
      var sv = readSave();
      if (sv && sv.trainer) syncDetailMon(sv);
    }, 700);
    var lastModalOpen = !!document.querySelector('.dexcard-modal');
    function onModalChange() {
      var nowOpen = !!document.querySelector('.dexcard-modal');
      if (nowOpen === lastModalOpen) return;
      lastModalOpen = nowOpen;
      if (nowOpen) {
        if (tabName === 'taste') {
          var sv = readSave();
          if (sv) syncDetailMon(sv);
          render();
        }
      } else {
        clearTimeout(onModalChange._t);
        onModalChange._t = setTimeout(function () {
          if (document.querySelector('.dexcard-modal')) return;
          tasteUid = ''; tasteLike = ''; tasteHate = ''; tasteForm = ''; tasteSig = '';
          if (tabName === 'taste') render();
        }, 150);
      }
    }
    try {
      new MutationObserver(onModalChange).observe(document.body, { childList: true, subtree: true });
    } catch (err) { }
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-uid]') : null;
      if (!el) return;
      var uid = el.getAttribute('data-uid');
      if (!uid || uid === tasteUid) return;
      tasteUid = uid; tasteSig = ''; tasteSelAt = Date.now();
      if (tabName === 'taste') {
        var tries = 0;
        (function waitModal() {
          if (document.querySelector('.dexcard-modal')) render();
          else if (tries++ < 40) setTimeout(waitModal, 50);
        })();
      }
    }, true);
    render();
    try {
      if (window.matchMedia && window.matchMedia('(max-width:900px),(pointer:coarse)').matches) {
        box.style.display = 'none';
        tabBtn.style.display = 'block';
      }
    } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
// ===== 观星共享模拟内核（Raid / 糖果工厂 / 宝可方块共用） =====
(function () {
  'use strict';
  if (window.__pcltSim) return;
    var WORKER_SRC = "// PokeCatch battle simulation worker (own sandbox harness)\nvar W = { loaded: false, T: null, saveStr: null, store: null, fake: null };\nvar simNow = 0;\nfunction mkStub(tag) {\n  const fn = function () { };\n  return new Proxy(fn, {\n    get(t, k) {\n      if (k in t) return t[k];\n      if (k === Symbol.toPrimitive) return () => '';\n      if (k === Symbol.iterator) return function* () { };\n      if (k === 'style' || k === 'classList' || k === 'dataset') return mkStub(tag);\n      if (k === 'children' || k === 'childNodes') return [];\n      if (k === 'length') return 0;\n      if (k === 'value' || k === 'textContent' || k === 'innerHTML' || k === 'innerText' || k === 'id' || k === 'className' || k === 'tagName' || k === 'href' || k === 'src') return '';\n      if (k === 'parentNode' || k === 'parentElement' || k === 'firstChild' || k === 'lastChild' || k === 'firstElementChild' || k === 'lastElementChild' || k === 'nextSibling' || k === 'previousSibling' || k === 'offsetParent') return mkStub(tag);\n      if (k === 'getBoundingClientRect') return () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 });\n      if (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName' || k === 'getAnimations') return () => [];\n      if (typeof k === 'string' && /^(offset|client|scroll)(Width|Height|Top|Left)$/.test(k)) return 0;\n      if (k === 'closest') return () => mkStub(tag);\n      if (k === 'matches') return () => false;\n      if (k === 'appendChild' || k === 'removeChild' || k === 'insertBefore' || k === 'replaceChildren') return (c) => c || mkStub(tag);\n      if (k === 'addEventListener' || k === 'removeEventListener' || k === 'dispatchEvent' || k === 'focus' || k === 'blur' || k === 'click' || k === 'remove' || k === 'setAttribute' || k === 'getAttribute' || k === 'removeAttribute' || k === 'toggleAttribute' || k === 'scrollIntoView') return () => mkStub(tag);\n      if (k === 'hidden' || k === 'checked' || k === 'disabled' || k === 'open' || k === 'isConnected') return false;\n      if (k === 'tagName') return 'DIV';\n      return mkStub(tag);\n    },\n    apply() { return mkStub(tag); },\n    set(t, k, v) { t[k] = v; return true; },\n    has() { return true; }\n  });\n}\nfunction makeStorage(map) {\n  return {\n    getItem: (k) => (map.has(k) ? map.get(k) : null),\n    setItem: (k, v) => { map.set(k, String(v)); },\n    removeItem: (k) => { map.delete(k); },\n    clear: () => map.clear(),\n    key: (i) => { const a = [...map.keys()]; return i < a.length ? a[i] : null; },\n    get length() { return map.size; }\n  };\n}\nfunction buildGlobals(storeMap) {\n  const doc = mkStub('document');\n  doc.readyState = 'complete';\n  doc.createElement = () => mkStub('el');\n  doc.createElementNS = () => mkStub('el');\n  doc.getElementById = () => mkStub('el');\n  doc.querySelector = () => mkStub('el');\n  doc.querySelectorAll = () => [];\n  doc.addEventListener = () => { };\n  doc.removeEventListener = () => { };\n  doc.body = mkStub('body');\n  doc.head = mkStub('head');\n  doc.documentElement = mkStub('html');\n  doc.documentElement.appendChild = () => { };\n  doc.fonts = { ready: Promise.resolve(), load: () => Promise.resolve() };\n  doc.hidden = false;\n  doc.visibilityState = 'visible';\n  doc.cookie = '';\n  doc.createTreeWalker = () => ({ nextNode: () => null, currentNode: null });\n  doc.createNodeIterator = () => ({ nextNode: () => null, currentNode: null });\n  doc.elementsFromPoint = () => [];\n  doc.defaultView = null;\n  const noop = () => { };\n  let tid = 1;\n  const G0 = {};\n  const fake = {\n    document: doc,\n    localStorage: makeStorage(storeMap),\n    sessionStorage: makeStorage(new Map()),\n    location: { href: 'https://pokecatch-online.app/', origin: 'https://pokecatch-online.app', protocol: 'https:', host: 'pokecatch-online.app', hostname: 'pokecatch-online.app', pathname: '/', search: '', hash: '', reload: noop, replace: noop, assign: noop },\n    navigator: { userAgent: 'simulation', onLine: false, language: 'zh-CN', languages: ['zh-CN'], vibrate: noop, sendBeacon: () => false, clipboard: mkStub('clip'), maxTouchPoints: 0 },\n    history: mkStub('history'),\n    fetch: () => Promise.reject(new TypeError('offline')),\n    XMLHttpRequest: function () { throw new Error('offline'); },\n    WebSocket: function () { throw new Error('offline'); },\n    EventSource: undefined,\n    supabase: mkStub('supabase'),\n    addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,\n    setTimeout: (f, ms, ...a) => { const id = tid++; if (!ms && typeof f === 'function') queueMicrotask(() => f(...a)); return id; },\n    setInterval: () => tid++, clearTimeout: noop, clearInterval: noop,\n    requestAnimationFrame: () => tid++, cancelAnimationFrame: noop, requestIdleCallback: () => tid++, cancelIdleCallback: noop,\n    matchMedia: () => ({ matches: false, media: '', addEventListener: noop, removeEventListener: noop, addListener: noop, removeListener: noop }),\n    getComputedStyle: () => mkStub('style'),\n    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, screen: { width: 1280, height: 800 }, scrollX: 0, scrollY: 0,\n    scrollTo: noop, scrollBy: noop, alert: noop, confirm: () => false, prompt: () => null, open: () => null, print: noop, focus: noop, blur: noop,\n    Image: function () { return mkStub('img'); }, Audio: function () { return mkStub('audio'); },\n    AudioContext: undefined, webkitAudioContext: undefined,\n    IntersectionObserver: class { observe() { } unobserve() { } disconnect() { } },\n    ResizeObserver: class { observe() { } unobserve() { } disconnect() { } },\n    MutationObserver: class { observe() { } unobserve() { } disconnect() { } },\n    BroadcastChannel: class { postMessage() { } close() { } addEventListener() { } removeEventListener() { } },\n    Notification: undefined, indexedDB: undefined, caches: undefined, speechSynthesis: undefined,\n    CSS: { escape: (s) => String(s), supports: () => false },\n    console: { log: noop, info: noop, warn: noop, debug: noop, error: noop, trace: noop, group: noop, groupEnd: noop, table: noop, time: noop, timeEnd: noop },\n    LANG_PICK: { pref: 'auto', lang: 'zh' }, LANG_FILES: { fr: [], en: [], es: [], zh: [] }, ADMIN_FILES: [], LANG_LOAD: noop,\n    SW_REG: null, BOOT_FAIL: noop, GAME_INTRO: '', CDN: '', BUILD: 'simulation',\n    Theme: { PREFS: ['auto', 'light', 'dark'], pref: 'auto', resolved: 'light', set: noop },\n    performance: { now: () => Date.now() },\n    __PCT__: undefined,\n    crypto: globalThis.crypto,\n    structuredClone: globalThis.structuredClone,\n    Blob: globalThis.Blob,\n    URL: globalThis.URL,\n    MessageChannel: globalThis.MessageChannel,\n    TextEncoder: globalThis.TextEncoder,\n    TextDecoder: globalThis.TextDecoder\n  };\n  fake.NodeFilter = class { static SHOW_ELEMENT = 1; static SHOW_TEXT = 4; static SHOW_ALL = 0xFFFFFFFF; };\n  fake.atob = (x) => globalThis.atob(x);\n  fake.btoa = (x) => globalThis.btoa(x);\n  for (const n of 'Element HTMLElement Node HTMLInputElement HTMLCanvasElement HTMLImageElement SVGElement Document Window DOMParser Text DocumentFragment KeyboardEvent MouseEvent PointerEvent TouchEvent FocusEvent Touch Image Audio'.split(' ')) fake[n] = class { };\n  const G = new Proxy(fake, {\n    has: (o, k) => typeof k === 'string' && k in o,\n    get: (o, k) => {\n      if (k in o) return o[k];\n      const v = globalThis[k];\n      return typeof v === 'function' && typeof k === 'string' && /^[a-z]/.test(k) ? v.bind(globalThis) : v;\n    },\n    set: (o, k, v) => { o[k] = v; return true; },\n    deleteProperty: (o, k) => { delete o[k]; return true; }\n  });\n  fake.window = G; fake.self = G; fake.globalThis = G; fake.top = G; fake.parent = G; fake.frames = G;\n  return { G: G, fake: fake };\n}\nfunction transformGame(src) {\n  let code = src;\n  const pm = /([\\w$]+)\\s*=\\s*new\\s+Proxy\\s*\\(\\s*Object\\.create\\(\\s*null\\s*\\)\\s*,\\s*\\{/.exec(code);\n  if (!pm) throw new Error('Format du code du jeu non reconnu');\n  const eq = pm.index + pm[0].indexOf('=');\n  code = code.slice(0, pm.index) + pm[1] + '=globalThis.__PCT__' + code.slice(eq);\n  const appRe = /[\\w$]\\.App\\s*=\\s*\\{/g;\n  let m, appIdx = -1;\n  while ((m = appRe.exec(code))) appIdx = m.index;\n  if (appIdx > 0) {\n    const cut = Math.max(code.lastIndexOf('}(),function(){', appIdx), code.lastIndexOf('}(),(()=>{', appIdx));\n    if (cut > 0) code = code.slice(0, cut + 3) + '})();';\n  }\n  return code.split('typeof document>\"u\"').join('!0');\n}\nfunction loadGame(src, saveStr) {\n  const map = new Map([['gachamon-save-v1', saveStr]]);\n  const env = buildGlobals(map);\n  const G = env.G;\n  new Function('__G__', 'with(__G__){' + transformGame(src) + '\\n}')(G);\n  const T = G.__PCT__;\n  if (!T || !T.Game || !T.Adventure || !T.STORY || !T.CONFIG) throw new Error('Moteur du jeu incomplet');\n  T.Game.load();\n  W = { loaded: true, T: T, saveStr: saveStr, store: map, fake: env.fake };\n  return W;\n}\nfunction simTeam(args, report) {\n  const T = W.T, G = T.Game, A = T.Adventure, C = T.CONFIG, LZ = T.LegendZones;\n  const saveKey = (C.SAVE_KEY || 'gachamon-save-v1');\n  W.store.set(saveKey, W.saveStr);\n  G.load();\n  const z0 = G.S.adv && G.S.adv.zone;\n  let zoneId, tier, chroma = false, keys = [];\n  if (args.zoneId != null) {\n    zoneId = Number(args.zoneId) || 0; tier = Number(args.tier) || 0;\n    chroma = tier === 6;\n    keys = (args.keys && args.keys.length) ? args.keys.slice() : ['zone:' + zoneId];\n  } else {\n    if (!z0) return { error: '当前不在团战/传说区域' };\n    zoneId = Number(z0.id); tier = Number(z0.elite) || 0; chroma = !!z0.chroma;\n    if (chroma) tier = 6;\n    if (z0.mcap) {\n      tier = 7;\n      try { const zc = LZ.get(z0.id); if (zc && zc.base) zoneId = Number(zc.base) || zoneId; } catch (e) { }\n    }\n    for (const k of [z0.id, z0.foe, zoneId]) if (k != null) { const s = 'zone:' + k; if (keys.indexOf(s) < 0) keys.push(s); }\n  }\n  const foeId = Number(args.foeId) || zoneId;\n  let uidList = [];\n  if (Array.isArray(args.teamSpecs) && args.teamSpecs.length) {\n    // 理论队伍：在副本里临时生成这些宝可梦\n    for (const spec of args.teamSpecs.slice(0, 6)) {\n      try {\n        const mon = G.makeMon(Number(spec.id), Number(spec.level) || 100, { shiny: false });\n        mon.rank = Number(spec.rank) || 0;\n        if (spec.uid) mon.uid = String(spec.uid);\n        if (spec.taste) mon.taste = spec.taste;\n        G.S.mons.push(mon);\n        uidList.push(mon.uid);\n      } catch (e) { }\n    }\n  } else {\n    uidList = (args.uids || []).slice(0, 6).map(String);\n  }\n  if (!uidList.length) return { error: '队伍为空' };\n  // 当前队伍 / 推荐队伍：保留 BOX 宝可梦的实际闪光与口味；\n  // 评分最高队伍走 teamSpecs，创建时已设为无闪光加成，口味按 spec.taste 设置。\n  // 打开被时间/条件锁住的区域（只影响副本）\n  try {\n    LZ.shut = () => false;\n    if (typeof LZ.state === 'function') {\n      const origState = LZ.state;\n      LZ.state = function (z) { const r = origState.apply(this, arguments); return r === 'closed' ? 'open' : r; };\n    }\n    LZ.eliteOpen = () => true; LZ.eliteCan = () => true;\n    if (typeof LZ.leagueOpen === 'function') LZ.leagueOpen = () => true;\n    if (typeof LZ.leagueCan === 'function') LZ.leagueCan = () => true;\n    if (chroma && typeof LZ.chromaStage === 'function') LZ.chromaStage = () => 2;\n    if (args.virtual) {\n      if (typeof LZ.state === 'function') LZ.state = () => 'open';\n      if (T.MegaRaid && typeof T.MegaRaid.capDone === 'function') T.MegaRaid.capDone = () => true;\n      if (args.foeId != null) { LZ.foe = () => foeId; LZ.eliteFoe = () => foeId; }\n    }\n  } catch (e) { }\n  G.S.adv.zone = null;\n  G.S.eventTeams = G.S.eventTeams || {};\n  for (const k of keys) G.S.eventTeams[k] = uidList.slice();\n  const ok = A.startZone(zoneId, tier);\n  if (!ok) return { error: 'startZone 失败（' + zoneId + '/' + tier + '）' };\n  const runs = Math.max(1, Number(args.runs) || 8);\n  const budgetMs = Math.max(10000, Number(args.budgetMs) || 600000);\n  const maxSteps = Math.max(20000, Number(args.maxSteps) || 900000);\n  const t0 = Date.now();\n  let t = 0, n = 0, attempts = 0, wins = 0, bossUid = null, seenBoss = false, win = false;\n  const dt = C.ACTION_MS / Math.max(1, A.speed ? A.speed() : 1);\n  const unlimited = !!args.virtual;\n  while (attempts < runs && (unlimited || n < maxSteps) && (unlimited || Date.now() - t0 < budgetMs)) {\n    try { G.setClock && G.setClock(t0 + t); } catch (e) { }\n    A.addTime(C.ACTION_MS);\n    const ev = A.step() || [];\n    for (let k = 0; k < ev.length; k++) {\n      const e = ev[k];\n      if (e.type === 'battleStart' && e.enemy && Number(e.enemy.id) === foeId) {\n        seenBoss = true; bossUid = e.enemy.uid || null; win = false;\n      } else if (e.type === 'enemyKo' && seenBoss && (!bossUid || e.uid === bossUid)) {\n        win = true;\n      } else if (e.type === 'eliteWin') {\n        win = true;\n      } else if (e.type === 'zoneLoop' || e.type === 'zoneDone' || e.type === 'eliteDone' || e.type === 'legendFled') {\n        attempts++;\n        if (win) wins++;\n        win = false; seenBoss = false; bossUid = null;\n        if (report) report(attempts, runs, wins);\n      }\n    }\n    t += dt; n++;\n    if (!G.S.adv.zone) {\n      if (!A.startZone(zoneId, tier)) break;\n    }\n  }\n  return {\n    attempts: attempts, wins: wins, winRate: attempts ? wins / attempts : 0,\n    steps: n, zoneId: zoneId, tier: tier, wallMs: Date.now() - t0,\n    avgMs: attempts ? Math.round((Date.now() - t0) / attempts) : 0, runs: runs, complete: attempts >= runs\n  };\n}\nasync function underOptimize(args, report) {\n  const T = W.T, G = T.Game, U = T.Underground, A = T.Adventure;\n  W.store.set((T.CONFIG && T.CONFIG.SAVE_KEY) || 'gachamon-save-v1', W.saveStr);\n  G.load();\n  const under = G.S.under || {};\n  const bay = Math.max(0, Number(args.bay) || 0);\n  if ((under.slots || []).some(function (sl) { return sl && sl.bay === bay; })) {\n    return { error: '当前湾正在远征，无法重新派队' };\n  }\n  const theme = U.theme(bay);\n  if (!theme) return { error: '无法读取当前湾主题' };\n  const starts = (U.starts() || []).slice();\n  if (!starts.length) starts.push(1);\n  const start = Number(args.start) > 0 ? Number(args.start) : Number(starts[0]);\n  if (starts.indexOf(start) < 0) return { error: '所选起始层尚未解锁' };\n  const runCount = Math.max(1, Math.min(60, Number(args.avgRuns) || 30));\n  const left = Number(U.left ? U.left() : 0) || 0;\n  const objective = args.objective === 'loot' ? 'loot' : 'floors';\n\n  // Only Pokémon that can actually be deployed right now: not eggs, not in\n  // the Candy Factory, not used today, not already assigned to another\n  // underground team, and not out on another expedition.\n  const blocked = {};\n  (under.slots || []).forEach(function (sl) {\n    (sl.team || []).forEach(function (uid) { if (uid) blocked[uid] = 1; });\n    (sl.mons || []).forEach(function (m) { if (m && m.uid) blocked[m.uid] = 1; });\n  });\n  const eventTeams = G.S.eventTeams || {};\n  Object.keys(eventTeams).forEach(function (key) {\n    if (key.indexOf('under:') !== 0) return;\n    if (key === 'under:' + bay) return;\n    (eventTeams[key] || []).forEach(function (uid) { if (uid) blocked[uid] = 1; });\n  });\n  const elig = G.S.mons.filter(function (m) {\n    return m && m.uid && m.id && !m.egg && !blocked[m.uid] && U.why(m) == null;\n  });\n  if (elig.length < 3) return { error: '当前可上场宝可梦不足 3 只' };\n\n  const guards = U.guardsOf ? (U.guardsOf(theme.key) || []) : [];\n  const staticRows = elig.map(function (m) {\n    let v = 0;\n    for (const g of guards) {\n      try { v += Number((A.counterParts(m, { id: g, level: 100, boss: false }).value) || 0); } catch (e) { }\n    }\n    return { m: m, v: v };\n  });\n  staticRows.sort(function (a, b) { return b.v - a.v; });\n  // EventTeam roster key: all Mega/Primal forms share one slot, species with\n  // `single` forms share their base id across forms, and other forms count\n  // normal/shiny separately (the same key the game's underground editor uses).\n  function teamKey(m) {\n    try { if (G.beingOf) { const k = G.beingOf(m); if (k != null) return String(k); } } catch (e) { }\n    try { if (T.FORMS && T.FORMS.isMega && T.FORMS.isMega(m.id)) return 'mega'; } catch (e) { }\n    try { const s = T.FORMS && T.FORMS.single && T.FORMS.single(m.id); if (s != null) return String(s); } catch (e) { }\n    return (m.shiny ? 'shiny:' : 'mon:') + m.id;\n  }\n  function apart(a, b) { try { return !!(G.teamApart && G.teamApart(a, b)); } catch (e) { return false; } }\n  function validTeam(list) {\n    if (list.length !== 3) return false;\n    const uids = {}, keys = {};\n    for (const m of list) {\n      if (!m || uids[m.uid]) return false;\n      uids[m.uid] = 1;\n      const k = teamKey(m);\n      if (keys[k]) return false;\n      keys[k] = 1;\n    }\n    for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) if (apart(list[i], list[j])) return false;\n    return true;\n  }\n  // Keep the top 12 by static score, then add the best candidates of other\n  // team keys if those 12 do not cover enough species/Mega options.\n  const pre = [], preKeys = {};\n  staticRows.forEach(function (x) {\n    const k = teamKey(x.m);\n    if (pre.length < 12 || (!preKeys[k] && Object.keys(preKeys).length < 8)) {\n      pre.push(x.m);\n      preKeys[k] = 1;\n    }\n  });\n  if (!pre.length) return { error: '找不到候选宝可梦' };\n\n  const cfg = T.CONFIG.UNDERGROUND || {};\n  const gemPrices = Array.isArray(cfg.GEM_PRICE) && cfg.GEM_PRICE.length ? cfg.GEM_PRICE : [100, 170, 340, 1000, 5000];\n\n  function lootOf(r) {\n    if (!r) return { value: 0, money: 0, shards: 0, geodes: [0, 0, 0, 0, 0], rareCandy: 0, fossils: 0, plates: 0 };\n    let agg = null;\n    try { agg = U.lootSum({ res: r }, r.floors, r.loot); } catch (e) { }\n    if (!agg) return { value: 0, money: 0, shards: 0, geodes: [0, 0, 0, 0, 0], rareCandy: 0, fossils: 0, plates: 0 };\n    const items = agg.items || {};\n    const geodes = (agg.geodes || [0, 0, 0, 0, 0]).map(function (n) { return Number(n) || 0; });\n    let value = Number(agg.shards) || 0;\n    value += (Number(agg.money) || 0) / 5000;\n    geodes.forEach(function (n, t) {\n      const price = Number(gemPrices[Math.min(t, gemPrices.length - 1)]) || 0;\n      value += n * price / 2;\n    });\n    const rareCandy = Number(items['rare-candy']) || 0;\n    value += rareCandy * 20;\n    return {\n      value: Math.round(value * 100) / 100,\n      money: Number(agg.money) || 0,\n      shards: Number(agg.shards) || 0,\n      geodes: geodes,\n      rareCandy: rareCandy,\n      fossils: (agg.fossils || []).length,\n      plates: (agg.plates || []).length\n    };\n  }\n\n  function metric(x) {\n    return objective === 'loot' ? Number(x.loot && x.loot.value) || 0 : Number(x.floors) || 0;\n  }\n  function compare(a, b) {\n    const d = metric(b) - metric(a);\n    if (d) return d;\n    if (b.floors !== a.floors) return b.floors - a.floors;\n    return ((b.loot && b.loot.value) || 0) - ((a.loot && a.loot.value) || 0);\n  }\n\n  const seed = Number(args.seed) || 1;\n  const solo = [];\n  if (report) report('准备候选宝可梦…');\n  let soloDone = 0;\n  for (const m of pre) {\n    let r = null;\n    try { r = await U.simulate([m], theme, start, seed); } catch (e) { }\n    solo.push({ m: m, floors: Number(r && r.floors) || 0, loot: lootOf(r) });\n    soloDone++;\n    if (report) report('单种子初筛候选宝可梦 ' + soloDone + '/' + pre.length + '…');\n  }\n  solo.sort(compare);\n  if (solo.length < 3) return { error: '可用于模拟的宝可梦不足 3 只' };\n  const teams = [], seenTeams = {};\n  function addTeam(list) {\n    if (!validTeam(list)) return;\n    const id = list.map(function (m) { return m.uid; }).join('|');\n    if (seenTeams[id]) return;\n    seenTeams[id] = 1;\n    teams.push(list.slice());\n  }\n  // Top five solo candidates with distinct roster keys, then every legal trio.\n  const topSolo = [], topKeys = {};\n  for (const x of solo) {\n    const k = teamKey(x.m);\n    if (topKeys[k]) continue;\n    topKeys[k] = 1;\n    topSolo.push(x.m);\n    if (topSolo.length >= 5) break;\n  }\n  for (let i = 0; i < topSolo.length; i++) {\n    for (let j = i + 1; j < topSolo.length; j++) {\n      for (let k = j + 1; k < topSolo.length; k++) addTeam([topSolo[i], topSolo[j], topSolo[k]]);\n    }\n  }\n  // Fallback: rare teamApart conflicts can invalidate every trio from the\n  // distinct-key shortlist; scan the other solo candidates for a legal trio.\n  if (!teams.length) {\n    for (let i = 0; i < solo.length && !teams.length; i++) {\n      for (let j = i + 1; j < solo.length && !teams.length; j++) {\n        for (let k = j + 1; k < solo.length && !teams.length; k++) addTeam([solo[i].m, solo[j].m, solo[k].m]);\n      }\n    }\n  }\n  // Also keep the best legal trio by static guard score as a cheap safeguard.\n  const staticTeam = [];\n  for (const x of staticRows) {\n    if (staticTeam.length >= 3) break;\n    if (staticTeam.some(function (y) { return teamKey(y) === teamKey(x.m) || apart(y, x.m); })) continue;\n    staticTeam.push(x.m);\n  }\n  addTeam(staticTeam);\n  if (!teams.length) return { error: '没有合法的三人队伍' };\n\n  const base = [];\n  if (report) report('单种子初筛候选队伍 0/' + teams.length + '…');\n  let teamDone = 0;\n  for (const team of teams) {\n    let r = null;\n    try { r = await U.simulate(team, theme, start, seed); } catch (e) { }\n    base.push({ team: team, floors: Number(r && r.floors) || 0, loot: lootOf(r) });\n    teamDone++;\n    if (report) report('单种子初筛候选队伍 ' + teamDone + '/' + teams.length + '…');\n  }\n  base.sort(compare);\n  const finalists = base.slice(0, 2);\n\n  // Validate the two finalists on the same thirty independent seeds. These\n  // seeds deliberately exclude the screening seed so a lucky first draw is\n  // not counted as evidence that a team is generally better.\n  const validationSeeds = [];\n  for (let i = 0; i < runCount; i++) validationSeeds.push(i + 2);\n  const final = [];\n  let finalistNo = 0;\n  for (const f of finalists) {\n    finalistNo++;\n    const runs = [];\n    if (report) report('复测前2名 · 第' + finalistNo + '/' + finalists.length + '名 · 0/' + runCount + '次…');\n    let validationDone = 0;\n    for (const vs of validationSeeds) {\n      let r = null;\n      try { r = await U.simulate(f.team, theme, start, vs); } catch (e) { }\n      runs.push({ floors: Number(r && r.floors) || 0, loot: lootOf(r) });\n      validationDone++;\n      if (report) report('复测前2名 · 第' + finalistNo + '/' + finalists.length + '名 · ' + validationDone + '/' + runCount + '次…');\n    }\n    if (!runs.length) continue;\n    let sumFloors = 0, sumSqFloors = 0, sumValue = 0, sumSqValue = 0, worst = Infinity, bestFloors = 0, worstValue = Infinity;\n    const avgLoot = { value: 0, money: 0, shards: 0, geodes: [0, 0, 0, 0, 0], rareCandy: 0, fossils: 0, plates: 0 };\n    for (const run of runs) {\n      sumFloors += run.floors;\n      sumSqFloors += run.floors * run.floors;\n      sumValue += run.loot.value;\n      sumSqValue += run.loot.value * run.loot.value;\n      worst = Math.min(worst, run.floors);\n      bestFloors = Math.max(bestFloors, run.floors);\n      worstValue = Math.min(worstValue, run.loot.value);\n      avgLoot.value += run.loot.value;\n      avgLoot.money += run.loot.money;\n      avgLoot.shards += run.loot.shards;\n      avgLoot.rareCandy += run.loot.rareCandy;\n      avgLoot.fossils += run.loot.fossils;\n      avgLoot.plates += run.loot.plates;\n      for (let gi = 0; gi < avgLoot.geodes.length; gi++) avgLoot.geodes[gi] += run.loot.geodes[gi] || 0;\n    }\n    const avgFloors = Math.round(sumFloors / runs.length * 10) / 10;\n    const meanFloorsRaw = sumFloors / runs.length;\n    const meanValueRaw = sumValue / runs.length;\n    const stdFloorsRaw = Math.sqrt(Math.max(0, sumSqFloors / runs.length - meanFloorsRaw * meanFloorsRaw));\n    const stdValueRaw = Math.sqrt(Math.max(0, sumSqValue / runs.length - meanValueRaw * meanValueRaw));\n    const stdFloors = Math.round(stdFloorsRaw * 10) / 10;\n    const stdValue = Math.round(stdValueRaw * 100) / 100;\n    const riskFloorsRaw = meanFloorsRaw - 0.5 * stdFloorsRaw;\n    const riskValueRaw = meanValueRaw - 0.5 * stdValueRaw;\n    const riskFloors = Math.round(riskFloorsRaw * 10) / 10;\n    const riskValue = Math.round(riskValueRaw * 100) / 100;\n    avgLoot.value = Math.round(avgLoot.value / runs.length * 100) / 100;\n    avgLoot.money = Math.round(avgLoot.money / runs.length);\n    avgLoot.shards = Math.round(avgLoot.shards / runs.length * 10) / 10;\n    avgLoot.rareCandy = Math.round(avgLoot.rareCandy / runs.length * 10) / 10;\n    avgLoot.fossils = Math.round(avgLoot.fossils / runs.length * 10) / 10;\n    avgLoot.plates = Math.round(avgLoot.plates / runs.length * 10) / 10;\n    avgLoot.geodes = avgLoot.geodes.map(function (n) { return Math.round(n / runs.length * 10) / 10; });\n    final.push({\n      team: f.team, start: start, avgRuns: runs.length, seeds: validationSeeds.slice(),\n      floors: avgFloors, avgFloors: avgFloors, worst: worst, bestFloors: bestFloors,\n      worstValue: Math.round(worstValue * 100) / 100, loot: avgLoot,\n      stdFloors: stdFloors, stdValue: stdValue, riskFloors: riskFloors, riskValue: riskValue,\n      risk: objective === 'loot' ? riskValueRaw : riskFloorsRaw,\n      floorRuns: runs.map(function (x) { return x.floors; }),\n      valueRuns: runs.map(function (x) { return x.loot.value; })\n    });\n  }\n  let pickPool = final;\n  if (objective === 'loot') {\n    const passed = final.filter(function (x) { return x.floors > x.start; });\n    if (passed.length) pickPool = passed;\n  }\n  pickPool.sort(function (a, b) { var d = (Number(b.risk) || 0) - (Number(a.risk) || 0); if (d) return d; d = b.floors - a.floors; if (d) return d; return ((b.loot && b.loot.value) || 0) - ((a.loot && a.loot.value) || 0); });\n  const best = pickPool[0];\n  if (!best) return { error: '模拟没有返回结果' };\n\n  const startBonus = Number((cfg.START_BONUS || {})[best.start]) || 1;\n  return {\n    bay: bay,\n    theme: theme.key,\n    themeTypes: theme.types || [],\n    starts: starts,\n    start: start,\n    seed: seed,\n    objective: objective,\n    floors: best.floors,\n    worst: best.worst,\n    bestFloors: best.bestFloors,\n    worstValue: best.worstValue,\n    stdFloors: best.stdFloors, stdValue: best.stdValue, riskFloors: best.riskFloors, riskValue: best.riskValue,\n    riskScore: best.risk, riskPenalty: 0.5, ranked: final.map(function (x) { return { team: x.team.map(function (m) { return m.uid; }), floors: x.floors, worst: x.worst, stdFloors: x.stdFloors, riskFloors: x.riskFloors, lootValue: x.loot.value, stdValue: x.stdValue, riskValue: x.riskValue, risk: objective === 'loot' ? x.riskValue : x.riskFloors }; }),\n    avgRuns: best.avgRuns,\n    seeds: best.seeds,\n    floorRuns: best.floorRuns,\n    valueRuns: best.valueRuns,\n    startBonus: startBonus,\n    loot: best.loot,\n    lootValue: best.loot.value,\n    left: left,\n    team: best.team.map(function (m) {\n      return { uid: m.uid, id: m.id, level: m.level, rank: Number(m.rank) || 0, shiny: !!m.shiny, taste: m.taste || null };\n    })\n  };\n}\nasync function candyOptimize(args, report) {\n  const T = W.T, G = T.Game, A = T.Adventure, CR = T.CandyRun, C = T.CONFIG;\n  const day = String(args.day || '');\n  const type = String(args.type || '');\n  if (!day || !CR || !Array.isArray(CR.TYPES) || CR.TYPES.indexOf(type) < 0) {\n    return { error: '无法读取当天糖果工厂数据' };\n  }\n  const ctx = { day: day, type: type };\n  const saveKey = (C.SAVE_KEY || 'gachamon-save-v1');\n  W.store.set(saveKey, W.saveStr);\n  G.load();\n\n  const teamKey = function (m) {\n    try { if (G.beingOf) { const k = G.beingOf(m); if (k != null) return String(k); } } catch (e) { }\n    try { if (T.FORMS && T.FORMS.isMega && T.FORMS.isMega(m.id)) return 'mega'; } catch (e) { }\n    try { const s = T.FORMS && T.FORMS.single && T.FORMS.single(m.id); if (s != null) return String(s); } catch (e) { }\n    return (m.shiny ? 'shiny:' : 'mon:') + m.id;\n  };\n  function apart(a, b) { try { return !!(G.teamApart && G.teamApart(a, b)); } catch (e) { return false; } }\n  function metaOf(m) {\n    return { uid: m.uid, id: m.id, level: m.level, rank: Number(m.rank) || 0, shiny: !!m.shiny, taste: m.taste || null };\n  }\n  const avail = G.S.mons.filter(function (m) {\n    if (!m || !m.uid || !m.id || m.egg) return false;\n    try { if (CR.allowed && !CR.allowed(m)) return false; } catch (e) { }\n    return true;\n  });\n  if (avail.length < 6) return { error: '当前可用宝可梦不足 6 只' };\n  const byUid = {};\n  avail.forEach(function (m) { byUid[m.uid] = m; });\n\n  const sampleFloors = [1, 20, 40, 60, 80, 100, 120];\n  const targets = [];\n  for (const f of sampleFloors) {\n    let fl = null;\n    try { fl = CR.floorOf(f, ctx); } catch (e) { }\n    if (!fl) continue;\n    for (const pair of fl.team) targets.push({ id: pair[0], level: pair[1], rank: fl.rank, statMult: fl.statMult, boss: false });\n  }\n\n  const staticRows = avail.map(function (m) {\n    let v = 0;\n    for (const target of targets) {\n      try { v += Number((A.counterParts(m, target).value) || 0); } catch (e) { }\n    }\n    return { m: m, v: v };\n  });\n  staticRows.sort(function (a, b) { return b.v - a.v; });\n\n  const pool = [];\n  const seenPool = {};\n  for (const row of staticRows) {\n    const key = teamKey(row.m);\n    if (seenPool[key]) continue;\n    seenPool[key] = 1;\n    pool.push(row);\n    if (pool.length >= 18) break;\n  }\n  if (pool.length < 6) return { error: '可组队的宝可梦不足 6 只' };\n\n  function validUids(uids) {\n    if (!Array.isArray(uids) || uids.length !== 6) return false;\n    const u = {}, k = {};\n    const picked = [];\n    for (const uid of uids) {\n      const m = byUid[uid];\n      if (!m || u[uid]) return false;\n      const key = teamKey(m);\n      if (k[key]) return false;\n      if (picked.some(function (y) { return apart(m, y); })) return false;\n      u[uid] = 1; k[key] = 1; picked.push(m);\n    }\n    return true;\n  }\n\n  const candidates = [];\n  const seenCand = {};\n  function addCandidate(uids, source) {\n    if (!validUids(uids)) return;\n    const key = uids.join('|');\n    if (seenCand[key]) return;\n    seenCand[key] = 1;\n    candidates.push({ uids: uids.slice(), source: source });\n  }\n\n  const combos = [];\n  const L = pool.length;\n  for (let a = 0; a < L - 5; a++) for (let b = a + 1; b < L - 4; b++)\n    for (let c = b + 1; c < L - 3; c++) for (let d = c + 1; d < L - 2; d++)\n      for (let e = d + 1; e < L - 1; e++) for (let f = e + 1; f < L; f++) {\n        const rows = [pool[a], pool[b], pool[c], pool[d], pool[e], pool[f]];\n        let score = 0;\n        for (const row of rows) score += row.v;\n        combos.push({ rows: rows, score: score });\n      }\n  combos.sort(function (x, y) { return y.score - x.score; });\n  for (const combo of combos.slice(0, 8)) {\n    addCandidate(combo.rows.map(function (row) { return row.m.uid; }), 'static');\n  }\n\n  const rawRows = avail.map(function (m) {\n    const dex = (T.DEX || (T.Game && T.Game.DEX) || {})[m.id] || {};\n    const stats = dex.stats || {};\n    let base = 0;\n    for (const k in stats) base += Number(stats[k]) || 0;\n    const rank = Number(m.rank) || 0;\n    const shiny = m.shiny ? 1 + (Number(C.SHINY_STAT_BONUS) || 0) : 1;\n    const rankMul = Math.pow(Number(C.RANK_STAT) || 1, rank);\n    const level = Math.min(Number(m.level) || 100, 100);\n    return { m: m, score: base * shiny * rankMul * level };\n  });\n  rawRows.sort(function (a, b) { return b.score - a.score; });\n  const rawTeam = [];\n  const seenRaw = {};\n  for (const row of rawRows) {\n    const key = teamKey(row.m);\n    if (seenRaw[key]) continue;\n    if (rawTeam.some(function (y) { return apart(row.m, y); })) continue;\n    seenRaw[key] = 1;\n    rawTeam.push(row.m);\n    if (rawTeam.length >= 6) break;\n  }\n  if (rawTeam.length === 6) addCandidate(rawTeam.map(function (m) { return m.uid; }), 'raw');\n\n  const currentUids = ((G.S.eventTeams && G.S.eventTeams.candy) || []).slice(0, 6);\n  if (currentUids.length === 6 && currentUids.every(function (uid) { return !!byUid[uid]; })) {\n    addCandidate(currentUids, 'current');\n  }\n  if (!candidates.length) return { error: '找不到可评估的六人队伍' };\n\n  function mulberry32(a) {\n    return function () {\n      a |= 0; a = a + 0x6D2B79F5 | 0;\n      let t = Math.imul(a ^ a >>> 15, 1 | a);\n      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;\n      return ((t ^ t >>> 14) >>> 0) / 4294967296;\n    };\n  }\n  function seedRng(seed) {\n    const s = (Number(seed) || 1) >>> 0;\n    G.random = mulberry32(s);\n    Math.random = mulberry32((s ^ 0x9e3779b9) >>> 0);\n    G.awayDice = function () { return mulberry32((s ^ 0x85ebca6b) >>> 0); };\n  }\n\n  function simulate(teamUids, seed) {\n    W.store.set(saveKey, W.saveStr);\n    G.load();\n    const team = teamUids.map(function (uid) { return G.S.mons.find(function (m) { return m.uid === uid; }); }).filter(Boolean);\n    if (team.length !== 6) return { error: '队伍成员不可用' };\n    const meta = team.map(metaOf);\n    seedRng(seed);\n    const oldBest = Number(G.S.candy && G.S.candy.best) || 0;\n    if (G.S.adv) {\n      G.S.adv.tower = null;\n      G.S.adv.battle = null;\n      G.S.adv.pending = null;\n      G.S.adv.node = 0;\n      G.S.adv.nodes = [];\n    }\n    G.S.candy = {\n      v: 3, total: {}, best: oldBest, played: day, runs: 1,\n      run: {\n        day: day, type: type, from: 1, floor: 1, ms: 0, at: G.time(), got: {}, skipPaid: true,\n        mons: team.map(function (m) {\n          return {\n            uid: 'c:' + m.uid, src: m.uid, id: m.id, level: Math.min(Number(m.level) || 100, 100),\n            xp: 0, shiny: !!m.shiny,\n            ...(m.rank ? { rank: m.rank } : {}),\n            ...(m.taste ? { taste: m.taste } : {})\n          };\n        })\n      }\n    };\n    if (!A.startTower(true, 'candy', 1)) return { error: '无法启动糖果工厂模拟' };\n    const chunks = 48;\n    for (let i = 0; i < chunks; i++) {\n      A.simulate(600000);\n      if (!CR.run()) break;\n    }\n    const last = CR.last && CR.last();\n    const run = CR.run && CR.run();\n    const floors = last ? (Number(last.floor) || 0) : (run ? Math.max(0, (Number(run.floor) || 1) - 1) : 0);\n    return { floors: floors, team: meta };\n  }\n\n  function progress(label) { if (report) report(label); }\n\n  function finish(result) {\n    W.store.set(saveKey, W.saveStr);\n    G.load();\n    result.day = day;\n    result.type = type;\n    return result;\n  }\n\n  let best = null, currentFloor = null;\n  const total = candidates.length;\n  for (let i = 0; i < total; i++) {\n    const c = candidates[i];\n    const r = simulate(c.uids, 1);\n    if (!r.error) {\n      if (c.source === 'current') currentFloor = r.floors;\n      if (!best || r.floors > best.floors) best = { floors: r.floors, team: r.team, source: c.source };\n    }\n    progress('模拟中 ' + (i + 1) + '/' + total + '…');\n  }\n  if (!best) return { error: '糖果工厂模拟没有返回结果' };\n  return finish({\n    mode: 'quick', floors: best.floors, minFloor: best.floors, maxFloor: best.floors,\n    runs: 1, tested: total, finalists: total, currentFloor: currentFloor,\n    team: best.team\n  });\n}\n\nasync function blocOptimize(args, report) {\n  const T = W.T, G = T.Game, B = T.BlocBoss, A = T.Adventure, C = T.CONFIG;\n  const day = String(args.day || '');\n  const bossId = Number(args.boss) || 0;\n  const taste = String(args.taste || '');\n  if (!day || !bossId || !taste || !B || !B.plan || !B.bossAt || !B.allowed) {\n    return { error: '无法读取宝可方块首领数据' };\n  }\n  const cfg = C.BLOC_BOSS || {};\n  const teamSize = Number(cfg.TEAM) || 10;\n  W.store.set(C.SAVE_KEY || 'gachamon-save-v1', W.saveStr);\n  G.load();\n  if (report) report('读取游戏数据…');\n  const steps = B.stepsOf ? B.stepsOf(taste) : (taste === ((cfg.MULTI || {}).TASTE) ? cfg.MULTI.STEPS : cfg.STEPS);\n  if (!Array.isArray(steps) || !steps.length) return { error: '无法读取宝可方块阶段数据' };\n  const dayObj = { day: day, boss: bossId, taste: taste };\n  let boss0 = null;\n  try { boss0 = B.bossAt(bossId, 0, taste); } catch (e) { }\n  if (!boss0) return { error: '无法读取当日首领' };\n  const staticTarget = { id: bossId, level: 100, boss: false };\n  const all = (G.S.mons || []).filter(function (m) { return m && m.uid && m.id; });\n  const byUid = {};\n  all.forEach(function (m) { byUid[m.uid] = m; });\n  const allowed = [];\n  const allowedMap = {};\n  all.forEach(function (m) {\n    let ok = false;\n    try { ok = !!B.allowed(m); } catch (e) { }\n    if (ok) { allowed.push(m); allowedMap[m.uid] = 1; }\n  });\n  const rows = allowed.map(function (m) {\n    let actual = 0, game = 0;\n    try { actual = Number(A.counterParts(m, boss0).value) || 0; } catch (e) { }\n    try { game = Number(A.counterParts(m, staticTarget).value) || 0; } catch (e) { }\n    return { m: m, actual: actual, game: game };\n  });\n  const actualByUid = {}, gameByUid = {};\n  rows.forEach(function (x) { actualByUid[x.m.uid] = x.actual; gameByUid[x.m.uid] = x.game; });\n\n  function teamKey(m) {\n    try { if (G.beingOf) { const k = G.beingOf(m); if (k != null) return String(k); } } catch (e) { }\n    try { if (T.FORMS && T.FORMS.isMega && T.FORMS.isMega(m.id)) return 'mega'; } catch (e) { }\n    try { const s = T.FORMS && T.FORMS.single && T.FORMS.single(m.id); if (s != null) return String(s); } catch (e) { }\n    return (m.shiny ? 'shiny:' : 'mon:') + m.id;\n  }\n  function apart(a, b) {\n    try { return !!(G.teamApart && G.teamApart(a, b)); } catch (e) { return false; }\n  }\n  function validTeam(team) {\n    if (!Array.isArray(team) || team.length !== teamSize) return false;\n    const ids = {}, keys = {};\n    for (const m of team) {\n      if (!m || !allowedMap[m.uid]) return false;\n      if (ids[m.uid]) return false;\n      ids[m.uid] = 1;\n      const k = teamKey(m);\n      if (keys[k]) return false;\n      keys[k] = 1;\n    }\n    for (let i = 0; i < team.length; i++) for (let j = 0; j < i; j++) {\n      if (apart(team[i], team[j])) return false;\n    }\n    return true;\n  }\n  function metaOf(m) {\n    return { uid: m.uid, id: m.id, level: Number(m.level) || 100, rank: Number(m.rank) || 0, shiny: !!m.shiny };\n  }\n  let tested = 0;\n  function rawPlan(team) {\n    if (!team || !team.length) return null;\n    try {\n      const r = B.plan(team, dayObj);\n      return {\n        step: Number(r.step) || 0, pct: Number(r.pct) || 0, dmg: Number(r.dmg) || 0,\n        got: Number(r.got) || 0, rb: Number(r.rb) || 0, dur: Number(r.dur) || 0,\n        allKo: !!r.allKo\n      };\n    } catch (e) { return null; }\n  }\n  function ev(team, label) {\n    tested++;\n    if (report && (tested <= 3 || tested % 100 === 0)) report(label || ('模拟搜索 ' + tested + ' 个队伍…'));\n    return rawPlan(team);\n  }\n  function better(a, b) {\n    if (!a) return false;\n    if (!b) return true;\n    if (a.step !== b.step) return a.step > b.step;\n    if (a.pct !== b.pct) return a.pct < b.pct;\n    return a.dmg > b.dmg;\n  }\n  function hashStr(v) {\n    let h = 2166136261;\n    for (const ch of String(v)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);\n    return h >>> 0;\n  }\n  function mulberry32(a) {\n    return function () {\n      a |= 0; a = a + 0x6D2B79F5 | 0;\n      let t = Math.imul(a ^ a >>> 15, 1 | a);\n      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;\n      return ((t ^ t >>> 14) >>> 0) / 4294967296;\n    };\n  }\n\n  function orderSearch(team, tries, label) {\n    let best = { team: team.slice(), plan: ev(team, label) };\n    if (!best.plan) return best;\n    function take(t) {\n      const p = ev(t, label);\n      if (p && better(p, best.plan)) best = { team: t.slice(), plan: p };\n    }\n    take(team.slice().reverse());\n    take(team.slice().sort(function (a, b) { return (actualByUid[b.uid] || 0) - (actualByUid[a.uid] || 0); }));\n    take(team.slice().sort(function (a, b) { return (actualByUid[a.uid] || 0) - (actualByUid[b.uid] || 0); }));\n    take(team.slice().sort(function (a, b) { return (gameByUid[b.uid] || 0) - (gameByUid[a.uid] || 0); }));\n    take(team.slice().sort(function (a, b) { return (gameByUid[a.uid] || 0) - (gameByUid[b.uid] || 0); }));\n    const rnd = mulberry32(hashStr(day + '|' + bossId + '|' + taste + '|' + team.map(function (m) { return m.uid; }).join('|')));\n    for (let n = 0; n < tries; n++) {\n      const t = team.slice();\n      for (let i = t.length - 1; i > 0; i--) {\n        const j = Math.floor(rnd() * (i + 1));\n        const x = t[i]; t[i] = t[j]; t[j] = x;\n      }\n      take(t);\n    }\n    return best;\n  }\n\n  // Current team (displayed as-is, not order-searched).\n  const currentUids = ((G.S.eventTeams && G.S.eventTeams.bloc) || []).slice(0, teamSize);\n  const current = currentUids.map(function (u) { return byUid[u]; }).filter(Boolean);\n  const currentPlan = current.length ? ev(current, '模拟当前队伍…') : null;\n\n  // The game's EventTeam \"Optimiser\" for a boss: for Bloc, EventTeam's\n  // foes() makes its individual score use counterParts against the boss as\n  // boss:false at level cap 100. It dedups by evolution family and uses\n  // Adventure.counterTeam's greedy additive pick.\n  const familyRows = [];\n  const seenFamily = {};\n  rows.slice().sort(function (a, b) { return b.game - a.game; }).forEach(function (x) {\n    let k = null;\n    try { k = G.beingOf ? G.beingOf(x.m) : x.m.id; } catch (e) { k = x.m.id; }\n    if (!k) k = x.m.id;\n    if (seenFamily[k]) return;\n    seenFamily[k] = 1;\n    familyRows.push(x);\n  });\n  let gameTeam = null;\n  let gameRows = familyRows.slice();\n  for (let it = 0; it < 4; it++) {\n    const objs = gameRows.map(function (x) {\n      return {\n        uid: x.m.uid, value: x.game, dot: 0, para: 0,\n        legend: !!(G.isLegend && G.isLegend(x.m.id))\n      };\n    });\n    let ids = [];\n    try { ids = A.counterTeam(objs, teamSize, Infinity); } catch (e) { ids = []; }\n    const tm = ids.map(function (u) { return byUid[u]; }).filter(Boolean);\n    if (tm.length < teamSize) break;\n    let bad = null;\n    for (let i = 0; i < tm.length && !bad; i++) {\n      for (let j = 0; j < i; j++) {\n        if (apart(tm[i], tm[j])) { bad = tm[i]; break; }\n      }\n    }\n    if (!bad) { gameTeam = tm; break; }\n    gameRows = gameRows.filter(function (x) { return x.m.uid !== bad.uid; });\n  }\n  const gamePlan = gameTeam ? ev(gameTeam, '模拟游戏内一键优化…') : null;\n\n  // A second seed: the strongest allowed team by actual boss counterParts.\n  const rawTeam = [];\n  const rawSeen = {};\n  rows.slice().sort(function (a, b) { return b.actual - a.actual; }).forEach(function (x) {\n    if (rawTeam.length >= teamSize) return;\n    const k = teamKey(x.m);\n    if (rawSeen[k]) return;\n    for (const y of rawTeam) if (apart(x.m, y)) return;\n    rawSeen[k] = 1;\n    rawTeam.push(x.m);\n  });\n\n  function pack(team, plan, source) {\n    return { source: source, team: team.map(metaOf), plan: plan };\n  }\n  function addBase(team, source) {\n    if (!team || team.length !== teamSize || !validTeam(team)) return;\n    const key = team.map(function (m) { return m.uid; }).join('|');\n    if (basesSeen[key]) return;\n    basesSeen[key] = 1;\n    const o = orderSearch(team, 60, '优化出阵顺序…');\n    if (o.plan) bases.push({ team: o.team, plan: o.plan, source: source });\n  }\n  const basesSeen = {};\n  const bases = [];\n  if (current.length === teamSize) addBase(current, 'current');\n  if (gameTeam) addBase(gameTeam, 'game');\n  if (rawTeam.length === teamSize) addBase(rawTeam, 'raw');\n  if (!bases.length) return { error: '没有可模拟的合法队伍' };\n  bases.sort(function (a, b) { return better(a.plan, b.plan) ? -1 : better(b.plan, a.plan) ? 1 : 0; });\n  let best = { team: bases[0].team.slice(), plan: bases[0].plan, source: bases[0].source };\n\n  // Candidate pool for one-slot changes: top 40 actual, top 40 game score,\n  // plus the current team. A full search over all combinations is far too\n  // large, but this finds useful improvements while staying quick.\n  const poolMap = {};\n  rows.slice().sort(function (a, b) { return b.actual - a.actual; }).slice(0, 40).forEach(function (x) { poolMap[x.m.uid] = x.m; });\n  rows.slice().sort(function (a, b) { return b.game - a.game; }).slice(0, 40).forEach(function (x) { poolMap[x.m.uid] = x.m; });\n  current.forEach(function (m) { poolMap[m.uid] = m; });\n  const pool = Object.keys(poolMap).map(function (u) { return poolMap[u]; });\n\n  for (let bi = 0; bi < Math.min(2, bases.length); bi++) {\n    let curTeam = bases[bi].team.slice();\n    let curPlan = bases[bi].plan;\n    const rounds = bi === 0 ? 2 : 1;\n    for (let round = 0; round < rounds; round++) {\n      for (let slot = 0; slot < teamSize; slot++) {\n        for (const cand of pool) {\n          if (curTeam.some(function (m) { return m.uid === cand.uid; })) continue;\n          const t = curTeam.slice();\n          t[slot] = cand;\n          if (!validTeam(t)) continue;\n          const p = ev(t, '换人搜索…');\n          if (p && better(p, curPlan)) { curTeam = t; curPlan = p; }\n        }\n      }\n      const o = orderSearch(curTeam, 40, '优化出阵顺序…');\n      if (o.plan && better(o.plan, curPlan)) { curTeam = o.team; curPlan = o.plan; }\n      if (better(curPlan, best.plan)) best = { team: curTeam.slice(), plan: curPlan, source: bases[bi].source + ' search' };\n    }\n  }\n  const finalOrder = orderSearch(best.team, 100, '最终优化出阵顺序…');\n  if (finalOrder.plan && better(finalOrder.plan, best.plan)) best = { team: finalOrder.team, plan: finalOrder.plan, source: best.source };\n\n  return {\n    day: day, boss: bossId, taste: taste, teamSize: teamSize, maxStep: steps.length - 1,\n    current: current.length ? pack(current, currentPlan, 'current') : null,\n    game: gameTeam && gamePlan ? pack(gameTeam, gamePlan, 'game') : null,\n    best: pack(best.team, best.plan, best.source),\n    tested: tested\n  };\n}\n\nself.onmessage = async function (e) {\n  const m = e.data || {};\n  if (m.type === 'init') {\n    try {\n      if (m.id != null) self.postMessage({ id: m.id, type: 'progress', label: '加载游戏代码…' });\n      loadGame(m.src, m.save);\n      self.postMessage({ id: m.id, ok: true, type: 'ready' });\n    } catch (err) {\n      self.postMessage({ id: m.id, ok: false, type: 'error', error: String((err && err.message) || err) });\n    }\n  } else if (m.type === 'task') {\n    try {\n      if (m.save) W.saveStr = m.save;\n      if (m.name === 'simulate') {\n        const res = simTeam(m.args || {}, (done, total, wins) => self.postMessage({ id: m.id, type: 'progress', done: done, total: total, wins: wins }));\n        self.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n      } else if (m.name === 'under') {\n        const res = await underOptimize(m.args || {}, function (label) {\n          self.postMessage({ id: m.id, type: 'progress', label: label });\n        });\n        self.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n      } else if (m.name === 'candy') {\n        const res = await candyOptimize(m.args || {}, function (label) {\n          self.postMessage({ id: m.id, type: 'progress', label: label });\n        });\n        self.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n      } else if (m.name === 'bloc') {\n        const res = await blocOptimize(m.args || {}, function (label) {\n          self.postMessage({ id: m.id, type: 'progress', label: label });\n        });\n        self.postMessage({ id: m.id, ok: true, type: 'result', result: res });\n      } else {\n        throw new Error('未知任务');\n      }\n    } catch (err) {\n      self.postMessage({ id: m.id, ok: false, type: 'error', error: String((err && err.message) || err) });\n    }\n  }\n};\n";
  var S = { worker: null, ready: null, init: null, seq: 1, queue: [], active: null, source: null };
  function bundleUrl() {
    try {
      var list = [].slice.call(document.scripts || []).map(function (s) { return s.src; })
        .filter(function (u) { return u && /\/bundle\/app\.[0-9a-z]+\.js(?:\?|#|$)/.test(u); });
      if (list.length) return Promise.resolve(list[list.length - 1]);
    } catch (e) { }
    return fetch(location.origin + '/boot.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var m = t.match(/app\.[0-9a-z]{6,}\.js/);
      if (!m) throw new Error('找不到游戏 bundle');
      return location.origin + '/bundle/' + m[0];
    });
  }
  function getSource() {
    if (S.source) return S.source;
    S.source = bundleUrl().then(function (url) {
      return fetch(url, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('下载失败');
        return r.text();
      });
    }).catch(function (e) { S.source = null; throw e; });
    return S.source;
  }
  function clearWorker() {
    var w = S.worker;
    S.worker = null; S.ready = null; S.init = null;
    if (w) {
      try { w.onmessage = null; w.onerror = null; } catch (e) { }
      try { w.terminate(); } catch (e) { }
    }
  }
  function failQueue(err) {
    var q = S.queue.splice(0);
    q.forEach(function (r) { try { r.reject(err); } catch (e) { } });
  }
  function onMessage(ev) {
    var m = ev.data || {};
    if (m.id === 0 && m.type === 'progress') return;
    if (m.id === 0 || m.type === 'ready') {
      if (S.init) {
        var init = S.init; S.init = null;
        if (m.ok === false) { S.source = null; init.reject(new Error(m.error || '沙箱启动失败')); }
        else if (m.ok) init.resolve();
      }
      return;
    }
    if (!S.active || m.id !== S.active.id) return;
    if (m.type === 'progress') {
      if (S.active.onProgress) { try { S.active.onProgress(m); } catch (e) { } }
      return;
    }
    var req = S.active; S.active = null;
    if (m.ok) req.resolve(m.result == null ? m : m.result);
    else req.reject(new Error(m.error || '模拟失败'));
    pump();
  }
  function makeWorker() {
    var w = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })));
    w.onmessage = onMessage;
    w.onerror = function () {
      var err = new Error('沙箱启动失败（可能被 CSP 拦截）');
      if (S.init) { var init = S.init; S.init = null; init.reject(err); }
      if (S.active) { var req = S.active; S.active = null; req.reject(err); }
      failQueue(err);
      clearWorker();
    };
    return w;
  }
  function ensure() {
    if (S.ready) return S.ready;
    S.ready = (async function () {
      var src = await getSource();
      var saveStr = localStorage.getItem('gachamon-save-v1');
      if (!saveStr) throw new Error('读不到存档');
      var w = makeWorker();
      S.worker = w;
      S.init = null;
      await new Promise(function (resolve, reject) {
        S.init = { resolve: resolve, reject: reject };
        w.postMessage({ type: 'init', id: 0, src: src, save: saveStr });
      });
      return w;
    })();
    S.ready.catch(function (err) {
      S.ready = null;
      S.init = null;
      clearWorker();
    });
    return S.ready;
  }
  function pump() {
    if (S.active || !S.queue.length) return;
    ensure().then(function (w) {
      if (S.active || !S.queue.length) return;
      var req = S.queue.shift();
      S.active = req;
      try {
        w.postMessage({
          type: 'task', id: req.id, name: req.name,
          save: localStorage.getItem('gachamon-save-v1'), args: req.args
        });
      } catch (e) {
        S.active = null; req.reject(e); pump();
      }
    }, function (err) {
      failQueue(err);
      S.ready = null;
    });
  }
  function request(name, args, opts) {
    var id = S.seq++;
    var req = {
      id: id, name: name, args: args || {},
      onProgress: opts && opts.onProgress, resolve: null, reject: null
    };
    var p = new Promise(function (resolve, reject) { req.resolve = resolve; req.reject = reject; });
    p.requestId = id;
    S.queue.push(req);
    pump();
    return p;
  }
  function cancel(id) {
    if (id == null) return false;
    for (var i = 0; i < S.queue.length; i++) {
      if (S.queue[i].id === id) {
        var q = S.queue.splice(i, 1)[0];
        try { q.reject(new Error('已停止')); } catch (e) { }
        return true;
      }
    }
    if (S.active && S.active.id === id) {
      var req = S.active; S.active = null;
      clearWorker();
      try { req.reject(new Error('已停止')); } catch (e) { }
      pump();
      return true;
    }
    return false;
  }
  window.__pcltSim = { request: request, cancel: cancel, ensure: ensure };
})();
// ===== 团战配队与战斗模拟（来自 pokecatch-raidopt.user.js） =====
(function () {
  'use strict';
  var NAMES = window.__pcltSpeciesNames || [];
  var BOSS_CN = window.__pcltBossCn || {};
  var FORM_CN = {"70031":"超级妙蛙花","70061":"超级喷火龙X","70062":"超级喷火龙Y","70091":"超级水箭龟","70151":"超级大针蜂","70181":"超级大比鸟","70651":"超级胡地","70801":"超级呆壳兽","70941":"超级耿鬼","71151":"超级袋兽","71271":"超级凯罗斯","71301":"超级暴鲤龙","71421":"超级化石翼龙","71501":"超级超梦X","71502":"超级超梦Y","71811":"超级电龙","72081":"超级大钢蛇","72121":"超级巨钳螳螂","72141":"超级赫拉克罗斯","72291":"超级黑鲁加","72481":"超级班吉拉","72541":"超级蜥蜴王","72571":"超级火焰鸡","72601":"超级巨沼怪","72821":"超级沙奈朵","73021":"超级勾魂眼","73031":"超级大嘴娃","73061":"超级波士可多拉","73081":"超级恰雷姆","73101":"超级雷电兽","73191":"超级巨牙鲨","73231":"超级喷火驼","73341":"超级七夕青鸟","73541":"超级诅咒娃娃","73591":"超级阿勃梭鲁","73621":"超级冰鬼护","73731":"超级暴飞龙","73761":"超级巨金怪","73801":"超级拉帝亚斯","73811":"超级拉帝欧斯","73821":"原始盖欧卡","73831":"原始固拉多","73841":"超级烈空坐","74281":"超级长耳兔","74451":"超级烈咬陆鲨","74481":"超级路卡利欧","74601":"超级暴雪王","74751":"超级艾路雷朵","75311":"超级差不多娃娃","77191":"超级蒂安希","67801":"超级蒂安希","66901":"超能妙喵·Fleur Jaune","67001":"花蓓蓓·Fleur Jaune","67101":"花叶蒂·Fleur Jaune","66902":"花洁夫人·Fleur Orange","67002":"花蓓蓓·Fleur Orange","67102":"花叶蒂·Fleur Orange","66903":"花洁夫人·Fleur Bleue","67003":"花蓓蓓·Fleur Bleue","67103":"花叶蒂·Fleur Bleue","66904":"花洁夫人·Fleur Blanche","67004":"花蓓蓓·Fleur Blanche","67104":"花叶蒂·Fleur Blanche","71001":"花洁夫人·Taille Mini","71101":"南瓜精·Taille Mini","71002":"南瓜怪人·Taille Maxi","71102":"南瓜精·Taille Maxi","71003":"南瓜怪人·Taille Ultra","71103":"南瓜精·Taille Ultra","66601":"南瓜怪人·Motif Archipel","66602":"彩粉蝶·Motif Continent","66603":"彩粉蝶·Motif Monarchie","66604":"彩粉蝶·Motif Fantaisie","66605":"彩粉蝶·Motif Verdure","66606":"彩粉蝶·Motif Sécheresse","66607":"彩粉蝶·Motif Blizzard","66608":"彩粉蝶·Motif Jungle","66609":"彩粉蝶·Motif Rivage","66610":"彩粉蝶·Motif Métropole","66611":"彩粉蝶·Motif Cyclone","66612":"彩粉蝶·Motif Soleil Levant","66613":"彩粉蝶·Motif Poké Ball","66614":"彩粉蝶·Motif Banquise","66615":"彩粉蝶·Motif Delta","66616":"彩粉蝶·Motif Sable","66617":"彩粉蝶·Motif Mangrove","66618":"彩粉蝶·Motif Zénith","66619":"彩粉蝶·Motif Glace","67601":"彩粉蝶·Coupe Cœur","67602":"多丽米亚·Coupe Étoile","67603":"多丽米亚·Coupe Diamant","67604":"多丽米亚·Coupe Demoiselle","67605":"多丽米亚·Coupe Madame","67606":"多丽米亚·Coupe Monsieur","67607":"多丽米亚·Coupe Reine","67608":"多丽米亚·Coupe Kabuki","67609":"多丽米亚·Coupe Pharaon","17201":"多丽米亚·Troizépi","42101":"皮丘·Temps Ensoleillé","55001":"樱花儿·Motif Bleu","55501":"勇士鲈鱼·Mode Transe","68101":"达摩狒狒·Forme Assaut","35102":"漂浮泡泡·Forme Eau de Pluie","35103":"漂浮泡泡·Forme Blizzard","38601":"漂浮泡泡·Forme Attaque","38602":"代欧奇希斯·Forme Défense","38603":"代欧奇希斯·Forme Vitesse","41201":"代欧奇希斯·Cape Sable","41202":"结草儿·Cape Déchet","41301":"结草儿·Cape Sable","41302":"结草贵妇·Cape Déchet","42201":"结草贵妇·Mer Orient","42301":"无壳海牛·Mer Orient","47901":"海牛兽·","48701":"洛托姆·Forme Originelle","49201":"骑拉帝纳·Forme Céleste","49301":"谢米·Kyurem Noir","64601":"阿尔宙斯·Kyurem Noir","64602":"酋雷姆·Kyurem Blanc","64101":"酋雷姆·Forme Totémique","64201":"龙卷云·Forme Totémique","64501":"雷电云·Forme Totémique","64801":"土地云·Forme Danse","58501":"美洛耶塔·","58601":"四季鹿·","64901":"芽吹鹿·","72001":"盖诺赛克特·Hoopa Déchaîné","52101":"胡帕·Femelle","59201":"轰隆雉鸡·Femelle","59301":"轻飘飘·Femelle","66801":"胖嘟嘟·Femelle"};
  function nm(id) {
    id = Number(id) || 0;
    try {
      var API = getAPI(), F = API && API.FORMS;
      if (F && F.isForm && F.isForm(id)) {
        var base = F.baseOf(id);
        var bn = NAMES[base - 1] || ('No.' + base);
        var tag = F.tagOf ? String(F.tagOf(id) || '').toUpperCase() : '';
        var lab = F.label ? String(F.label(id) || '') : '';
        if (tag === 'P' || /^(Primo|原始)/i.test(lab)) return '原始' + bn;
        if (tag === 'MX' || /^(Méga|Mega|超级).*X$/i.test(lab)) return '超级' + bn + 'X';
        if (tag === 'MY' || /^(Méga|Mega|超级).*Y$/i.test(lab)) return '超级' + bn + 'Y';
        if (tag === 'M' || /^(Méga|Mega|超级)/i.test(lab)) return '超级' + bn;
        return bn + (lab ? '·' + lab : '');
      }
    } catch (e) { }
    return BOSS_CN[id] || FORM_CN[id] || NAMES[id - 1] || ('No.' + id);
  }
  // 在游戏冻结 API 之前捕获它
  try {
    var _freeze = Object.freeze;
    Object.freeze = function (o) {
      try {
        if (o && typeof o === 'object' && o.Adventure && o.Game && o.POKEDEX && !window.__pcAPI) {
          window.__pcAPI = o;
        }
      } catch (e) { }
      return _freeze.apply(Object, arguments);
    };
  } catch (e) { }
  function getAPI() { return window.__pcAPI || null; }
  window.__pcltBossCn = BOSS_CN;
  window.__pcltFormCn = FORM_CN;
  window.__pcltMonName = nm;
  window.__pcltGetAPI = getAPI;
  var CSS = [
    '#pcra{position:fixed;z-index:2147483647;top:70px;left:16px;width:360px;font:12px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column}', '#pcra .body{padding:8px 10px 10px;max-height:66vh;overflow:auto}', '#pcra .row{padding:4px 2px;border-bottom:1px dashed rgba(255,255,255,.08)}', '#pcra .row .n{color:#e9eef5;font-size:12px}', '#pcra .row .n b{color:#ffd479;font-weight:600}', '#pcra .row .n small{color:#7d8798;margin-left:4px}', '#pcra .row .r{color:#c9d2df;font-size:12px;margin-top:1px}', '#pcra .row .r b{color:#ffd479;font-weight:600}', '#pcra .note{color:#7d8798;font-size:12px;line-height:1.6}',
    '#pcra .run{display:block;width:100%;margin:8px 0 4px;padding:6px 10px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-weight:600}', '#pcra .run[disabled]{opacity:.5;cursor:default}', '#pcra .run.apply{margin-top:4px;background:#2a8f62}', '#pcra .sim{padding:0 10px 10px}', '#pcra .sbtn{margin:6px 4px 0 0;background:#2f6fb3;color:#fff;border:0;border-radius:6px;padding:3px 8px;font-size:12px;cursor:pointer}', '#pcra .sbtn[disabled]{opacity:.5;cursor:default}', '#pcra .sbtn.start{background:#2f6fe4}', '#pcra .sbtn.stop{background:#a33}',
    '#pcra .simout{max-height:22vh;overflow:auto}', '#pcra .ft{padding:5px 10px;border-top:1px solid rgba(255,255,255,.08);color:#95a3ba;font-size:12px;line-height:1.5}', '#pclt-mg .raid-host #pcra .ft{position:sticky;bottom:0;background:rgba(18,22,30,.98);z-index:2}', '#pcra .sp-ctl{margin-bottom:6px}', '#pcra .sp-row{display:flex;align-items:center;gap:6px;margin:4px 0}', '#pcra .sp-row label{flex:0 0 56px;color:#93a2b8;white-space:nowrap}', '#pcra .sp-sel{flex:1;min-width:0;font:12px system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:#1b2130;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:2px 4px;color-scheme:dark}', '#pcra .sp-sel option{background:#1b2130;color:#e9eef5}',
  ].join('');
  var box, bodyEl;
  var MODE = 'raid';
  var SUPER = { region: '', boss: '', diff: '', mode: '', autoSig: '' };
  var SUPER_REGIONS = [['kanto', '关都'], ['johto', '城都'], ['hoenn', '丰缘'], ['sinnoh', '神奥'], ['unova', '合众'], ['kalos', '卡洛斯'], ['mega', '超级传说']];
  var SUPER_DIFFS = [['0', '普通'], ['1', '精英1'], ['2', '精英2'], ['3', '精英3'], ['4', '精英4'], ['5', '精英5'], ['6', '异色']]; var SUPER_MODES = [['current', '当前队伍'], ['rec', '推荐队伍'], ['opt', '评分最高'], ['recp', '推荐队伍（输出优先）'], ['optp', '评分最高（输出优先）']];
  var APPLY = { busy: false, error: '', notice: '' };
  function escApply(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function readSave() { try { return JSON.parse(localStorage.getItem('gachamon-save-v1')); } catch (e) { return null; } }
  function superZoneList(region) {
    try {
      var API = getAPI(), L = API && API.LegendZones; if (!region) return []; if (!L) { window.__pcltSuperWaiting = true; return []; } window.__pcltSuperWaiting = false;
      if (region === 'mega') { var mz = L.MEGA_ZONES || [], order = (API.MegaRaid && API.MegaRaid.BOSSES) || []; return order.length ? order.map(function (id) { for (var i = 0; i < mz.length; i++) if (Number(mz[i].id) === Number(id)) return mz[i]; return null; }).filter(Boolean) : mz.slice(); }
      var out = [], deo = { 386: '普通形态', 38601: '攻击形态', 38602: '防御形态', 38603: '速度形态' };
      (L.ZONES || []).filter(function (z) { return z.region === region; }).forEach(function (z) {
        if (!Array.isArray(z.forms) || !z.forms.length) { out.push(z); return; }
        var bn = nm(z.id);
        z.forms.forEach(function (fid) { out.push(Object.assign({}, z, { id: Number(fid), zoneId: Number(z.id), formId: Number(fid), superLabel: bn + '（' + (deo[fid] || nm(fid)) + '）' })); });
      });
      (L.ROAM_ZONES || []).forEach(function (z) { if (z.region === region && z.roam) out.push(z); });
      var FB = API.FORMS && API.FORMS.baseOf;
      function sbase(x) { var id = Number(x.id) || 0; try { return Number(FB ? FB(id) : id) || id; } catch (e) { return id; } }
      out.sort(function (a, b) { var ba = sbase(a), bb = sbase(b); return ba !== bb ? ba - bb : ((Number(a.formId) || Number(a.id)) - (Number(b.formId) || Number(b.id))); });
      return out;
    } catch (e) { return []; }
  }
  function superZone() { var list = superZoneList(SUPER.region); for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(SUPER.boss)) return list[i]; return null; }
  function superTarget() {
    if (MODE !== 'super' || SUPER.diff === '') return null; var z = superZone(); if (!z) return null; var API = getAPI(), L = API && API.LegendZones, d = Number(SUPER.diff); if (z.noElite && d !== 0) return null; var t = { id: Number(z.id) || 0, level: Number(z.level) || 100, boss: true, tag: '普通' };
    var fid = Number(z.formId) || 0;
    if (d > 0) { t.id = fid || Number(L && L.eliteFoe ? L.eliteFoe(z) : z.id) || t.id; t.level = 100; if (d === 6) { t.rank = 5; t.elite = 5; t.tag = '异色'; } else { t.rank = d; t.elite = d; t.tag = '精英 ' + d; } } else { t.id = fid || Number(L && L.foe ? L.foe(z) : z.id) || t.id; } return t;
  }
  function superCtx() { var z = superZone(), t = superTarget(); if (!z || !t) return null; var zid = Number(z.zoneId) || Number(z.id), keys = []; [zid, t.id].forEach(function (x) { var k = 'zone:' + x; if (keys.indexOf(k) < 0) keys.push(k); }); return { zoneId: zid, tier: Number(SUPER.diff), keys: keys, foeId: t.id, virtual: true }; }
  function superReset() { if (SIM.busy) stopSim(); OPT = null; SIM.results = {}; SIM.status = ''; SIM.kind = ''; SUPER.mode = ''; SIM.outFirst = false; APPLY.error = ''; APPLY.notice = ''; }
  function superEditorMatch(ed) {
    var t = superTarget();
    if (!ed || !t || SUPER.diff === '') return false;
    return Number(ed.bossId) === Number(t.id) && Number(ed.tier) === Number(SUPER.diff);
  }
  function superCurrentTeam() {
    var t = superTarget(); if (!t) return [];
    var ed = null; try { ed = detectEditor(); } catch (e) { }
    if (ed && superEditorMatch(ed)) return (ed.team || []).slice();
    var save = readSave() || {}, et = save.eventTeams || {}, z = superZone();
    var keys = ['zone:' + t.id, 'zone:' + (z && (z.zoneId || z.id))];
    for (var i = 0; i < keys.length; i++) { var a = et[keys[i]]; if (Array.isArray(a) && a.length) return a.slice(0, 6); }
    return Array.isArray(save.team) ? save.team.slice(0, 6) : [];
  }
  function superCurrentMons() {
    var uids = superCurrentTeam(), API = getAPI(), S = API && API.Game && API.Game.S, pool = (S && S.mons) || (readSave() || {}).mons || [], by = {};
    pool.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
    return uids.map(function (u) { return by[u]; }).filter(function (m) { return m && m.id && !m.egg; });
  }
  function superAutoSync() { try { var API = getAPI(), ed = null; try { ed = detectEditor(); } catch (e) { } var pg = ''; if (ed) { try { pg = API && API.Screens && API.Screens.raid && API.Screens.raid.page ? API.Screens.raid.page() : ''; } catch (e) { } if (pg === 'candy' || pg === 'bloc') ed = null; } var reg = '', bid = '', diff = '', sig = ''; if (ed) { var raw = Number(ed.tier); if (raw >= 0 && raw <= 6) { for (var i = 0; i < SUPER_REGIONS.length && !reg; i++) { var rk = SUPER_REGIONS[i][0], lst = superZoneList(rk); for (var j = 0; j < lst.length; j++) { var ez = lst[j]; if (Number(ez.id) === Number(ed.bossId) && (!ez.noElite || raw === 0)) { reg = rk; bid = String(ez.id); diff = String(raw); sig = 'ed:' + ed.zoneId + '|' + ed.bossId + '|' + raw; break; } } } } } if (!reg) { var S = API && API.Game && API.Game.S, z = S && S.adv && S.adv.zone; if (z && !z.mcap) { var zd = z.chroma ? '6' : String(Number(z.elite) || 0); if (/^[0-6]$/.test(zd)) { for (var k = 0; k < SUPER_REGIONS.length && !reg; k++) { var rk2 = SUPER_REGIONS[k][0], lst2 = superZoneList(rk2); for (var j2 = 0; j2 < lst2.length; j2++) { var zz = lst2[j2]; if (Number(zz.id) === Number(z.id) && (!zz.noElite || Number(zd) === 0)) { reg = rk2; bid = String(zz.id); diff = zd; sig = 'zone:' + z.id + '|' + zd; break; } } } } } } if (!sig) { SUPER.autoSig = ''; return false; } if (SUPER.autoSig === sig) return false; SUPER.autoSig = sig; var same = String(SUPER.region) === String(reg) && String(SUPER.boss) === String(bid) && String(SUPER.diff) === String(diff); if (!same) { SUPER.region = reg; SUPER.boss = bid; SUPER.diff = diff; } if (!same || SUPER.mode !== 'rec') { superReset(); SUPER.mode = 'rec'; return true; } return false; } catch (e) { return false; } }
  function superControlsHTML() { var h = '<div class="sp-ctl"><div class="sp-row"><label for="pcs-region">地区</label><select id="pcs-region" class="sp-sel"><option value="">请选择地区</option>';
    SUPER_REGIONS.forEach(function (r) { h += '<option value="' + r[0] + '"' + (SUPER.region === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }); h += '</select></div>';
    if (SUPER.region) { h += '<div class="sp-row"><label for="pcs-boss">宝可梦</label><select id="pcs-boss" class="sp-sel"><option value="">请选择宝可梦</option>'; superZoneList(SUPER.region).forEach(function (z) { h += '<option value="' + z.id + '"' + (String(SUPER.boss) === String(z.id) ? ' selected' : '') + '>' + escApply(z.superLabel || nm(z.id)) + '</option>'; }); h += '</select></div>'; }
    if (SUPER.region && SUPER.boss) { var dz = superZone(), dfs = dz && dz.noElite ? SUPER_DIFFS.slice(0, 1) : SUPER_DIFFS; h += '<div class="sp-row"><label for="pcs-diff">难度</label><select id="pcs-diff" class="sp-sel"><option value="">请选择难度</option>'; dfs.forEach(function (d) { h += '<option value="' + d[0] + '"' + (SUPER.diff === d[0] ? ' selected' : '') + '>' + d[1] + '</option>'; }); h += '</select></div>'; }
    if (SUPER.region && SUPER.boss && SUPER.diff !== '') { h += '<div class="sp-row"><label for="pcs-mode">模拟方式</label><select id="pcs-mode" class="sp-sel"><option value="">请选择模拟方式</option>'; SUPER_MODES.forEach(function (m) { h += '<option value="' + m[0] + '"' + (SUPER.mode === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }); h += '</select></div>'; }
    return h + '</div>'; }
  function bindSuperControls() {
    if (!bodyEl || MODE !== 'super') return;
    var r = bodyEl.querySelector('#pcs-region'); if (r) r.onchange = function () { SUPER.region = r.value; SUPER.boss = ''; SUPER.diff = ''; superReset(); render(); renderSim(); };
    var b = bodyEl.querySelector('#pcs-boss'); if (b) b.onchange = function () { SUPER.boss = b.value; SUPER.diff = ''; superReset(); render(); renderSim(); };
    var d = bodyEl.querySelector('#pcs-diff'); if (d) d.onchange = function () { SUPER.diff = d.value; superReset(); render(); renderSim(); };
    var m = bodyEl.querySelector('#pcs-mode'); if (m) m.onchange = function () { SUPER.mode = m.value; SIM.status = ''; APPLY.error = ''; APPLY.notice = ''; render(); renderSuperSim(); };
  }
  function bossTarget(save) {
    var z = (save && save.adv && save.adv.zone) || null;
    if (!z) return null;
    var API = getAPI();
    var tier = Number(z.elite) || 0;
    var id = Number(z.foe || z.id) || 0;
    try {
      if (tier && API && API.LegendZones && API.LegendZones.eliteFoe) {
        var lz = API.LegendZones.get ? API.LegendZones.get(z.id) : null;
        if (lz) id = Number(API.LegendZones.eliteFoe(lz)) || id;
      }
    } catch (e) { }
    if (!id) return null;
    var cap = tier ? 100 : (Number(z.level) || 100);
    var target = { id: id, level: cap, boss: true };
    if (tier) { target.rank = tier; target.elite = tier; }
    target.tag = z.chroma ? '异色' : z.mcap ? '捕获' : (tier ? '精英 ' + tier : '');
    return target;
  }
  var EDITOR_REV = null;
  function editorReverse() {
    if (EDITOR_REV) return EDITOR_REV;
    var rev = [];
    try {
      for (var i = 1; i <= NAMES.length; i++) if (NAMES[i - 1]) rev.push([NAMES[i - 1], i]);
      var API = getAPI();
      var DEX = API && API.Game && API.Game.DEX;
      if (DEX) {
        for (var k in DEX) { var d = DEX[k]; if (d && d.name) rev.push([d.name, Number(k)]); }
      }
      var F = API && API.FORMS;
      if (F && F.ids) {
        var ids = [];
        try { if (Array.isArray(F.ids)) ids = F.ids.slice(); else if (typeof F.ids.forEach === 'function') F.ids.forEach(function (x) { ids.push(x); }); } catch (e) { }
        ids.forEach(function (id) { try { var n = nm(id); if (n && n.indexOf('No.') !== 0) rev.push([n, Number(id)]); } catch (e) { } });
      }
    } catch (e) { }
    rev.sort(function (a, b) { return b[0].length - a[0].length; });
    EDITOR_REV = rev;
    return rev;
  }
  // 识别游戏内的 EventTeam 弹窗：「队伍 对 X」「精英 I 对 X」「捕获 对 X」等
  function detectEditor() {
    try {
      var root = document.getElementById('evt-pick');
      if (!root || !root.classList.contains('open')) return null;
      var head = document.getElementById('evt-pick-head');
      if (!head) return null;
      var h2 = head.querySelector('h2');
      var text = (h2 ? h2.textContent : head.textContent || '').trim();
      var rev = editorReverse(), found = null;
      for (var i = 0; i < rev.length; i++) {
        var n = rev[i][0];
        if (n && text.slice(-n.length) === n) { found = { name: n, id: rev[i][1] }; break; }
      }
      if (!found) return null;
      var label = text.slice(0, text.length - found.name.length).trim();
      var tier = 0, m;
      var isCapture = /捕获|Capture|Raid/i.test(label);
      if (/异色|Chroma|Chromatique|[✨✦]/i.test(label)) {
        tier = 6;
      } else if ((m = label.match(/(?:精英|Élite|Elite)\s*([1-5IVX]+)/i))) {
        var s2 = m[1].toUpperCase(); var mp = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
        tier = mp[s2] || parseInt(s2, 10) || 0;
      } else if (isCapture) {
        tier = 7;
      }
      var lvl = 100;
      try { var lv = head.querySelector('.evt-lv'); var lm = lv && lv.textContent.match(/(\d+)/); if (lm) lvl = Number(lm[1]) || 100; } catch (e) { }
      var API = getAPI(), F = API && API.FORMS;
      var zoneId = found.id, bossId = found.id;
      // 周常 Mega Raid 的队伍编辑器用 boss 本体的 id 作为 zone:key；普通/精英/异色传说区域则用基础区域 id
      if (!isCapture) {
        try { if (F && F.baseOf) { var b = F.baseOf(bossId); if (b) zoneId = b; } } catch (e) { }
      }
      var team = [];
      try {
        var cells = [].slice.call(root.querySelectorAll('#evt-team .slot[data-uid], #evt-team [data-uid]'));
        cells.sort(function (a, b) {
          var sa = Number(a.getAttribute('data-slot')), sb = Number(b.getAttribute('data-slot'));
          if (isNaN(sa) || isNaN(sb)) return 0;
          return sa - sb;
        });
        cells.forEach(function (el) {
          var u = el.getAttribute('data-uid'); if (u && team.indexOf(u) < 0) team.push(u);
        });
      } catch (e) { }
      var keys = [];
      [zoneId, bossId].forEach(function (x) { var k = 'zone:' + x; if (keys.indexOf(k) < 0) keys.push(k); });
      return { bossId: bossId, name: found.name, label: label, tier: tier, zoneId: zoneId, level: lvl, team: team, keys: keys };
    } catch (e) { return null; }
  }
  function editorTarget(ed) {
    var t = { id: ed.bossId, level: ed.level, boss: true };
    var tt = ed.tier, tag = '';
    if (tt === 6) { tt = 5; tag = '异色'; }      // Chroma uses elite 5 in the actual battle state
    else if (tt === 7) { tt = 1; tag = '捕获'; } // Mega capture uses elite 1 in the actual battle state
    else if (tt) { tag = '精英 ' + tt; }
    if (tt) { t.rank = tt; t.elite = tt; }
    t.tag = tag;
    return t;
  }
  var LAST_RAID_EDITOR = null;
  function captureRaidEditor(ed) {
    if (ed === undefined) ed = detectEditor();
    if (!ed) return null;
    try {
      var API = getAPI();
      if (API && API.Screens && API.Screens.raid && typeof API.Screens.raid.page === 'function') {
        var page = API.Screens.raid.page();
        if (page === 'candy' || page === 'bloc') return null;
      }
    } catch (e) { }
    LAST_RAID_EDITOR = ed;
    return ed;
  }
  // 计算「单次期望伤害」：与游戏 gt() 相同的伤害公式，用于把 counterParts 的评分拆成 输出 × 生存
  function damageOf(mon, target, API) {
    var G = API.Game, C = API.CONFIG || {};
    var boss = Object.assign({}, target, { foe: true });
    var bossTypes = G.DEX[target.id] && G.DEX[target.id].types || [];
    var bs = G.statsOf(boss);
    var ia = Object.assign({}, mon, {
      level: Math.min(Number(mon.level) || 1, Number(target.level) || 100),
      hp: null, status: null, foe: true, mine: true
    });
    var st = G.statsOf(ia);
    var types = G.DEX[ia.id] && G.DEX[ia.id].types || [];
    var tc = API.TYPE_CHART || {};
    var black = C.MOVE_BLACKLIST || [];
    var lvGap = C.LEVEL_GAP || 1.06;
    var best = 0;
    (G.learnOf(ia) || []).forEach(function (entry) {
      var lv = entry[0], key = entry[1];
      if (lv > ia.level || black.indexOf(key) >= 0) return;
      var mv = API.MOVES && API.MOVES[key];
      if (!mv) return;
      var pw = G.movePower(key, ia);
      if (!(pw > 0)) return;
      var acc = G.moveAcc(key, ia);
      var A = mv.cat === 'phys' ? st.atk : st.spa;
      var D = mv.cat === 'phys' ? bs.def : bs.spd;
      var eff = 1;
      for (var i = 0; i < bossTypes.length; i++) {
        var row = tc[mv.type];
        eff *= (row && row[bossTypes[i]] != null ? row[bossTypes[i]] : 1);
      }
      if (eff === 0) return;
      var base = ((2 * ia.level / 5 + 2) * pw * A / Math.max(1, D) / 50 + 2);
      var stab = types.indexOf(mv.type) >= 0 ? 1.5 : 1;
      var d = base * (acc / 100) * stab * eff * Math.pow(lvGap, ia.level - target.level);
      if (d > best) best = d;
    });
    return best;
  }
  function fmtTastePct(p) {
    var n = Math.round(p * 10) / 10;
    if (Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n));
    return n.toFixed(1);
  }
  function actualTasteText(API, mon) {
    if (!mon || !mon.taste) return '无';
    var T = API.TASTES;
    if (!T) return '';
    var defs = [['atk', '攻击'], ['def', '防御'], ['spa', '特攻'], ['spd', '特防'], ['spe', '速度']];
    var pos = [], neg = [];
    for (var i = 0; i < defs.length; i++) {
      var key = defs[i][0], label = defs[i][1];
      var factor = 1;
      try {
        if (T.mult) factor = Number(T.mult(mon.taste, key));
        else if (T.eff) {
          var up = (mon.taste.up || {})[key];
          factor = 1 + (up ? Number(T.eff(up)) : 0) - (mon.taste.h === key ? 0.2 : 0);
        }
      } catch (e) { factor = 1; }
      if (!isFinite(factor)) factor = 1;
      var pct = (factor - 1) * 100;
      if (pct > 0.05) pos.push(label + '+' + fmtTastePct(pct) + '%');
      else if (pct < -0.05) neg.push(label + fmtTastePct(pct) + '%');
    }
    var out = pos.concat(neg);
    return out.length ? out.join(' / ') : '无';
  }
  function bestAttackTaste(API, mon, target, outFirst) {
    var Adv = API.Adventure;
    var cases = [
      { h: 'spa', up: { atk: 25 }, sw: {}, n: 1, label: '攻击+20% / 特攻-20%' },
      { h: 'atk', up: { spa: 25 }, sw: {}, n: 1, label: '特攻+20% / 攻击-20%' }
    ];
    var best = null;
    for (var i = 0; i < cases.length; i++) {
      var c = cases[i];
      var taste = { h: c.h, up: Object.assign({}, c.up), sw: {}, n: 1 };
      var test = Object.assign({}, mon, { taste: taste });
      var parts = Adv.counterParts(test, target) || { value: 0 };
      var v = Number(parts.value) || 0; if (outFirst) { try { v = damageOf(test, target, API) || 0; } catch (e0) { v = 0; } }
      if (!best || v > best.value) best = { value: v, taste: taste, label: c.label };
    }
    return best;
  }
  function compute(poolOverride, outFirst, actualPool) {
    var API = getAPI();
    if (!API) return { error: '还没捕获到游戏内部 API（需要页面加载前运行脚本）' };
    var save = readSave();
    if (!save) return { error: '还没读到存档' };
    var ed = MODE === 'super' ? null : detectEditor(); if (MODE !== 'super') captureRaidEditor(ed);
    var targetEd = MODE === 'super' ? null : (ed || LAST_RAID_EDITOR);
    var target = MODE === 'super' ? superTarget() : (targetEd ? editorTarget(targetEd) : bossTarget(save));
    if (!target) return { error: MODE === 'super' ? '请选择地区、宝可梦和难度' : '当前不在团战/传说区域' };
    var G = API.Game, Adv = API.Adventure;
    var all = poolOverride ? poolOverride.slice() : (G.allMons ? G.allMons() : save.mons.slice());
    all = all.filter(function (m) { return m && !m.egg && m.id; });
    var scored = [];
    // 游戏的 fightRank 只在 adv.zone.elite / adv.league.tier 有值时压阶；
    // 选队页从区域列表打开时 adv.zone 可能是空的，这里按规则手动折算，且避免与游戏内部重复压阶。
    var rankStat = 1.15;
    try { rankStat = (API.CONFIG.UNDERGROUND && API.CONFIG.UNDERGROUND.RANK_STAT) || 1.15; } catch (e) { }
    all.forEach(function (m) {
      try {
        var mm = m;
        var r = Number(m.rank) || 0, tier = Number(target.elite) || 0;
        // 实际战斗的 fightRank：高于精英档的阶位只按 10% 计入
        var want = tier && r > tier ? tier + (r - tier) * 0.1 : r;
        // 游戏的 counterParts 会把攻击方标成 foe，不触发 fightRank 压阶；用 statMult 复现真实生效阶位
        if (Math.abs(want - r) > 0.0001) {
          mm = Object.assign({}, m);
          mm.statMult = (Number(m.statMult) || 1) * Math.pow(rankStat, want - r);
        }
        var tasteTxt = '';
        if (poolOverride && !actualPool) {
          // 全图鉴理论个体：在 物攻型 / 特攻型 两种口味中选优
          var bt = bestAttackTaste(API, mm, target, outFirst);
          if (bt) {
            mm = Object.assign({}, mm, { taste: bt.taste });
            tasteTxt = bt.label;
          }
        } else {
          // BOX 队伍：显示你自己的实际口味
          tasteTxt = actualTasteText(API, m);
        }
        var parts = Adv.counterParts(mm, target) || { value: 0, dot: 0, para: 0 };
        var val = Number(parts.value) || 0, dmg = 0;
        try { dmg = damageOf(mm, target, API); } catch (e) { dmg = 0; }
        var surv = dmg > 0 ? val / dmg : 0, pscore = outFirst ? (dmg > 0 && surv > 0 ? dmg * Math.pow(surv, 0.25) : 0) : val, ratio = outFirst ? (val > 0 ? pscore / val : 0) : 1;
        scored.push({ uid: m.uid, id: Number(m.id) || 0, level: m.level, shiny: !!m.shiny, rank: r, effRank: want, tasteTxt: tasteTxt, damage: dmg, survival: surv, value: pscore, total: val, outFirst: !!outFirst, dot: (Number(parts.dot) || 0) * ratio, para: (Number(parts.para) || 0) * ratio, legend: G.isLegend ? !!G.isLegend(m.id) : false, mon: mm });
      } catch (e) { }
    });
    if (actualPool) return { target: target, team: scored, all: scored };
    scored.sort(function (a, b) { return b.value - a.value; });
    // 去重：精英按物种，普通区按“个体”（与 Helper / 游戏编辑器的 keyOf 一致）
    try {
      var seen = {};
      scored = scored.filter(function (c) {
        var k = null;
        try {
          if (target.elite && G.speciesOf) k = G.speciesOf(c.mon);
          else if (G.beingOf) k = G.beingOf(c.mon);
        } catch (e) { }
        if (k == null) return true;
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      });
    } catch (e) { }
    var legendLimit = target.elite ? 1 : Infinity;
    var team = [];
    try {
      var input = scored.map(function (c) {
        return { uid: c.uid, value: c.value, dot: c.dot, para: c.para, legend: c.legend };
      });
      var uids = Adv.counterTeam(input, 6, legendLimit) || [];
      // 与游戏一致：检查 teamApart 冲突，冲突则剔除较低分者重试
      for (var attempt = 0; attempt < 4; attempt++) {
        var picked = uids.map(function (u) { return scored.filter(function (x) { return x.uid === u; })[0]; }).filter(Boolean);
        var bad = null;
        if (G.teamApart) {
          for (var i = 0; i < picked.length && !bad; i++) {
            for (var j = i + 1; j < picked.length; j++) {
              try { if (G.teamApart(picked[i].mon, picked[j].mon)) { bad = picked[j]; break; } } catch (e) { }
            }
          }
        }
        if (!bad) { team = picked; break; }
        scored = scored.filter(function (c) { return c.uid !== bad.uid; });
        input = scored.map(function (c) {
          return { uid: c.uid, value: c.value, dot: c.dot, para: c.para, legend: c.legend };
        });
        uids = Adv.counterTeam(input, 6, legendLimit) || [];
      }
      if (!team.length) team = scored.slice(0, 6);
    } catch (e) { }
    if (!team.length) team = scored.slice(0, 6);
    return { target: target, team: team, all: scored };
  }
  // ===== 真实战斗模拟（Worker 沙箱，重放游戏代码）=====
  var SIM = { busy: false, status: '', results: {}, simEl: null, kind: '', gen: 0, reqId: null };
  var OPT = null;
  function simulate(team, runs, ctx, gen, specs) {
    if (gen != null && gen !== SIM.gen) return Promise.reject(new Error('已停止'));
    if (!window.__pcltSim) return Promise.reject(new Error('模拟 Worker 未就绪'));
    var args = { uids: team, runs: runs, budgetMs: 360000 };
    if (specs) args.teamSpecs = specs;
    if (ctx) { args.zoneId = ctx.zoneId; args.tier = ctx.tier; args.keys = ctx.keys; if (ctx.foeId != null) args.foeId = ctx.foeId; if (ctx.virtual) args.virtual = true; }
    var p = window.__pcltSim.request('simulate', args, {
      onProgress: function (m) {
        if (gen != null && gen !== SIM.gen) return;
        if (m && m.done != null) {
          var kl = SIM.kind === 'current' ? '当前队伍' : SIM.kind === 'rec' ? '推荐队伍' : SIM.kind === 'opt' ? '评分最高队伍' : SIM.kind === 'recp' ? '推荐队伍（输出优先）' : SIM.kind === 'optp' ? '评分最高队伍（输出优先）' : '';
          SIM.status = '模拟' + kl + '… 第 ' + m.done + '/' + (m.total || '?') + ' 次' + (m.wins != null ? '（胜 ' + m.wins + '）' : '');
          renderSim();
        }
      }
    });
    SIM.reqId = p.requestId;
    return p;
  }
  function teamNames(save, uids) {
    var by = {};
    (save.mons || []).forEach(function (m) { by[m.uid] = m; });
    return uids.map(function (u) {
      var m = by[u];
      if (!m) return u;
      return nm(Number(m.id)) + (m.shiny ? '✨' : '') + '·阶' + (Number(m.rank) || 0);
    }).join('、');
  }
  function simLine(kind) {
    var r = SIM.results[kind];
    if (!r) return '<div class="note">尚未模拟。</div>';
    if (r.error) return '<div class="note">失败：' + r.error + '</div>';
    var save = readSave();
    var res = r.res;
    var labels = { current: '当前队伍', rec: '推荐队伍', opt: '评分最高队伍', recp: '推荐队伍（输出优先）', optp: '评分最高队伍（输出优先）' }; if (r.outFirst && (kind === 'rec' || kind === 'opt')) labels[kind] = (kind === 'rec' ? '推荐队伍' : '评分最高队伍') + '（输出优先）';
    var txt = '<b>' + (labels[kind] || kind) + '</b>：胜率 <b>' + (Math.round(res.winRate * 1000) / 10) + '%</b>（' + res.wins + '/' + res.attempts + ' 次，约 ' +
      (res.avgMs / 1000).toFixed(1) + ' 秒/次）';
    var tlabel = r.teamLabel || teamNames(save, r.team);
    return '<div class="note">' + txt + '<br>队伍：' + tlabel + '</div>';
  }
  function renderSuperSim() { if (!SIM.simEl) return; var h = '<button class="sbtn start" data-sim="start"' + (SIM.busy || !SUPER.mode ? ' disabled' : '') + '>开始模拟</button><button class="sbtn stop" data-sim="stop"' + (SIM.busy ? '' : ' disabled') + '>停止模拟</button>'; if (SIM.status) h += '<div class="note" style="color:#ffd479">' + SIM.status + '</div>'; var out = SUPER.mode && SIM.results[SUPER.mode] ? simLine(SUPER.mode) : ''; if (!out) out = '<div class="note">' + (SUPER.mode ? '该方式尚未模拟。' : '请先在上方选择后点击开始模拟。') + '</div>'; h += '<div class="simout">' + out + '</div>'; SIM.simEl.innerHTML = h; var sb = SIM.simEl.querySelector('.sbtn[data-sim="stop"]'); if (sb) sb.onclick = stopSim; var stb = SIM.simEl.querySelector('.sbtn[data-sim="start"]'); if (stb) stb.onclick = function () { if (SIM.busy) return; if (!SUPER.mode) { SIM.status = '请选择模拟方式'; renderSuperSim(); return; } runSuperSim(SUPER.mode); }; }
  function renderSim() { renderSuperSim(); }
  function stopSim() {
    if (!SIM.busy) return;
    SIM.gen = (SIM.gen || 0) + 1;
    var rid = SIM.reqId;
    SIM.reqId = null;
    if (rid != null && window.__pcltSim) {
      try { window.__pcltSim.cancel(rid); } catch (e) { }
    }
    SIM.busy = false;
    SIM.status = '已停止';
    renderSim();
  }
  function runSuperSim(kind) { if (SIM.busy) return; if (kind !== 'current' && kind !== 'rec' && kind !== 'recp' && kind !== 'opt' && kind !== 'optp') return;
    var API = getAPI(); if (!API) { SIM.status = '还没捕获到游戏 API'; renderSuperSim(); return; } var target = superTarget(); if (!target) { SIM.status = '请选择地区、宝可梦和难度'; renderSuperSim(); return; }
    var outFirst = kind === 'recp' || kind === 'optp', team = [], specs = null, teamLabel = '';
    if (kind === 'current') { team = superCurrentTeam(); }
    else if (kind === 'rec' || kind === 'recp') { var r = compute(null, outFirst); if (r.error) { SIM.status = r.error; renderSuperSim(); return; } team = r.team.map(function (c) { return c.uid; }); }
    else { var ores = compute(fullDexPool(API), outFirst); if (ores.error) { SIM.status = ores.error; renderSuperSim(); return; } team = ores.team.map(function (c) { return c.mon.uid; }); specs = ores.team.map(function (c) { return { id: c.id, level: c.level, rank: c.rank, shiny: c.shiny, uid: c.mon.uid, taste: c.mon.taste || null }; }); teamLabel = ores.team.map(function (c) { return nm(c.id) + (c.shiny ? '✨' : '') + '·阶' + c.rank; }).join('、'); }
    if (!team.length) { SIM.status = '没有可模拟的队伍'; renderSuperSim(); return; } var ctx = superCtx(); if (!ctx) { SIM.status = '请选择地区、宝可梦和难度'; renderSuperSim(); return; } SIM.gen = (SIM.gen || 0) + 1; var gen = SIM.gen; SIM.busy = true; SIM.kind = kind; SIM.status = '准备中…'; SIM.outFirst = outFirst; renderSuperSim();
    simulate(team, 30, ctx, gen, specs).then(function (res) { if (gen !== SIM.gen) return; if (!res || res.attempts !== 30 || res.complete === false) SIM.results[kind] = { error: '模拟未满 30 次（实际 ' + ((res && res.attempts) || 0) + ' 次），请重试', team: team, teamLabel: teamLabel, outFirst: outFirst }; else SIM.results[kind] = { res: res, team: team, teamLabel: teamLabel, outFirst: outFirst }; SIM.status = ''; }).catch(function (e) { if (gen !== SIM.gen || (e && e.message === '已停止')) return; SIM.results[kind] = { error: String((e && e.message) || e), team: team, outFirst: outFirst }; SIM.status = ''; }).then(function () { if (gen !== SIM.gen) return; SIM.busy = false; renderSuperSim(); }); }
  function fullDexPool(API) {
    var G = API.Game, out = [];
    var ids = Object.keys(G.DEX || {}).map(Number).filter(function (id) { return id > 0; });
    ids.forEach(function (id) {
      var d = G.DEX[id];
      if (!d || !d.stats || !d.types || !d.types.length) return;
      out.push({ id: id, level: 100, rank: 5, shiny: false, uid: 'hypo:' + id });
    });
    return out;
  }
  function monRowHTML(c, i) {
    var rankTxt = ' · 阶 ' + c.rank;
    if (Math.abs(c.effRank - c.rank) > 0.001) rankTxt += '（生效 ' + (Math.round(c.effRank * 10) / 10) + '）';
    var tasteTxt = c.tasteTxt ? ' · 口味 ' + c.tasteTxt : '';
    return '<div class="row"><div class="n">' + (i + 1) + '. <b>' + escApply(nm(c.id)) + '</b>' + (c.shiny ? ' ✨' : '') +
      ' <small>Lv.' + c.level + rankTxt + (c.legend ? ' · 传说' : '') + tasteTxt + '</small></div>' +
      '<div class="r">' + (c.outFirst ? '优先评分' : '评分') + ' <b>' + c.value.toFixed(1) + '</b> · 输出 <b>' + Math.round(c.damage) + '</b> · 生存 <b>' + (c.survival || 0).toFixed(1) + '</b></div></div>';
  }
  function targetSig(t) {
    return t ? (t.id + '|' + (t.elite || 0) + '|' + t.level) : '';
  }
  async function applyRaidTeam() {
    if (APPLY.busy || SIM.busy) return;
    var API = getAPI();
    if (!API || !API.Game) {
      APPLY.error = '还没捕获到游戏接口，请刷新页面后再试';
      APPLY.notice = '';
      render();
      return;
    }
    function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
    function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
    function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    function waitFor(fn, ms) {
      return new Promise(function (resolve) {
        var t0 = Date.now();
        (function tick() {
          var v = null;
          try { v = fn(); } catch (e) { }
          if (v) return resolve(v);
          if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
          setTimeout(tick, 30);
        })();
      });
    }
    function setField(el, v) {
      if (!el) return;
      try {
        var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        d.set.call(el, v);
      } catch (e) { el.value = v; }
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function center(el) {
      var r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }
    function tap(el) {
      if (!el) return;
      var c = center(el);
      var base = {
        bubbles: true, cancelable: true, composed: true, pointerId: 7,
        pointerType: 'mouse', isPrimary: true, button: 0, clientX: c.x, clientY: c.y
      };
      var down = Object.assign({ buttons: 1 }, base);
      var up = Object.assign({ buttons: 0 }, base);
      el.dispatchEvent(new PointerEvent('pointerdown', down));
      el.dispatchEvent(new PointerEvent('pointerup', up));
    }
    function interfaceError() {
      APPLY.error = '请打开所选BOSS、对应难度的队伍编辑界面';
      APPLY.notice = '';
      render();
    }
    function raidEditorOpen() {
      var modal = q('#evt-pick.open');
      if (!modal || !modal.querySelector('#evt-team')) return false;
      var ed = null;
      try { ed = detectEditor(); } catch (e) { }
      if (!ed) return false;
      var page = null;
      try {
        if (API.Screens && API.Screens.raid && typeof API.Screens.raid.page === 'function') page = API.Screens.raid.page();
      } catch (e) { }
      if (page === 'candy' || page === 'bloc') return false;
      return true;
    }
    if (!raidEditorOpen()) {
      interfaceError();
      return;
    }
    var ed = null;
    try { ed = detectEditor(); } catch (e) { }
    if (!ed) {
      interfaceError();
      return;
    }
    if (MODE === 'super') {
      if (!superEditorMatch(ed)) {
        APPLY.error = '当前打开的队伍编辑界面与所选BOSS或难度不一致，未上阵';
        APPLY.notice = '';
        render();
        return;
      }
      if (SUPER.mode !== 'rec' && SUPER.mode !== 'recp') {
        APPLY.error = '请先把模拟方式选为推荐队伍或推荐队伍（输出优先），再一键上阵';
        APPLY.notice = '';
        render();
        return;
      }
    }
    var G = API.Game, S = G.S;
    if (!S || !Array.isArray(S.mons)) {
      APPLY.error = '读不到游戏存档';
      APPLY.notice = '';
      render();
      return;
    }
    var result = compute(null, MODE === 'super' && SUPER.mode === 'recp');
    if (result.error) {
      APPLY.error = String(result.error);
      APPLY.notice = '';
      render();
      return;
    }
    var teamSize = 6;
    var uids = ((result.team || []).map(function (c) { return c.uid; })).filter(Boolean);
    if (uids.length !== teamSize) {
      APPLY.error = '推荐队伍数据不完整';
      APPLY.notice = '';
      render();
      return;
    }
    var by = {};
    S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
    if (uids.some(function (u) { return !by[u]; })) {
      APPLY.error = '推荐队伍中有宝可梦已不在当前 PC 中';
      APPLY.notice = '';
      render();
      return;
    }
    var keys = {};
    for (const u of uids) {
      const m = by[u];
      const key = m.id + ':' + (m.shiny ? 's' : 'n');
      if (keys[key]) {
        APPLY.error = '推荐队伍不符合每个种类普通/异色各一只的限制';
        APPLY.notice = '';
        render();
        return;
      }
      keys[key] = 1;
    }
    if (G.teamApart) {
      for (let a = 0; a < uids.length; a++) for (let b = 0; b < a; b++) {
        let apart = false;
        try { apart = !!G.teamApart(by[uids[a]], by[uids[b]]); } catch (e) { }
        if (apart) {
          APPLY.error = '推荐队伍包含不能同时上场的传说宝可梦';
          APPLY.notice = '';
          render();
          return;
        }
      }
    }
    function teamNow() {
      try {
        var e2 = detectEditor();
        return e2 && e2.team ? e2.team.slice() : [];
      } catch (e) { return []; }
    }
    function slotEl(uid) {
      return qa('#evt-team .slot').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
    }
    function cellEl(uid) {
      return qa('#evt-pc .pc-cell').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
    }
    async function closeFilters() {
      if (q('#evt-shiny.on')) {
        var sh = q('#evt-shiny');
        if (sh) sh.click();
        await sleep(40);
      }
      for (var i = 0; i < 12; i++) {
        var all = q('#evt-active [data-clear="all"]');
        if (all) { all.click(); await sleep(40); continue; }
        var pills = qa('#evt-active [data-clear]');
        if (pills.length) { pills[0].click(); await sleep(40); continue; }
        break;
      }
      var search = q('#evt-search');
      if (search) setField(search, '');
    }
    function gameNames(id) {
      var out = [];
      function add(v) {
        if (v == null) return;
        v = String(v).trim();
        if (v && out.indexOf(v) < 0) out.push(v);
      }
      var dex = API.POKEDEX;
      function speciesName(x) {
        if (!dex) return null;
        if (Array.isArray(dex)) {
          for (var i = 0; i < dex.length; i++) if (Number(dex[i] && dex[i].id) === Number(x)) return dex[i].name || null;
          return null;
        }
        var row = dex[x];
        return row && row.name ? row.name : null;
      }
      add(speciesName(id));
      add(nm(id));
      try {
        if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
          var base = API.FORMS.baseOf(id);
          if (base && base !== id) {
            add(speciesName(base));
            add(nm(base));
            var lab = API.FORMS.label ? API.FORMS.label(id) : '';
            if (lab) {
              var bn = speciesName(base) || nm(base);
              add(bn + '·' + lab);
              add(bn + ' ' + lab);
              add(lab);
            }
          }
        }
      } catch (e) { }
      return out;
    }
    async function findCell(uid) {
      var cell = cellEl(uid);
      if (cell) return cell;
      var m = by[uid];
      var names = gameNames(m.id);
      var search = q('#evt-search');
      for (const name of names) {
        if (!search) break;
        setField(search, name);
        await sleep(90);
        cell = await waitFor(function () { return cellEl(uid); }, 1600);
        if (cell) return cell;
      }
      if (search) { setField(search, ''); await sleep(90); }
      cell = cellEl(uid);
      if (cell) return cell;
      var grid = q('#evt-pc');
      if (!grid) return null;
      var sc = grid;
      while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      sc = sc || document.scrollingElement;
      if (!sc) return null;
      var y0 = sc.scrollTop;
      for (var i = 0; i < 60 && !cell; i++) {
        sc.scrollTop = y0 + i * Math.max(200, sc.clientHeight * 0.7);
        await sleep(110);
        cell = cellEl(uid);
        if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
      }
      return cell;
    }
    async function takeOut(uid) {
      var s = slotEl(uid);
      if (!s) throw new Error(nm(by[uid].id) + ' 不在当前队伍槽位里');
      s.scrollIntoView({ block: 'center' });
      await sleep(40);
      tap(s);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
      await sleep(60);
      if (!ok) throw new Error(nm(by[uid].id) + ' 从队伍里移出失败');
    }
    async function putIn(uid) {
      var cell = await findCell(uid);
      if (!cell) throw new Error(nm(by[uid].id) + ' 在队伍编辑界面的 PC 中找不到');
      cell.scrollIntoView({ block: 'center' });
      await sleep(70);
      cell = cellEl(uid) || cell;
      tap(cell);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
      await sleep(60);
      if (!ok) throw new Error(nm(by[uid].id) + ' 没有进入队伍');
    }
    async function clearTeam() {
      var guard = 0;
      while (teamNow().length && guard++ < 10) {
        await takeOut(teamNow()[0]);
      }
      if (teamNow().length) throw new Error('清空当前队伍失败');
    }
    async function setTeamOrder(list) {
      await clearTeam();
      var got = [];
      for (const uid of list) {
        await putIn(uid);
        got.push(uid);
      }
      for (var i = 0; i < got.length; i++) {
        if (teamNow()[i] !== got[i]) {
          throw new Error('上阵后队伍顺序不一致');
        }
      }
    }
    var prev = (ed && ed.team) ? ed.team.slice() : teamNow();
    var want = uids.slice();
    APPLY.busy = true;
    APPLY.error = '';
    APPLY.notice = '正在通过队伍编辑界面点击上阵…';
    render();
    var oldPE = box ? box.style.pointerEvents : '';
    if (box) box.style.pointerEvents = 'none';
    var restored = false;
    try {
      await closeFilters();
      if (prev.length !== want.length || prev.some(function (u, i) { return u !== want[i]; })) {
        try {
          await setTeamOrder(want);
        } catch (e) {
          try {
            await closeFilters();
            await setTeamOrder(prev);
            restored = true;
          } catch (e2) { }
          throw e;
        }
      }
      APPLY.notice = '';
      APPLY.error = '';
    } catch (e) {
      APPLY.notice = '';
      APPLY.error = '上阵失败：' + String((e && e.message) || e) +
        (restored ? '；已恢复原队伍。' : '；请在游戏里检查队伍。');
      try { var search = q('#evt-search'); if (search) setField(search, ''); } catch (e2) { }
    } finally {
      if (box) box.style.pointerEvents = oldPE || '';
      APPLY.busy = false;
      render();
    }
  }
  function renderSuper() {
    if (!bodyEl) return;
    superAutoSync();
    var top = superControlsHTML();
    var t = superTarget(), mode = SUPER.mode, html = top;
    if (!t) { bodyEl.innerHTML = top + '<div class="note">请选择地区、宝可梦和难度</div>'; bindSuperControls(); return; }
    if (!mode) { bodyEl.innerHTML = top + '<div class="note">请选择模拟方式查看队伍。</div>'; bindSuperControls(); return; }
    var btag = t.tag || (t.elite ? '精英 ' + t.elite : '');
    html += '<div class="note">Boss: ' + nm(t.id) + ' · Lv.' + t.level + (btag ? ' · ' + btag : '') + '</div>';
    if (mode === 'current') {
      var cm = superCurrentMons();
      if (!cm.length) html += '<div class="note">当前没有可用于该BOSS的上阵队伍。</div>';
      else {
        var cr = compute(cm, false, true);
        if (cr.error) html += '<div class="note">' + cr.error + '</div>';
        else {
          html += '<div class="note">当前队伍</div>';
          cr.team.forEach(function (c, i) { html += monRowHTML(c, i); });
          html += '<div class="note">当前队伍按实际闪光图鉴与口味计算；评分 = 输出 × 生存。顺序 = 当前队伍顺序。</div>';
        }
      }
    } else if (mode === 'rec' || mode === 'recp') {
      var of = mode === 'recp', r = compute(null, of);
      if (r.error) { bodyEl.innerHTML = top + '<div class="note">' + r.error + '</div>'; bindSuperControls(); return; }
      html += '<div class="note">' + (of ? '推荐队伍（输出优先）' : '推荐队伍') + '</div>';
      r.team.forEach(function (c, i) { html += monRowHTML(c, i); });
      html += '<div class="note">' + (of ? '输出 = 单次期望伤害；生存 = 等效存活系数；输出优先评分 = 输出 × 生存^0.25（输出^0.75 × 原总评^0.25），降低生存与原总评权重；BOX按实际闪光图鉴与口味，顺序=选人顺序。' : '输出 = 单次期望伤害；生存 = 等效存活系数；评分 = 输出 × 生存。BOX 推荐、当前队伍与推荐队伍模拟按实际闪光图鉴与口味；全图鉴评分最高按无闪光加成、物攻/特攻口味二选一。顺序 = 选人顺序。') + '</div>';
      html += '<button class="run apply" data-act="apply"' + (SIM.busy || APPLY.busy ? ' disabled' : '') + ' title="将上方推荐队伍上阵">一键上阵</button>';
      if (APPLY.error) html += '<div class="note" style="color:#ff8c8c">' + escApply(APPLY.error) + '</div>';
      if (APPLY.notice) html += '<div class="note" style="color:#7fe0a0">' + escApply(APPLY.notice) + '</div>';
      html += '<div class="note" style="color:#ffd479">一键上阵需打开所选BOSS、对应难度的队伍编辑界面；BOSS或难度不一致时不会上阵。</div>';
    } else {
      var of2 = mode === 'optp', sig = targetSig(t), API = getAPI();
      if (!OPT || OPT.sig !== sig || !!OPT.outFirst !== of2) {
        var res = API ? compute(fullDexPool(API), of2) : { error: '还没捕获到游戏内部 API（需要页面加载前运行脚本）' };
        if (res.error) { bodyEl.innerHTML = top + '<div class="note">' + res.error + '</div>'; bindSuperControls(); return; }
        OPT = { team: res.team, target: res.target, sig: targetSig(res.target), outFirst: of2 };
      }
      html += '<div class="note">' + (of2 ? '全图鉴评分最高（输出优先）' : '全图鉴评分最高') + '（Lv.100 · 阶5 · 无闪光加成 · 物攻/特攻口味二选一；忽略你的 BOX）' + (of2 ? '；输出优先评分 = 输出 × 生存^0.25' : '') + '</div>';
      OPT.team.forEach(function (c, i) { html += monRowHTML(c, i); });
      html += '<div class="note">评分最高使用全图鉴理论队伍，仅用于对比，无法一键上阵。</div>';
    }
    bodyEl.innerHTML = html;
    bindSuperControls();
    var ab = bodyEl.querySelector('.run.apply'); if (ab) ab.onclick = applyRaidTeam;
  }
  function render() { renderSuper(); }
  function mount(host) {
    if (!host) return;
    if (box) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement('div'); box.id = 'pcra'; box.className = 'embed';
    box.innerHTML = '<div class="body"></div><div class="sim"></div><div class="ft"><div>团战模拟（测试） ·<b style="color:#ffd166">在传说/团战BOSS队伍编辑界面时，团战模拟页面会自动填入当前BOSS和难度</b> ·结果仅供参考。</div></div>';
    host.appendChild(box);
    try {
      var raiseObserver = new MutationObserver(function () {
        try { var edOpen = document.querySelector('#evt-pick.open'); if (edOpen) captureRaidEditor(); if (MODE === 'super' && box && box.style.display !== 'none' && (edOpen || SUPER.autoSig.indexOf('ed:') === 0)) { if (superAutoSync()) { render(); renderSim(); } } } catch (e) { }
      });
      raiseObserver.observe(document.body, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['class']
      });
    } catch (e) { }
    bodyEl = box.querySelector('.body');
    SIM.simEl = box.querySelector('.sim');
    render();
    renderSim();
    setInterval(function () {
      try { captureRaidEditor(); } catch (e) { }
      if (box && box.style.display !== 'none') { var ae = document.activeElement; if (!(MODE === 'super' && ae && ae.tagName === 'SELECT' && bodyEl && bodyEl.contains(ae))) render(); }
    }, 5000);
  }
  function showSuper(host) {
    if (!host) return;
    if (MODE !== 'super') { if (SIM.busy) stopSim(); MODE = 'super'; OPT = null; SIM.results = {}; SIM.status = ''; SIM.kind = ''; }
    if (!box) mount(host); else if (box.parentNode !== host) host.appendChild(box);
    box.style.display = ''; render(); renderSim();
  }
  function hideEmbedded() { if (box) box.style.display = 'none'; }
  window.__pcRaid = {
    show: showSuper, showSuper: showSuper, superTarget: superTarget, superCtx: superCtx,
    hide: hideEmbedded,
    under: window.__pcUnder,
    name: nm,
    refresh: function () { if (box && box.style.display !== 'none') { render(); renderSim(); } }
  };
})();
// ===== 糖果工厂队伍优化（来自 pokecatch-candyopt.user.js） =====
(function () {
  'use strict';
  // 观星内嵌和独立安装同时存在时，只保留一个实例，避免两个糖果工厂面板。
  if (window.__pcCandy) return;
  var NAMES = window.__pcltSpeciesNames || [];
  var BOSS_CN = window.__pcltBossCn || {};
  var FORM_CN = window.__pcltFormCn || {};
  var nm = window.__pcltMonName;
  var getAPI = window.__pcltGetAPI;
  var TYPE_CN = {
    normal: '一般', fire: '火', water: '水', grass: '草', electric: '电', ice: '冰',
    fighting: '格斗', poison: '毒', ground: '地面', flying: '飞行', psychic: '超能',
    bug: '虫', rock: '岩石', ghost: '幽灵', dragon: '龙', dark: '恶', steel: '钢', fairy: '妖精'
  };
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function typeName(type) { return TYPE_CN[type] || type || '未知'; }
  function statusText(code) {
    if (code === 'locked') return '糖果工厂未解锁';
    if (code === 'day') return '今日数据未加载';
    if (code === 'played') return '今日已挑战';
    if (code === 'running') return '今日挑战进行中';
    if (code === 'team') return '尚未选择队伍';
    if (code === null || code === undefined || code === '') return '可挑战';
    return code;
  }
  function getCR() {
    try { var API = getAPI(); return API && API.CandyRun ? API.CandyRun : null; } catch (e) { return null; }
  }
  function syncToday() {
    var CR = getCR();
    if (!CR) return;
    try {
      var td = CR.today && CR.today();
      var run = CR.run && CR.run();
      if ((!td || !td.day || !td.type) && run && run.day && run.type) td = { day: run.day, type: run.type };
      if (td && td.day && td.type) {
        state.td = { day: td.day, type: td.type, status: CR.why ? CR.why() : '' };
      }
    } catch (e) { }
  }
  function getToday() {
    var CR = getCR();
    if (!CR) return Promise.reject(new Error('还没捕获到糖果工厂接口'));
    var td = null, run = null;
    try { td = CR.today && CR.today(); } catch (e) { }
    try { run = CR.run && CR.run(); } catch (e) { }
    if ((!td || !td.day || !td.type) && run && run.day && run.type) td = { day: run.day, type: run.type };
    var p;
    if (td && td.day && td.type) {
      p = Promise.resolve(td);
    } else {
      var load = null;
      try { load = CR.loadDay ? CR.loadDay() : null; } catch (e) {
        return Promise.reject(e);
      }
      p = Promise.resolve(load).then(function (v) {
        var t2 = null;
        try { t2 = CR.today && CR.today(); } catch (e) { }
        return t2 || v;
      });
    }
    return Promise.resolve(p).then(function (t) {
      t = t || td;
      if (!t || !t.day || !t.type) throw new Error('读不到今天糖果工厂的敌人类型');
      var st = '';
      try { st = CR.why ? CR.why() : ''; } catch (e) { }
      return { day: t.day, type: t.type, status: st };
    });
  }
  var CSS = [
    '#pccandy{position:fixed;z-index:2147483647;bottom:16px;right:16px;width:360px;max-width:calc(100vw - 32px);font:12px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column}', '#pccandy .bd{padding:8px 10px 4px;max-height:calc(100vh - 160px);overflow:auto}', '#pccandy .row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06)}', '#pccandy .row.statusline{justify-content:flex-start;gap:8px}', '#pccandy .row.statusline select{margin-left:auto;font:12px system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:#1b2130;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:1px 4px}', '#pccandy .row>span{color:#95a3ba;flex:0 0 auto}', '#pccandy .row>b{color:#ffd479;font-weight:600;text-align:right}', '#pccandy .run{display:block;width:100%;margin:8px 0 4px;padding:6px 10px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-weight:600}',
    '#pccandy .run[disabled]{opacity:.5;cursor:default}', '#pccandy .run.apply{margin-top:4px;background:#2a8f62}', '#pccandy .sec{margin-top:8px;padding-top:5px;border-top:1px solid rgba(255,255,255,.1);color:#9fb0c8;font-size:12px}', '#pccandy .team{margin-top:3px;color:#e9eef5}', '#pccandy .team div{padding:2px 0}', '#pccandy .team b{color:#ffd479;font-weight:600}', '#pccandy .err{color:#ff8c8c;padding:4px 0}', '#pccandy .note{color:#9fb0c8;font-size:12px;padding:4px 0}',
    '#pccandy .enemy{margin-top:6px;color:#b9c6d8;font-size:12px}', '#pccandy .enemy summary{cursor:pointer;color:#9fb0c8}', '#pccandy .enemy div{padding:2px 0}', '#pccandy .ft{padding:5px 10px;border-top:1px solid rgba(255,255,255,.08);color:#95a3ba;font-size:12px}', '#pccandy .ft .need{margin-top:4px;color:#ffd479;font-weight:700;background:rgba(255,212,121,.13);border:1px solid rgba(255,212,121,.4);border-radius:5px;padding:3px 6px;text-align:center}', '#pccandy.embed{position:static;z-index:auto;width:auto;max-width:none;background:transparent;border:0;border-radius:0;box-shadow:none;overflow:visible}', '#pccandy.embed .bd{max-height:none;overflow:visible;padding:0}',
  ];
  var state = {
    panel: null, body: null, min: false, busy: false, applying: false,
    status: '', error: '', notice: '', result: null,
    td: null
  };
  function render() {
    if (!state.body) return;
    if (!state.td) syncToday();
    var h = [];
    if (state.td) {
      h.push('<div class="row statusline"><span>状态</span><b>' + esc(statusText(state.td.status)) + '</b></div>');
    } else {
      h.push('<div class="note">点击「推荐队伍」开始模拟。</div>');
    }
    h.push('<button class="run" id="pccandy-run"' + (state.busy ? ' disabled' : '') + '>' +
      (state.busy ? '模拟中…' : '推荐队伍') + '</button>');
    if (state.busy) {
      h.push('<div class="note">' + esc(state.status || '正在读取今日敌人…') + '</div>');
    }
    if (state.error) {
      h.push('<div class="err">' + esc(state.error) + '</div>');
    }
    if (state.result) {
      var r = state.result;
      h.push('<div class="sec">最高层数方案</div>');
      h.push('<div class="row"><span>最高层数</span><b>' + esc(String(r.floors)) + '</b></div>');
      h.push('<div class="row"><span>今日类型</span><b>' + esc(typeName(r.type || (state.td && state.td.type))) + '</b></div>');
      h.push('<div class="team">');
      (r.team || []).forEach(function (m, i) {
        h.push('<div>' + (i + 1) + '. <b>' + esc(nm(m.id)) + '</b>' + (m.shiny ? ' ✨' : '') +
          ' · Lv.' + esc(String(m.level)) + ' · 阶' + esc(String(m.rank || 0)) + '</div>');
      });
      h.push('</div>');
      h.push('<button class="run apply" id="pccandy-apply"' +
        (state.busy || state.applying || (state.td && state.td.status === 'running') ? ' disabled' : '') + '>' +
        (state.applying ? '上阵中…' : '一键上阵') + '</button>');
      if (state.notice) {
        h.push('<div class="note" style="color:#7fe0a0">' + esc(state.notice) + '</div>');
      }
      if (state.td && (state.td.status === 'played' || state.td.status === 'running')) {
        h.push('<div class="note">今日挑战已结束/进行中，以下推荐仅供查看。</div>');
      }
    }
    state.body.innerHTML = h.join('');
    var run = state.body.querySelector('#pccandy-run');
    if (run) run.onclick = runCandy;
    var apply = state.body.querySelector('#pccandy-apply');
    if (apply) apply.onclick = applyTeam;
  }
  async function applyTeam() {
    if (state.busy || state.applying || !state.result) return;
    if (state.td && state.td.status === 'locked') {
      state.error = '糖果工厂尚未解锁';
      state.notice = '';
      render();
      return;
    }
    if (state.td && state.td.status === 'running') {
      state.error = '当前正在进行糖果工厂挑战，无法更换队伍';
      state.notice = '';
      render();
      return;
    }
    var API = getAPI();
    if (!API || !API.Game) {
      state.error = '还没捕获到游戏接口，请刷新页面后再试';
      state.notice = '';
      render();
      return;
    }
    var CR = getCR();
    var run = null;
    try { run = CR && CR.run && CR.run(); } catch (e) { }
    if (run) {
      state.error = '当前正在进行糖果工厂挑战，无法更换队伍';
      state.notice = '';
      render();
      return;
    }
    function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
    function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
    function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    function waitFor(fn, ms) {
      return new Promise(function (resolve) {
        var t0 = Date.now();
        (function tick() {
          var v = null;
          try { v = fn(); } catch (e) { }
          if (v) return resolve(v);
          if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
          setTimeout(tick, 30);
        })();
      });
    }
    function setField(el, v) {
      if (!el) return;
      try {
        var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        d.set.call(el, v);
      } catch (e) { el.value = v; }
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function center(el) {
      var r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }
    function tap(el) {
      if (!el) return;
      var c = center(el);
      var base = {
        bubbles: true, cancelable: true, composed: true, pointerId: 7,
        pointerType: 'mouse', isPrimary: true, button: 0, clientX: c.x, clientY: c.y
      };
      var down = Object.assign({ buttons: 1 }, base);
      var up = Object.assign({ buttons: 0 }, base);
      el.dispatchEvent(new PointerEvent('pointerdown', down));
      el.dispatchEvent(new PointerEvent('pointerup', up));
    }
    function interfaceError() {
      state.error = '请进入糖果工厂选择队伍界面';
      state.notice = '';
      render();
    }
    function candyEditorOpen() {
      var modal = q('#evt-pick.open');
      if (!modal || !modal.querySelector('#evt-team')) return false;
      var page = null;
      try {
        if (API.Screens && API.Screens.raid && typeof API.Screens.raid.page === 'function') page = API.Screens.raid.page();
      } catch (e) { }
      if (page && page !== 'candy') return false;
      if (q('#screen-raid.active #candy-root')) return true;
      var head = modal.querySelector('#evt-pick-head');
      var ht = head ? (head.textContent || '') : '';
      return /Fabrique|糖果|Candy/i.test(ht);
    }
    if (!candyEditorOpen()) {
      interfaceError();
      return;
    }
    var G = API.Game, S = G.S;
    if (!S || !Array.isArray(S.mons)) {
      state.error = '读不到游戏存档';
      state.notice = '';
      render();
      return;
    }
    var today = null;
    try { today = CR && CR.today && CR.today(); } catch (e) { }
    if (today && today.day && today.type && state.result.day && state.result.type &&
        (today.day !== state.result.day || today.type !== state.result.type)) {
      state.error = '今日糖果工厂的敌人已变化，请重新计算';
      state.notice = '';
      render();
      return;
    }
    var uids = (state.result.team || []).map(function (m) { return m.uid; }).filter(Boolean);
    if (uids.length !== 6) {
      state.error = '推荐队伍数据不完整';
      state.notice = '';
      render();
      return;
    }
    var by = {};
    S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
    if (uids.some(function (u) { return !by[u]; })) {
      state.error = '推荐队伍中有宝可梦已不在当前 PC 中';
      state.notice = '';
      render();
      return;
    }
    var keys = {};
    for (const u of uids) {
      const m = by[u];
      const key = m.id + ':' + (m.shiny ? 's' : 'n');
      if (keys[key]) {
        state.error = '推荐队伍不符合每个种类普通/异色各一只的限制';
        state.notice = '';
        render();
        return;
      }
      keys[key] = 1;
    }
    function teamNow() {
      var t = S.eventTeams && S.eventTeams.candy;
      return Array.isArray(t) ? t.slice() : [];
    }
    function slotEl(uid) {
      return qa('#evt-team .slot').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
    }
    function cellEl(uid) {
      return qa('#evt-pc .pc-cell').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
    }
    async function closeFilters() {
      if (q('#evt-shiny.on')) {
        var sh = q('#evt-shiny');
        if (sh) sh.click();
        await sleep(40);
      }
      for (var i = 0; i < 12; i++) {
        var all = q('#evt-active [data-clear="all"]');
        if (all) { all.click(); await sleep(40); continue; }
        var pills = qa('#evt-active [data-clear]');
        if (pills.length) { pills[0].click(); await sleep(40); continue; }
        break;
      }
      var search = q('#evt-search');
      if (search) setField(search, '');
    }
    function gameNames(id) {
      var out = [];
      function add(v) {
        if (v == null) return;
        v = String(v).trim();
        if (v && out.indexOf(v) < 0) out.push(v);
      }
      var dex = API.POKEDEX;
      function speciesName(x) {
        if (!dex) return null;
        if (Array.isArray(dex)) {
          for (var i = 0; i < dex.length; i++) if (Number(dex[i] && dex[i].id) === Number(x)) return dex[i].name || null;
          return null;
        }
        var row = dex[x];
        return row && row.name ? row.name : null;
      }
      add(speciesName(id));
      add(nm(id));
      try {
        if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
          var base = API.FORMS.baseOf(id);
          if (base && base !== id) {
            add(speciesName(base));
            add(nm(base));
            var lab = API.FORMS.label ? API.FORMS.label(id) : '';
            if (lab) {
              var bn = speciesName(base) || nm(base);
              add(bn + '·' + lab);
              add(bn + ' ' + lab);
              add(lab);
            }
          }
        }
      } catch (e) { }
      return out;
    }
    async function findCell(uid) {
      var cell = cellEl(uid);
      if (cell) return cell;
      var m = by[uid];
      var names = gameNames(m.id);
      var search = q('#evt-search');
      for (const name of names) {
        if (!search) break;
        setField(search, name);
        await sleep(90);
        cell = await waitFor(function () { return cellEl(uid); }, 1600);
        if (cell) return cell;
      }
      if (search) { setField(search, ''); await sleep(90); }
      cell = cellEl(uid);
      if (cell) return cell;
      var grid = q('#evt-pc');
      if (!grid) return null;
      var sc = grid;
      while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      sc = sc || document.scrollingElement;
      if (!sc) return null;
      var y0 = sc.scrollTop;
      for (var i = 0; i < 60 && !cell; i++) {
        sc.scrollTop = y0 + i * Math.max(200, sc.clientHeight * 0.7);
        await sleep(110);
        cell = cellEl(uid);
        if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
      }
      return cell;
    }
    async function takeOut(uid) {
      var s = slotEl(uid);
      if (!s) throw new Error(nm(by[uid].id) + ' 不在当前队伍槽位里');
      s.scrollIntoView({ block: 'center' });
      await sleep(40);
      tap(s);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
      await sleep(60);
      if (!ok) throw new Error(nm(by[uid].id) + ' 从队伍里移出失败');
    }
    async function putIn(uid) {
      var cell = await findCell(uid);
      if (!cell) throw new Error(nm(by[uid].id) + ' 在队伍编辑界面的 PC 中找不到');
      cell.scrollIntoView({ block: 'center' });
      await sleep(70);
      cell = cellEl(uid) || cell;
      tap(cell);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
      await sleep(60);
      if (!ok) throw new Error(nm(by[uid].id) + ' 没有进入队伍');
    }
    async function clearTeam() {
      var guard = 0;
      while (teamNow().length && guard++ < 10) {
        await takeOut(teamNow()[0]);
      }
      if (teamNow().length) throw new Error('清空当前队伍失败');
    }
    async function setTeamOrder(list) {
      await clearTeam();
      var got = [];
      for (const uid of list) {
        await putIn(uid);
        got = teamNow();
      }
      var now = teamNow();
      if (now.length !== list.length || now.some(function (u, i) { return u !== list[i]; })) {
        throw new Error('队伍编辑界面设置的顺序与推荐不一致');
      }
    }
    state.applying = true;
    state.error = '';
    state.notice = '正在通过糖果工厂队伍编辑界面点击上阵…';
    render();
    var oldPE = state.panel ? state.panel.style.pointerEvents : '';
    if (state.panel) state.panel.style.pointerEvents = 'none';
    var prev = teamNow();
    var want = uids.slice();
    var restored = false;
    try {
      await closeFilters();
      if (prev.length !== want.length || prev.some(function (u, i) { return u !== want[i]; })) {
        try {
          await setTeamOrder(want);
        } catch (e) {
          try {
            await closeFilters();
            await setTeamOrder(prev);
            restored = true;
          } catch (e2) { }
          throw e;
        }
      }
      if (state.result) state.result.currentFloor = null;
      state.notice = '';
      state.error = '';
    } catch (e) {
      state.notice = '';
      state.error = '上阵失败：' + String((e && e.message) || e) +
        (restored ? '；已恢复原队伍。' : '；请在游戏里检查队伍。');
      try { var search = q('#evt-search'); if (search) setField(search, ''); } catch (e2) { }
    } finally {
      if (state.panel) state.panel.style.pointerEvents = oldPE || '';
      state.applying = false;
      render();
    }
  }
  function runCandy() {
    if (state.busy) return;
    state.busy = true;
    state.error = '';
    state.notice = '';
    state.result = null;
    state.status = '读取今日敌人…';
    render();
    getToday().then(function (td) {
      state.td = td;
      state.status = '';
      render();
      return window.__pcltSim.request('candy', { day: td.day, type: td.type, mode: 'quick' }, {
        onProgress: function (m) {
          if (m && m.label) { state.status = m.label; render(); }
        }
      });
    }).then(function (res) {
      state.busy = false;
      var out = res && res.error ? null : res;
      state.result = out;
      state.error = res && res.error ? String(res.error) : '';
      state.status = '';
      render();
    }, function (err) {
      state.busy = false;
      state.result = null;
      state.error = String((err && err.message) || err);
      state.status = '';
      render();
    });
  }
  function mount(host) {
    if (!host) return;
    var existing = document.getElementById('pccandy');
    if (existing) {
      if (existing.parentNode !== host) host.appendChild(existing);
      state.panel = existing;
      existing.classList.add('embed');
      existing.style.display = '';
      state.body = existing.querySelector('.bd');
      syncToday();
      render();
      return;
    }
    var st = document.createElement('style');
    st.textContent = CSS.join('\n');
    document.head.appendChild(st);
    var box = document.createElement('div');
    box.id = 'pccandy';
    box.innerHTML =
      '<div class="bd"></div>' +
      '<div class="ft"><div>糖果工厂 ·模拟会按队伍顺序重放糖果工厂的战斗 ·结果仅供参考。</div>' +
        '<div class="need">一键上阵需打开糖果工厂队伍编辑界面</div>' +
      '</div>';
    box.classList.add('embed');
    host.appendChild(box);
    state.panel = box;
    state.body = box.querySelector('.bd');
    window.addEventListener('focus', function () { if (!state.busy) { syncToday(); render(); } });
    syncToday();
    render();
  }
  function showCandy(host) {
    if (!host) return;
    mount(host);
    if (state.panel) {
      state.panel.classList.add('embed');
      if (state.panel.parentNode !== host) host.appendChild(state.panel);
      state.panel.style.display = '';
    }
    syncToday();
    render();
  }
  function hideCandy() {
    if (state.panel) state.panel.style.display = 'none';
  }
  function refreshCandy() {
    if (!state.busy) { syncToday(); render(); }
  }
  window.__pcCandy = { show: showCandy, hide: hideCandy, refresh: refreshCandy };
})();
// ===== 宝可方块首领模拟（来自 pokecatch-blocopt.user.js） =====
(function () {
  'use strict';
  if (window.__pcBloc) return;
  var NAMES = window.__pcltSpeciesNames || [];
  var BOSS_CN = window.__pcltBossCn || {};
  var FORM_CN = window.__pcltFormCn || {};
  var nm = window.__pcltMonName;
  var getAPI = window.__pcltGetAPI;
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  var TASTE_CN = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度', all: '全能力' };
  function tasteName(t) { return TASTE_CN[t] || t || '未知'; }
  function fmtPct(v) { return (Math.max(0, Math.min(1, Number(v) || 0)) * 100).toFixed(1); }
  function getBloc() {
    try { var API = getAPI(); return API && API.BlocBoss ? API.BlocBoss : null; } catch (e) { return null; }
  }
  function pickToday() {
    var B = getBloc(); if (!B) return null;
    try {
      var t = B.today && B.today();
      if (t && t.day && t.boss && t.taste) return { day: String(t.day), boss: Number(t.boss), taste: String(t.taste) };
    } catch (e) { }
    return null;
  }
  function getToday() {
    return new Promise(function (resolve, reject) {
      var B = getBloc();
      if (!B) return reject(new Error('还没捕获到游戏接口，请刷新页面后再试'));
      var t = pickToday();
      if (t) return resolve(t);
      if (typeof B.loadDay === 'function') {
        state.status = '读取今日首领…'; render();
        Promise.resolve(B.loadDay()).then(function () {
          var x = pickToday();
          if (x) resolve(x);
          else reject(new Error('暂时读不到今日首领和口味，请稍后重试'));
        }, function (e) {
          reject(new Error('读取今日首领失败：' + String((e && e.message) || e)));
        });
        return;
      }
      reject(new Error('暂时读不到今日首领和口味，请稍后重试'));
    });
  }
  var CSS = [
    '#pcbloc{position:fixed;z-index:2147483647;top:70px;right:16px;width:380px;max-width:calc(100vw - 32px);font:12px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#e9eef5;background:rgba(18,22,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:hidden;display:flex;flex-direction:column}', '#pcbloc .bd{padding:8px 10px 4px;max-height:calc(100vh - 160px);overflow:auto}', '#pcbloc .row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06)}', '#pcbloc .row>span{color:#95a3ba;flex:0 0 auto}', '#pcbloc .row>b{color:#ffd479;font-weight:600;text-align:right}', '#pcbloc .run{display:block;width:100%;margin:8px 0 4px;padding:6px 10px;border:0;border-radius:6px;background:#2f6fe4;color:#fff;cursor:pointer;font:inherit;font-weight:600}', '#pcbloc .run[disabled]{opacity:.5;cursor:default}', '#pcbloc .run.apply{margin-top:4px;background:#2a8f62}',
    '#pcbloc .sec{margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,.1);color:#9fd0ff;font-weight:700}', '#pcbloc .team{margin-top:3px;color:#e9eef5}', '#pcbloc .team div{padding:2px 0}', '#pcbloc .team b{color:#ffd479;font-weight:600}', '#pcbloc .err{color:#ff8c8c;padding:4px 0}', '#pcbloc .note{color:#9fb0c8;font-size:12px;padding:4px 0}', '#pcbloc .good{color:#7fe0a0}', '#pcbloc .bad{color:#ffd479}',
    '#pcbloc details{margin-top:6px;color:#b9c6d8;font-size:12px}', '#pcbloc details summary{cursor:pointer;color:#9fb0c8}', '#pcbloc details div{padding:2px 0}', '#pcbloc .ft{padding:5px 10px;border-top:1px solid rgba(255,255,255,.08);color:#95a3ba;font-size:12px}', '#pcbloc .ft .need{margin-top:4px;color:#ffd479;font-weight:700;background:rgba(255,212,121,.13);border:1px solid rgba(255,212,121,.4);border-radius:5px;padding:3px 6px;text-align:center}', '#pcbloc.embed{position:static;z-index:auto;width:auto;max-width:none;background:transparent;border:0;border-radius:0;box-shadow:none;overflow:visible}', '#pcbloc.embed .bd{max-height:none;overflow:visible;padding:0}',
  ];
  var state = {
    panel: null, body: null, min: false, busy: false, applying: false, status: '',
    error: '', notice: '', today: null, result: null
  };
  function syncToday() {
    var t = pickToday();
    if (t) state.today = t;
  }
  function planText(p, maxStep) {
    if (!p) return '未设置队伍';
    return '阶段 ' + esc(String(p.step)) + (maxStep != null ? ' / ' + esc(String(maxStep)) : '') +
      ' · 剩余HP ' + esc(fmtPct(p.pct)) + '%';
  }
  function render() {
    if (!state.body) return;
    if (!state.today) syncToday();
    var h = [];
    if (state.today) {
      h.push('<div class="row"><span>首领</span><b>' + esc(nm(state.today.boss)) + '</b></div>');
      h.push('<div class="row"><span>强化</span><b>' + esc(tasteName(state.today.taste)) + '</b></div>');
    } else {
      h.push('<div class="note">点击「推荐队伍」读取今日首领和口味并开始模拟。</div>');
    }
    h.push('<button class="run" id="pcbloc-run"' + (state.busy || state.applying ? ' disabled' : '') + '>' +
      (state.busy ? '模拟中…' : '推荐队伍') + '</button>');
    if (state.busy) h.push('<div class="note">' + esc(state.status || '准备中…') + '</div>');
    if (state.applying) h.push('<div class="note">' + esc(state.status || '正在一键上阵…') + '</div>');
    if (state.error) h.push('<div class="err">' + esc(state.error) + '</div>');
    if (state.result) {
      var r = state.result;
      h.push('<div class="sec">队伍模拟对比</div>');
      h.push('<div class="row"><span>当前队伍</span><b>' + esc(planText(r.current && r.current.plan, r.maxStep)) + '</b></div>');
      h.push('<div class="row"><span>一键优化（游戏内）</span><b>' + esc(planText(r.game && r.game.plan, r.maxStep)) + '</b></div>');
      h.push('<div class="row"><span>搜索推荐</span><b class="good">' + esc(planText(r.best && r.best.plan, r.maxStep)) + '</b></div>');
      h.push('<div class="sec">推荐队伍（按出阵顺序）</div>');
      h.push('<div class="team">');
      (r.best.team || []).forEach(function (m, i) {
        h.push('<div>' + (i + 1) + '. <b>' + esc(nm(m.id)) + '</b>' + (m.shiny ? ' ✨' : '') +
          ' · Lv.' + esc(String(m.level)) + ' · 阶' + esc(String(m.rank || 0)) + '</div>');
      });
      h.push('</div>');
      h.push('<button class="run apply" id="pcbloc-apply"' +
        (state.busy || state.applying ? ' disabled' : '') + '>' +
        (state.applying ? '上阵中…' : '一键上阵') + '</button>');
      if (state.notice) h.push('<div class="note" style="color:#7fe0a0">' + esc(state.notice) + '</div>');
    }
    state.body.innerHTML = h.join('');
    var run = state.body.querySelector('#pcbloc-run');
    if (run) run.onclick = runBloc;
    var apply = state.body.querySelector('#pcbloc-apply');
    if (apply) apply.onclick = applyBlocTeam;
  }
  async function applyBlocTeam() {
    if (state.busy || state.applying || !state.result || !state.result.best) return;
    var API = getAPI();
    if (!API || !API.Game) {
      state.error = '还没捕获到游戏接口，请刷新页面后再试';
      state.notice = '';
      render();
      return;
    }
    function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
    function qa(sel, root) { try { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); } catch (e) { return []; } }
    function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    function waitFor(fn, ms) {
      return new Promise(function (resolve) {
        var t0 = Date.now();
        (function tick() {
          var v = null;
          try { v = fn(); } catch (e) { }
          if (v) return resolve(v);
          if (Date.now() - t0 >= (ms || 2000)) return resolve(null);
          setTimeout(tick, 30);
        })();
      });
    }
    function setField(el, v) {
      if (!el) return;
      try {
        var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        d.set.call(el, v);
      } catch (e) { el.value = v; }
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function center(el) {
      var r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }
    function tap(el) {
      if (!el) return;
      var c = center(el);
      var base = {
        bubbles: true, cancelable: true, composed: true, pointerId: 7,
        pointerType: 'mouse', isPrimary: true, button: 0, clientX: c.x, clientY: c.y
      };
      var down = Object.assign({ buttons: 1 }, base);
      var up = Object.assign({ buttons: 0 }, base);
      el.dispatchEvent(new PointerEvent('pointerdown', down));
      el.dispatchEvent(new PointerEvent('pointerup', up));
    }
    function interfaceError() {
      state.error = '请进入宝可方块首领选择队伍界面';
      state.notice = '';
      render();
    }
    function blocEditorOpen() {
      var modal = q('#evt-pick.open');
      if (!modal || !modal.querySelector('#evt-team')) return false;
      var page = null;
      try {
        if (API.Screens && API.Screens.raid && typeof API.Screens.raid.page === 'function') page = API.Screens.raid.page();
      } catch (e) { }
      if (page && page !== 'bloc') return false;
      if (q('#screen-raid.active #bloc-root')) return true;
      var head = modal.querySelector('#evt-pick-head');
      var ht = head ? (head.textContent || '') : '';
      return /Boss des Pokéblocs|Pokéblocs|宝可方块|方块首领/i.test(ht);
    }
    if (!blocEditorOpen()) {
      interfaceError();
      return;
    }
    var G = API.Game, S = G.S;
    if (!S || !Array.isArray(S.mons)) {
      state.error = '读不到游戏存档';
      state.notice = '';
      render();
      return;
    }
    var result = state.result;
    var teamSize = Number(result.teamSize) || 10;
    if (state.today && result.day && result.boss && result.taste &&
        (state.today.day !== result.day || Number(state.today.boss) !== Number(result.boss) || state.today.taste !== result.taste)) {
      state.error = '宝可方块首领或口味已变化，请重新模拟';
      state.notice = '';
      render();
      return;
    }
    var uids = ((result.best && result.best.team) || []).map(function (m) { return m.uid; }).filter(Boolean);
    if (uids.length !== teamSize) {
      state.error = '推荐队伍数据不完整';
      state.notice = '';
      render();
      return;
    }
    var by = {};
    S.mons.forEach(function (m) { if (m && m.uid) by[m.uid] = m; });
    if (uids.some(function (u) { return !by[u]; })) {
      state.error = '推荐队伍中有宝可梦已不在当前 PC 中';
      state.notice = '';
      render();
      return;
    }
    var keys = {};
    for (const u of uids) {
      const m = by[u];
      const key = m.id + ':' + (m.shiny ? 's' : 'n');
      if (keys[key]) {
        state.error = '推荐队伍不符合每个种类普通/异色各一只的限制';
        state.notice = '';
        render();
        return;
      }
      keys[key] = 1;
    }
    var BB = API.BlocBoss;
    if (BB && typeof BB.allowed === 'function') {
      for (const u of uids) {
        let ok = false;
        try { ok = !!BB.allowed(by[u]); } catch (e) { }
        if (!ok) {
          state.error = '推荐队伍中有宝可梦当前不能用于宝可方块首领';
          state.notice = '';
          render();
          return;
        }
      }
    }
    if (G.teamApart) {
      for (let a = 0; a < uids.length; a++) for (let b = 0; b < a; b++) {
        let apart = false;
        try { apart = !!G.teamApart(by[uids[a]], by[uids[b]]); } catch (e) { }
        if (apart) {
          state.error = '推荐队伍包含不能同时上场的传说宝可梦';
          state.notice = '';
          render();
          return;
        }
      }
    }
    function teamNow() {
      var t = S.eventTeams && S.eventTeams.bloc;
      return Array.isArray(t) ? t.slice() : [];
    }
    function slotEl(uid) {
      return qa('#evt-team .slot').find(function (s) { return s.getAttribute('data-uid') === uid; }) || null;
    }
    function cellEl(uid) {
      return qa('#evt-pc .pc-cell').find(function (c) { return c.getAttribute('data-uid') === uid; }) || null;
    }
    async function closeFilters() {
      if (q('#evt-shiny.on')) {
        var sh = q('#evt-shiny');
        if (sh) sh.click();
        await sleep(40);
      }
      for (var i = 0; i < 12; i++) {
        var all = q('#evt-active [data-clear="all"]');
        if (all) { all.click(); await sleep(40); continue; }
        var pills = qa('#evt-active [data-clear]');
        if (pills.length) { pills[0].click(); await sleep(40); continue; }
        break;
      }
      var search = q('#evt-search');
      if (search) setField(search, '');
    }
    function gameNames(id) {
      var out = [];
      function add(v) {
        if (v == null) return;
        v = String(v).trim();
        if (v && out.indexOf(v) < 0) out.push(v);
      }
      var dex = API.POKEDEX;
      function speciesName(x) {
        if (!dex) return null;
        if (Array.isArray(dex)) {
          for (var i = 0; i < dex.length; i++) if (Number(dex[i] && dex[i].id) === Number(x)) return dex[i].name || null;
          return null;
        }
        var row = dex[x];
        return row && row.name ? row.name : null;
      }
      add(speciesName(id));
      add(nm(id));
      try {
        if (API.FORMS && API.FORMS.isForm && API.FORMS.isForm(id)) {
          var base = API.FORMS.baseOf(id);
          if (base && base !== id) {
            add(speciesName(base));
            add(nm(base));
            var lab = API.FORMS.label ? API.FORMS.label(id) : '';
            if (lab) {
              var bn = speciesName(base) || nm(base);
              add(bn + '·' + lab);
              add(bn + ' ' + lab);
              add(lab);
            }
          }
        }
      } catch (e) { }
      return out;
    }
    async function findCell(uid) {
      var cell = cellEl(uid);
      if (cell) return cell;
      var m = by[uid];
      var names = gameNames(m.id);
      var search = q('#evt-search');
      for (const name of names) {
        if (!search) break;
        setField(search, name);
        await sleep(90);
        cell = await waitFor(function () { return cellEl(uid); }, 1600);
        if (cell) return cell;
      }
      if (search) { setField(search, ''); await sleep(90); }
      cell = cellEl(uid);
      if (cell) return cell;
      var grid = q('#evt-pc');
      if (!grid) return null;
      var sc = grid;
      while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      sc = sc || document.scrollingElement;
      if (!sc) return null;
      var y0 = sc.scrollTop;
      for (var i = 0; i < 60 && !cell; i++) {
        sc.scrollTop = y0 + i * Math.max(200, sc.clientHeight * 0.7);
        await sleep(110);
        cell = cellEl(uid);
        if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) break;
      }
      return cell;
    }
    async function takeOut(uid) {
      var s = slotEl(uid);
      if (!s) throw new Error(nm(by[uid].id) + ' 不在当前队伍槽位里');
      s.scrollIntoView({ block: 'center' });
      await sleep(40);
      tap(s);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) < 0; }, 2200);
      await sleep(60);
      if (!ok) throw new Error(nm(by[uid].id) + ' 从队伍里移出失败');
    }
    async function putIn(uid) {
      var cell = await findCell(uid);
      if (!cell) throw new Error(nm(by[uid].id) + ' 在队伍编辑界面的 PC 中找不到');
      cell.scrollIntoView({ block: 'center' });
      await sleep(70);
      cell = cellEl(uid) || cell;
      tap(cell);
      var ok = await waitFor(function () { return teamNow().indexOf(uid) >= 0; }, 2600);
      await sleep(60);
      if (!ok) throw new Error(nm(by[uid].id) + ' 没有进入队伍');
    }
    async function clearTeam() {
      var guard = 0;
      while (teamNow().length && guard++ < 10) {
        await takeOut(teamNow()[0]);
      }
      if (teamNow().length) throw new Error('清空当前队伍失败');
    }
    async function setTeamOrder(list) {
      await clearTeam();
      var got = [];
      for (const uid of list) {
        await putIn(uid);
        got = teamNow();
      }
      var now = teamNow();
      if (now.length !== list.length || now.some(function (u, i) { return u !== list[i]; })) {
        throw new Error('队伍编辑界面设置的顺序与推荐不一致');
      }
    }
    state.applying = true;
    state.error = '';
    state.notice = '正在通过宝可方块首领队伍编辑界面点击上阵…';
    render();
    var oldPE = state.panel ? state.panel.style.pointerEvents : '';
    if (state.panel) state.panel.style.pointerEvents = 'none';
    var prev = teamNow();
    var want = uids.slice();
    var restored = false;
    try {
      await closeFilters();
      if (prev.length !== want.length || prev.some(function (u, i) { return u !== want[i]; })) {
        try {
          await setTeamOrder(want);
        } catch (e) {
          try {
            await closeFilters();
            await setTeamOrder(prev);
            restored = true;
          } catch (e2) { }
          throw e;
        }
      }
      if (state.result) {
        state.result.current = {
          team: state.result.best.team.slice(),
          plan: state.result.best.plan,
          source: 'current'
        };
      }
      state.notice = '';
      state.error = '';
    } catch (e) {
      state.notice = '';
      state.error = '上阵失败：' + String((e && e.message) || e) +
        (restored ? '；已恢复原队伍。' : '；请在游戏里检查队伍。');
      try { var search = q('#evt-search'); if (search) setField(search, ''); } catch (e2) { }
    } finally {
      if (state.panel) state.panel.style.pointerEvents = oldPE || '';
      state.applying = false;
      render();
    }
  }
  function runBloc() {
    if (state.busy || state.applying) return;
    state.busy = true;
    state.error = '';
    state.notice = '';
    state.result = null;
    state.status = '读取今日首领…';
    render();
    getToday().then(function (td) {
      state.today = td;
      state.status = '';
      render();
      return window.__pcltSim.request('bloc', { day: td.day, boss: td.boss, taste: td.taste }, {
        onProgress: function (m) {
          if (m && m.label) { state.status = m.label; render(); }
        }
      });
    }).then(function (res) {
      state.busy = false;
      state.result = res && res.error ? null : res;
      state.error = res && res.error ? String(res.error) : '';
      if (state.result && state.result.boss) {
        state.today = { day: state.result.day, boss: state.result.boss, taste: state.result.taste };
      }
      state.status = '';
      render();
    }, function (err) {
      state.busy = false;
      state.result = null;
      state.error = String((err && err.message) || err);
      state.status = '';
      render();
    });
  }
  function mount(host) {
    if (!host) return;
    var existing = document.getElementById('pcbloc');
    if (existing) {
      if (existing.parentNode !== host) host.appendChild(existing);
      state.panel = existing;
      existing.classList.add('embed');
      existing.style.display = '';
      state.body = existing.querySelector('.bd');
      syncToday();
      render();
      return;
    }
    var st = document.createElement('style');
    st.textContent = CSS.join('\n');
    document.head.appendChild(st);
    var box = document.createElement('div');
    box.id = 'pcbloc';
    box.innerHTML =
      '<div class="bd"></div>' +
      '<div class="ft"><div>宝可方块首领 ·模拟会按队伍顺序重放宝可方块首领的战斗 ·结果仅供参考。</div>' +
      '<div class="need">一键上阵需打开宝可方块首领队伍编辑界面</div></div>';
    box.classList.add('embed');
    host.appendChild(box);
    state.panel = box;
    state.body = box.querySelector('.bd');
    window.addEventListener('focus', function () { if (!state.busy) { syncToday(); render(); } });
    syncToday();
    render();
  }
  function showBloc(host) {
    if (!host) return;
    mount(host);
    if (state.panel) {
      state.panel.classList.add('embed');
      if (state.panel.parentNode !== host) host.appendChild(state.panel);
      state.panel.style.display = '';
    }
    syncToday();
    render();
  }
  function hideBloc() {
    if (state.panel) state.panel.style.display = 'none';
  }
  function refreshBloc() {
    if (!state.busy && !state.applying) { syncToday(); render(); }
  }
  window.__pcBloc = { show: showBloc, hide: hideBloc, refresh: refreshBloc };
})();
