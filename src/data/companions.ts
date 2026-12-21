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

  // 5. 柔骨无双·双影爆杀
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
