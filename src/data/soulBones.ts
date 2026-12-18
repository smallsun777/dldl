import { SoulBoneDef, SoulBoneSlot } from '../types';

export const SOUL_BONES: SoulBoneDef[] = [
  {
    id: 'bone_wolf_arm',
    name: '幽冥狼·裂爪右臂骨',
    slot: 'arm',
    rarity: '优秀',
    sourceBeastId: 'youminglang',
    yearsLabel: '百年级',
    bonusHp: 15,
    bonusMp: 5,
    bonusAtk: 8,
    bonusDef: 2,
    bonusSpd: 2,
    bonusCrit: 0.05,
    description: '攻击 +8，暴击 +5%。猎杀幽冥狼有概率掉落。',
  },
  {
    id: 'bone_turtle_torso',
    name: '铁甲龟·玄甲躯干骨',
    slot: 'torso',
    rarity: '优秀',
    sourceBeastId: 'tiejiagui',
    yearsLabel: '百年级',
    bonusHp: 55,
    bonusMp: 10,
    bonusAtk: 2,
    bonusDef: 7,
    bonusSpd: 0,
    bonusCrit: 0,
    description: '生命 +55，防御 +7。猎杀铁甲龟有概率掉落。',
  },
  {
    id: 'bone_leopard_leg',
    name: '幽冥影豹·疾影右腿骨',
    slot: 'leg',
    rarity: '稀有',
    sourceBeastId: 'youmingyingbao',
    yearsLabel: '高百年',
    bonusHp: 25,
    bonusMp: 10,
    bonusAtk: 6,
    bonusDef: 2,
    bonusSpd: 10,
    bonusCrit: 0.06,
    description: '速度 +10，暴击 +6%。猎杀幽冥影豹有概率掉落。',
  },
  {
    id: 'bone_lion_arm',
    name: '火焰魔狮·炽炎右臂骨',
    slot: 'arm',
    rarity: '稀有',
    sourceBeastId: 'huoyanmoshi',
    yearsLabel: '高百年',
    bonusHp: 30,
    bonusMp: 12,
    bonusAtk: 14,
    bonusDef: 3,
    bonusSpd: 2,
    bonusCrit: 0.04,
    passiveDamageMult: 0.1,
    description: '攻击 +14，被动【炽炎增幅】：所有伤害 +10%！',
  },
  {
    id: 'bone_tiger_torso',
    name: '千年鬼虎·幽魂躯干骨',
    slot: 'torso',
    rarity: '顶级',
    sourceBeastId: 'qiannian_guihu',
    yearsLabel: '千年魂骨',
    bonusHp: 95,
    bonusMp: 28,
    bonusAtk: 12,
    bonusDef: 10,
    bonusSpd: 4,
    bonusCrit: 0.04,
    passiveMpRegen: 5,
    description: '生命 +95，攻 +12，防 +10，被动【生生不息】：每回合自动回复 5 魂力！',
  },
  {
    id: 'bone_spider_external',
    name: '外附魂骨·八蛛矛',
    slot: 'external',
    rarity: '顶级',
    sourceBeastId: 'renmianmozhu',
    yearsLabel: '稀世外附',
    bonusHp: 45,
    bonusMp: 18,
    bonusAtk: 16,
    bonusDef: 4,
    bonusSpd: 8,
    bonusCrit: 0.08,
    passiveLifesteal: 0.12,
    description: '极稀有的外附魂骨！攻 +16，速 +8，暴击 +8%，被动【嗜血吞噬】：造成伤害的 12% 转化为自身生命！',
  },
];

export function getSoulBoneById(id: string | undefined): SoulBoneDef | undefined {
  if (!id) return undefined;
  return SOUL_BONES.find((b) => b.id === id);
}

export function getSoulBoneSlotLabel(slot: SoulBoneSlot): string {
  switch (slot) {
    case 'torso':
      return '躯干骨';
    case 'arm':
      return '右臂骨';
    case 'leg':
      return '右腿骨';
    case 'external':
      return '外附魂骨';
  }
}
