import { CompanionDef, FusionSkillDef, PlayerState } from '../types';

export const COMPANIONS: CompanionDef[] = [
  {
    id: 'xiao_wu',
    name: '小舞',
    title: '柔骨魅兔',
    martialSoulId: 'rougutu',
    martialSoulName: '柔骨兔',
    soulType: '敏攻系',
    color: '#f472b6',
    assetKind: 'hero',
    assetId: 'jade_girl',
    unlockDesc: '完成武魂觉醒后自动同行',
    earlyRecruitCost: 0,
    passiveDesc: '暴击率 +6%',
    passiveBonus: { crit: 0.06 },
    baseStats: { hp: 82, atk: 14, def: 7, spd: 17, crit: 0.14 },
    growthPerLevel: { hp: 12, atk: 2.6, def: 1.3, spd: 2.0 },
    basicAttackName: '柔骨连踢',
    skill: {
      name: '腰弓爆杀',
      description: '二段穿刺飞踢，造成高额敏攻连击伤害。',
      vfxType: 'pierce',
      powerMultiplier: 0.85,
      hitCount: 2,
      effectType: 'multi_hit',
      effectChance: 0,
      effectValue: 0,
      effectTurns: 0,
    },
  },
  {
    id: 'yu_xiaogang',
    name: '玉小刚',
    title: '黄金铁三角',
    martialSoulId: 'landianbawanglong',
    martialSoulName: '罗三炮',
    soulType: '辅助系',
    color: '#fde047',
    assetKind: 'npc',
    assetId: 'npc_master_yu',
    unlockDesc: '完成武魂觉醒后自动同行',
    earlyRecruitCost: 0,
    passiveDesc: '每回合回复 6 MP · 防御 +8%',
    passiveBonus: { mpRegen: 6, defPct: 0.08 },
    baseStats: { hp: 96, atk: 11, def: 10, spd: 12, crit: 0.06 },
    growthPerLevel: { hp: 14, atk: 2.0, def: 1.9, spd: 1.2 },
    basicAttackName: '放屁如烟',
    skill: {
      name: '罗三炮护佑',
      description: '治愈主角与存活队友并凝结护盾守护全队。',
      vfxType: 'light',
      powerMultiplier: 0,
      effectType: 'heal',
      effectChance: 1,
      effectValue: 0.16,
      effectTurns: 2,
      isSupport: true,
    },
  },
  {
    id: 'dai_mubai',
    name: '戴沐白',
    title: '邪眸白虎',
    martialSoulId: 'xiemoubaihu',
    martialSoulName: '邪眸白虎',
    soulType: '强攻系',
    color: '#f8fafc',
    assetKind: 'hero',
    assetId: 'flame_boy',
    unlockDesc: 'Lv.10 或拥有第 1 魂环自动解锁',
    earlyRecruitCost: 80,
    passiveDesc: '攻击 +10% · 生命 +6%',
    passiveBonus: { atkPct: 0.1, hpPct: 0.06 },
    baseStats: { hp: 108, atk: 17, def: 11, spd: 14, crit: 0.12 },
    growthPerLevel: { hp: 16, atk: 3.1, def: 2.0, spd: 1.5 },
    basicAttackName: '白虎烈爪',
    skill: {
      name: '白虎烈光波',
      description: '强攻斩击爆发重创目标，并赋予主角一层白虎护盾。',
      vfxType: 'slash',
      powerMultiplier: 1.68,
      effectType: 'shield',
      effectChance: 1,
      effectValue: 0.1,
      effectTurns: 2,
    },
  },
  {
    id: 'zhu_zhuqing',
    name: '朱竹清',
    title: '幽冥灵猫',
    martialSoulId: 'youminglingmao',
    martialSoulName: '幽冥灵猫',
    soulType: '敏攻系',
    color: '#c084fc',
    assetKind: 'hero',
    assetId: 'silver_girl',
    unlockDesc: 'Lv.10 或击败萧尘宇自动解锁',
    earlyRecruitCost: 80,
    passiveDesc: '暴击率 +8% · 攻击 +5%',
    passiveBonus: { crit: 0.08, atkPct: 0.05 },
    baseStats: { hp: 80, atk: 16, def: 7, spd: 19, crit: 0.2 },
    growthPerLevel: { hp: 11, atk: 2.9, def: 1.2, spd: 2.2 },
    basicAttackName: '暗影突袭',
    skill: {
      name: '幽冥百爪',
      description: '三连暗影疾爪撕裂敌阵，极易触发暴击。',
      vfxType: 'shadow',
      powerMultiplier: 0.62,
      hitCount: 3,
      effectType: 'multi_hit',
      effectChance: 0,
      effectValue: 0,
      effectTurns: 0,
    },
  },
  {
    id: 'dugu_bo',
    name: '独孤博',
    title: '毒斗罗',
    martialSoulId: 'bilinshehuang',
    martialSoulName: '碧磷蛇皇',
    soulType: '控制系',
    color: '#4ade80',
    assetKind: 'npc',
    assetId: 'npc_dugubo',
    unlockDesc: 'Lv.25 或完成冰火两仪眼试炼解锁',
    earlyRecruitCost: 200,
    passiveDesc: '生命 +10% · 每回合回复 5 MP',
    passiveBonus: { hpPct: 0.1, mpRegen: 5 },
    baseStats: { hp: 102, atk: 16, def: 10, spd: 15, crit: 0.11 },
    growthPerLevel: { hp: 15, atk: 2.9, def: 1.8, spd: 1.6 },
    basicAttackName: '碧磷毒牙',
    skill: {
      name: '碧磷毒阵',
      description: '释放剧毒蛇雾，85% 概率使敌方中毒 3 回合。',
      vfxType: 'poison',
      powerMultiplier: 1.38,
      effectType: 'poison',
      effectChance: 0.85,
      effectValue: 0.42,
      effectTurns: 3,
    },
  },
  {
    id: 'hu_liena',
    name: '胡列娜',
    title: '黄金一代',
    martialSoulId: 'yaomeihu',
    martialSoulName: '九尾妖狐',
    soulType: '控制系',
    color: '#fb7185',
    assetKind: 'npc',
    assetId: 'npc_huliena',
    unlockDesc: 'Lv.30 或击败胡列娜自动解锁',
    earlyRecruitCost: 240,
    passiveDesc: '攻击 +8% · 暴击率 +6%',
    passiveBonus: { atkPct: 0.08, crit: 0.06 },
    baseStats: { hp: 96, atk: 17, def: 9, spd: 17, crit: 0.15 },
    growthPerLevel: { hp: 14, atk: 3.0, def: 1.6, spd: 1.9 },
    basicAttackName: '狐火袭',
    skill: {
      name: '狐魅倾城',
      description: '妖狐幻火魅惑敌方，65% 概率定身 1 回合并附带灼烧。',
      vfxType: 'fire',
      powerMultiplier: 1.42,
      effectType: 'bind',
      effectChance: 0.65,
      effectValue: 0.36,
      effectTurns: 1,
    },
  },
  {
    id: 'tang_san',
    name: '唐三',
    title: '千手修罗',
    martialSoulId: 'lanyincao',
    martialSoulName: '蓝银皇',
    soulType: '控制系',
    color: '#38bdf8',
    assetKind: 'hero',
    assetId: 'swordsman',
    unlockDesc: 'Lv.15 或从诺丁学院毕业自动解锁',
    earlyRecruitCost: 120,
    passiveDesc: '攻击 +8% · 防御 +8% · 暴击 +4%',
    passiveBonus: { atkPct: 0.08, defPct: 0.08, crit: 0.04 },
    baseStats: { hp: 102, atk: 16, def: 10, spd: 16, crit: 0.14 },
    growthPerLevel: { hp: 15, atk: 3.0, def: 1.9, spd: 1.8 },
    basicAttackName: '鬼影缠绕',
    skill: {
      name: '蓝银霸王枪',
      description: '凝聚蓝银皇锋芒穿刺敌阵，70% 概率定身并附带剧毒。',
      vfxType: 'vine',
      powerMultiplier: 1.56,
      effectType: 'bind',
      effectChance: 0.7,
      effectValue: 0.35,
      effectTurns: 1,
    },
  },
  {
    id: 'ao_sika',
    name: '奥斯卡',
    title: '食神斗罗',
    martialSoulId: 'xiangchang',
    martialSoulName: '食神香肠',
    soulType: '辅助系',
    color: '#fb923c',
    assetKind: 'npc',
    assetId: 'npc_liulong',
    unlockDesc: 'Lv.16 或抵达索托城自动解锁',
    earlyRecruitCost: 130,
    passiveDesc: '生命 +12% · 每回合回复 10 MP',
    passiveBonus: { hpPct: 0.12, mpRegen: 10 },
    baseStats: { hp: 98, atk: 12, def: 10, spd: 14, crit: 0.07 },
    growthPerLevel: { hp: 14, atk: 2.1, def: 1.8, spd: 1.5 },
    basicAttackName: '热肠飞掷',
    skill: {
      name: '恢复大香肠·解毒',
      description: '全队回复 22% 生命并凝结护盾，同时驱散主角中毒与灼烧！',
      vfxType: 'light',
      powerMultiplier: 0,
      effectType: 'heal',
      effectChance: 1,
      effectValue: 0.22,
      effectTurns: 2,
      isSupport: true,
      purify: true,
    },
  },
  {
    id: 'ning_rongrong',
    name: '宁荣荣',
    title: '九宝琉璃',
    martialSoulId: 'qibaoliulita',
    martialSoulName: '九宝琉璃塔',
    soulType: '辅助系',
    color: '#fbbf24',
    assetKind: 'hero',
    assetId: 'jade_girl',
    unlockDesc: 'Lv.18 或抵达索托城自动解锁',
    earlyRecruitCost: 150,
    passiveDesc: '攻击 +12% · 防御 +10% · 每回合 +8 MP',
    passiveBonus: { atkPct: 0.12, defPct: 0.1, mpRegen: 8 },
    baseStats: { hp: 94, atk: 13, def: 10, spd: 15, crit: 0.08 },
    growthPerLevel: { hp: 13, atk: 2.2, def: 1.8, spd: 1.6 },
    basicAttackName: '琉璃玄光',
    skill: {
      name: '九宝有名·神光增幅',
      description: '七彩神光笼罩全队，回复 20% 生命并赋予稳固护盾！',
      vfxType: 'light',
      powerMultiplier: 0,
      effectType: 'heal',
      effectChance: 1,
      effectValue: 0.2,
      effectTurns: 3,
      isSupport: true,
    },
  },
  {
    id: 'ma_hongjun',
    name: '马红俊',
    title: '邪火凤凰',
    martialSoulId: 'xiehuofenghuang',
    martialSoulName: '邪火凤凰',
    soulType: '强攻系',
    color: '#f97316',
    assetKind: 'hero',
    assetId: 'flame_boy',
    unlockDesc: 'Lv.20 或击败赵无极自动解锁',
    earlyRecruitCost: 160,
    passiveDesc: '攻击 +13% · 暴击率 +6%',
    passiveBonus: { atkPct: 0.13, crit: 0.06 },
    baseStats: { hp: 104, atk: 18, def: 9, spd: 15, crit: 0.13 },
    growthPerLevel: { hp: 15, atk: 3.3, def: 1.6, spd: 1.6 },
    basicAttackName: '凤翼天翔',
    skill: {
      name: '凤凰啸天击',
      description: '喷吐烈焰邪火猛烈轰击，85% 概率使敌方灼烧 3 回合。',
      vfxType: 'fire',
      powerMultiplier: 1.62,
      effectType: 'burn',
      effectChance: 0.85,
      effectValue: 0.44,
      effectTurns: 3,
    },
  },
  {
    id: 'zhao_wuji',
    name: '赵无极',
    title: '不动明王',
    martialSoulId: 'panlonggun',
    martialSoulName: '大力金刚熊',
    soulType: '强攻系',
    color: '#eab308',
    assetKind: 'npc',
    assetId: 'npc_zhao',
    unlockDesc: 'Lv.25 或击败赵无极自动解锁',
    earlyRecruitCost: 220,
    passiveDesc: '生命 +18% · 防御 +15%',
    passiveBonus: { hpPct: 0.18, defPct: 0.15 },
    baseStats: { hp: 124, atk: 17, def: 14, spd: 11, crit: 0.1 },
    growthPerLevel: { hp: 19, atk: 3.0, def: 2.5, spd: 1.1 },
    basicAttackName: '金刚铁拳',
    skill: {
      name: '大力金刚掌',
      description: '势大力沉的重击破阵，并赋予主角 18% 最大生命金刚护盾。',
      vfxType: 'hammer',
      powerMultiplier: 1.72,
      effectType: 'shield',
      effectChance: 1,
      effectValue: 0.18,
      effectTurns: 2,
    },
  },
  {
    id: 'flender',
    name: '弗兰德',
    title: '史莱克院长',
    martialSoulId: 'xingchenluopan',
    martialSoulName: '四眼猫鹰',
    soulType: '敏攻系',
    color: '#38bdf8',
    assetKind: 'npc',
    assetId: 'npc_flender',
    unlockDesc: 'Lv.32 或赢得索托大斗魂场胜利解锁',
    earlyRecruitCost: 260,
    passiveDesc: '攻击 +10% · 暴击率 +10%',
    passiveBonus: { atkPct: 0.1, crit: 0.1 },
    baseStats: { hp: 96, atk: 18, def: 10, spd: 20, crit: 0.18 },
    growthPerLevel: { hp: 14, atk: 3.2, def: 1.7, spd: 2.2 },
    basicAttackName: '猫鹰利爪',
    skill: {
      name: '猫鹰裂空三斩',
      description: '凌空疾掠连斩 3 段，穿透防线并造成高频暴击压制！',
      vfxType: 'slash',
      powerMultiplier: 0.68,
      hitCount: 3,
      effectType: 'multi_hit',
      effectChance: 0,
      effectValue: 0,
      effectTurns: 0,
    },
  },
  {
    id: 'feng_xiaotian',
    name: '风笑天',
    title: '神风队长',
    martialSoulId: 'xuanshuangren',
    martialSoulName: '疾风魔狼',
    soulType: '敏攻系',
    color: '#67e8f9',
    assetKind: 'npc',
    assetId: 'npc_lingfeng',
    unlockDesc: 'Lv.45 或赢下 2 场全大陆精英赛解锁',
    earlyRecruitCost: 340,
    passiveDesc: '攻击 +8% · 暴击率 +12%',
    passiveBonus: { atkPct: 0.08, crit: 0.12 },
    baseStats: { hp: 100, atk: 19, def: 9, spd: 22, crit: 0.2 },
    growthPerLevel: { hp: 14, atk: 3.4, def: 1.6, spd: 2.4 },
    basicAttackName: '疾风爪刃',
    skill: {
      name: '疾风魔狼三十六连斩',
      description: '自创极速连击魂技，4 段风暴斩击疯狂积攒融合能量！',
      vfxType: 'pierce',
      powerMultiplier: 0.56,
      hitCount: 4,
      effectType: 'multi_hit',
      effectChance: 0,
      effectValue: 0,
      effectTurns: 0,
    },
  },
  {
    id: 'bo_saixi',
    name: '波赛西',
    title: '海神大供奉',
    martialSoulId: 'haitang',
    martialSoulName: '海神',
    soulType: '辅助系',
    color: '#60a5fa',
    assetKind: 'npc',
    assetId: 'npc_bosaixi',
    unlockDesc: 'Lv.60 或抵达海神岛/击败波赛西解锁',
    earlyRecruitCost: 560,
    passiveDesc: '生命 +15% · 攻击 +12% · 每回合 +10 MP',
    passiveBonus: { hpPct: 0.15, atkPct: 0.12, mpRegen: 10 },
    baseStats: { hp: 118, atk: 19, def: 13, spd: 18, crit: 0.14 },
    growthPerLevel: { hp: 17, atk: 3.3, def: 2.2, spd: 1.9 },
    basicAttackName: '海神澜光',
    skill: {
      name: '海神潮汐圣佑',
      description: '绝世斗罗海洋神光护佑全队，回复 26% 生命并驱散主角毒灼！',
      vfxType: 'light',
      powerMultiplier: 0,
      effectType: 'heal',
      effectChance: 1,
      effectValue: 0.26,
      effectTurns: 3,
      isSupport: true,
      purify: true,
    },
  },
];

