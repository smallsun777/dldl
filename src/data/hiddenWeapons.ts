import { HiddenWeaponDef, PlayerState } from '../types';

export const HIDDEN_WEAPONS: HiddenWeaponDef[] = [
  {
    id: 'hw_sleeve_arrow',
    name: '无声袖箭',
    rank: '玄器',
    coinCost: 55,
    powerMultiplier: 1.15,
    hitCount: 1,
    armorPen: 0.25,
    bonusCrit: 0.12,
    vfxType: 'pierce',
    accentColor: '#38bdf8',
    description: '0 魂力瞬发机括暗器！无视 25% 防御，附带 +12% 暴击率，关键时刻补刀无声无息。',
  },
  {
    id: 'hw_poison_mist',
    name: '子母追魂毒囊',
    rank: '玄器',
    coinCost: 85,
    powerMultiplier: 0.95,
    hitCount: 1,
    armorPen: 0.2,
    vfxType: 'poison',
    accentColor: '#4ade80',
    isAoe: true,
    statusEffect: {
      type: 'poison',
      turns: 3,
      chance: 0.95,
      valueMult: 0.36,
    },
    description: '[群体] 0 魂力掷出爆裂毒雾！横扫敌方全体并几乎必中剧毒（3 回合）。',
  },
  {
    id: 'hw_zhuge_crossbow',
    name: '诸葛神弩',
    rank: '地器',
    coinCost: 160,
    materialItemId: 'enhance_stone',
    materialCount: 1,
    powerMultiplier: 0.48,
    hitCount: 4,
    armorPen: 0.3,
    bonusCrit: 0.1,
    vfxType: 'pierce',
    accentColor: '#facc15',
    isAoe: true,
    description: '[群体] 唐门经典机括！0 魂力齐射 4 道破甲弩矢覆盖敌阵，连击爆发惊人！',
  },
  {
    id: 'hw_soul_chaser',
    name: '追魂夺命胆',
    rank: '地器',
    coinCost: 210,
    materialItemId: 'enhance_stone',
    materialCount: 1,
    powerMultiplier: 1.55,
    hitCount: 1,
    armorPen: 0.35,
    executeBonus: 0.5,
    vfxType: 'shadow',
    accentColor: '#c084fc',
    statusEffect: {
      type: 'bind',
      turns: 1,
      chance: 0.55,
      valueMult: 0,
    },
    description: '唐门毒暗器名品！破甲 35%，目标生命 ≤40% 时额外 +50% 斩杀伤害，并有概率定身。',
  },
  {
    id: 'hw_yama_note',
    name: '阎王帖',
    rank: '天器',
    coinCost: 340,
    materialItemId: 'enhance_stone',
    materialCount: 2,
    powerMultiplier: 2.05,
    hitCount: 1,
    armorPen: 0.55,
    bonusCrit: 0.18,
    executeBonus: 0.6,
    vfxType: 'poison',
    accentColor: '#22c55e',
    statusEffect: {
      type: 'poison',
      turns: 4,
      chance: 1.0,
      valueMult: 0.48,
    },
    description: '唐门手法暗器巅峰！无视 55% 防御，必中剧毒 4 回合；对残血（≤40%）造成 +60% 绝杀伤害！',
  },
  {
    id: 'hw_buddha_lotus',
    name: '佛怒唐莲',
    rank: '绝世神兵',
    coinCost: 680,
    materialItemId: 'enhance_stone',
    materialCount: 4,
    powerMultiplier: 0.92,
    hitCount: 3,
    armorPen: 0.65,
    bonusCrit: 0.25,
    executeBonus: 0.45,
    vfxType: 'fire',
    accentColor: '#fde047',
    isAoe: true,
    statusEffect: {
      type: 'burn',
      turns: 3,
      chance: 1.0,
      valueMult: 0.55,
    },
    description: '[群体] 机括暗器至高绝唱！三段莲花怒爆横扫全体，破甲 65% 并必附烈焰灼烧！',
  },
];

export function getHiddenWeaponById(id: string): HiddenWeaponDef | undefined {
  return HIDDEN_WEAPONS.find((w) => w.id === id);
}

export function craftHiddenWeapon(
  player: PlayerState,
  weaponId: string
): { ok: boolean; message: string } {
  const def = getHiddenWeaponById(weaponId);
  if (!def) {
    return { ok: false, message: '未找到该暗器图纸！' };
  }
  if (player.coins < def.coinCost) {
    return { ok: false, message: `金魂币不足（需要 ${def.coinCost}）！` };
  }
  if (def.materialItemId && def.materialCount) {
    const owned = player.items[def.materialItemId] ?? 0;
    if (owned < def.materialCount) {
      return {
        ok: false,
        message: `材料不足（需要 ${def.materialCount} 枚魂导强化石，当前 ${owned} 枚）！`,
      };
    }
    player.items[def.materialItemId] = owned - def.materialCount;
  }
  player.coins -= def.coinCost;
  player.hiddenWeapons[weaponId] = (player.hiddenWeapons[weaponId] ?? 0) + 1;
  return {
    ok: true,
    message: `锻造成功！获得【${def.name}】×1（当前持有 ${player.hiddenWeapons[weaponId]} 件）。`,
  };
}
