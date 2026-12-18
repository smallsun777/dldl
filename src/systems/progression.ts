import { getMartialSoulById } from '../data/martialSouls';
import { getSoulBoneById, SOUL_BONES } from '../data/soulBones';
import { getSoulSkillById } from '../data/soulSkills';
import {
  PendingRingDrop,
  PlayerState,
  RingColor,
  SoulBeastDef,
  SoulBoneDef,
  SoulRing,
  SoulSkill,
} from '../types';

export function expForLevel(level: number): number {
  return Math.floor(35 + level * 22 + level * level * 1.8);
}

export function getTitleByLevel(level: number, ringCount: number): string {
  if (level >= 21 && ringCount >= 2) return '大魂师';
  if (level >= 11 && ringCount >= 1) return '魂师';
  return '魂士';
}

export function isAtBottleneck(player: PlayerState): boolean {
  if (!player.awakened) return false;
  if (player.level >= 10 && player.rings.length === 0) return true;
  if (player.level >= 20 && player.rings.length === 1) return true;
  return false;
}

export function getNeededRingIndex(player: PlayerState): 1 | 2 | null {
  if (player.level >= 10 && player.rings.length === 0) return 1;
  if (player.level >= 20 && player.rings.length === 1) return 2;
  return null;
}

export function getRingLimit(ringIndex: 1 | 2): number {
  return ringIndex === 1 ? 423 : 764;
}

export function getRingColor(years: number): RingColor {
  if (years < 100) return 'white';
  if (years < 1000) return 'yellow';
  return 'purple';
}

export function getRingColorLabel(color: RingColor): string {
  if (color === 'white') return '十年·白环';
  if (color === 'yellow') return '百年·黄环';
  return '千年·紫环';
}