export const FUSION_SKILLS: FusionSkillDef[] = [
  {
    id: 'fusion_youming_baihu',
    name: '幽冥白虎',
    subtitle: '戴沐白 × 朱竹清 · 皇室双兽合体',
    description: '两段毁灭暗影利刃，无视 35% 防御并赋予主角 20% 生命护盾。',
    accentColor: '#e2e8f0',
    vfxPrimary: 'shadow',
    vfxSecondary: 'slash',
    powerMultiplier: 1.55,
    hitCount: 2,
    armorPen: 0.35,
    bonusCrit: 0.18,
    shieldPct: 0.2,
  },
  {
    id: 'fusion_golden_dragon',
    name: '黄金圣龙·三位一体',
    subtitle: '玉小刚 × 小队共鸣 · 圣龙降世',
    description: '神圣龙威重击，70% 概率定身敌方，并恢复全队 25% 生命与 25 MP。',
    accentColor: '#fde047',
    vfxPrimary: 'light',
    vfxSecondary: 'hammer',
    powerMultiplier: 2.75,
    healPct: 0.25,
    mpRestore: 25,
    statusEffect: { type: 'bind', turns: 1, chance: 0.7, valueMult: 0 },
  },
  {
    id: 'fusion_yaomei',
    name: '妖魅·红月迷域',
    subtitle: '胡列娜 × 锋锐同伴 · 红月领域',
    description: '红月幻域笼罩全场，必然定身敌方并施加 3 回合烈焰灼烧。',
    accentColor: '#f43f5e',
    vfxPrimary: 'fire',
    vfxSecondary: 'shadow',
    powerMultiplier: 2.85,
    statusEffect: { type: 'bind', turns: 1, chance: 1.0, valueMult: 0 },
  },
  {
    id: 'fusion_bilin_domain',
    name: '碧磷修罗阵',
    subtitle: '独孤博 × 控制共鸣 · 万毒引爆',
    description: '剧毒蔓阵侵蚀敌方并引爆目标已有毒素/灼烧，造成额外爆伤。',
    accentColor: '#4ade80',
    vfxPrimary: 'poison',
    vfxSecondary: 'vine',
    powerMultiplier: 2.7,
    statusEffect: { type: 'poison', turns: 3, chance: 1.0, valueMult: 0.45 },
    detonateDot: true,
  },
  {
    id: 'fusion_rougu_double',
    name: '柔骨无双·双影爆杀',
    subtitle: '小舞 × 强攻连携 · 四段绝杀',
    description: '四连瞬移腰弓绝杀，暴击率 +25%，并有 55% 概率震慑定身敌方。',
    accentColor: '#f472b6',
    vfxPrimary: 'pierce',
    vfxSecondary: 'slash',
    powerMultiplier: 0.74,
    hitCount: 4,
    bonusCrit: 0.25,
    statusEffect: { type: 'bind', turns: 1, chance: 0.55, valueMult: 0 },
  },
  {
    id: 'fusion_shrek_trinity',
    name: '昊天蓝银·史莱克破晓',
    subtitle: '唐三 × 史莱克战友 · 双生绝世合击',
    description: '蓝银缠绕与昊天重锋交汇，两段无视 40% 防御并必然定身敌方，回血 22%！',
    accentColor: '#38bdf8',
    vfxPrimary: 'vine',
    vfxSecondary: 'hammer',
    powerMultiplier: 1.65,
    hitCount: 2,
    armorPen: 0.4,
    bonusCrit: 0.22,
    healPct: 0.22,
    statusEffect: { type: 'bind', turns: 1, chance: 1.0, valueMult: 0 },
  },
  {
    id: 'fusion_nine_treasure_flame',
    name: '九宝炽凤·神光焚天',
    subtitle: '宁荣荣/奥斯卡 × 强攻核心 · 极致增幅',
    description: '九宝神光加持烈焰暴走，无视 30% 防御并赋予 26% 护盾与 +30 MP！',
    accentColor: '#fbbf24',
    vfxPrimary: 'fire',
    vfxSecondary: 'light',
    powerMultiplier: 2.95,
    armorPen: 0.3,
    bonusCrit: 0.2,
    shieldPct: 0.26,
    mpRestore: 30,
    statusEffect: { type: 'burn', turns: 3, chance: 0.9, valueMult: 0.45 },
  },
  {
    id: 'fusion_sea_god_judgment',
    name: '海神怒涛·无尽裁决',
    subtitle: '波赛西 × 随行伙伴 · 绝世神威裁决',
    description: '引动大海无尽神威，三段毁灭冲击无视 45% 防御，全队回血 28% 并展开 24% 护盾！',
    accentColor: '#60a5fa',
    vfxPrimary: 'light',
    vfxSecondary: 'pierce',
    powerMultiplier: 1.25,
    hitCount: 3,
    armorPen: 0.45,
    bonusCrit: 0.22,
    healPct: 0.28,
    shieldPct: 0.24,
    mpRestore: 25,
  },
  {
    id: 'fusion_squad_unity',
    name: '魂师合击·星斗破晓',
    subtitle: '主角 × 随行伙伴 · 默契合击',
    description: '全队魂力交汇斩出破晓一击，恢复主角 18% 生命与 15 MP。',
    accentColor: '#38bdf8',
    vfxPrimary: 'light',
    vfxSecondary: 'slash',
    powerMultiplier: 2.55,
    healPct: 0.18,
    mpRestore: 15,
  },
];

