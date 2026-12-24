import { FactionId, PlayerState } from '../types';

export interface FactionDef {
  id: FactionId;
  name: string;
  badge: string;
  accentColor: string;
  motto: string;
  bonusDesc: string;
  passiveBonus: {
    hpPct?: number;
    atkPct?: number;
    defPct?: number;
    crit?: number;
  };
  portrait: { kind: 'hero' | 'npc'; id: string };
}

export interface StoryRewardDef {
  coins: number;
  exp: number;
  essence?: number;
  crystal?: number;
  permHp?: number;
  permAtk?: number;
  permMental?: number;
  mountId?: string;
}

export interface StoryChoiceDef {
  id: string;
  label: string;
  hint: string;
  responseLines: string[];
  battle?: {
    enemyId: string;
    level: number;
    years: number;
    escortId?: string;
    hpMult?: number;
    atkMult?: number;
    label: string;
  };
  reward: StoryRewardDef;
}

export interface StoryChapterDef {
  id: string;
  faction: FactionId | 'side';
  actNumber: number;
  title: string;
  subtitle: string;
  minLevel: number;
  requireChapterId?: string;
  speakerName: string;
  speakerPortrait: { kind: 'hero' | 'npc'; id: string };
  accentColor: string;
  openingLines: string[];
  choices: [StoryChoiceDef, StoryChoiceDef];
}

export const FACTIONS: FactionDef[] = [
  {
    id: 'shrek',
    name: '史莱克联盟',
    badge: '怪物学院',
    accentColor: '#4ade80',
    motto: '只收怪物，不收普通人；宁折不弯，生死与共。',
    bonusDesc: '生命 +8% · 暴击 +4%',
    passiveBonus: { hpPct: 0.08, crit: 0.04 },
    portrait: { kind: 'npc', id: 'npc_flender' },
  },
  {
    id: 'spirit_hall',
    name: '武魂殿圣子线',
    badge: '至高教皇殿',
    accentColor: '#f43f5e',
    motto: '以秩序一统大陆，弱肉强食之中铸就无上荣光。',
    bonusDesc: '攻击 +8% · 暴击 +5%',
    passiveBonus: { atkPct: 0.08, crit: 0.05 },
    portrait: { kind: 'npc', id: 'npc_huliena' },
  },
  {
    id: 'haotian',
    name: '昊天宗隐世线',
    badge: '天下第一宗',
    accentColor: '#facc15',
    motto: '一锤破万法，隐忍二十载只待龙吟破云。',
    bonusDesc: '攻击 +6% · 防御 +10%',
    passiveBonus: { atkPct: 0.06, defPct: 0.1 },
    portrait: { kind: 'npc', id: 'npc_zhao' },
  },
];

