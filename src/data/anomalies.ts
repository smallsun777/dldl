import { ActiveWorldAnomaly, MapId, PlayerState } from '../types';

export interface WorldAnomalyTemplate {
  id: string;
  mapId: MapId;
  title: string;
  beastId: string;
  levelOffset: number;
  baseYears: number;
  rewardEssence: number;
  rewardCoins: number;
}

export const WORLD_ANOMALIES: WorldAnomalyTemplate[] = [
  {
    id: 'anom_wind_lord',
    mapId: 'forest_outer',
    title: '变异赤金狼王现身',
    beastId: 'jifeng_langwang',
    levelOffset: 2,
    baseYears: 8500,
    rewardEssence: 45,
    rewardCoins: 280,
  },
  {
    id: 'anom_spider_swarm',
    mapId: 'forest_deep',
    title: '千年毒蛛潮异动',
    beastId: 'renmianmozhu',
    levelOffset: 3,
    baseYears: 18000,
    rewardEssence: 60,
    rewardCoins: 380,
  },
  {
    id: 'anom_stardou_titan',
    mapId: 'star_dou_forest',
    title: '星斗王级兽王咆哮',
    beastId: 'titian_juyuan',
    levelOffset: 4,
    baseYears: 65000,
    rewardEssence: 85,
    rewardCoins: 560,
  },
  {
    id: 'anom_icefire_phoenix',
    mapId: 'ice_fire_valley',
    title: '冰火两仪眼炎凤降临',
    beastId: 'chiyan_huofenghuang',
    levelOffset: 4,
    baseYears: 80000,
    rewardEssence: 95,
    rewardCoins: 640,
  },
];

export function getAnomalyTemplateById(id: string): WorldAnomalyTemplate | undefined {
  return WORLD_ANOMALIES.find((a) => a.id === id);
}

export function rollWorldAnomaly(
  player: PlayerState,
  rng: () => number = Math.random
): ActiveWorldAnomaly {
  const maxLv = Math.max(10, player.level);
  const candidates =
    maxLv >= 45
      ? WORLD_ANOMALIES
      : maxLv >= 25
        ? WORLD_ANOMALIES.slice(0, 3)
        : WORLD_ANOMALIES.slice(0, 2);
  const tpl = candidates[Math.floor(rng() * candidates.length)] ?? WORLD_ANOMALIES[0];
  const level = Math.max(12, Math.min(100, player.level + tpl.levelOffset));
  const years = Math.min(200000, Math.max(tpl.baseYears, level * 950));
  return {
    id: tpl.id,
    mapId: tpl.mapId,
    title: tpl.title,
    beastId: tpl.beastId,
    level,
    years,
    rewardEssence: tpl.rewardEssence,
    rewardCoins: tpl.rewardCoins,
  };
}