export function getCompanionById(id: string | null | undefined): CompanionDef | undefined {
  if (!id) return undefined;
  return COMPANIONS.find((c) => c.id === id);
}

export function getFusionSkillById(id: string): FusionSkillDef {
  return FUSION_SKILLS.find((f) => f.id === id) ?? FUSION_SKILLS[FUSION_SKILLS.length - 1];
}

export function isCompanionNaturallyUnlocked(player: PlayerState, compId: string): boolean {
  switch (compId) {
    case 'xiao_wu':
    case 'yu_xiaogang':
      return player.awakened;
    case 'dai_mubai':
      return player.awakened && (player.level >= 10 || player.rings.length >= 1);
    case 'zhu_zhuqing':
      return player.awakened && (player.level >= 10 || player.story.duelWon);
    case 'dugu_bo':
      return player.awakened && (player.level >= 25 || player.story.iceFireRefined);
    case 'hu_liena':
      return player.awakened && (player.level >= 30 || player.story.goldenGenDefeated);
    case 'tang_san':
      return player.awakened && (player.level >= 15 || player.story.graduated);
    case 'ao_sika':
      return (
        player.awakened &&
        (player.level >= 16 || player.unlockedMaps.includes('soto_city'))
      );
    case 'ning_rongrong':
      return (
        player.awakened &&
        (player.level >= 18 || player.unlockedMaps.includes('soto_city'))
      );
    case 'ma_hongjun':
      return player.awakened && (player.level >= 20 || player.story.zhaoDefeated);
    case 'zhao_wuji':
      return player.awakened && (player.level >= 25 || player.story.zhaoDefeated);
    case 'flender':
      return player.awakened && (player.level >= 32 || player.story.sotoArenaWon);
    case 'feng_xiaotian':
      return (
        player.awakened &&
        (player.level >= 45 || (player.tournamentWins?.length ?? 0) >= 2)
      );
    case 'bo_saixi':
      return (
        player.awakened &&
        (player.level >= 60 ||
          player.story.bosaixiDefeated ||
          player.unlockedMaps.includes('sea_god_island'))
      );
    default:
      return false;
  }
}

