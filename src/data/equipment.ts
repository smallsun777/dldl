import { GearAffix, GearDef, GearSetId, GearSlot, OwnedGear, PlayerState, Rarity } from '../types';

export interface GearSetDef {
  id: GearSetId;
  name: string;
  accentColor: string;
  twoPieceDesc: string;
  threePieceDesc: string;
}

export const GEAR_SETS: GearSetDef[] = [
  {
    id: 'set_swift',
    name: '追风影刃',
    accentColor: '#38bdf8',
    twoPieceDesc: '2件：速度 +18，暴击 +5%',
    threePieceDesc: '3件：战斗中额外速度 +15%，抢先出手伤害 +15%',
  },
  {
    id: 'set_breaker',
    name: '裂天破阵',
    accentColor: '#f59e0b',
    twoPieceDesc: '2件：攻击 +10%',
    threePieceDesc: '3件：破盾/破招伤害 +35%，无视目标 12% 防御',
  },
  {
    id: 'set_venom',
    name: '碧磷蚀骨',
    accentColor: '#22c55e',
    twoPieceDesc: '2件：生命 +12%',
    threePieceDesc: '3件：中毒/灼烧与联动伤害 +40%，防御额外回血 10%',
  },
];

export function getGearSetDef(id: GearSetId | undefined): GearSetDef | undefined {
  if (!id) return undefined;
  return GEAR_SETS.find((s) => s.id === id);
}

export interface GearSetSummary {
  counts: Record<GearSetId, number>;
  activeTwo: GearSetId[];
  activeThree: GearSetId[];
  badges: Array<{ def: GearSetDef; count: number; tier: 2 | 3 }>;
}

export function getActiveGearSetSummary(player: PlayerState): GearSetSummary {
  const counts: Record<GearSetId, number> = {
    set_swift: 0,
    set_breaker: 0,
    set_venom: 0,
  };
  for (const gearUid of Object.values(player.equippedGear ?? {})) {
    const g = player.ownedGear?.find((item) => item.uid === gearUid);
    if (g?.setId && counts[g.setId] !== undefined) {
      counts[g.setId] += 1;
    }
  }
  const activeTwo: GearSetId[] = [];
  const activeThree: GearSetId[] = [];
  const badges: GearSetSummary['badges'] = [];
  for (const def of GEAR_SETS) {
    const c = counts[def.id];
    if (c >= 2) activeTwo.push(def.id);
    if (c >= 3) activeThree.push(def.id);
    if (c >= 2) {
      badges.push({ def, count: c, tier: c >= 3 ? 3 : 2 });
    }
  }
  return { counts, activeTwo, activeThree, badges };
}

export function getEquippedAffixBonuses(player: PlayerState) {
  let crit = 0;
  let breakDmg = 0;
  let dotDmg = 0;
  for (const gearUid of Object.values(player.equippedGear ?? {})) {
    const g = player.ownedGear?.find((item) => item.uid === gearUid);
    if (!g?.affixes) continue;
    for (const af of g.affixes) {
      if (af.key === 'crit') crit += af.value;
      else if (af.key === 'break') breakDmg += af.value;
      else if (af.key === 'dot') dotDmg += af.value;
    }
  }
  const sets = getActiveGearSetSummary(player);
  const setSwift2 = sets.activeTwo.includes('set_swift');
  const setSwift3 = sets.activeThree.includes('set_swift');
  const setBreaker2 = sets.activeTwo.includes('set_breaker');
  const setBreaker3 = sets.activeThree.includes('set_breaker');
  const setVenom2 = sets.activeTwo.includes('set_venom');
  const setVenom3 = sets.activeThree.includes('set_venom');
  if (setSwift2) crit += 0.05;
  if (setBreaker3) breakDmg += 0.35;
  if (setVenom3) dotDmg += 0.4;
  return {
    crit,
    breakDmg,
    dotDmg,
    setSwift2,
    setSwift3,
    setBreaker2,
    setBreaker3,
    setVenom2,
    setVenom3,
    sets,
  };
}

