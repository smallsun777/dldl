import { ActiveDispatchState, PlayerState } from '../types';
import { rollLootGear } from './equipment';

export interface DispatchRouteDef {
  id: string;
  name: string;
  subtitle: string;
  requiredBattles: number;
  baseEssence: number;
  baseCoins: number;
  crystalChance: number;
  gearChance: number;
  accentColor: string;
  icon: string;
}

export const DISPATCH_ROUTES: DispatchRouteDef[] = [
  {
    id: 'disp_stardou',
    name: '星斗外围巡猎',
    subtitle: '轻松采集魂兽晶核与草药，稳定带回精粹与魂币。',
    requiredBattles: 2,
    baseEssence: 30,
    baseCoins: 180,
    crystalChance: 0.25,
    gearChance: 0.15,
    accentColor: '#4ade80',
    icon: '🌿',
  },
  {
    id: 'disp_icefire',
    name: '冰火两仪眼寻宝',
    subtitle: '潜入毒雾幽谷搜集天材地宝，精粹与灵晶概率大幅提升。',
    requiredBattles: 3,
    baseEssence: 55,
    baseCoins: 320,
    crystalChance: 0.5,
    gearChance: 0.3,
    accentColor: '#fb923c',
    icon: '🔥',
  },
  {
    id: 'disp_seagod',
    name: '海神岛遗迹远征',
    subtitle: '高阶遗迹深度探索，高概率带回神赐灵晶与词条套装神装！',
    requiredBattles: 4,
    baseEssence: 85,
    baseCoins: 520,
    crystalChance: 0.75,
    gearChance: 0.55,
    accentColor: '#38bdf8',
    icon: '🔱',
  },
];

export function getDispatchRouteById(id: string): DispatchRouteDef | undefined {
  return DISPATCH_ROUTES.find((r) => r.id === id);
}

export function isUnitBusyInDispatch(
  player: PlayerState,
  unitKind: 'companion' | 'pet',
  unitId: string
): boolean {
  return Boolean(
    player.dispatches?.some((d) => d.unitKind === unitKind && d.unitId === unitId)
  );
}

export function startDispatch(
  player: PlayerState,
  routeId: string,
  unitKind: 'companion' | 'pet',
  unitId: string,
  unitName: string
): { ok: boolean; message: string } {
  const route = getDispatchRouteById(routeId);
  if (!route) return { ok: false, message: '未找到该派遣路线。' };
  if (!player.dispatches) player.dispatches = [];
  if (player.dispatches.length >= 3) {
    return { ok: false, message: '同时最多进行 3 项宗门派遣任务！' };
  }
  if (player.dispatches.some((d) => d.routeId === routeId)) {
    return { ok: false, message: `【${route.name}】已有队员正在探索中！` };
  }
  if (isUnitBusyInDispatch(player, unitKind, unitId)) {
    return { ok: false, message: `【${unitName}】已在其他派遣队伍中！` };
  }
  const state: ActiveDispatchState = {
    routeId,
    unitKind,
    unitId,
    unitName,
    progress: 0,
    required: route.requiredBattles,
  };
  player.dispatches.push(state);
  return {
    ok: true,
    message: `🏛 已派遣【${unitName}】前往【${route.name}】（需完成 ${route.requiredBattles} 场战斗后结算）！`,
  };
}

export function advanceDispatches(player: PlayerState, delta = 1): number {
  if (!player.dispatches || player.dispatches.length === 0) return 0;
  let newlyCompleted = 0;
  for (const d of player.dispatches) {
    if (d.progress >= d.required) continue;
    d.progress = Math.min(d.required, d.progress + delta);
    if (d.progress >= d.required) newlyCompleted += 1;
  }
  return newlyCompleted;
}

export function claimDispatchReward(
  player: PlayerState,
  index: number,
  rng: () => number = Math.random
): { ok: boolean; message: string } {
  const list = player.dispatches ?? [];
  const d = list[index];
  if (!d) return { ok: false, message: '未找到该派遣记录。' };
  if (d.progress < d.required) {
    return { ok: false, message: `派遣尚未完成（${d.progress}/${d.required} 战）。` };
  }
  const route = getDispatchRouteById(d.routeId) ?? DISPATCH_ROUTES[0];
  list.splice(index, 1);

  const essence = route.baseEssence + Math.floor(rng() * 18);
  const coins = route.baseCoins + Math.floor(rng() * 120);
  player.craftEssence = (player.craftEssence ?? 0) + essence;
  player.coins += coins;
  const notes = [`神匠精粹+${essence}`, `魂币+${coins}`];

  if (rng() < route.crystalChance) {
    player.items['ring_crystal'] = (player.items['ring_crystal'] ?? 0) + 1;
    notes.push('神赐灵晶×1');
  } else {
    const pills = ['cleanse_pill', 'haste_pill', 'resonance_pill', 'enhance_stone'];
    const pid = pills[Math.floor(rng() * pills.length)];
    player.items[pid] = (player.items[pid] ?? 0) + 1;
    notes.push(
      pid === 'enhance_stone'
        ? '魂导强化石×1'
        : pid === 'cleanse_pill'
          ? '清心解毒丹×1'
          : pid === 'haste_pill'
            ? '疾风提速散×1'
            : '凝魂共鸣露×1'
    );
  }

  if (rng() < route.gearChance) {
    const tier = route.id === 'disp_seagod' && rng() < 0.35 ? 'legendary' : 'epic';
    const gear = rollLootGear(tier, undefined, rng);
    player.ownedGear.push(gear);
    notes.push(`🎁神装【${gear.name}】`);
  }

  return {
    ok: true,
    message: `🎉【${d.unitName}】完成【${route.name}】归来！带回：${notes.join(' · ')}`,
  };
}