export function syncUnlockedCompanions(player: PlayerState): string[] {
  if (!Array.isArray(player.unlockedCompanions)) {
    player.unlockedCompanions = [];
  }
  if (!Array.isArray(player.partyCompanionIds)) {
    player.partyCompanionIds = [];
  }

  const newlyUnlocked: string[] = [];
  for (const comp of COMPANIONS) {
    if (
      !player.unlockedCompanions.includes(comp.id) &&
      isCompanionNaturallyUnlocked(player, comp.id)
    ) {
      player.unlockedCompanions.push(comp.id);
      newlyUnlocked.push(comp.name);
    }
  }

  // Keep only valid, unlocked, unique IDs (max 2)
  player.partyCompanionIds = player.partyCompanionIds
    .filter((id, idx, arr) => {
      return (
        Boolean(getCompanionById(id)) &&
        player.unlockedCompanions.includes(id) &&
        arr.indexOf(id) === idx
      );
    })
    .slice(0, 2);

  if (player.awakened && player.partyCompanionIds.length === 0 && player.unlockedCompanions.length > 0) {
    const preferredOrder = ['xiao_wu', 'yu_xiaogang', 'dai_mubai', 'zhu_zhuqing', 'dugu_bo', 'hu_liena'];
    for (const id of preferredOrder) {
      if (player.unlockedCompanions.includes(id) && player.partyCompanionIds.length < 2) {
        player.partyCompanionIds.push(id);
      }
    }
  }

  return newlyUnlocked;
}