export const GEAR_DEFS: GearDef[] = [
  // Weapons
  {
    id: 'gear_iron_blade',
    name: '精铁魂导刃',
    slot: 'weapon',
    rarity: '普通',
    price: 90,
    baseAtk: 10,
    baseDef: 0,
    baseHp: 15,
    baseSpd: 2,
    baseMp: 0,
    description: '基础魂导近战兵刃，攻守稳定。',
  },
  {
    id: 'gear_silver_spear',
    name: '玄银破甲枪',
    slot: 'weapon',
    rarity: '稀有',
    price: 260,
    baseAtk: 24,
    baseDef: 2,
    baseHp: 30,
    baseSpd: 6,
    baseMp: 10,
    description: '诺丁名匠打造的二级魂导兵器，大幅强化攻击与速度。',
  },
  {
    id: 'gear_dragon_sword',
    name: '神匠·龙渊魂剑',
    slot: 'weapon',
    rarity: '顶级',
    price: 680,
    baseAtk: 48,
    baseDef: 6,
    baseHp: 60,
    baseSpd: 12,
    baseMp: 25,
    description: '铭刻四级核心法阵的顶级魂导器，威力堪比千年魂环加持！',
  },
  // Armor
  {
    id: 'gear_leather_vest',
    name: '魂兽皮甲',
    slot: 'armor',
    rarity: '普通',
    price: 85,
    baseAtk: 0,
    baseDef: 7,
    baseHp: 45,
    baseSpd: 1,
    baseMp: 0,
    description: '以百年魂兽皮革缝制的坚韧护甲。',
  },
  {
    id: 'gear_milk_armor',
    name: '玄钢奶瓶护心甲',
    slot: 'armor',
    rarity: '稀有',
    price: 250,
    baseAtk: 2,
    baseDef: 16,
    baseHp: 110,
    baseSpd: 3,
    baseMp: 25,
    description: '内置储魂核心的魂导护甲，大幅提升坦度与魂力上限。',
  },
  {
    id: 'gear_god_robe',
    name: '神匠·星斗天罡袍',
    slot: 'armor',
    rarity: '顶级',
    price: 640,
    baseAtk: 8,
    baseDef: 32,
    baseHp: 240,
    baseSpd: 8,
    baseMp: 50,
    description: '星斗稀有金属锻造的顶级战袍，攻防一体。',
  },
  // Accessories
  {
    id: 'gear_spirit_ring',
    name: '聚魂指环',
    slot: 'accessory',
    rarity: '优秀',
    price: 120,
    baseAtk: 4,
    baseDef: 2,
    baseHp: 25,
    baseSpd: 4,
    baseMp: 30,
    description: '可加快魂力凝练的实用魂导饰品。',
  },
  {
    id: 'gear_star_pendant',
    name: '星辰引魂坠',
    slot: 'accessory',
    rarity: '稀有',
    price: 300,
    baseAtk: 12,
    baseDef: 6,
    baseHp: 60,
    baseSpd: 10,
    baseMp: 55,
    description: '天斗名匠秘制的魂导吊坠，全面增幅魂师机能。',
  },
  {
    id: 'gear_twentyfour_bridge',
    name: '廿四桥明月夜',
    slot: 'accessory',
    rarity: '神话',
    price: 820,
    baseAtk: 26,
    baseDef: 14,
    baseHp: 140,
    baseSpd: 16,
    baseMp: 110,
    description: '传世奇宝级储物魂导腰带，蕴含不可思议的庞大魂力增幅！',
  },
];

export function getGearDefById(id: string): GearDef {
  return GEAR_DEFS.find((g) => g.id === id) ?? GEAR_DEFS[0];
}

