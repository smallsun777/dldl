import { getPartyPassiveTotals } from '../data/companions';
import { getEquippedAffixBonuses, getGearEffectiveStats } from '../data/equipment';
import { getMartialSoulById, getSoulEvolutionDef } from '../data/martialSouls';
import { getActiveMountDef } from '../data/mounts';
import { getFactionById } from '../data/storylines';
import { getSoulBoneById, SOUL_BONES } from '../data/soulBones';
import { rollSoulExclusiveRingSkill } from '../data/soulExclusiveSkills';
import { getSoulSkillById } from '../data/soulSkills';
import { evaluateRingLinkage } from './soulLinkage';
import {
  AllocatedStats,
  GodhoodPath,
  PendingRingDrop,
  PlayerState,
  RingColor,
  RingIndex,
  SoulBeastDef,
  SoulBoneDef,
  SoulRing,
  SoulSkill,
} from '../types';

export function getActiveMartialSoulId(player: PlayerState): string | null {
  if (player.activeSoulSlot === 2 && player.secondarySoulId) {
    return player.secondarySoulId;
  }
  return player.martialSoulId;
}

export function getActiveRings(player: PlayerState): SoulRing[] {
  if (player.activeSoulSlot === 2 && player.secondarySoulId) {
    return player.secondaryRings ?? [];
  }
  return player.rings;
}

export function expForLevel(level: number): number {
  if (level <= 50) {
    return Math.floor(35 + level * 26 + level * level * 2.1);
  }
  return Math.floor(6585 + (level - 50) * 260);
}

export function getTitleByLevel(
  level: number,
  ringCount: number,
  douluoTitle?: string,
  godhoodPath?: GodhoodPath | null
): string {
  if (level >= 100) {
    if (godhoodPath === 'sea_god') return '海神 · 百级神祇';
    if (godhoodPath === 'asura_god') return '修罗神 · 百级神祇';
    return '百级神祇';
  }
  if (level >= 91 && ringCount >= 9) {
    const clean = (douluoTitle ?? '').trim().slice(0, 4);
    if (clean) return `${clean}斗罗`;
    if (level >= 99) return '绝世斗罗';
    if (level >= 95) return '超级斗罗';
    return '封号斗罗';
  }
  if (level >= 81 && ringCount >= 8) return '魂斗罗';
  if (level >= 71 && ringCount >= 7) return '魂圣';
  if (level >= 61 && ringCount >= 6) return '魂帝';
  if (level >= 51 && ringCount >= 5) return '魂王';
  if (level >= 41 && ringCount >= 4) return '魂宗';
  if (level >= 31 && ringCount >= 3) return '魂尊';
  if (level >= 21 && ringCount >= 2) return '大魂师';
  if (level >= 11 && ringCount >= 1) return '魂师';
  return '魂士';
}

export function isAtBottleneck(player: PlayerState): boolean {
  if (!player.awakened) return false;
  return getNeededRingIndex(player) !== null;
}

export function getNeededRingIndex(player: PlayerState): RingIndex | null {
  if (!player.awakened) return null;
  for (let idx = 1; idx <= 9; idx++) {
    if (player.level >= idx * 10 && player.rings.length === idx - 1) {
      return idx as RingIndex;
    }
  }
  return null;
}

export function getNeededSecondaryRingIndex(player: PlayerState): RingIndex | null {
  if (!player.awakened || !player.secondarySoulId) return null;
  const secLen = (player.secondaryRings ?? []).length;
  const maxUnlocked = Math.min(9, Math.floor(player.level / 10));
  if (secLen < maxUnlocked) {
    return (secLen + 1) as RingIndex;
  }
  return null;
}

export function getRingLimit(ringIndex: RingIndex): number {
  const limits: Record<RingIndex, number> = {
    1: 423,
    2: 764,
    3: 1760,
    4: 5000,
    5: 12000,
    6: 25000,
    7: 50000,
    8: 80000,
    9: 100000,
  };
  return limits[ringIndex];
}

export interface MentalRealmInfo {
  name: string;
  color: string;
  nextAt: number | null;
}

export interface MentalBonuses {
  mentalPower: number;
  realm: MentalRealmInfo;
  ringLimitMult: number;
  absorbBonus: number;
  skillPowerMult: number;
  statusChanceBonus: number;
}

