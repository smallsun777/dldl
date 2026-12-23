import { Rarity } from '../types';

export type RogueBlessingCategory = 'offense' | 'speed' | 'break' | 'survival';

export interface RogueBlessingDef {
  id: string;
  name: string;
  category: RogueBlessingCategory;
  rarity: Rarity;
  accentColor: string;
  icon: string;
  shortDesc: string;
  description: string;
}

export const ROGUE_BLESSINGS: RogueBlessingDef[] = [
  // Offense (4)
  {
    id: 'bl_atk_edge',
    name: '昊天锋芒',
    category: 'offense',
    rarity: '优秀',
    accentColor: '#f87171',
    icon: '⚔️',
    shortDesc: '伤害 +18%',
    description: '战意沸腾，所有攻击与魂技造成的最终伤害提升 18%。',
  },
  {
    id: 'bl_crit_eye',
    name: '鹰眼破绽',
    category: 'offense',
    rarity: '稀有',
    accentColor: '#fbbf24',
    icon: '🎯',
    shortDesc: '暴击率 +14%，暴伤 +22%',
    description: '洞悉魂兽弱点，暴击率 +14%，暴击伤害系数额外 +22%。',
  },
  {
    id: 'bl_exec_blade',
    name: '修罗斩杀令',
    category: 'offense',
    rarity: '顶级',
    accentColor: '#ef4444',
    icon: '🗡️',
    shortDesc: '残血(≤40%)伤害 +35%',
    description: '对生命值低于或等于 40% 的敌方单位，造成额外 35% 处决伤害。',
  },
  {
    id: 'bl_status_amp',
    name: '冰火淬蚀',
    category: 'offense',
    rarity: '稀有',
    accentColor: '#fb923c',
    icon: '🔥',
    shortDesc: '灼烧/中毒/联动伤害 +40%',
    description: '持续伤害与元素联动爆发（引爆/蚀骨）威力提升 40%。',
  },

  // Speed & Flow (4)
  {
    id: 'bl_speed_surge',
    name: '风神之翼',
    category: 'speed',
    rarity: '稀有',
    accentColor: '#38bdf8',
    icon: '💨',
    shortDesc: '速度 +35%',
    description: '身法暴涨，战斗中速度提升 35%，直接重排每回合出手顺序！',
  },
  {
    id: 'bl_resonance_fast',
    name: '双魂共振',
    category: 'speed',
    rarity: '稀有',
    accentColor: '#a78bfa',
    icon: '✨',
    shortDesc: '融合共鸣 +8/回合，融合伤害 +20%',
    description: '每回合结束额外获得 +8 融合共鸣，武魂融合技伤害提升 20%。',
  },
  {
    id: 'bl_mp_flow',
    name: '蓝银源泉',
    category: 'speed',
    rarity: '优秀',
    accentColor: '#60a5fa',
    icon: '💧',
    shortDesc: '每回合回蓝 +14，耗蓝 -15%',
    description: '魂力如溪流不绝，每回合自动恢复 14 魂力且魂技消耗降低 15%。',
  },
  {
    id: 'bl_combo_rhythm',
    name: '乱披风连势',
    category: 'speed',
    rarity: '顶级',
    accentColor: '#f59e0b',
    icon: '🌀',
    shortDesc: '多段/暗器/骨技伤害 +26%',
    description: '连击节奏递增，多段魂技、唐门暗器与魂骨技伤害提升 26%。',
  },

  // Break & Shield (4)
  {
    id: 'bl_shield_breaker',
    name: '破甲真意',
    category: 'break',
    rarity: '稀有',
    accentColor: '#34d399',
    icon: '🔨',
    shortDesc: '破盾/破招伤害 +45%',
    description: '攻击护盾或蓄力敌方时，伤害与破招削弱效果提升 45%。',
  },
  {
    id: 'bl_armor_pen',
    name: '破魂穿甲',
    category: 'break',
    rarity: '顶级',
    accentColor: '#818cf8',
    icon: '⚡',
    shortDesc: '无视目标 20% 防御',
    description: '锐气直透内甲，所有攻击额外无视目标 20% 防御力。',
  },
  {
    id: 'bl_opening_guard',
    name: '玄武庇佑',
    category: 'break',
    rarity: '优秀',
    accentColor: '#2dd4bf',
    icon: '🛡️',
    shortDesc: '开战获 28% 护盾',
    description: '每层秘境开战时自动展开相当于最大生命 28% 的玄武护盾。',
  },
  {
    id: 'bl_thorns',
    name: '昊天反震',
    category: 'break',
    rarity: '稀有',
    accentColor: '#e879f9',
    icon: '💥',
    shortDesc: '受击反震 18% 伤害',
    description: '受到敌方直接攻击时，将 18% 实际伤害反震给攻击者。',
  },

  // Survival (4)
  {
    id: 'bl_vampiric',
    name: '噬魂血脉',
    category: 'survival',
    rarity: '顶级',
    accentColor: '#f43f5e',
    icon: '🩸',
    shortDesc: '吸血 +10%，团本吸血惩罚减半',
    description: '造成伤害时恢复 10% 生命，并在高难团本中保留更高吸血效率。',
  },
  {
    id: 'bl_regen_spring',
    name: '冰火生机',
    category: 'survival',
    rarity: '优秀',
    accentColor: '#4ade80',
    icon: '🌿',
    shortDesc: '每回合回血 6% 最大生命',
    description: '温润灵气护体，每回合结束时恢复 6% 最大生命值。',
  },
  {
    id: 'bl_iron_will',
    name: '泰坦刚毅',
    category: 'survival',
    rarity: '稀有',
    accentColor: '#cbd5e1',
    icon: '🗿',
    shortDesc: '受伤 -16%',
    description: '筋骨如玄铁般坚韧，受到来自敌方与持续效果的伤害降低 16%。',
  },
  {
    id: 'bl_cleanse_guard',
    name: '九心净体',
    category: 'survival',
    rarity: '稀有',
    accentColor: '#f9a8d4',
    icon: '🌸',
    shortDesc: '防御额外回血 18% 且必清异常',
    description: '执行【防御】时除免伤净化外，额外恢复 18% 最大生命值。',
  },
];

