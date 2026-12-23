import { PlayerState } from '../types';

export interface RaidMechanicFlags {
  escortDamageReduction?: number; // e.g. 0.30 while any escort is alive
  shieldPct?: number; // e.g. 0.22 of maxHp
  shieldEveryTurns?: number; // refresh shield every N rounds if broken
  shieldReflectPct?: number; // e.g. 0.15 reflect damage back to player while shield active
  twinEnrage?: boolean; // when any unit dies, surviving boss(es) enrage (+25% ATK, +15% DEF)
  phase2HealPct?: number; // heal % maxHp when entering phase 2
  phase3Threshold?: number; // e.g. 0.35 HP threshold for phase 3
  inflictPlayerDot?: {
    type: 'poison' | 'burn';
    pct: number; // % of player.maxHp per turn
    turns: number;
    everyTurns: number;
  };
  mpDrainPerTurn?: number;
  enrageTurn?: number; // hard turn enrage timer
  soloPressure?: boolean; // anti-solo divine suppression when 0 companions alive
  controlImmune?: boolean; // boss resists ordinary bind (break/shatter still works)
  hitTrueDmgPct?: number; // % player maxHp true damage bypassing DEF on direct hit
  heavyTrueDmgPct?: number; // % player maxHp true damage bypassing DEF on heavy attack
  spdMult?: number; // speed multiplier for raid boss & escorts
}

export interface RaidUnitSpec {
  beastId: string;
  level: number;
  years: number;
  hpMult: number;
  atkMult: number;
  defMult?: number;
  telegraphName?: string;
}

export interface RaidDungeonDef {
  id: string;
  name: string;
  bossTitle: string;
  difficultyLabel: string;
  difficultyTier: 1 | 2 | 3 | 4 | 5;
  recommendedLevel: number;
  unlockLevel: number;
  bgKey: 'bg_forest' | 'bg_arena' | 'bg_stardou' | 'bg_icefire' | 'bg_tower' | 'bg_seagod';
  lead: RaidUnitSpec;
  escorts: RaidUnitSpec[];
  mechanics: RaidMechanicFlags;
  mechanicsSummary: string[];
  wipeHint: string;
  firstClear: {
    coins: number;
    exp: number;
    items: Array<{ id: string; count: number }>;
    hiddenWeapon?: { id: string; count: number };
    boneId?: string;
    fallbackMental?: number;
    fallbackAtk?: number;
    fallbackItem?: { id: string; count: number };
    permHp?: number;
    permAtk?: number;
    permMental?: number;
  };
  repeatCrystalCount?: number;
}