export function getMentalPower(player: PlayerState): number {
  const base = 20 + player.level * 5 + (player.innateLevel ?? 1) * 4;
  const spiBonus = (player.allocStats?.spi ?? 0) * 18;
  const medBonus = Math.min(240, (player.stats?.meditateCount ?? 0) * 12);
  const ringBonus =
    (player.rings?.length ?? 0) * 25 + (player.secondaryRings?.length ?? 0) * 18;
  const boneBonus = (player.ownedBones?.length ?? 0) * 20;
  const permBonus = player.permBonusMental ?? 0;
  const godBonus = player.godRingUnlocked ? 200 : 0;
  return Math.round(base + spiBonus + medBonus + ringBonus + boneBonus + permBonus + godBonus);
}

export function getMentalRealm(mentalPower: number): MentalRealmInfo {
  if (mentalPower < 120) return { name: '灵元境', color: '#94a3b8', nextAt: 120 };
  if (mentalPower < 260) return { name: '灵通境', color: '#38bdf8', nextAt: 260 };
  if (mentalPower < 480) return { name: '灵海境', color: '#818cf8', nextAt: 480 };
  if (mentalPower < 780) return { name: '灵渊境', color: '#c084fc', nextAt: 780 };
  if (mentalPower < 1150) return { name: '灵域境', color: '#facc15', nextAt: 1150 };
  return { name: '神元境', color: '#fde047', nextAt: null };
}

export function getMentalBonuses(player: PlayerState): MentalBonuses {
  const mentalPower = getMentalPower(player);
  return {
    mentalPower,
    realm: getMentalRealm(mentalPower),
    ringLimitMult: 1 + Math.min(2.2, mentalPower / 320),
    absorbBonus: Math.min(0.22, mentalPower / 1800),
    skillPowerMult: 1 + Math.min(0.28, mentalPower / 2600),
    statusChanceBonus: Math.min(0.2, mentalPower / 4000),
  };
}

export function getEffectiveRingLimit(
  player: PlayerState,
  ringIndex: RingIndex
): number {
  return Math.round(getRingLimit(ringIndex) * getMentalBonuses(player).ringLimitMult);
}

export function getRingColor(years: number): RingColor {
  if (years < 100) return 'white';
  if (years < 1000) return 'yellow';
  if (years < 10000) return 'purple';
  if (years < 100000) return 'black';
  return 'red';
}

export function getRingColorLabel(color: RingColor): string {
  if (color === 'white') return '十年·白环';
  if (color === 'yellow') return '百年·黄环';
  if (color === 'purple') return '千年·紫环';
  if (color === 'black') return '万年·黑环';
  return '十万年·红环';
}

export function getRingHexColor(color: RingColor): string {
  if (color === 'white') return '#f1f5f9';
  if (color === 'yellow') return '#facc15';
  if (color === 'purple') return '#a855f7';
  if (color === 'black') return '#94a3b8';
  return '#ef4444';
}

export function getEquippedBoneTotals(player: PlayerState) {
  let hp = 0;
  let mp = 0;
  let atk = 0;
  let def = 0;
  let spd = 0;
  let crit = 0;
  let mpRegen = 0;
  let lifesteal = 0;
  let damageMult = 1.0;

  for (const boneId of Object.values(player.equippedBones ?? {})) {
    const bone = getSoulBoneById(boneId);
    if (!bone) continue;
    hp += bone.bonusHp;
    mp += bone.bonusMp;
    atk += bone.bonusAtk;
    def += bone.bonusDef;
    spd += bone.bonusSpd;
    crit += bone.bonusCrit;
    mpRegen += bone.passiveMpRegen ?? 0;
    lifesteal += bone.passiveLifesteal ?? 0;
    damageMult += bone.passiveDamageMult ?? 0;
  }

  return { hp, mp, atk, def, spd, crit, mpRegen, lifesteal, damageMult };
}

export function getEquippedGearTotals(player: PlayerState) {
  let hp = 0;
  let mp = 0;
  let atk = 0;
  let def = 0;
  let spd = 0;

  for (const gearUid of Object.values(player.equippedGear ?? {})) {
    const gear = player.ownedGear?.find((g) => g.uid === gearUid);
    if (!gear) continue;
    const eff = getGearEffectiveStats(gear);
    hp += eff.hp;
    mp += eff.mp;
    atk += eff.atk;
    def += eff.def;
    spd += eff.spd;
  }

  return { hp, mp, atk, def, spd };
}