export function getCompanionScaledStats(
  comp: CompanionDef,
  player: PlayerState
): { hp: number; atk: number; defStat: number; spd: number; crit: number } {
  const lvSteps = Math.max(0, player.level - 1);
  const ringCount = player.rings.length;
  const hp = Math.round(comp.baseStats.hp + lvSteps * comp.growthPerLevel.hp + ringCount * 24);
  const atk = Math.round(comp.baseStats.atk + lvSteps * comp.growthPerLevel.atk + ringCount * 5);
  const defStat = Math.round(comp.baseStats.def + lvSteps * comp.growthPerLevel.def + ringCount * 3);
  const spd = Math.round(comp.baseStats.spd + lvSteps * comp.growthPerLevel.spd + ringCount * 1.5);
  const crit = Math.min(0.65, comp.baseStats.crit + ringCount * 0.015);
  return { hp, atk, defStat, spd, crit };
}

export function getConfiguredPartyIds(player: PlayerState): string[] {
  const validPreset = (player.partyCompanionIds ?? [])
    .filter((id) => Boolean(getCompanionById(id)))
    .slice(0, 2);
  if (validPreset.length > 0) return validPreset;
  return (player.unlockedCompanions ?? [])
    .filter((id) => Boolean(getCompanionById(id)))
    .slice(0, 2);
}

