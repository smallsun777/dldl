import { MARTIAL_SOULS } from '../data/martialSouls';
import { MartialSoulDef, PlayerState } from '../types';
import { expForLevel, recalcStats } from './progression';

export interface AwakeningResult {
  soul: MartialSoulDef;
  secondarySoul: MartialSoulDef | null;
  innateLevel: number;
  isFullInnate: boolean;
  isEasterEgg: boolean;
  isTwinSoul: boolean;
}

export function rollAwakening(rng: () => number = Math.random): AwakeningResult {
  const totalWeight = MARTIAL_SOULS.reduce((sum, s) => sum + s.weight, 0);
  let pick = rng() * totalWeight;
  let chosen = MARTIAL_SOULS[0];
  for (const soul of MARTIAL_SOULS) {
    pick -= soul.weight;
    if (pick <= 0) {
      chosen = soul;
      break;
    }
  }

  let isEasterEgg = false;
  let innateLevel: number;

  if (
    chosen.fullPowerEasterEggChance &&
    rng() < chosen.fullPowerEasterEggChance
  ) {
    innateLevel = 10;
    isEasterEgg = true;
  } else {
    const [min, max] = chosen.innateRange;
    innateLevel = min + Math.floor(rng() * (max - min + 1));
  }

  // 3% Twin Martial Soul super-rare chance!
  let secondarySoul: MartialSoulDef | null = null;
  if (rng() < 0.03) {
    const candidates = MARTIAL_SOULS.filter((s) => s.id !== chosen.id);
    secondarySoul = candidates[Math.floor(rng() * candidates.length)] ?? null;
    if (innateLevel < 8) innateLevel = 8;
  }

  return {
    soul: chosen,
    secondarySoul,
    innateLevel,
    isFullInnate: innateLevel === 10,
    isEasterEgg,
    isTwinSoul: secondarySoul !== null,
  };
}

export function applyAwakeningToPlayer(
  player: PlayerState,
  result: AwakeningResult,
  isReroll = false
): void {
  player.awakened = true;
  player.martialSoulId = result.soul.id;
  player.secondarySoulId = result.secondarySoul?.id ?? null;
  player.innateLevel = result.innateLevel;
  player.level = result.innateLevel;
  player.exp = 0;
  player.expToNext = expForLevel(player.level);
  player.rings = [];
  player.secondaryRings = [];
  player.activeSoulSlot = 1;
  player.unspentStatPoints = Math.max(0, (result.innateLevel - 1) * 3);
  player.allocStats = { str: 0, vit: 0, agi: 0, spi: 0 };
  if (isReroll) {
    player.stats.rerollCount += 1;
  }
  recalcStats(player, true);
}

/**
 * Grants a rare second Martial Soul (e.g. Sea God Island blessing at Lv.70+).
 */
export function grantSecondMartialSoul(
  player: PlayerState,
  rng: () => number = Math.random
): MartialSoulDef | null {
  if (player.secondarySoulId) return null;
  const elitePool = MARTIAL_SOULS.filter(
    (s) =>
      s.id !== player.martialSoulId &&
      (s.rarity === '顶级' || s.rarity === '神话' || s.rarity === '稀有')
  );
  const chosen =
    elitePool[Math.floor(rng() * elitePool.length)] ??
    MARTIAL_SOULS.find((s) => s.id !== player.martialSoulId);
  if (!chosen) return null;
  player.secondarySoulId = chosen.id;
  player.secondaryRings = [];
  player.story.seaGodTwinGranted = true;
  recalcStats(player, true);
  return chosen;
}
