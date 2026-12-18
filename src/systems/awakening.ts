import { MARTIAL_SOULS } from '../data/martialSouls';
import { MartialSoulDef, PlayerState } from '../types';
import { expForLevel, recalcStats } from './progression';

export interface AwakeningResult {
  soul: MartialSoulDef;
  innateLevel: number;
  isFullInnate: boolean;
  isEasterEgg: boolean;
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

  return {
    soul: chosen,
    innateLevel,
    isFullInnate: innateLevel === 10,
    isEasterEgg,
  };
}

export function applyAwakeningToPlayer(
  player: PlayerState,
  result: AwakeningResult,
  isReroll = false
): void {
  player.awakened = true;
  player.martialSoulId = result.soul.id;
  player.innateLevel = result.innateLevel;
  player.level = result.innateLevel;
  player.exp = 0;
  player.expToNext = expForLevel(player.level);
  player.rings = [];
  if (isReroll) {
    player.stats.rerollCount += 1;
  }
  recalcStats(player, true);
}