export function recalcStats(player: PlayerState, fullRestore = false): void {
  const soul = getMartialSoulById(player.martialSoulId);
  const bones = getEquippedBoneTotals(player);
  const gear = getEquippedGearTotals(player);
  const affix = getEquippedAffixBonuses(player);
  const party = getPartyPassiveTotals(player);
  const mount = getActiveMountDef(player);
  const faction = getFactionById(player.faction);
  const mHp = mount?.bonusHp ?? 0;
  const mAtk = mount?.bonusAtk ?? 0;
  const mDef = mount?.bonusDef ?? 0;
  const mSpd = mount?.bonusSpd ?? 0;
  const mCrit = mount?.bonusCrit ?? 0;
  const fHpPct = faction?.passiveBonus.hpPct ?? 0;
  const fAtkPct = faction?.passiveBonus.atkPct ?? 0;
  const fDefPct = faction?.passiveBonus.defPct ?? 0;
  const fCrit = faction?.passiveBonus.crit ?? 0;
  const alloc = player.allocStats ?? { str: 0, vit: 0, agi: 0, spi: 0 };
  const permHp = player.permBonusHp ?? 0;
  const permAtk = player.permBonusAtk ?? 0;

  const allocHp = alloc.str * 4 + alloc.vit * 16;
  const allocMp = alloc.spi * 10;
  const allocAtk = alloc.str * 2 + alloc.spi * 1;
  const allocDef = alloc.vit * 1;
  const allocSpd = alloc.agi * 2;
  const allocCrit = alloc.agi * 0.006;

  if (!soul) {
    player.maxHp = Math.round((90 + permHp + bones.hp + gear.hp + allocHp) * (1 + party.hpPct));
    player.maxMp = 50 + bones.mp + gear.mp + allocMp;
    player.baseAtk = Math.round((10 + permAtk + bones.atk + gear.atk + allocAtk) * (1 + party.atkPct));
    player.baseDef = Math.round((7 + bones.def + gear.def + allocDef) * (1 + party.defPct));
    player.baseSpd = 10 + bones.spd + gear.spd + allocSpd;
    player.critRate = Math.min(0.8, 0.05 + bones.crit + allocCrit + party.crit);
    player.expToNext = expForLevel(player.level);
    if (fullRestore) {
      player.hp = player.maxHp;
      player.mp = player.maxMp;
    } else {
      player.hp = Math.min(player.hp, player.maxHp);
      player.mp = Math.min(player.mp, player.maxMp);
    }
    return;
  }

  const lvSteps = Math.max(0, player.level - 1);
  const secRings = player.secondaryRings ?? [];
  const primaryYearBonus = player.rings.reduce(
    (sum, r) => sum + Math.round(Math.pow(Math.min(100000, Math.max(10, r.years)), 0.42) * 1.45),
    0
  );
  const secYearBonus = Math.round(
    secRings.reduce(
      (sum, r) => sum + Math.round(Math.pow(Math.min(100000, Math.max(10, r.years)), 0.42) * 1.45),
      0
    ) * 0.75
  );
  const ringYearBonus = primaryYearBonus + secYearBonus;
  const twinMult = player.secondarySoulId ? 1.1 : 1.0;

  const rankBonusHp = player.rings.length * 32 + secRings.length * 24;
  const rankBonusMp = player.rings.length * 16 + secRings.length * 12;
  const rankBonusAtk = player.rings.length * 4 + secRings.length * 3;
  const rankBonusDef = player.rings.length * 4 + secRings.length * 3;
  const rankBonusSpd = player.rings.length * 2 + Math.round(secRings.length * 1.5);

  player.maxHp = Math.round(
    ((soul.baseStats.hp + lvSteps * soul.growthPerLevel.hp) * twinMult +
      rankBonusHp +
      ringYearBonus * 2.4 +
      permHp +
      bones.hp +
      gear.hp +
      mHp +
      allocHp) *
      (1 + party.hpPct + fHpPct + (affix.setVenom2 ? 0.12 : 0))
  );
  player.maxMp = Math.round(
    (soul.baseStats.mp + lvSteps * soul.growthPerLevel.mp) * twinMult +
      rankBonusMp +
      ringYearBonus +
      bones.mp +
      gear.mp +
      allocMp
  );
  player.baseAtk = Math.round(
    ((soul.baseStats.atk + lvSteps * soul.growthPerLevel.atk) * twinMult +
      rankBonusAtk +
      ringYearBonus * 0.28 +
      permAtk +
      bones.atk +
      gear.atk +
      mAtk +
      allocAtk) *
      (1 + party.atkPct + fAtkPct + (affix.setBreaker2 ? 0.1 : 0))
  );
  player.baseDef = Math.round(
    ((soul.baseStats.def + lvSteps * soul.growthPerLevel.def) * twinMult +
      rankBonusDef +
      ringYearBonus * 0.26 +
      bones.def +
      gear.def +
      mDef +
      allocDef) *
      (1 + party.defPct + fDefPct)
  );
  player.baseSpd = Math.round(
    (soul.baseStats.spd + lvSteps * soul.growthPerLevel.spd) * twinMult +
      rankBonusSpd +
      bones.spd +
      gear.spd +
      mSpd +
      allocSpd +
      (affix.setSwift2 ? 18 : 0)
  );
  player.critRate = Math.min(
    0.85,
    soul.baseStats.crit +
      player.rings.length * 0.02 +
      secRings.length * 0.01 +
      bones.crit +
      allocCrit +
      party.crit +
      affix.crit +
      mCrit +
      fCrit +
      (player.soulEvolved ? 0.04 : 0)
  );
  if (player.soulEvolved) {
    player.maxHp = Math.round(player.maxHp * 1.12);
    player.maxMp = Math.round(player.maxMp * 1.12);
    player.baseAtk = Math.round(player.baseAtk * 1.12);
    player.baseDef = Math.round(player.baseDef * 1.12);
    player.baseSpd = Math.round(player.baseSpd * 1.12);
  }
  if (player.godRingUnlocked || player.level >= 100) {
    player.maxHp = Math.round(player.maxHp * 1.18);
    player.maxMp = Math.round(player.maxMp * 1.18);
    player.baseAtk = Math.round(player.baseAtk * 1.18);
    player.baseDef = Math.round(player.baseDef * 1.18);
    player.baseSpd = Math.round(player.baseSpd * 1.1);
  }
  player.expToNext = expForLevel(player.level);

  if (fullRestore) {
    player.hp = player.maxHp;
    player.mp = player.maxMp;
  } else {
    player.hp = Math.min(player.hp, player.maxHp);
    player.mp = Math.min(player.mp, player.maxMp);
  }
}