export function getGearSlotLabel(slot: GearSlot): string {
  if (slot === 'weapon') return '魂导兵器';
  if (slot === 'armor') return '魂导护甲';
  return '魂导饰品';
}

export function createOwnedGear(defId: string, enhanceLevel = 0): OwnedGear {
  const def = getGearDefById(defId);
  return {
    uid: `gear_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    defId: def.id,
    name: def.name,
    slot: def.slot,
    rarity: def.rarity,
    enhanceLevel,
    baseAtk: def.baseAtk,
    baseDef: def.baseDef,
    baseHp: def.baseHp,
    baseSpd: def.baseSpd,
    baseMp: def.baseMp,
  };
}

export function getGearEffectiveStats(gear: OwnedGear) {
  const mult = 1 + gear.enhanceLevel * 0.16;
  let atk = Math.round(gear.baseAtk * mult);
  let def = Math.round(gear.baseDef * mult);
  let hp = Math.round(gear.baseHp * mult);
  let spd = Math.round(gear.baseSpd * mult);
  let mp = Math.round(gear.baseMp * mult);
  if (gear.affixes) {
    for (const af of gear.affixes) {
      if (af.key === 'atk') atk += af.value;
      else if (af.key === 'def') def += af.value;
      else if (af.key === 'hp') hp += af.value;
      else if (af.key === 'spd') spd += af.value;
      else if (af.key === 'mp') mp += af.value;
    }
  }
  return { atk, def, hp, spd, mp };
}

const AFFIX_POOL: Array<{
  key: GearAffix['key'];
  label: (v: number) => string;
  min: Record<'rare' | 'epic' | 'legendary', number>;
  max: Record<'rare' | 'epic' | 'legendary', number>;
  isPct?: boolean;
}> = [
  {
    key: 'atk',
    label: (v) => `攻击+${v}`,
    min: { rare: 6, epic: 12, legendary: 18 },
    max: { rare: 12, epic: 22, legendary: 34 },
  },
  {
    key: 'def',
    label: (v) => `防御+${v}`,
    min: { rare: 4, epic: 9, legendary: 14 },
    max: { rare: 9, epic: 16, legendary: 26 },
  },
  {
    key: 'hp',
    label: (v) => `生命+${v}`,
    min: { rare: 35, epic: 75, legendary: 120 },
    max: { rare: 70, epic: 135, legendary: 220 },
  },
  {
    key: 'spd',
    label: (v) => `速度+${v}`,
    min: { rare: 4, epic: 8, legendary: 12 },
    max: { rare: 8, epic: 14, legendary: 22 },
  },
  {
    key: 'mp',
    label: (v) => `魂力+${v}`,
    min: { rare: 18, epic: 32, legendary: 55 },
    max: { rare: 35, epic: 62, legendary: 95 },
  },
  {
    key: 'crit',
    label: (v) => `暴击+${Math.round(v * 100)}%`,
    min: { rare: 0.03, epic: 0.05, legendary: 0.07 },
    max: { rare: 0.05, epic: 0.08, legendary: 0.12 },
    isPct: true,
  },
  {
    key: 'break',
    label: (v) => `破盾+${Math.round(v * 100)}%`,
    min: { rare: 0.08, epic: 0.14, legendary: 0.2 },
    max: { rare: 0.14, epic: 0.22, legendary: 0.3 },
    isPct: true,
  },
  {
    key: 'dot',
    label: (v) => `毒灼+${Math.round(v * 100)}%`,
    min: { rare: 0.1, epic: 0.16, legendary: 0.22 },
    max: { rare: 0.16, epic: 0.25, legendary: 0.35 },
    isPct: true,
  },
];

export function rollLootGear(
  tier: 'rare' | 'epic' | 'legendary' = 'epic',
  forcedSetId?: GearSetId,
  rng: () => number = Math.random
): OwnedGear {
  const pool =
    tier === 'rare'
      ? GEAR_DEFS.filter((g) => g.rarity === '稀有' || g.rarity === '优秀')
      : tier === 'epic'
      ? GEAR_DEFS.filter((g) => g.rarity === '稀有' || g.rarity === '顶级')
      : GEAR_DEFS.filter((g) => g.rarity === '顶级' || g.rarity === '神话');
  const baseDef = pool[Math.floor(rng() * pool.length)] ?? GEAR_DEFS[0];
  const setId: GearSetId =
    forcedSetId ?? GEAR_SETS[Math.floor(rng() * GEAR_SETS.length)].id;
  const setDef = getGearSetDef(setId)!;
  const affixCount = tier === 'rare' ? 1 : tier === 'epic' ? 2 : 3;
  const available = [...AFFIX_POOL];
  const affixes: GearAffix[] = [];
  for (let i = 0; i < affixCount && available.length > 0; i++) {
    const idx = Math.floor(rng() * available.length);
    const spec = available.splice(idx, 1)[0];
    const lo = spec.min[tier];
    const hi = spec.max[tier];
    const raw = lo + rng() * (hi - lo);
    const value = spec.isPct ? Math.round(raw * 100) / 100 : Math.round(raw);
    affixes.push({
      key: spec.key,
      label: spec.label(value),
      value,
    });
  }
  const rarity: Rarity =
    tier === 'rare' ? '稀有' : tier === 'epic' ? '顶级' : '神话';
  const statBonusMult = tier === 'rare' ? 1.05 : tier === 'epic' ? 1.16 : 1.3;
  return {
    uid: `loot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    defId: baseDef.id,
    name: `${setDef.name.slice(0, 2)}·${baseDef.name.replace(/^神匠·/, '')}`,
    slot: baseDef.slot,
    rarity,
    enhanceLevel: tier === 'legendary' ? 2 : tier === 'epic' ? 1 : 0,
    baseAtk: Math.round(baseDef.baseAtk * statBonusMult),
    baseDef: Math.round(baseDef.baseDef * statBonusMult),
    baseHp: Math.round(baseDef.baseHp * statBonusMult),
    baseSpd: Math.round(baseDef.baseSpd * statBonusMult),
    baseMp: Math.round(baseDef.baseMp * statBonusMult),
    affixes,
    setId,
  };
}