export function getRogueBlessingById(id: string): RogueBlessingDef | undefined {
  return ROGUE_BLESSINGS.find((b) => b.id === id);
}

export function rollBlessingChoices(
  ownedIds: string[],
  count = 3,
  rng: () => number = Math.random
): RogueBlessingDef[] {
  const pool = ROGUE_BLESSINGS.filter((b) => !ownedIds.includes(b.id));
  const src = pool.length >= count ? [...pool] : [...ROGUE_BLESSINGS];
  const picked: RogueBlessingDef[] = [];
  while (picked.length < count && src.length > 0) {
    const idx = Math.floor(rng() * src.length);
    picked.push(src.splice(idx, 1)[0]);
  }
  return picked;
}

export interface RogueFloorUnitSpec {
  beastId: string;
  level: number;
  years: number;
  hpMult: number;
  atkMult: number;
  defMult: number;
  telegraphName?: string;
}

export interface RogueFloorEncounter {
  floor: number;
  isBossFloor: boolean;
  label: string;
  bgKey: 'bg_forest' | 'bg_stardou' | 'bg_icefire' | 'bg_tower' | 'bg_seagod';
  lead: RogueFloorUnitSpec;
  escorts: RogueFloorUnitSpec[];
  shieldPct?: number;
  shieldEveryTurns?: number;
  shieldReflectPct?: number;
  inflictPlayerDot?: {
    type: 'poison' | 'burn';
    pct: number;
    turns: number;
    everyTurns: number;
  };
  rewardCoins: number;
  rewardExp: number;
  dropsGear: boolean;
  dropsCrystal: boolean;
}

const NORMAL_POOL = [
  'fenglang',
  'mantuo_she',
  'guiteng',
  'youminglang',
  'huoyanmoshi',
  'youmingyingbao',
  'bingbi_xie',
  'mohun_shayu',
];