export function allocateStatPoint(
  player: PlayerState,
  stat: keyof AllocatedStats,
  amount = 1
): boolean {
  if (player.unspentStatPoints < amount || amount <= 0) return false;
  player.unspentStatPoints -= amount;
  player.allocStats[stat] += amount;
  recalcStats(player, false);
  return true;
}

export function resetAllocatedStats(player: PlayerState): number {
  const total =
    player.allocStats.str +
    player.allocStats.vit +
    player.allocStats.agi +
    player.allocStats.spi;
  player.allocStats = { str: 0, vit: 0, agi: 0, spi: 0 };
  player.unspentStatPoints += total;
  recalcStats(player, false);
  return total;
}

export function equipSoulBone(player: PlayerState, boneId: string): boolean {
  const bone = getSoulBoneById(boneId);
  if (!bone || !player.ownedBones.includes(boneId)) return false;
  player.equippedBones[bone.slot] = bone.id;
  recalcStats(player, false);
  return true;
}

export function equipGearItem(player: PlayerState, gearUid: string): boolean {
  const gear = player.ownedGear.find((g) => g.uid === gearUid);
  if (!gear) return false;
  player.equippedGear[gear.slot] = gear.uid;
  recalcStats(player, false);
  return true;
}

export function rollSoulBoneDrop(
  player: PlayerState,
  beastDef: SoulBeastDef,
  rng: () => number = Math.random
): SoulBoneDef | null {
  if (beastDef.isHuman) return null;
  const candidate = SOUL_BONES.find((b) => b.sourceBeastId === beastDef.id);
  if (!candidate) return null;
  if (player.ownedBones.includes(candidate.id)) return null;

  const chanceMap: Record<string, number> = {
    qiannian_guihu: 1.0,
    renmianmozhu: 0.45,
    huoyanmoshi: 0.35,
    youmingyingbao: 0.35,
    tiejiagui: 0.28,
    youminglang: 0.28,
  };
  const chance = chanceMap[beastDef.id] ?? 0.25;
  if (rng() > chance) return null;

  player.ownedBones.push(candidate.id);
  if (!player.equippedBones[candidate.slot]) {
    player.equippedBones[candidate.slot] = candidate.id;
  }
  recalcStats(player, false);
  return candidate;
}

