import { Rarity, RoguePactId, RogueRoomKind } from '../types';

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
  isEliteRoom?: boolean;
  roomKind?: RogueRoomKind;
  label: string;
  bgKey: 'bg_forest' | 'bg_stardou' | 'bg_icefire' | 'bg_tower' | 'bg_seagod';
  lead: RogueFloorUnitSpec;
  escorts: RogueFloorUnitSpec[];
  spdMult?: number;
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
  dropsRelic?: boolean;
}

export interface RogueRelicDef {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  accentColor: string;
  shortDesc: string;
  description: string;
}

export const ROGUE_RELICS: RogueRelicDef[] = [
  {
    id: 'rel_soul_core',
    name: '星斗魂核',
    icon: '💎',
    rarity: '稀有',
    accentColor: '#38bdf8',
    shortDesc: '开战共鸣 +2，魂力上限感 +15MP/回',
    description: '每层秘境开战立刻获得 +2 武魂共鸣，且每回合额外回复 15 魂力。',
  },
  {
    id: 'rel_time_hourglass',
    name: '流光沙漏',
    icon: '⏳',
    rarity: '顶级',
    accentColor: '#facc15',
    shortDesc: '速度 +22%，先手伤害 +18%',
    description: '战斗中速度额外提升 22%，且速度高于目标时最终伤害 +18%。',
  },
  {
    id: 'rel_blood_chalice',
    name: '赤血圣杯',
    icon: '🍷',
    rarity: '顶级',
    accentColor: '#f43f5e',
    shortDesc: '吸血 +10%，暴伤 +18%',
    description: '攻击回复 10% 生命值，暴击伤害系数额外 +18%。',
  },
  {
    id: 'rel_mirror_aegis',
    name: '玄龟镜盾',
    icon: '🪞',
    rarity: '稀有',
    accentColor: '#2dd4bf',
    shortDesc: '开战获 35% 护盾，受伤 -10%',
    description: '每层秘境开战自动展开 35% 最大生命护盾，且全程受伤降低 10%。',
  },
  {
    id: 'rel_venom_fang',
    name: '万毒蛇牙',
    icon: '🐍',
    rarity: '稀有',
    accentColor: '#4ade80',
    shortDesc: '毒灼与联动伤害 +35%',
    description: '中毒、灼烧与元素联动爆发（引爆/蚀骨/破防）威力提升 35%。',
  },
  {
    id: 'rel_breaker_seal',
    name: '破天古印',
    icon: '🔱',
    rarity: '顶级',
    accentColor: '#fb923c',
    shortDesc: '破盾/破招 +40%，无视 14% 防',
    description: '击打护盾或蓄力敌方伤害额外 +40%，所有攻击额外无视 14% 防御。',
  },
  {
    id: 'rel_resonance_bell',
    name: '聚灵古钟',
    icon: '🔔',
    rarity: '稀有',
    accentColor: '#c084fc',
    shortDesc: '开战融合能量 +40，融合伤害 +22%',
    description: '有小队同行时开战融合能量 +40，且武魂融合技伤害提升 22%。',
  },
  {
    id: 'rel_phoenix_feather',
    name: '涅槃凤羽',
    icon: '🪶',
    rarity: '神话',
    accentColor: '#fde047',
    shortDesc: '致命受击时以 45% 血复活 1 次',
    description: '每场秘境战斗限 1 次，致命受击时浴火重生至 45% 生命并净化异常！',
  },
];

export function getRogueRelicById(id: string): RogueRelicDef | undefined {
  return ROGUE_RELICS.find((r) => r.id === id);
}

export function rollRogueRelic(
  ownedRelics: string[],
  rng: () => number = Math.random
): RogueRelicDef {
  const pool = ROGUE_RELICS.filter((r) => !ownedRelics.includes(r.id));
  const src = pool.length > 0 ? pool : ROGUE_RELICS;
  return src[Math.floor(rng() * src.length)] ?? ROGUE_RELICS[0];
}

export interface RogueSynergyDef {
  category: RogueBlessingCategory;
  name: string;
  threshold: number;
  accentColor: string;
  icon: string;
  shortDesc: string;
}