export const RAID_DUNGEONS: RaidDungeonDef[] = [
  {
    id: 'raid_spider_nest',
    name: '人面魔蛛巢穴',
    bossTitle: '毒网女皇',
    difficultyLabel: '困难 ★☆☆',
    difficultyTier: 1,
    recommendedLevel: 38,
    unlockLevel: 28,
    bgKey: 'bg_stardou',
    lead: {
      beastId: 'renmianmozhu',
      level: 48,
      years: 35000,
      hpMult: 3.1,
      atkMult: 1.72,
      defMult: 1.42,
      telegraphName: '剧毒蛛网灭杀',
    },
    escorts: [
      { beastId: 'renmianmozhu', level: 42, years: 8500, hpMult: 1.25, atkMult: 1.28 },
      { beastId: 'renmianmozhu', level: 42, years: 8500, hpMult: 1.25, atkMult: 1.28 },
    ],
    mechanics: {
      escortDamageReduction: 0.3,
      inflictPlayerDot: { type: 'poison', pct: 0.06, turns: 2, everyTurns: 2 },
      phase2HealPct: 0.12,
      heavyTrueDmgPct: 0.06,
    },
    mechanicsSummary: ['护卫减伤30%', '周期剧毒', '二阶段回血12%'],
    wipeHint: '女皇在护卫蜘蛛存活时减伤 30%，且每 2 回合施加剧毒！建议先用群体技清小怪、防住蓄力净化毒伤，并备足金疮药或召小队助战。',
    firstClear: {
      coins: 900,
      exp: 1800,
      items: [{ id: 'ring_crystal', count: 2 }],
      boneId: 'bone_spider_external',
      fallbackMental: 120,
      fallbackItem: { id: 'enhance_stone', count: 5 },
    },
    repeatCrystalCount: 1,
  },
  {
    id: 'raid_titan_throne',
    name: '星斗核心·双王座',
    bossTitle: '泰坦与天青双王',
    difficultyLabel: '极难 ★★☆',
    difficultyTier: 2,
    recommendedLevel: 58,
    unlockLevel: 45,
    bgKey: 'bg_stardou',
    lead: {
      beastId: 'titian_juyuan',
      level: 66,
      years: 100000,
      hpMult: 3.6,
      atkMult: 1.85,
      defMult: 1.48,
      telegraphName: '泰坦苍穹破',
    },
    escorts: [
      {
        beastId: 'tianqing_niumang',
        level: 64,
        years: 100000,
        hpMult: 2.55,
        atkMult: 1.68,
        defMult: 1.4,
        telegraphName: '天青迟钝神爪',
      },
    ],
    mechanics: {
      twinEnrage: true,
      shieldPct: 0.16,
      shieldEveryTurns: 4,
      enrageTurn: 16,
      heavyTrueDmgPct: 0.09,
      spdMult: 1.15,
    },
    mechanicsSummary: ['双王复仇狂暴', '护盾16%', '16回合天劫'],
    wipeHint: '任意一王倒下将触发另一王【复仇狂暴】攻击 +25%！建议均衡压血、用群体/融合技同时击杀，并及时破招打断交替重击。',
    firstClear: {
      coins: 1800,
      exp: 3600,
      items: [{ id: 'ring_crystal', count: 3 }],
      hiddenWeapon: { id: 'hw_buddha_lotus', count: 1 },
      permHp: 260,
    },
    repeatCrystalCount: 1,
  },
  {
    id: 'raid_ice_fire_dragon',
    name: '冰火两仪眼·龙王墓',
    bossTitle: '冰火龙王残魂',
    difficultyLabel: '噩梦 ★★★',
    difficultyTier: 3,
    recommendedLevel: 75,
    unlockLevel: 60,
    bgKey: 'bg_icefire',
    lead: {
      beastId: 'chiyan_huofenghuang',
      level: 82,
      years: 100000,
      hpMult: 4.1,
      atkMult: 1.98,
      defMult: 1.52,
      telegraphName: '炽炎龙王灭世焰',
    },
    escorts: [
      {
        beastId: 'bingbi_xie',
        level: 80,
        years: 100000,
        hpMult: 2.65,
        atkMult: 1.72,
        defMult: 1.45,
        telegraphName: '极冰龙王永冻劫',
      },
    ],
    mechanics: {
      shieldPct: 0.22,
      shieldEveryTurns: 3,
      shieldReflectPct: 0.15,
      inflictPlayerDot: { type: 'burn', pct: 0.06, turns: 2, everyTurns: 2 },
      enrageTurn: 15,
      heavyTrueDmgPct: 0.11,
      spdMult: 1.25,
    },
    mechanicsSummary: ['反伤逆鳞盾22%', '周期灼烧', '15回合天劫'],
    wipeHint: '龙王每 3 回合生成 22% 血量【逆鳞反伤盾】（反伤15%）！留好唐门暗器、破招技或高爆发连携快速击碎护盾，破盾可触发定身与 +40% 易伤！',
    firstClear: {
      coins: 2800,
      exp: 5600,
      items: [{ id: 'ring_crystal', count: 4 }],
      boneId: 'bone_ice_empress_torso',
      fallbackMental: 180,
      fallbackItem: { id: 'god_exp_pill', count: 3 },
    },
    repeatCrystalCount: 1,
  },
  {
    id: 'raid_sea_whale_abyss',
    name: '深海魔渊',
    bossTitle: '百万年魔鲸王',
    difficultyLabel: '炼狱 ★★★★',
    difficultyTier: 4,
    recommendedLevel: 90,
    unlockLevel: 78,
    bgKey: 'bg_seagod',
    lead: {
      beastId: 'shenhai_mojing',
      level: 96,
      years: 999999,
      hpMult: 5.2,
      atkMult: 2.35,
      defMult: 1.56,
      telegraphName: '深海灭世雷暴',
    },
    escorts: [
      { beastId: 'mohun_shayu', level: 90, years: 85000, hpMult: 1.5, atkMult: 1.42 },
      { beastId: 'mohun_shayu', level: 90, years: 85000, hpMult: 1.5, atkMult: 1.42 },
    ],
    mechanics: {
      escortDamageReduction: 0.3,
      shieldPct: 0.24,
      shieldEveryTurns: 4,
      phase3Threshold: 0.35,
      mpDrainPerTurn: 12,
      enrageTurn: 14,
      hitTrueDmgPct: 0.05,
      heavyTrueDmgPct: 0.14,
      spdMult: 1.38,
    },
    mechanicsSummary: ['三阶段灭世', '护卫减伤30%', '每回合吸蓝12', '14回合天劫'],
    wipeHint: '魔鲸王 35% 血进入三阶段且第 14 回合后【天劫狂暴】！每回合吸取 12 魂力，务必带回魂丹/蓝银或海神领域，并尽快集火压血！',
    firstClear: {
      coins: 4500,
      exp: 8000,
      items: [{ id: 'ring_crystal', count: 5 }],
      boneId: 'bone_orca_leg',
      fallbackAtk: 45,
      fallbackItem: { id: 'ring_crystal', count: 3 },
    },
    repeatCrystalCount: 1,
  },
  {
    id: 'raid_asura_god_king',
    name: '神界裂缝·终极团本',
    bossTitle: '毁灭与修罗神影',
    difficultyLabel: '绝世 ★★★★★',
    difficultyTier: 5,
    recommendedLevel: 99,
    unlockLevel: 88,
    bgKey: 'bg_tower',
    lead: {
      beastId: 'anmo_xieshenhu',
      level: 108,
      years: 1000000,
      hpMult: 6.5,
      atkMult: 2.75,
      defMult: 1.75,
      telegraphName: '修罗毁灭神罚',
    },
    escorts: [
      { beastId: 'duel_bosaixi', level: 102, years: 100000, hpMult: 2.6, atkMult: 1.95, defMult: 1.6 },
      { beastId: 'duel_huliena', level: 102, years: 100000, hpMult: 2.6, atkMult: 1.95, defMult: 1.6 },
    ],
    mechanics: {
      soloPressure: true,
      controlImmune: true,
      spdMult: 1.55,
      hitTrueDmgPct: 0.08,
      heavyTrueDmgPct: 0.18,
      escortDamageReduction: 0.3,
      twinEnrage: true,
      shieldPct: 0.28,
      shieldEveryTurns: 3,
      shieldReflectPct: 0.18,
      phase3Threshold: 0.35,
      inflictPlayerDot: { type: 'burn', pct: 0.08, turns: 2, everyTurns: 2 },
      mpDrainPerTurn: 16,
      enrageTurn: 12,
    },
    mechanicsSummary: ['⚠禁单挑威压', '神威免控', '三阶段灭世', '真伤反伤盾28%'],
    wipeHint: '终极团本自带【神界孤立威压】（无存活队友时我方伤害-65%、敌方攻+45%、每回合受14%真伤神罚且Boss回血）！请务必携带 2 名小队伙伴（如波赛西/奥斯卡/宁荣荣解毒续航 + 强攻打融合技破盾），格挡重击真伤！',
    firstClear: {
      coins: 8800,
      exp: 12000,
      items: [{ id: 'ring_crystal', count: 8 }],
      permHp: 400,
      permAtk: 65,
      permMental: 250,
    },
    repeatCrystalCount: 2,
  },
];

export function getRaidDungeonById(id: string | null | undefined): RaidDungeonDef | undefined {
  if (!id) return undefined;
  return RAID_DUNGEONS.find((r) => r.id === id);
}

export function isRaidUnlocked(player: PlayerState, raid: RaidDungeonDef): boolean {
  return player.level >= raid.unlockLevel || Boolean((player.raidClears?.[raid.id] ?? 0) > 0);
}