export interface ExpGainResult {
  levelsGained: number;
  hitBottleneck: boolean;
  newLevel: number;
}

export function gainExp(player: PlayerState, amount: number): ExpGainResult {
  if (!player.awakened) {
    return { levelsGained: 0, hitBottleneck: false, newLevel: player.level };
  }

  let levelsGained = 0;
  let hitBottleneck = false;

  if (isAtBottleneck(player)) {
    return { levelsGained: 0, hitBottleneck: true, newLevel: player.level };
  }

  player.exp += amount;

  while (player.exp >= player.expToNext) {
    if (isAtBottleneck(player)) {
      player.exp = Math.min(player.exp, player.expToNext);
      hitBottleneck = true;
      break;
    }
    if (player.level >= 99) {
      player.exp = player.expToNext;
      break;
    }
    player.exp -= player.expToNext;
    player.level += 1;
    player.unspentStatPoints += 3;
    levelsGained += 1;
    recalcStats(player, true);

    if (isAtBottleneck(player)) {
      hitBottleneck = true;
      break;
    }
  }

  if (isAtBottleneck(player)) {
    hitBottleneck = true;
  }

  return {
    levelsGained,
    hitBottleneck,
    newLevel: player.level,
  };
}

export function calcAbsorptionRate(
  years: number,
  ringIndex: RingIndex,
  useHeartPill: boolean,
  safeLimitOverride?: number,
  mentalPower = 0
): number {
  const limit = safeLimitOverride ?? getRingLimit(ringIndex);
  if (years <= limit) return 1.0;

  const overshoot = (years - limit) / Math.max(1, limit);
  let baseRate = Math.max(0.32, 0.94 / (1 + overshoot * 0.72));
  baseRate += Math.min(0.22, Math.max(0, mentalPower) / 1800);
  if (useHeartPill) {
    baseRate += 0.28;
  }
  return Math.round(Math.min(0.98, baseRate) * 100) / 100;
}

export function buildPendingRingDrop(
  player: PlayerState,
  beast: SoulBeastDef,
  years: number,
  ringIndex: RingIndex,
  targetSoulSlot: 1 | 2 = 1,
  canToggleSlot = false
): PendingRingDrop {
  const baseSkill = getSoulSkillById(beast.skillId);
  const targetSoulId =
    targetSoulSlot === 2 && player.secondarySoulId
      ? player.secondarySoulId
      : player.martialSoulId;
  const evalResult = evaluateRingLinkage(targetSoulId, null, baseSkill, beast.id);
  const existingRings =
    targetSoulSlot === 2 ? player.secondaryRings ?? [] : player.rings;
  const learnedTags = existingRings
    .map((r) => r.skill.linkageTag ?? '')
    .filter(Boolean);
  const rolledSkill = rollSoulExclusiveRingSkill(
    targetSoulId,
    beast,
    baseSkill,
    learnedTags
  );
  const affinityMatched = evalResult.tier !== 'fusion';
  // Secondary martial soul inherits body capacity based on current player level!
  const capacityIndex =
    targetSoulSlot === 2
      ? (Math.max(ringIndex, Math.min(9, Math.floor(player.level / 10))) as RingIndex)
      : ringIndex;
  const baseSafeLimit = getRingLimit(capacityIndex);
  const safeLimit = getEffectiveRingLimit(player, capacityIndex);
  const yearScale = 1 + Math.min(0.45, Math.log10(Math.max(10, years)) * 0.09);

  const scaleOneSkill = (sk: SoulSkill): SoulSkill => ({
    ...sk,
    mpCost: Math.max(8, Math.round(sk.mpCost * (1 - evalResult.mpDiscount))),
    powerMultiplier:
      sk.target === 'self'
        ? 0
        : Math.round(sk.powerMultiplier * yearScale * evalResult.powerMult * 100) / 100,
    effectValue:
      Math.round(sk.effectValue * (1 + (yearScale - 1) * 0.45) * 100) / 100,
    effectChance: Math.min(
      1,
      Math.round((sk.effectChance + evalResult.bonusEffectChance) * 100) / 100
    ),
  });

  const scaledSkill = scaleOneSkill(rolledSkill);
  const ringCol = getRingColor(years);
  let bonusSkill: SoulSkill | undefined;
  if (ringCol === 'red') {
    const secondRolled = rollSoulExclusiveRingSkill(
      targetSoulId,
      beast,
      baseSkill,
      [...learnedTags, rolledSkill.linkageTag ?? '']
    );
    bonusSkill = scaleOneSkill(secondRolled);
  }

  return {
    ringIndex,
    targetSoulSlot,
    canToggleSlot,
    beastId: beast.id,
    beastName: beast.name,
    years,
    color: ringCol,
    skill: scaledSkill,
    bonusSkill,
    affinityMatched,
    safeLimit,
    baseSafeLimit,
    linkageTier: evalResult.tier,
    linkageName: evalResult.badgeLabel,
    linkageDesc: evalResult.effectDesc,
  };
}