const BOSS_POOL: Array<{ id: string; telegraph: string; dot?: 'poison' | 'burn' }> = [
  { id: 'renmianmozhu', telegraph: '秘境蛛王毒煞', dot: 'poison' },
  { id: 'titian_juyuan', telegraph: '秘境泰坦震天' },
  { id: 'tianqing_niumang', telegraph: '青蟒迟钝雷域' },
  { id: 'chiyan_huofenghuang', telegraph: '业火凤凰灭世', dot: 'burn' },
  { id: 'shenhai_mojing', telegraph: '魔渊深海怒雷' },
  { id: 'anmo_xieshenhu', telegraph: '暗魔修罗噬天', dot: 'burn' },
];

export function buildRogueFloorEncounter(
  playerLevel: number,
  floor: number,
  rng: () => number = Math.random
): RogueFloorEncounter {
  const safeFloor = Math.max(1, floor);
  const isBossFloor = safeFloor % 3 === 0;
  const baseLv = Math.max(12, Math.min(110, Math.round(playerLevel + (safeFloor - 1) * 2.2)));
  const scale = 1 + (safeFloor - 1) * 0.14;
  const bgs: RogueFloorEncounter['bgKey'][] = [
    'bg_stardou',
    'bg_icefire',
    'bg_tower',
    'bg_seagod',
  ];
  const bgKey = bgs[(safeFloor - 1) % bgs.length];

  if (isBossFloor) {
    const bossIdx = Math.floor((safeFloor / 3 - 1) % BOSS_POOL.length);
    const boss = BOSS_POOL[bossIdx];
    const escortId = NORMAL_POOL[Math.min(NORMAL_POOL.length - 1, Math.floor(rng() * NORMAL_POOL.length))];
    return {
      floor: safeFloor,
      isBossFloor: true,
      label: `星斗秘境 · 第 ${safeFloor} 层（首领）`,
      bgKey,
      lead: {
        beastId: boss.id,
        level: baseLv + 2,
        years: Math.min(1000000, 12000 + safeFloor * 14000),
        hpMult: 1.75 * scale,
        atkMult: 1.25 * (1 + (safeFloor - 1) * 0.08),
        defMult: 1.18 * (1 + (safeFloor - 1) * 0.05),
        telegraphName: boss.telegraph,
      },
      escorts:
        safeFloor >= 6
          ? [
              {
                beastId: escortId,
                level: Math.max(10, baseLv - 2),
                years: 5000 + safeFloor * 3000,
                hpMult: 0.9 * (1 + (safeFloor - 1) * 0.06),
                atkMult: 0.95 * (1 + (safeFloor - 1) * 0.04),
                defMult: 1.0,
              },
            ]
          : [],
      shieldPct: 0.18,
      shieldEveryTurns: 4,
      shieldReflectPct: safeFloor >= 9 ? 0.12 : undefined,
      inflictPlayerDot: boss.dot
        ? { type: boss.dot, pct: 0.05, turns: 2, everyTurns: 2 }
        : undefined,
      rewardCoins: Math.round(220 + safeFloor * 85),
      rewardExp: Math.round(300 + safeFloor * 120),
      dropsGear: true,
      dropsCrystal: true,
    };
  }

  const pick1 = NORMAL_POOL[Math.floor(rng() * NORMAL_POOL.length)];
  const pick2 = NORMAL_POOL[Math.floor(rng() * NORMAL_POOL.length)];
  return {
    floor: safeFloor,
    isBossFloor: false,
    label: `星斗秘境 · 第 ${safeFloor} 层`,
    bgKey,
    lead: {
      beastId: pick1,
      level: baseLv,
      years: Math.min(150000, 800 + safeFloor * 3500),
      hpMult: 1.05 * scale,
      atkMult: 1.0 * (1 + (safeFloor - 1) * 0.06),
      defMult: 1.0 * (1 + (safeFloor - 1) * 0.04),
    },
    escorts: [
      {
        beastId: pick2,
        level: Math.max(8, baseLv - 1),
        years: Math.min(120000, 600 + safeFloor * 2800),
        hpMult: 0.85 * scale,
        atkMult: 0.9 * (1 + (safeFloor - 1) * 0.05),
        defMult: 0.95 * (1 + (safeFloor - 1) * 0.04),
      },
    ],
    rewardCoins: Math.round(110 + safeFloor * 45),
    rewardExp: Math.round(160 + safeFloor * 65),
    dropsGear: false,
    dropsCrystal: false,
  };
}