export function getPartyPassiveTotals(player: PlayerState): {
  hpPct: number;
  atkPct: number;
  defPct: number;
  crit: number;
  mpRegen: number;
} {
  let hpPct = 0;
  let atkPct = 0;
  let defPct = 0;
  let crit = 0;
  let mpRegen = 0;

  // In solo mode (partyEnabled === false), squad passives stay inactive for balanced solo play
  if (!player.partyEnabled) {
    return { hpPct, atkPct, defPct, crit, mpRegen };
  }

  for (const id of player.partyCompanionIds ?? []) {
    const comp = getCompanionById(id);
    if (!comp) continue;
    hpPct += comp.passiveBonus.hpPct ?? 0;
    atkPct += comp.passiveBonus.atkPct ?? 0;
    defPct += comp.passiveBonus.defPct ?? 0;
    crit += comp.passiveBonus.crit ?? 0;
    mpRegen += comp.passiveBonus.mpRegen ?? 0;
  }

  return { hpPct, atkPct, defPct, crit, mpRegen };
}

export function resolveActiveFusionSkill(
  player: PlayerState,
  aliveCompanionIds?: string[]
): { def: FusionSkillDef; partnerIds: string[] } | null {
  const pool = (aliveCompanionIds ?? player.partyCompanionIds ?? []).filter((id) =>
    Boolean(getCompanionById(id))
  );
  if (pool.length === 0) return null;

  const has = (id: string) => pool.includes(id);
  const soulId = player.martialSoulId;

  // 1. 幽冥白虎
  if (has('dai_mubai') && has('zhu_zhuqing')) {
    return {
      def: getFusionSkillById('fusion_youming_baihu'),
      partnerIds: ['dai_mubai', 'zhu_zhuqing'],
    };
  }
  if (soulId === 'xiemoubaihu' && has('zhu_zhuqing')) {
    return {
      def: getFusionSkillById('fusion_youming_baihu'),
      partnerIds: ['player', 'zhu_zhuqing'],
    };
  }
  if (soulId === 'youminglingmao' && has('dai_mubai')) {
    return {
      def: getFusionSkillById('fusion_youming_baihu'),
      partnerIds: ['player', 'dai_mubai'],
    };
  }

  // 2. 黄金圣龙·三位一体
  if (has('yu_xiaogang') && (pool.length >= 2 || soulId === 'landianbawanglong')) {
    const second = pool.find((id) => id !== 'yu_xiaogang');
    return {
      def: getFusionSkillById('fusion_golden_dragon'),
      partnerIds: soulId === 'landianbawanglong' ? ['player', 'yu_xiaogang'] : ['yu_xiaogang', second ?? 'player'],
    };
  }

  // 3. 妖魅·红月迷域
  if (
    has('hu_liena') &&
    (pool.length >= 2 ||
      soulId === 'yaomeihu' ||
      soulId === 'qishajian' ||
      soulId === 'tiejian' ||
      soulId === 'pojunqiang')
  ) {
    const second = pool.find((id) => id !== 'hu_liena');
    return {
      def: getFusionSkillById('fusion_yaomei'),
      partnerIds: second ? ['hu_liena', second] : ['player', 'hu_liena'],
    };
  }

  // 4. 碧磷修罗阵
  if (
    has('dugu_bo') &&
    (has('zhu_zhuqing') ||
      has('xiao_wu') ||
      soulId === 'lanyincao' ||
      soulId === 'bilinshehuang' ||
      soulId === 'xingchenluopan')
  ) {
    const second = has('zhu_zhuqing') ? 'zhu_zhuqing' : has('xiao_wu') ? 'xiao_wu' : null;
    return {
      def: getFusionSkillById('fusion_bilin_domain'),
      partnerIds: second ? ['dugu_bo', second] : ['player', 'dugu_bo'],
    };
  }

  // 5. 海神怒涛·无尽裁决 (波赛西)
  if (has('bo_saixi')) {
    const second = pool.find((id) => id !== 'bo_saixi');
    return {
      def: getFusionSkillById('fusion_sea_god_judgment'),
      partnerIds: second ? ['bo_saixi', second] : ['player', 'bo_saixi'],
    };
  }

  // 6. 昊天蓝银·史莱克破晓 (唐三)
  if (
    has('tang_san') &&
    (has('xiao_wu') ||
      has('dai_mubai') ||
      has('ma_hongjun') ||
      has('ning_rongrong') ||
      has('ao_sika') ||
      soulId === 'lanyincao' ||
      soulId === 'haotianchui')
  ) {
    const second = pool.find((id) => id !== 'tang_san');
    return {
      def: getFusionSkillById('fusion_shrek_trinity'),
      partnerIds: second ? ['tang_san', second] : ['player', 'tang_san'],
    };
  }

  // 7. 九宝炽凤·神光焚天 (宁荣荣 / 奥斯卡 + 强攻/敏攻)
  if (
    (has('ning_rongrong') || has('ao_sika')) &&
    (has('ma_hongjun') || has('zhao_wuji') || has('flender'))
  ) {
    const sup = has('ning_rongrong') ? 'ning_rongrong' : 'ao_sika';
    const dps = has('ma_hongjun') ? 'ma_hongjun' : has('zhao_wuji') ? 'zhao_wuji' : 'flender';
    return {
      def: getFusionSkillById('fusion_nine_treasure_flame'),
      partnerIds: [sup, dps],
    };
  }

  // 8. 柔骨无双·双影爆杀
  if (
    has('xiao_wu') &&
    (has('dai_mubai') ||
      soulId === 'lanyincao' ||
      soulId === 'haotianchui' ||
      soulId === 'rougutu' ||
      soulId === 'tiejian' ||
      soulId === 'xuanshuangren' ||
      soulId === 'xiemoubaihu')
  ) {
    return {
      def: getFusionSkillById('fusion_rougu_double'),
      partnerIds: has('dai_mubai') ? ['xiao_wu', 'dai_mubai'] : ['player', 'xiao_wu'],
    };
  }

  // 6. Universal fallback
  return {
    def: getFusionSkillById('fusion_squad_unity'),
    partnerIds: ['player', pool[0]],
  };
}