export interface AbsorbResult {
  success: boolean;
  rate: number;
  bonusLevel: boolean;
  ring?: SoulRing;
  message: string;
}

export function attemptRingAbsorption(
  player: PlayerState,
  drop: PendingRingDrop,
  useHeartPill: boolean,
  rng: () => number = Math.random
): AbsorbResult {
  if (useHeartPill && (player.items['heart_pill'] ?? 0) > 0) {
    player.items['heart_pill'] -= 1;
  } else {
    useHeartPill = false;
  }

  const rate = calcAbsorptionRate(
    drop.years,
    drop.ringIndex,
    useHeartPill,
    drop.safeLimit,
    getMentalPower(player)
  );
  const roll = rng();

  if (roll <= rate) {
    const newRing: SoulRing = {
      ringIndex: drop.ringIndex,
      beastId: drop.beastId,
      beastName: drop.beastName,
      years: drop.years,
      color: drop.color,
      skill: drop.skill,
      bonusSkill: drop.bonusSkill,
      affinityMatched: drop.affinityMatched,
      linkageTier: drop.linkageTier,
      linkageName: drop.linkageName,
      linkageDesc: drop.linkageDesc,
    };

    const dualNote = drop.bonusSkill ? ` + 红环双技「${drop.bonusSkill.name}」` : '';
    if (drop.targetSoulSlot === 2 && player.secondarySoulId) {
      if (!Array.isArray(player.secondaryRings)) player.secondaryRings = [];
      player.secondaryRings.push(newRing);
      player.unspentStatPoints += 3;
      recalcStats(player, true);
      return {
        success: true,
        rate,
        bonusLevel: false,
        ring: newRing,
        message: `第二武魂吸收成功！凝结第 ${drop.ringIndex} 枚独立魂环「${drop.skill.name}」${dualNote}（全属性提升，+3 自由属性点）！`,
      };
    }

    player.rings.push(newRing);
    player.level = Math.min(99, player.level + 1);
    player.unspentStatPoints += 3;
    player.exp = 0;

    let bonusLevel = false;
    if (drop.years >= drop.safeLimit * 0.85 && player.level < 99) {
      player.level = Math.min(99, player.level + 1);
      player.unspentStatPoints += 3;
      bonusLevel = true;
    }

    recalcStats(player, true);
    const title = getTitleByLevel(player.level, player.rings.length, player.douluoTitle);

    return {
      success: true,
      rate,
      bonusLevel,
      ring: newRing,
      message: `魂环融合成功！你晋升为 ${player.level} 级【${title}】，习得第 ${drop.ringIndex} 魂技「${drop.skill.name}」${dualNote}！${
        bonusLevel ? '（因魂环年限极高，魂力顺势再升 1 级！）' : ''
      }`,
    };
  }

  player.hp = 1;
  player.mp = Math.floor(player.maxMp * 0.2);
  player.mapId = 'village';
  player.tileX = 16;
  player.tileY = 13;
  player.facing = 'down';
  return {
    success: false,
    rate,
    bonusLevel: false,
    message: `魂环能量过于狂暴！吸收失败导致经脉受震，魂环消散，你重伤退回了清风村……`,
  };
}

export interface RingRefineResult {
  ok: boolean;
  evolved: boolean;
  unlockedDualSkill: boolean;
  message: string;
}

