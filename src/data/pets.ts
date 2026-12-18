import { OwnedPet, PetDef, PetQuality, PlayerState } from '../types';

export const PET_DEFS: PetDef[] = [
  {
    id: 'pet_rabbit',
    name: '柔骨兔灵',
    role: 'attack',
    spriteId: 'beast_baboon',
    color: '#f472b6',
    baseAtk: 14,
    baseHp: 85,
    skillName: '灵兔飞踢',
    sourceBeastId: 'fengfeifei',
    description: '灵动迅捷的敏攻魂灵，每回合协同主人追击对手。',
  },
  {
    id: 'pet_wolf',
    name: '幽冥狼灵',
    role: 'attack',
    spriteId: 'beast_wolf',
    color: '#94a3b8',
    baseAtk: 16,
    baseHp: 90,
    skillName: '狼魂撕咬',
    sourceBeastId: 'youminglang',
    description: '嗅觉敏锐的猎手魂灵，暴击倾向极高。',
  },
  {
    id: 'pet_lion',
    name: '烈焰狮崽',
    role: 'attack',
    spriteId: 'beast_lion',
    color: '#f97316',
    baseAtk: 21,
    baseHp: 115,
    skillName: '炙炎扑击',
    sourceBeastId: 'huoyanmoshi',
    description: '血脉狂暴的强攻火系魂灵，输出凶猛。',
  },
  {
    id: 'pet_swan',
    name: '翡翠天鹅',
    role: 'heal',
    spriteId: 'beast_guzhu',
    color: '#4ade80',
    baseAtk: 15,
    baseHp: 130,
    skillName: '翡翠生机光',
    sourceBeastId: 'tiejiagui',
    description: '星斗稀有的纯治疗系魂灵，每回合为主人回复生命！',
  },
  {
    id: 'pet_fox',
    name: '九尾狐灵',
    role: 'control',
    spriteId: 'beast_leopard',
    color: '#c084fc',
    baseAtk: 18,
    baseHp: 105,
    skillName: '狐火定身',
    sourceBeastId: 'guiteng',
    description: '精通幻术的控制系魂灵，协同攻击时有概率定身敌人！',
  },
  {
    id: 'pet_silkworm',
    name: '天梦冰蚕',
    role: 'mp',
    spriteId: 'beast_vine',
    color: '#38bdf8',
    baseAtk: 14,
    baseHp: 120,
    skillName: '精神灌注',
    sourceBeastId: 'mantuoluoshe',
    description: '蕴含磅礴精神本源的奇特魂灵，每回合为主人回复魂力！',
  },
  {
    id: 'pet_bear',
    name: '暗金幼熊',
    role: 'attack',
    spriteId: 'beast_ghost_tiger',
    color: '#facc15',
    baseAtk: 28,
    baseHp: 150,
    skillName: '恐爪崩击',
    sourceBeastId: 'anjin_xiong',
    description: '继承暗金恐爪熊血脉的凶兽幼崽，攻击力冠绝群宠！',
  },
  {
    id: 'pet_jini',
    name: '三眼金猊',
    role: 'attack',
    spriteId: 'beast_ghost_tiger',
    color: '#fde047',
    baseAtk: 34,
    baseHp: 190,
    skillName: '命运之光',
    description: '传说中的星斗帝皇瑞兽！攻防兼备并能大幅提升主人气运与全属性输出！',
  },
];

export function getPetDefById(id: string): PetDef {
  return PET_DEFS.find((p) => p.id === id) ?? PET_DEFS[0];
}

export function getPetDefForBeast(beastId: string): PetDef {
  const direct = PET_DEFS.find((p) => p.sourceBeastId === beastId);
  if (direct) return direct;
  if (beastId.includes('spider') || beastId.includes('snake')) return getPetDefById('pet_fox');
  if (beastId.includes('tiger') || beastId.includes('xiong')) return getPetDefById('pet_bear');
  if (beastId.includes('turtle')) return getPetDefById('pet_swan');
  return getPetDefById('pet_wolf');
}

