import { GearDef, GearSlot, OwnedGear, PlayerState } from '../types';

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
  return {
    atk: Math.round(gear.baseAtk * mult),
    def: Math.round(gear.baseDef * mult),
    hp: Math.round(gear.baseHp * mult),
    spd: Math.round(gear.baseSpd * mult),
    mp: Math.round(gear.baseMp * mult),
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