export const ROGUE_SYNERGIES: RogueSynergyDef[] = [
  {
    category: 'offense',
    name: '杀戮共鸣',
    threshold: 3,
    accentColor: '#ef4444',
    icon: '⚔️',
    shortDesc: '伤害 +25% · 暴击额外无视 25% 防御',
  },
  {
    category: 'speed',
    name: '风神连动',
    threshold: 3,
    accentColor: '#38bdf8',
    icon: '💨',
    shortDesc: '速度 +20% · 第 1/4/7... 回合行动后额外再动 1 次',
  },
  {
    category: 'break',
    name: '破阵天威',
    threshold: 3,
    accentColor: '#fbbf24',
    icon: '🔨',
    shortDesc: '破盾/破招立刻 +25MP 并对全体施加 25% 易伤',
  },
  {
    category: 'survival',
    name: '不灭圣体',
    threshold: 3,
    accentColor: '#4ade80',
    icon: '🌿',
    shortDesc: '每回合结束回血 8% 并展开 15% 护盾',
  },
];

export function getActiveRogueSynergies(blessingIds: string[]): RogueSynergyDef[] {
  const counts: Record<RogueBlessingCategory, number> = {
    offense: 0,
    speed: 0,
    break: 0,
    survival: 0,
  };
  for (const id of blessingIds) {
    const def = getRogueBlessingById(id);
    if (def) counts[def.category] += 1;
  }
  return ROGUE_SYNERGIES.filter((s) => counts[s.category] >= s.threshold);
}

export interface RoguePactDef {
  id: RoguePactId;
  name: string;
  icon: string;
  accentColor: string;
  shortDesc: string;
  rewardBonusPct: number;
  mythicBonusPct: number;
}

export const ROGUE_PACTS: RoguePactDef[] = [
  {
    id: 'pact_swift',
    name: '疾风契约',
    icon: '🌪️',
    accentColor: '#38bdf8',
    shortDesc: '敌方速度 +30%',
    rewardBonusPct: 0.2,
    mythicBonusPct: 0.08,
  },
  {
    id: 'pact_no_heal',
    name: '禁药契约',
    icon: '🚫',
    accentColor: '#f43f5e',
    shortDesc: '秘境内禁用金疮药',
    rewardBonusPct: 0.28,
    mythicBonusPct: 0.12,
  },
  {
    id: 'pact_double_shield',
    name: '铁壁契约',
    icon: '🛡️',
    accentColor: '#fbbf24',
    shortDesc: '敌方护盾翻倍，普通层也带盾',
    rewardBonusPct: 0.25,
    mythicBonusPct: 0.1,
  },
  {
    id: 'pact_iron_foe',
    name: '修罗契约',
    icon: '☠️',
    accentColor: '#c084fc',
    shortDesc: '敌方 HP+30% · 攻击+18%',
    rewardBonusPct: 0.35,
    mythicBonusPct: 0.15,
  },
];

export function getRoguePactDef(id: RoguePactId): RoguePactDef | undefined {
  return ROGUE_PACTS.find((p) => p.id === id);
}

export function getPactRewardMult(pacts: RoguePactId[] = []): number {
  return (
    1 +
    pacts.reduce((sum, id) => sum + (getRoguePactDef(id)?.rewardBonusPct ?? 0), 0)
  );
}

export function getPactMythicBonus(pacts: RoguePactId[] = []): number {
  return pacts.reduce((sum, id) => sum + (getRoguePactDef(id)?.mythicBonusPct ?? 0), 0);
}