const QUALITY_TABLE: { q: PetQuality; weight: number; mult: number; minApt: number; maxApt: number }[] = [
  { q: '普通', weight: 40, mult: 1.0, minApt: 60, maxApt: 78 },
  { q: '优秀', weight: 32, mult: 1.18, minApt: 74, maxApt: 90 },
  { q: '杰出', weight: 18, mult: 1.38, minApt: 86, maxApt: 102 },
  { q: '极品', weight: 8, mult: 1.62, minApt: 98, maxApt: 114 },
  { q: '神兽', weight: 2, mult: 1.9, minApt: 110, maxApt: 120 },
];

export function rollPetQuality(
  forced?: PetQuality,
  rng: () => number = Math.random
): { quality: PetQuality; aptitude: number; mult: number } {
  if (forced) {
    const row = QUALITY_TABLE.find((r) => r.q === forced) ?? QUALITY_TABLE[0];
    const apt = row.minApt + Math.floor(rng() * (row.maxApt - row.minApt + 1));
    return { quality: row.q, aptitude: apt, mult: row.mult };
  }
  const total = QUALITY_TABLE.reduce((s, r) => s + r.weight, 0);
  let pick = rng() * total;
  for (const row of QUALITY_TABLE) {
    pick -= row.weight;
    if (pick <= 0) {
      const apt = row.minApt + Math.floor(rng() * (row.maxApt - row.minApt + 1));
      return { quality: row.q, aptitude: apt, mult: row.mult };
    }
  }
  return { quality: '普通', aptitude: 68, mult: 1.0 };
}

export function recalcPetStats(pet: OwnedPet): void {
  const def = getPetDefById(pet.defId);
  const qRow = QUALITY_TABLE.find((r) => r.q === pet.quality) ?? QUALITY_TABLE[0];
  const aptMult = pet.aptitude / 80;
  pet.atk = Math.round((def.baseAtk + (pet.level - 1) * 2.4) * qRow.mult * aptMult);
  pet.hp = Math.round((def.baseHp + (pet.level - 1) * 14) * qRow.mult * aptMult);
}

export function createOwnedPet(
  defId: string,
  level = 1,
  forcedQuality?: PetQuality
): OwnedPet {
  const def = getPetDefById(defId);
  const rolled = rollPetQuality(forcedQuality ?? (defId === 'pet_jini' ? '神兽' : undefined));
  const pet: OwnedPet = {
    uid: `pet_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    defId: def.id,
    name: def.name,
    quality: rolled.quality,
    aptitude: rolled.aptitude,
    level,
    exp: 0,
    atk: def.baseAtk,
    hp: def.baseHp,
    skillName: def.skillName,
    spriteId: def.spriteId,
    color: def.color,
    role: def.role,
  };
  recalcPetStats(pet);
  return pet;
}

export function rebirthOwnedPet(pet: OwnedPet): {
  quality: PetQuality;
  aptitude: number;
} {
  // Rebirth guarantees at least 优秀 or better on 65% rolls!
  const roll = Math.random();
  const forced: PetQuality | undefined =
    pet.defId === 'pet_jini'
      ? '神兽'
      : roll < 0.08
        ? '神兽'
        : roll < 0.3
          ? '极品'
          : roll < 0.65
            ? '杰出'
            : '优秀';
  const res = rollPetQuality(forced);
  pet.quality = res.quality;
  pet.aptitude = res.aptitude;
  recalcPetStats(pet);
  return { quality: pet.quality, aptitude: pet.aptitude };
}

export function gainActivePetExp(player: PlayerState, expGain: number): boolean {
  if (!player.activePetUid) return false;
  const pet = player.pets.find((p) => p.uid === player.activePetUid);
  if (!pet) return false;
  pet.exp += Math.max(10, Math.round(expGain * 0.7));
  let leveled = false;
  while (pet.exp >= 40 + pet.level * 24 && pet.level < 55) {
    pet.exp -= 40 + pet.level * 24;
    pet.level += 1;
    recalcPetStats(pet);
    leveled = true;
  }
  return leveled;
}
