import { StageConfig } from './types';

export const STAGES: StageConfig[] = [
  {
    id: 'greenwood',
    name: '翠綠前哨 (Greenwood Outpost)',
    subtitle: '第一關 · 森林要道防衛',
    description: '王國邊陲的寧靜森林遭受哥布林與荒野野獸的侵擾。修築箭塔與兵營，守護通往王城的林蔭大道！',
    difficulty: '簡單',
    initialGold: 380,
    initialLives: 20,
    theme: 'forest',
    paths: [
      [
        { x: -30, y: 150 },
        { x: 230, y: 150 },
        { x: 230, y: 380 },
        { x: 520, y: 380 },
        { x: 520, y: 180 },
        { x: 780, y: 180 },
        { x: 780, y: 460 },
        { x: 990, y: 460 },
      ],
    ],
    plots: [
      { id: 1, x: 130, y: 220 },
      { id: 2, x: 300, y: 150 },
      { id: 3, x: 160, y: 440 },
      { id: 4, x: 375, y: 310 },
      { id: 5, x: 445, y: 450 },
      { id: 6, x: 600, y: 250 },
      { id: 7, x: 700, y: 110 },
      { id: 8, x: 700, y: 385 },
      { id: 9, x: 865, y: 385 },
      { id: 10, x: 720, y: 520 },
    ],
    scenery: {
      trees: [
        { x: 50, y: 50 }, { x: 120, y: 70 }, { x: 320, y: 60 }, { x: 400, y: 80 },
        { x: 60, y: 270 }, { x: 90, y: 340 }, { x: 50, y: 520 }, { x: 340, y: 500 },
        { x: 630, y: 90 }, { x: 850, y: 70 }, { x: 920, y: 140 }, { x: 630, y: 490 },
      ],
      rocks: [
        { x: 200, y: 90 }, { x: 470, y: 290 }, { x: 730, y: 280 }, { x: 830, y: 280 },
      ],
      decorations: [
        { x: 380, y: 230, type: 'camp' },
        { x: 670, y: 470, type: 'ruins' },
      ],
    },
    waves: [
      {
        waveNumber: 1,
        tip: '哥布林斥候來襲！建議先在道路拐彎處部署兵營與箭塔。',
        goldReward: 60,
        groups: [
          { type: 'goblin', count: 6, interval: 1.2, delay: 0 },
        ],
      },
      {
        waveNumber: 2,
        tip: '大量哥布林集結！利用兵營士兵聚怪，再由箭塔逐一狙殺。',
        goldReward: 70,
        groups: [
          { type: 'goblin', count: 10, interval: 0.9, delay: 0 },
        ],
      },
      {
        waveNumber: 3,
        tip: '荒野戰狼出現！速度極快，及時使用「召喚援軍 (快捷鍵: 1)」阻截！',
        goldReward: 80,
        groups: [
          { type: 'worg', count: 5, interval: 1.0, delay: 0 },
          { type: 'goblin', count: 8, interval: 0.8, delay: 3 },
        ],
      },
      {
        waveNumber: 4,
        tip: '獸人格鬥者現身！血量較厚且有護甲，迫擊砲與法師塔能有效擊潰。',
        goldReward: 90,
        groups: [
          { type: 'orc', count: 4, interval: 1.8, delay: 0 },
          { type: 'goblin', count: 12, interval: 0.7, delay: 2 },
        ],
      },
      {
        waveNumber: 5,
        tip: '暗黑騎士率隊！高達 60% 物理減傷，唯有魔法塔能穿透重甲！',
        goldReward: 100,
        groups: [
          { type: 'knight', count: 3, interval: 2.2, delay: 0 },
          { type: 'orc', count: 5, interval: 1.5, delay: 3 },
          { type: 'worg', count: 6, interval: 0.8, delay: 5 },
        ],
      },
      {
        waveNumber: 6,
        tip: '空中威脅！黑羽石像鬼會飛越地面步兵，確保你有足夠防空箭塔與法師塔！',
        goldReward: 110,
        groups: [
          { type: 'gargoyle', count: 8, interval: 1.0, delay: 0 },
          { type: 'orc', count: 6, interval: 1.4, delay: 3 },
        ],
      },
      {
        waveNumber: 7,
        tip: '巨石山脈巨魔現身！具備強大回血機制，召喚隕石火雨集中轟炸！',
        goldReward: 120,
        groups: [
          { type: 'troll', count: 2, interval: 3.0, delay: 0 },
          { type: 'knight', count: 4, interval: 1.8, delay: 2 },
          { type: 'gargoyle', count: 6, interval: 1.1, delay: 4 },
        ],
      },
      {
        waveNumber: 8,
        tip: '最終決戰！全軍壓境，靈活調動英雄傑拉德與技能守住王國！',
        goldReward: 200,
        groups: [
          { type: 'troll', count: 3, interval: 2.5, delay: 0 },
          { type: 'knight', count: 6, interval: 1.5, delay: 2 },
          { type: 'gargoyle', count: 10, interval: 0.8, delay: 4 },
          { type: 'worg', count: 8, interval: 0.6, delay: 6 },
        ],
      },
    ],
  },
  {
    id: 'pagras',
    name: '落石隘口 (Pagras Defile)',
    subtitle: '第二關 · 雙線分支交匯戰',
    description: '險峻的山谷中兩條道路延伸而出，最終在皇家石橋前交匯。怪物將從雙向夾擊，考驗你的分兵防守策略！',
    difficulty: '普通',
    initialGold: 480,
    initialLives: 20,
    theme: 'mountain',
    paths: [
      // 北線 (Upper lane)
      [
        { x: -30, y: 160 },
        { x: 300, y: 160 },
        { x: 420, y: 250 },
        { x: 620, y: 250 },
        { x: 740, y: 350 },
        { x: 990, y: 350 },
      ],
      // 南線 (Lower lane)
      [
        { x: -30, y: 460 },
        { x: 320, y: 460 },
        { x: 460, y: 360 },
        { x: 620, y: 250 }, // 會合點
        { x: 740, y: 350 },
        { x: 990, y: 350 },
      ],
    ],
    plots: [
      { id: 1, x: 140, y: 230 },
      { id: 2, x: 260, y: 90 },
      { id: 3, x: 140, y: 390 },
      { id: 4, x: 260, y: 530 },
      { id: 5, x: 360, y: 200 },
      { id: 6, x: 380, y: 420 },
      { id: 7, x: 530, y: 180 },
      { id: 8, x: 530, y: 330 },
      { id: 9, x: 680, y: 180 },
      { id: 10, x: 680, y: 430 },
      { id: 11, x: 820, y: 270 },
      { id: 12, x: 850, y: 430 },
    ],
    scenery: {
      trees: [
        { x: 70, y: 60 }, { x: 50, y: 300 }, { x: 80, y: 540 }, { x: 480, y: 80 },
        { x: 650, y: 80 }, { x: 880, y: 110 }, { x: 920, y: 200 },
      ],
      rocks: [
        { x: 220, y: 290 }, { x: 280, y: 330 }, { x: 610, y: 110 }, { x: 780, y: 120 },
        { x: 580, y: 490 }, { x: 730, y: 520 },
      ],
      decorations: [
        { x: 620, y: 250, type: 'ruins' },
      ],
    },
    waves: [
      {
        waveNumber: 1,
        tip: '雙向通路！上下兩端均有怪物，優先在會合點部署重兵。',
        goldReward: 80,
        groups: [
          { type: 'goblin', count: 6, interval: 1.0, delay: 0, pathIndex: 0 },
          { type: 'goblin', count: 6, interval: 1.0, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 2,
        tip: '戰狼急速奔襲，提防下路突破！',
        goldReward: 90,
        groups: [
          { type: 'worg', count: 6, interval: 0.8, delay: 0, pathIndex: 0 },
          { type: 'worg', count: 6, interval: 0.8, delay: 1, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 3,
        tip: '獸人格鬥者伴隨輕步兵發起衝鋒。',
        goldReward: 100,
        groups: [
          { type: 'orc', count: 5, interval: 1.5, delay: 0, pathIndex: 0 },
          { type: 'goblin', count: 10, interval: 0.6, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 4,
        tip: '黑羽石像鬼從北側天空飛入，石橋前需配置對空魔法塔！',
        goldReward: 110,
        groups: [
          { type: 'gargoyle', count: 10, interval: 0.9, delay: 0, pathIndex: 0 },
          { type: 'orc', count: 6, interval: 1.2, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 5,
        tip: '暗黑騎士重裝護衛，及時升級魔法塔至「魔導士方尖碑」。',
        goldReward: 120,
        groups: [
          { type: 'knight', count: 4, interval: 1.8, delay: 0, pathIndex: 0 },
          { type: 'knight', count: 4, interval: 1.8, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 6,
        tip: '通靈死靈法師降臨！魔抗高達 50%，需由箭塔精準擊殺！',
        goldReward: 130,
        groups: [
          { type: 'necromancer', count: 3, interval: 2.2, delay: 0, pathIndex: 0 },
          { type: 'necromancer', count: 3, interval: 2.2, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 7,
        tip: '山脈巨魔與狼群混合狂奔！',
        goldReward: 140,
        groups: [
          { type: 'troll', count: 3, interval: 2.5, delay: 0, pathIndex: 0 },
          { type: 'worg', count: 10, interval: 0.5, delay: 1, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 8,
        tip: '空地協同大進攻！石像鬼群與重裝騎士同步發動突襲。',
        goldReward: 150,
        groups: [
          { type: 'gargoyle', count: 12, interval: 0.8, delay: 0, pathIndex: 0 },
          { type: 'knight', count: 6, interval: 1.2, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 9,
        tip: '死靈法師與狂怒巨魔聯袂進攻，利用火雨隕石在交匯處一網打盡！',
        goldReward: 170,
        groups: [
          { type: 'troll', count: 4, interval: 2.0, delay: 0, pathIndex: 0 },
          { type: 'necromancer', count: 4, interval: 1.8, delay: 2, pathIndex: 1 },
          { type: 'knight', count: 6, interval: 1.2, delay: 4, pathIndex: 0 },
        ],
      },
      {
        waveNumber: 10,
        tip: '最終落石狂潮！所有兵種全軍出擊！',
        goldReward: 250,
        groups: [
          { type: 'troll', count: 5, interval: 2.0, delay: 0, pathIndex: 0 },
          { type: 'gargoyle', count: 14, interval: 0.7, delay: 2, pathIndex: 1 },
          { type: 'knight', count: 8, interval: 1.2, delay: 3, pathIndex: 0 },
          { type: 'necromancer', count: 4, interval: 1.5, delay: 5, pathIndex: 1 },
        ],
      },
    ],
  },
  {
    id: 'iron_citadel',
    name: '熔火要塞 (The Iron Citadel)',
    subtitle: '第三關 · 滅絕者首領決戰',
    description: '熾熱的岩漿撕裂大地，滅絕者鋼鐵巨神兵即將甦醒。建立最高等級防禦工事，捍衛王國最後的火種！',
    difficulty: '艱難',
    initialGold: 600,
    initialLives: 20,
    theme: 'volcano',
    paths: [
      // 主線 1
      [
        { x: -30, y: 120 },
        { x: 320, y: 120 },
        { x: 320, y: 300 },
        { x: 580, y: 300 },
        { x: 580, y: 150 },
        { x: 820, y: 150 },
        { x: 820, y: 480 },
        { x: 990, y: 480 },
      ],
      // 主線 2 (橫穿熔岩下路)
      [
        { x: -30, y: 480 },
        { x: 260, y: 480 },
        { x: 420, y: 420 },
        { x: 580, y: 300 }, // 在要塞中樞會合
        { x: 820, y: 150 },
        { x: 820, y: 480 },
        { x: 990, y: 480 },
      ],
    ],
    plots: [
      { id: 1, x: 120, y: 200 },
      { id: 2, x: 240, y: 60 },
      { id: 3, x: 140, y: 400 },
      { id: 4, x: 340, y: 480 },
      { id: 5, x: 230, y: 270 },
      { id: 6, x: 400, y: 220 },
      { id: 7, x: 480, y: 370 },
      { id: 8, x: 670, y: 220 },
      { id: 9, x: 670, y: 380 },
      { id: 10, x: 740, y: 80 },
      { id: 11, x: 900, y: 260 },
      { id: 12, x: 900, y: 410 },
    ],
    scenery: {
      trees: [],
      rocks: [
        { x: 80, y: 80 }, { x: 380, y: 80 }, { x: 50, y: 320 }, { x: 500, y: 100 },
        { x: 740, y: 280 }, { x: 890, y: 80 },
      ],
      decorations: [
        { x: 460, y: 260, type: 'crystal' },
        { x: 260, y: 380, type: 'bones' },
        { x: 750, y: 400, type: 'ruins' },
      ],
    },
    waves: [
      {
        waveNumber: 1,
        tip: '熔岩之地的精銳先鋒！快速升級防線。',
        goldReward: 90,
        groups: [
          { type: 'orc', count: 6, interval: 1.2, delay: 0, pathIndex: 0 },
          { type: 'worg', count: 6, interval: 0.8, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 2,
        tip: '石像鬼從高空掠過岩漿，注意部署防空。',
        goldReward: 100,
        groups: [
          { type: 'gargoyle', count: 12, interval: 0.7, delay: 0, pathIndex: 0 },
          { type: 'knight', count: 4, interval: 1.5, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 3,
        tip: '通靈死靈法師成對出現，召喚骨矛遠攻。',
        goldReward: 120,
        groups: [
          { type: 'necromancer', count: 4, interval: 1.6, delay: 0, pathIndex: 0 },
          { type: 'orc', count: 8, interval: 1.0, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 4,
        tip: '重裝騎士與山脈巨魔前鋒推進。',
        goldReward: 130,
        groups: [
          { type: 'knight', count: 6, interval: 1.4, delay: 0, pathIndex: 0 },
          { type: 'troll', count: 3, interval: 2.2, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 5,
        tip: '大量石像鬼空襲！請確保遊俠箭塔或秘法大巫師就緒。',
        goldReward: 150,
        groups: [
          { type: 'gargoyle', count: 16, interval: 0.6, delay: 0, pathIndex: 0 },
          { type: 'worg', count: 10, interval: 0.5, delay: 2, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 6,
        tip: '巨魔大軍推進！其驚人的生命自癒需依賴貝爾塔巨砲的持續燃燒。',
        goldReward: 160,
        groups: [
          { type: 'troll', count: 5, interval: 1.8, delay: 0, pathIndex: 0 },
          { type: 'knight', count: 8, interval: 1.1, delay: 3, pathIndex: 1 },
        ],
      },
      {
        waveNumber: 7,
        tip: '死靈術士群與狂怒獸人混合攻勢。',
        goldReward: 180,
        groups: [
          { type: 'necromancer', count: 6, interval: 1.4, delay: 0, pathIndex: 0 },
          { type: 'troll', count: 4, interval: 2.0, delay: 2, pathIndex: 1 },
          { type: 'gargoyle', count: 10, interval: 0.8, delay: 4, pathIndex: 0 },
        ],
      },
      {
        waveNumber: 8,
        tip: '⚠️ 警報！【鋼鐵巨神兵·滅絕者】首領登場！2500 超高生命值與毀滅重擊！',
        goldReward: 400,
        groups: [
          { type: 'boss_juggernaut', count: 1, interval: 1.0, delay: 0, pathIndex: 0 },
          { type: 'knight', count: 8, interval: 1.2, delay: 3, pathIndex: 1 },
          { type: 'gargoyle', count: 12, interval: 0.8, delay: 6, pathIndex: 0 },
          { type: 'troll', count: 4, interval: 2.0, delay: 8, pathIndex: 1 },
        ],
      },
    ],
  },
];