export function rollNextRogueRooms(
  nextFloor: number,
  rng: () => number = Math.random
): RogueRoomKind[] {
  if (nextFloor % 3 === 0) return ['boss'];
  const fightRooms: RogueRoomKind[] = ['combat', 'elite'];
  const utilRooms: RogueRoomKind[] = ['camp', 'altar'];
  const picked: RogueRoomKind[] = [];
  picked.push(fightRooms[Math.floor(rng() * fightRooms.length)]);
  picked.push(utilRooms[Math.floor(rng() * utilRooms.length)]);
  const rest = (['combat', 'elite', 'camp', 'altar'] as RogueRoomKind[]).filter(
    (r) => !picked.includes(r)
  );
  picked.push(rest[Math.floor(rng() * rest.length)]);
  return picked;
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
  rng: () => number = Math.random,
  roomKind?: RogueRoomKind,
  pacts: RoguePactId[] = []
): RogueFloorEncounter {
  const safeFloor = Math.max(1, floor);
  const isBossFloor = roomKind === 'boss' || safeFloor % 3 === 0;
  const isEliteRoom = !isBossFloor && roomKind === 'elite';
  const ironHp = pacts.includes('pact_iron_foe') ? 1.3 : 1.0;
  const ironAtk = pacts.includes('pact_iron_foe') ? 1.18 : 1.0;
  const swiftSpd = pacts.includes('pact_swift') ? 1.3 : 1.0;
  const doubleShield = pacts.includes('pact_double_shield');
  const rewardMult = getPactRewardMult(pacts);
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
      roomKind: 'boss',
      label: `星斗秘境 · 第 ${safeFloor} 层（首领）`,
      bgKey,
      lead: {
        beastId: boss.id,
        level: baseLv + 2,
        years: Math.min(1000000, 12000 + safeFloor * 14000),
        hpMult: 1.75 * scale * ironHp,
        atkMult: 1.25 * (1 + (safeFloor - 1) * 0.08) * ironAtk,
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
                hpMult: 0.9 * (1 + (safeFloor - 1) * 0.06) * ironHp,
                atkMult: 0.95 * (1 + (safeFloor - 1) * 0.04) * ironAtk,
                defMult: 1.0,
              },
            ]
          : [],
      spdMult: swiftSpd,
      shieldPct: doubleShield ? 0.36 : 0.18,
      shieldEveryTurns: 4,
      shieldReflectPct: safeFloor >= 9 ? 0.12 : undefined,
      inflictPlayerDot: boss.dot
        ? { type: boss.dot, pct: 0.05, turns: 2, everyTurns: 2 }
        : undefined,
      rewardCoins: Math.round((220 + safeFloor * 85) * rewardMult),
      rewardExp: Math.round((300 + safeFloor * 120) * rewardMult),
      dropsGear: true,
      dropsCrystal: true,
      dropsRelic: true,
    };
  }

  const pick1 = NORMAL_POOL[Math.floor(rng() * NORMAL_POOL.length)];
  const pick2 = NORMAL_POOL[Math.floor(rng() * NORMAL_POOL.length)];
  return {
    floor: safeFloor,
    isBossFloor: false,
    isEliteRoom,
    roomKind: isEliteRoom ? 'elite' : 'combat',
    label: isEliteRoom
      ? `星斗秘境 · 第 ${safeFloor} 层（精英奇物房）`
      : `星斗秘境 · 第 ${safeFloor} 层`,
    bgKey,
    lead: {
      beastId: pick1,
      level: isEliteRoom ? baseLv + 2 : baseLv,
      years: Math.min(180000, (isEliteRoom ? 4500 : 800) + safeFloor * 3500),
      hpMult: (isEliteRoom ? 1.48 : 1.05) * scale * ironHp,
      atkMult: (isEliteRoom ? 1.2 : 1.0) * (1 + (safeFloor - 1) * 0.06) * ironAtk,
      defMult: (isEliteRoom ? 1.15 : 1.0) * (1 + (safeFloor - 1) * 0.04),
      telegraphName: isEliteRoom ? '精英狂暴强袭' : undefined,
    },
    escorts: [
      {
        beastId: pick2,
        level: Math.max(8, baseLv - (isEliteRoom ? 0 : 1)),
        years: Math.min(120000, 600 + safeFloor * 2800),
        hpMult: (isEliteRoom ? 1.0 : 0.85) * scale * ironHp,
        atkMult: (isEliteRoom ? 1.05 : 0.9) * (1 + (safeFloor - 1) * 0.05) * ironAtk,
        defMult: 0.95 * (1 + (safeFloor - 1) * 0.04),
      },
    ],
    spdMult: swiftSpd,
    shieldPct: doubleShield ? (isEliteRoom ? 0.28 : 0.16) : isEliteRoom ? 0.14 : undefined,
    rewardCoins: Math.round(((isEliteRoom ? 185 : 110) + safeFloor * (isEliteRoom ? 65 : 45)) * rewardMult),
    rewardExp: Math.round(((isEliteRoom ? 250 : 160) + safeFloor * (isEliteRoom ? 95 : 65)) * rewardMult),
    dropsGear: isEliteRoom,
    dropsCrystal: false,
    dropsRelic: isEliteRoom,
  };
}