export function getEnhanceRate(currentLevel: number): number {
  if (currentLevel >= 9) return 0;
  if (currentLevel < 3) return 1.0;
  if (currentLevel < 6) return 0.8;
  return 0.6;
}

export function attemptEnhanceGear(
  player: PlayerState,
  gearUid: string,
  rng: () => number = Math.random
): { ok: boolean; success: boolean; message: string } {
  const gear = player.ownedGear.find((g) => g.uid === gearUid);
  if (!gear) return { ok: false, success: false, message: '未找到该魂导器。' };
  if (gear.enhanceLevel >= 9) {
    return { ok: false, success: false, message: '该魂导器已强化至最高 +9 星！' };
  }
  const stones = player.items['enhance_stone'] ?? 0;
  const costCoins = 30 + gear.enhanceLevel * 20;
  if (stones < 1) {
    return { ok: false, success: false, message: '魂导强化石不足（可在药铺或试炼塔获取）！' };
  }
  if (player.coins < costCoins) {
    return { ok: false, success: false, message: `强化需消耗 ${costCoins} 魂币！` };
  }

  player.items['enhance_stone'] -= 1;
  player.coins -= costCoins;

  const rate = getEnhanceRate(gear.enhanceLevel);
  if (rng() <= rate) {
    gear.enhanceLevel += 1;
    return {
      ok: true,
      success: true,
      message: `✨ 强化成功！【${gear.name}】升至 +${gear.enhanceLevel} 星！`,
    };
  }
  return {
    ok: true,
    success: false,
    message: `强化波动！未能升星（装备未损坏，仍保持 +${gear.enhanceLevel} 星）。`,
  };
}