export function refineSoulRing(
  player: PlayerState,
  slot: 1 | 2,
  ringIndex: number
): RingRefineResult {
  const list = slot === 2 && player.secondarySoulId ? player.secondaryRings : player.rings;
  const ring = list.find((r) => r.ringIndex === ringIndex);
  if (!ring) {
    return { ok: false, evolved: false, unlockedDualSkill: false, message: '未找到指定魂环。' };
  }
  if (ring.years >= 100000) {
    return { ok: false, evolved: false, unlockedDualSkill: false, message: '该魂环已达十万年红环巅峰！' };
  }
  if ((player.items['ring_crystal'] ?? 0) < 1) {
    return { ok: false, evolved: false, unlockedDualSkill: false, message: '【神赐灵晶】不足！（可在药铺购买或试炼塔获取）' };
  }
  if (player.coins < 120) {
    return { ok: false, evolved: false, unlockedDualSkill: false, message: '魂币不足（需要 120 魂币）。' };
  }

  player.items['ring_crystal'] -= 1;
  player.coins -= 120;

  const prevColor = ring.color;
  const addYears = ring.years < 1000 ? 350 : ring.years < 10000 ? 2200 : 18000;
  ring.years = Math.min(100000, ring.years + addYears);
  ring.color = getRingColor(ring.years);
  const evolved = ring.color !== prevColor;

  if (ring.skill.target === 'enemy') {
    ring.skill = {
      ...ring.skill,
      powerMultiplier: Math.round(ring.skill.powerMultiplier * 1.05 * 100) / 100,
    };
  }

  let unlockedDualSkill = false;
  if (ring.years >= 100000 && !ring.bonusSkill) {
    const soulId = slot === 2 && player.secondarySoulId ? player.secondarySoulId : player.martialSoulId;
    const baseSkill = getSoulSkillById(ring.beastId) ?? ring.skill;
    const learnedTags = list
      .map((r) => r.skill.linkageTag ?? '')
      .filter(Boolean);
    const second = rollSoulExclusiveRingSkill(
      soulId,
      {
        id: ring.beastId,
        name: ring.beastName,
        spriteId: 'beast_wolf',
        zone: 'star_dou_forest',
        levelRange: [1, 99],
        yearRange: [100000, 100000],
        baseStats: { hp: 100, atk: 10, def: 10, spd: 10, crit: 0.1 },
        expReward: 0,
        coinReward: 0,
        skillId: baseSkill.id,
        soulType: '强攻系',
        description: '',
      },
      baseSkill,
      learnedTags
    );
    ring.bonusSkill = second;
    unlockedDualSkill = true;
  }

  recalcStats(player, false);
  const dualTxt = unlockedDualSkill && ring.bonusSkill
    ? `，★觉醒十万年第二魂技【${ring.bonusSkill.name}】！`
    : '';
  const evolveTxt = evolved ? ` ✦ 蜕变为【${getRingColorLabel(ring.color)}】！` : '';
  return {
    ok: true,
    evolved,
    unlockedDualSkill,
    message: `第 ${ring.ringIndex} 魂环淬炼成功！年限 +${addYears} → ${ring.years} 年（魂技威力 +5%）${evolveTxt}${dualTxt}`,
  };
}

export function evolveMartialSoul(player: PlayerState): { ok: boolean; message: string } {
  if (!player.awakened || !player.martialSoulId) {
    return { ok: false, message: '尚未觉醒武魂！' };
  }
  if (player.soulEvolved) {
    return { ok: false, message: '武魂血脉已完成二次觉醒进化！' };
  }
  if (player.level < 40 || player.rings.length < 4) {
    return { ok: false, message: '需达到 Lv.40 且拥有至少 4 枚魂环才可开启血脉进化！' };
  }
  if ((player.items['ring_crystal'] ?? 0) < 2) {
    return { ok: false, message: '需要消耗 2 枚【神赐灵晶】（当前不足）。' };
  }
  if (player.coins < 500) {
    return { ok: false, message: '需要消耗 500 魂币（当前不足）。' };
  }
  const evo = getSoulEvolutionDef(player.martialSoulId);
  if (!evo) {
    return { ok: false, message: '未找到该武魂的血脉进化信息。' };
  }
  player.items['ring_crystal'] -= 2;
  player.coins -= 500;
  player.soulEvolved = true;
  recalcStats(player, true);
  return {
    ok: true,
    message: `✦ 血脉二次觉醒成功！武魂进化为【${evo.evolvedName}】（${evo.passiveTitle}）！全属性 +12%，暴击 +4%！`,
  };
}