export function getRingHexColor(color: RingColor): string {
  if (color === 'white') return '#f1f5f9';
  if (color === 'yellow') return '#facc15';
  return '#a855f7';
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

export function recalcStats(player: PlayerState, fullRestore = false): void {
  const soul = getMartialSoulById(player.martialSoulId);
  const bones = getEquippedBoneTotals(player);
  const permHp = player.permBonusHp ?? 0;
  const permAtk = player.permBonusAtk ?? 0;

  if (!soul) {
    player.maxHp = 90 + permHp + bones.hp;
    player.maxMp = 50 + bones.mp;
    player.baseAtk = 10 + permAtk + bones.atk;
    player.baseDef = 7 + bones.def;
    player.baseSpd = 10 + bones.spd;
    player.critRate = Math.min(0.65, 0.05 + bones.crit);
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
  const ringYearBonus = player.rings.reduce(
    (sum, r) => sum + Math.floor(r.years / 90),
    0
  );
  const rankBonusHp = player.rings.length * 28;
  const rankBonusMp = player.rings.length * 14;
  const rankBonusAtk = player.rings.length * 5;
  const rankBonusDef = player.rings.length * 3;

  player.maxHp = Math.round(
    soul.baseStats.hp +
      lvSteps * soul.growthPerLevel.hp +
      rankBonusHp +
      ringYearBonus * 3 +
      permHp +
      bones.hp
  );
  player.maxMp = Math.round(
    soul.baseStats.mp +
      lvSteps * soul.growthPerLevel.mp +
      rankBonusMp +
      ringYearBonus +
      bones.mp
  );
  player.baseAtk = Math.round(
    soul.baseStats.atk +
      lvSteps * soul.growthPerLevel.atk +
      rankBonusAtk +
      ringYearBonus * 0.6 +
      permAtk +
      bones.atk
  );
  player.baseDef = Math.round(
    soul.baseStats.def +
      lvSteps * soul.growthPerLevel.def +
      rankBonusDef +
      ringYearBonus * 0.4 +
      bones.def
  );
  player.baseSpd = Math.round(
    soul.baseStats.spd +
      lvSteps * soul.growthPerLevel.spd +
      player.rings.length * 2 +
      bones.spd
  );
  player.critRate = Math.min(
    0.65,
    soul.baseStats.crit + player.rings.length * 0.02 + bones.crit
  );
  player.expToNext = expForLevel(player.level);

  if (fullRestore) {
    player.hp = player.maxHp;
    player.mp = player.maxMp;
  } else {
    player.hp = Math.min(player.hp, player.maxHp);
    player.mp = Math.min(player.mp, player.maxMp);
  }
}

export function equipSoulBone(player: PlayerState, boneId: string): boolean {
  const bone = getSoulBoneById(boneId);
  if (!bone || !player.ownedBones.includes(boneId)) return false;
  player.equippedBones[bone.slot] = bone.id;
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
    if (player.level >= 25) {
      player.exp = player.expToNext;
      break;
    }
    player.exp -= player.expToNext;
    player.level += 1;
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
  ringIndex: 1 | 2,
  useHeartPill: boolean
): number {
  const limit = getRingLimit(ringIndex);
  if (years <= limit) return 1.0;

  const overshootRatio = (years - limit) / limit;
  let baseRate = Math.max(0.18, 0.92 - overshootRatio * 1.15);
  if (useHeartPill) {
    baseRate = Math.min(0.96, baseRate + 0.2);
  }
  return Math.round(baseRate * 100) / 100;
}

export function buildPendingRingDrop(
  player: PlayerState,
  beast: SoulBeastDef,
  years: number,
  ringIndex: 1 | 2
): PendingRingDrop {
  const soul = getMartialSoulById(player.martialSoulId);
  const baseSkill = getSoulSkillById(beast.skillId);
  const affinityMatched = Boolean(
    soul && baseSkill.preferredSoulTypes.includes(soul.soulType)
  );
  const safeLimit = getRingLimit(ringIndex);
  const yearScale = 1 + Math.min(0.5, years / 1800);
  const affinityScale = affinityMatched ? 1.15 : 1.0;

  const scaledSkill: SoulSkill = {
    ...baseSkill,
    powerMultiplier:
      Math.round(baseSkill.powerMultiplier * yearScale * affinityScale * 100) / 100,
    effectValue:
      Math.round(baseSkill.effectValue * (1 + (yearScale - 1) * 0.5) * 100) / 100,
  };

  return {
    ringIndex,
    beastId: beast.id,
    beastName: beast.name,
    years,
    color: getRingColor(years),
    skill: scaledSkill,
    affinityMatched,
    safeLimit,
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

  const rate = calcAbsorptionRate(drop.years, drop.ringIndex, useHeartPill);
  const roll = rng();

  if (roll <= rate) {
    const newRing: SoulRing = {
      ringIndex: drop.ringIndex,
      beastId: drop.beastId,
      beastName: drop.beastName,
      years: drop.years,
      color: drop.color,
      skill: drop.skill,
      affinityMatched: drop.affinityMatched,
    };
    player.rings.push(newRing);
    player.level += 1;
    player.exp = 0;

    let bonusLevel = false;
    if (drop.years >= drop.safeLimit * 0.85) {
      player.level += 1;
      bonusLevel = true;
    }

    recalcStats(player, true);
    const title = getTitleByLevel(player.level, player.rings.length);

    return {
      success: true,
      rate,
      bonusLevel,
      ring: newRing,
      message: `魂环融合成功！你晋升为 ${player.level} 级【${title}】，习得第 ${drop.ringIndex} 魂技「${drop.skill.name}」！${
        bonusLevel ? '（因魂环年限极高，魂力顺势再升 1 级！）' : ''
      }`,
    };
  }

  // Failure
  player.hp = 1;
  player.mp = Math.floor(player.maxMp * 0.2);
  player.mapId = 'village';
  player.tileX = 11;
  player.tileY = 9;
  player.facing = 'down';
  return {
    success: false,
    rate,
    bonusLevel: false,
    message: `魂环能量过于狂暴！吸收失败导致经脉受震，魂环消散，你重伤退回了清风村……`,
  };
}