export const STORY_CHAPTERS: StoryChapterDef[] = [
  // === 史莱克联盟 (3 acts) ===
  {
    id: 'shrek_1',
    faction: 'shrek',
    actNumber: 1,
    title: '第一幕 · 学院夜袭',
    subtitle: '索托城暗流涌动，武魂殿密探潜入史莱克学院！',
    minLevel: 20,
    speakerName: '弗兰德院长',
    speakerPortrait: { kind: 'npc', id: 'npc_flender' },
    accentColor: '#4ade80',
    openingLines: [
      '「深夜警钟骤响，有不明魂师强闯史莱克外院！」',
      '弗兰德推了推眼镜：「年轻人，你的实力已非吴下阿蒙。你想正面迎战立威，还是先布暗阵护住学员？」',
    ],
    choices: [
      {
        id: 'shrek_1_fight',
        label: '⚔ 正面拦下密探头领',
        hint: '迎战强敌，赢取丰厚精粹与永久攻击',
        responseLines: ['「好气魄！让我看看史莱克新星的锋芒！」'],
        battle: {
          enemyId: 'duel_lingfeng',
          level: 26,
          years: 6500,
          hpMult: 1.2,
          atkMult: 1.1,
          label: '密探头领·疾风影',
        },
        reward: { coins: 360, exp: 520, essence: 35, permAtk: 10 },
      },
      {
        id: 'shrek_1_guard',
        label: '🛡 开启七宝护院阵稳守',
        hint: '不战而屈人，稳获生命与魂币赏金',
        responseLines: ['弗兰德赞许点头：「审时度势，护住同伴同样是怪物之道。」'],
        reward: { coins: 260, exp: 380, essence: 22, permHp: 110 },
      },
    ],
  },
  {
    id: 'shrek_2',
    faction: 'shrek',
    actNumber: 2,
    title: '第二幕 · 决赛前夜的秘密',
    subtitle: '全大陆精英赛白热化，胡列娜亲至史莱克营地邀约！',
    minLevel: 40,
    requireChapterId: 'shrek_1',
    speakerName: '胡列娜',
    speakerPortrait: { kind: 'npc', id: 'npc_huliena' },
    accentColor: '#4ade80',
    openingLines: [
      '月色如霜，武魂殿黄金一代胡列娜独自伫立于林间。',
      '「你的天赋令人惊叹……决赛场上，你敢不敢接我一场私下切磋？」',
    ],
    choices: [
      {
        id: 'shrek_2_duel',
        label: '⚔ 应战胡列娜试锋芒',
        hint: '击败黄金一代，获灵晶与精神力加成',
        responseLines: ['「嘻，那便让我试一试史莱克的真正底牌！」'],
        battle: {
          enemyId: 'duel_huliena',
          level: 44,
          years: 18000,
          hpMult: 1.35,
          atkMult: 1.18,
          label: '胡列娜·月下切磋',
        },
        reward: { coins: 620, exp: 950, crystal: 1, essence: 50, permMental: 80 },
      },
      {
        id: 'shrek_2_talk',
        label: '💬 坦诚论道化解敌意',
        hint: '和平切磋心境，提升永久精神力',
        responseLines: ['胡列娜微微一怔，旋即浅笑：「你和唐三一样，让人无法讨厌。」'],
        reward: { coins: 420, exp: 680, essence: 35, permMental: 60 },
      },
    ],
  },
  {
    id: 'shrek_3',
    faction: 'shrek',
    actNumber: 3,
    title: '终章 · 史莱克守卫战',
    subtitle: '暗魔神影压境，守住属于史莱克七怪的荣光！（解锁神界御驾坐骑）',
    minLevel: 65,
    requireChapterId: 'shrek_2',
    speakerName: '玉小刚',
    speakerPortrait: { kind: 'npc', id: 'npc_master_yu' },
    accentColor: '#fde047',
    openingLines: [
      '「这一战关乎史莱克的尊严，也关乎大陆的未来。」',
      '玉小刚紧握拳头：「没有废物的武魂，只有废物的魂师——去吧，书写你的传奇！」',
    ],
    choices: [
      {
        id: 'shrek_3_stand',
        label: '⚔ 正面斩破修罗神影',
        hint: '史莱克终章决战，解锁神话坐骑【光明圣龙】',
        responseLines: ['史莱克全员气息共鸣，战意直冲九霄！'],
        battle: {
          enemyId: 'anmo_xieshenhu',
          level: 72,
          years: 100000,
          hpMult: 1.45,
          atkMult: 1.2,
          label: '暗魔邪神影·终战',
        },
        reward: {
          coins: 1600,
          exp: 2400,
          crystal: 2,
          essence: 90,
          permHp: 220,
          permAtk: 28,
          mountId: 'mount_blue_dragon',
        },
      },
      {
        id: 'shrek_3_seal',
        label: '🛡 凝结黄金圣阵镇封',
        hint: '协作破局战泰坦化身，同样解锁【光明圣龙】',
        responseLines: ['阵光冲天，史莱克众志成城逼退神影！'],
        battle: {
          enemyId: 'titian_juyuan',
          level: 70,
          years: 100000,
          hpMult: 1.35,
          atkMult: 1.15,
          label: '泰坦守阵兽王',
        },
        reward: {
          coins: 1400,
          exp: 2200,
          crystal: 2,
          essence: 80,
          permHp: 260,
          mountId: 'mount_blue_dragon',
        },
      },
    ],
  },

  // === 武魂殿圣子线 (3 acts) ===
  {
    id: 'spirit_1',
    faction: 'spirit_hall',
    actNumber: 1,
    title: '第一幕 · 教皇殿试炼',
    subtitle: '步入庄严宏伟的武魂城，接受黄金一代的入门考验！',
    minLevel: 20,
    speakerName: '胡列娜',
    speakerPortrait: { kind: 'npc', id: 'npc_huliena' },
    accentColor: '#f43f5e',
    openingLines: [
      '「老师很看好你。想在武魂殿站稳脚跟，先胜过我这一关吧。」',
      '金色殿柱倒映寒光，无数双眼睛都在注视你的选择。',
    ],
    choices: [
      {
        id: 'spirit_1_duel',
        label: '⚔ 全力击败胡列娜赢取认可',
        hint: '高难切磋，奖励大量精粹与攻击',
        responseLines: ['「干脆利落！圣子之位，你有资格一争。」'],
        battle: {
          enemyId: 'duel_huliena',
          level: 28,
          years: 8000,
          hpMult: 1.1,
          atkMult: 1.05,
          label: '圣女试炼·胡列娜',
        },
        reward: { coins: 380, exp: 540, essence: 38, permAtk: 12 },
      },
      {
        id: 'spirit_1_pledge',
        label: '🎭 以谋略献策震慑长老',
        hint: '免战获得荣誉与精神力提升',
        responseLines: ['长老们低声交谈：「此子不仅天赋过人，心智更是老辣。」'],
        reward: { coins: 300, exp: 400, essence: 25, permMental: 50 },
      },
    ],
  },
  {
    id: 'spirit_2',
    faction: 'spirit_hall',
    actNumber: 2,
    title: '第二幕 · 猎魂行动',
    subtitle: '武魂殿颁布绝密令：突袭星斗核心围猎高阶魂兽！',
    minLevel: 42,
    requireChapterId: 'spirit_1',
    speakerName: '素云涛执事',
    speakerPortrait: { kind: 'npc', id: 'npc_suyuntao' },
    accentColor: '#f43f5e',
    openingLines: [
      '昔日为你觉醒武魂的素云涛如今已是殿中领队。',
      '「教皇冕下有令，猎取毒网魔蛛王以壮武魂殿声威。你打算强攻还是设伏？」',
    ],
    choices: [
      {
        id: 'spirit_2_hunt',
        label: '⚔ 强袭人面魔蛛王',
        hint: '高回报战斗，获神赐灵晶与精粹',
        responseLines: ['蛛丝横飞，杀气锁定核心巢穴！'],
        battle: {
          enemyId: 'renmianmozhu',
          level: 46,
          years: 30000,
          hpMult: 1.45,
          atkMult: 1.18,
          label: '魔蛛王·猎魂目标',
        },
        reward: { coins: 680, exp: 1020, crystal: 1, essence: 55, permAtk: 15 },
      },
      {
        id: 'spirit_2_spare',
        label: '🕊 放过幼兽改取百年灵草',
        hint: '温和处置，稳定获生命与精神力',
        responseLines: ['素云涛轻叹：「保留一份慈悲，或许是对的。」'],
        reward: { coins: 460, exp: 720, essence: 35, permHp: 140, permMental: 50 },
      },
    ],
  },
  {
    id: 'spirit_3',
    faction: 'spirit_hall',
    actNumber: 3,
    title: '终章 · 教皇殿之巅',
    subtitle: '加冕武魂殿圣子之夜，直面来自海神与昊天的双重挑战！（解锁神界御驾）',
    minLevel: 65,
    requireChapterId: 'spirit_2',
    speakerName: '波赛西',
    speakerPortrait: { kind: 'npc', id: 'npc_bosaixi' },
    accentColor: '#fde047',
    openingLines: [
      '长阶尽头，海神斗罗威压如涛：「你的道路染尽烈血，是否真能驾驭这份力量？」',
    ],
    choices: [
      {
        id: 'spirit_3_conquer',
        label: '⚔ 问鼎至高·迎战波赛西投影',
        hint: '终极单挑，解锁【光明圣龙】与永久攻血',
        responseLines: ['「好一个绝世锋芒，便让大海见证你的加冕！」'],
        battle: {
          enemyId: 'duel_bosaixi',
          level: 74,
          years: 100000,
          hpMult: 1.4,
          atkMult: 1.15,
          label: '海神投影·波赛西',
        },
        reward: {
          coins: 1700,
          exp: 2500,
          crystal: 2,
          essence: 95,
          permAtk: 32,
          permMental: 100,
          mountId: 'mount_blue_dragon',
        },
      },
      {
        id: 'spirit_3_reform',
        label: '✨ 颁布和平新政·试炼炎凤',
        hint: '革新武魂殿，击败守护炎凤解锁【光明圣龙】',
        responseLines: ['圣火腾起，武魂殿自此步入崭新秩序纪元！'],
        battle: {
          enemyId: 'chiyan_huofenghuang',
          level: 70,
          years: 100000,
          hpMult: 1.38,
          atkMult: 1.15,
          label: '护殿炎凤',
        },
        reward: {
          coins: 1500,
          exp: 2300,
          crystal: 2,
          essence: 85,
          permHp: 240,
          mountId: 'mount_blue_dragon',
        },
      },
    ],
  },

  // === 昊天宗隐世线 (3 acts) ===
  {
    id: 'haotian_1',
    faction: 'haotian',
    actNumber: 1,
    title: '第一幕 · 归宗认祖',
    subtitle: '重登险峻雪山昊天堡，以实力赢得守山长老认可！',
    minLevel: 20,
    speakerName: '赵无极',
    speakerPortrait: { kind: 'npc', id: 'npc_zhao' },
    accentColor: '#facc15',
    openingLines: [
      '风雪呼啸，山门铁链震颤。',
      '「想借昊天宗的传承秘术，先接下我三成力道的金刚铁拳！」',
    ],
    choices: [
      {
        id: 'haotian_1_clash',
        label: '⚔ 硬撼不动明王',
        hint: '强硬破关，获大量攻击与精粹',
        responseLines: ['「痛快！好久没遇过这么结实的硬骨头了！」'],
        battle: {
          enemyId: 'duel_zhaowuji',
          level: 27,
          years: 9000,
          hpMult: 1.22,
          atkMult: 1.08,
          label: '守山考验·赵无极',
        },
        reward: { coins: 380, exp: 540, essence: 38, permHp: 130 },
      },
      {
        id: 'haotian_1_wise',
        label: '🛡 展示乱披风发力诀窍',
        hint: '以技服人，稳获魂币与精粹',
        responseLines: ['赵无极拍腿大笑：「妙啊！借力打力竟练得如此纯熟！」'],
        reward: { coins: 280, exp: 420, essence: 26, permAtk: 9 },
      },
    ],
  },
  {
    id: 'haotian_2',
    faction: 'haotian',
    actNumber: 2,
    title: '第二幕 · 重铸祖传神锤',
    subtitle: '深入冰火谷旁古铁窟，采玄铁破炎灵重锻昊天印记！',
    minLevel: 42,
    requireChapterId: 'haotian_1',
    speakerName: '村匠·老铁',
    speakerPortrait: { kind: 'npc', id: 'npc_elder' },
    accentColor: '#facc15',
    openingLines: [
      '炉火照亮山窟，老者眼中闪过久违的精光：「铁胎已备，只差一阵极焰淬火与一颗勇敢的心。」',
    ],
    choices: [
      {
        id: 'haotian_2_fire',
        label: '⚔ 镇压炽焰火凤取火种',
        hint: '激战火凤，获灵晶与攻击力加成',
        responseLines: ['烈焰腾空，神铁在锤音中绽放金红光芒！'],
        battle: {
          enemyId: 'chiyan_huofenghuang',
          level: 48,
          years: 32000,
          hpMult: 1.4,
          atkMult: 1.16,
          label: '赤焰淬火兽',
        },
        reward: { coins: 680, exp: 1000, crystal: 1, essence: 58, permAtk: 16 },
      },
      {
        id: 'haotian_2_temper',
        label: '🔨 徒手千锤百炼锻体',
        hint: '免战淬体，大幅提升永久生命',
        responseLines: ['叮当三千锤，你的筋骨与魂力凝如精钢！'],
        reward: { coins: 460, exp: 720, essence: 40, permHp: 190 },
      },
    ],
  },
  {
    id: 'haotian_3',
    faction: 'haotian',
    actNumber: 3,
    title: '终章 · 昊天出世',
    subtitle: '二十年隐忍一朝破云！向大陆宣告天下第一宗回归！（解锁神界御驾）',
    minLevel: 65,
    requireChapterId: 'haotian_2',
    speakerName: '独孤博',
    speakerPortrait: { kind: 'npc', id: 'npc_dugubo' },
    accentColor: '#fde047',
    openingLines: [
      '「桀桀桀，昊天宗终于肯出山了？」毒斗罗横挡在山道尽头：「想下山，先过老夫的碧磷阵！」',
    ],
    choices: [
      {
        id: 'haotian_3_dugu',
        label: '⚔ 一锤破万法·强闯毒阵',
        hint: '迎战毒斗罗，解锁神话坐骑【光明圣龙】',
        responseLines: ['「好霸道的昊天威势！老夫心服口服！」'],
        battle: {
          enemyId: 'duel_dugubo',
          level: 72,
          years: 100000,
          hpMult: 1.42,
          atkMult: 1.16,
          label: '护山宿敌·独孤博',
        },
        reward: {
          coins: 1650,
          exp: 2450,
          crystal: 2,
          essence: 90,
          permHp: 240,
          permAtk: 30,
          mountId: 'mount_blue_dragon',
        },
      },
      {
        id: 'haotian_3_alliance',
        label: '🤝 邀毒斗罗结盟共抗强敌',
        hint: '击退来犯魔鲸投影，结盟解锁【光明圣龙】',
        responseLines: ['独孤博哈哈大笑：「爽快！今日起，我与昊天宗同进退！」'],
        battle: {
          enemyId: 'shenhai_mojing',
          level: 70,
          years: 100000,
          hpMult: 1.35,
          atkMult: 1.15,
          label: '深海侵扰投影',
        },
        reward: {
          coins: 1550,
          exp: 2350,
          crystal: 2,
          essence: 85,
          permHp: 280,
          mountId: 'mount_blue_dragon',
        },
      },
    ],
  },

  // === 4 篇人物独立列传 ===
  {
    id: 'side_xiaowu',
    faction: 'side',
    actNumber: 1,
    title: '列传 · 小舞的秘密',
    subtitle: '星斗月下，柔骨魅兔的十万年身世悄然揭开……',
    minLevel: 28,
    speakerName: '小舞',
    speakerPortrait: { kind: 'hero', id: 'jade_girl' },
    accentColor: '#f472b6',
    openingLines: [
      '「如果有一天，你发现我不是人类……你还会站在我这边吗？」',
      '星斗月光洒在小舞微微颤抖的兔耳上。',
    ],
    choices: [
      {
        id: 'side_xiaowu_protect',
        label: '❤ 拔刃护她周全',
        hint: '击退猎魂追兵，获灵晶与生命加成',
        responseLines: ['小舞眼眶泛红：「谢谢你，有你在我什么都不怕了。」'],
        battle: {
          enemyId: 'jifeng_langwang',
          level: 32,
          years: 12000,
          hpMult: 1.3,
          atkMult: 1.12,
          label: '追猎狼王',
        },
        reward: { coins: 420, exp: 620, essence: 40, permHp: 160 },
      },
      {
        id: 'side_xiaowu_promise',
        label: '🌙 立下重誓保守秘密',
        hint: '静心守护，永久精神力与魂币',
        responseLines: ['「拉钩！这辈子都不要忘了今晚的星光。」'],
        reward: { coins: 340, exp: 480, essence: 30, permMental: 70 },
      },
    ],
  },
  {
    id: 'side_dugubo',
    faction: 'side',
    actNumber: 2,
    title: '列传 · 独孤博的执念',
    subtitle: '碧磷剧毒反噬孙女，老怪物难得流露出柔软一面。',
    minLevel: 38,
    speakerName: '独孤博',
    speakerPortrait: { kind: 'npc', id: 'npc_dugubo' },
    accentColor: '#4ade80',
    openingLines: [
      '「老夫一生横行无忌，却惟独奈何不了自家血脉的蛇毒反噬……」',
    ],
    choices: [
      {
        id: 'side_dugubo_herb',
        label: '🌿 献计冰火相克压毒',
        hint: '调理毒脉，获大量精神力与精粹',
        responseLines: ['独孤博震惊片刻，旋即郑重抱拳：「小友大恩，老夫铭记！」'],
        reward: { coins: 520, exp: 760, essence: 50, crystal: 1, permMental: 90 },
      },
      {
        id: 'side_dugubo_test',
        label: '⚔ 以毒攻毒助其破境',
        hint: '切磋演练，赢取更高永久属性',
        responseLines: ['碧磷绿雾散尽，独孤博气机更胜往昔！'],
        battle: {
          enemyId: 'duel_dugubo',
          level: 44,
          years: 22000,
          hpMult: 1.32,
          atkMult: 1.15,
          label: '独孤博·毒雾试炼',
        },
        reward: { coins: 660, exp: 920, essence: 60, crystal: 1, permAtk: 18 },
      },
    ],
  },
  {
    id: 'side_bosaixi',
    faction: 'side',
    actNumber: 3,
    title: '列传 · 波赛西的抉择',
    subtitle: '海神岛潮声不息，守岛百年只为等待传承者降临。',
    minLevel: 55,
    speakerName: '波赛西',
    speakerPortrait: { kind: 'npc', id: 'npc_bosaixi' },
    accentColor: '#60a5fa',
    openingLines: [
      '「海神之光曾照亮整片无尽之海。你愿替大海守望这片安宁吗？」',
    ],
    choices: [
      {
        id: 'side_bosaixi_trial',
        label: '🔱 接受潮汐试炼证明决心',
        hint: '迎战深海兽王，获丰厚精粹与灵晶',
        responseLines: ['「波涛为你折服，你已拥有踏入神域的资格。」'],
        battle: {
          enemyId: 'shenhai_mojing',
          level: 62,
          years: 80000,
          hpMult: 1.32,
          atkMult: 1.15,
          label: '深海潮汐兽影',
        },
        reward: { coins: 980, exp: 1450, crystal: 2, essence: 70, permMental: 110 },
      },
      {
        id: 'side_bosaixi_listen',
        label: '🌊 静听海神岛百年往事',
        hint: '感悟海洋意志，稳定提升生命与精粹',
        responseLines: ['波赛西轻叹望向远方：「唐晨……你可还好？」'],
        reward: { coins: 680, exp: 980, essence: 48, permHp: 210, permMental: 60 },
      },
    ],
  },
  {
    id: 'side_twin_gods',
    faction: 'side',
    actNumber: 4,
    title: '列传 · 双神对决前夜',
    subtitle: '嘉陵关风起云涌，见证斗罗大陆最巅峰的宿命前奏！',
    minLevel: 72,
    speakerName: '唐三',
    speakerPortrait: { kind: 'hero', id: 'swordsman' },
    accentColor: '#fde047',
    openingLines: [
      '「明日便是决战之日。我想在最后一战前，与真正的挚友全力切磋一场！」',
    ],
    choices: [
      {
        id: 'side_twin_fight',
        label: '⚔ 全力以赴·切磋修罗锋芒',
        hint: '高难巅峰战，奖神话级精粹与全属性',
        responseLines: ['「来吧，让我们看看谁的锋芒更锐！」'],
        battle: {
          enemyId: 'duel_bosaixi',
          level: 78,
          years: 100000,
          hpMult: 1.48,
          atkMult: 1.22,
          label: '巅峰双神试剑',
        },
        reward: { coins: 1450, exp: 2200, crystal: 2, essence: 100, permAtk: 28, permHp: 240 },
      },
      {
        id: 'side_twin_toast',
        label: '🍶 月下共饮立下凯旋之约',
        hint: '温情剧情，获精神力与灵晶',
        responseLines: ['酒杯轻碰，万千星斗映照着两位未来神祇的笑颜。'],
        reward: { coins: 960, exp: 1400, crystal: 1, essence: 65, permMental: 120 },
      },
    ],
  },
];

export function getFactionById(id: FactionId | null | undefined): FactionDef | undefined {
  if (!id) return undefined;
  return FACTIONS.find((f) => f.id === id);
}

export function getStoryChapterById(id: string | null | undefined): StoryChapterDef | undefined {
  if (!id) return undefined;
  return STORY_CHAPTERS.find((c) => c.id === id);
}

export function getFactionChapters(faction: FactionId): StoryChapterDef[] {
  return STORY_CHAPTERS.filter((c) => c.faction === faction);
}

export function getSideChapters(): StoryChapterDef[] {
  return STORY_CHAPTERS.filter((c) => c.faction === 'side');
}

export function isStoryChapterUnlocked(
  player: PlayerState,
  chapter: StoryChapterDef
): boolean {
  if (player.level < chapter.minLevel) return false;
  if (
    chapter.requireChapterId &&
    !player.completedStoryChapters?.includes(chapter.requireChapterId)
  ) {
    return false;
  }
  return true;
}
