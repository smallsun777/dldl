import { PlayerState } from '../types';

export interface EncounterChoiceDef {
  id: string;
  label: string;
  hint: string;
  kind: 'buy' | 'reward' | 'heal' | 'battle' | 'leave';
  coinCost?: number;
  itemCost?: { id: string; count: number };
  coinReward?: number;
  expReward?: number;
  mentalReward?: number;
  itemReward?: { id: string; count: number };
  healFull?: boolean;
  battle?: {
    enemyId: string;
    bonusCoins: number;
    bonusItem?: { id: string; count: number };
    isElite?: boolean;
  };
}

export interface OverworldEncounterDef {
  id: string;
  title: string;
  badge: string;
  accentColor: string;
  description: string;
  choices: EncounterChoiceDef[];
}

export const OVERWORLD_ENCOUNTERS: OverworldEncounterDef[] = [
  {
    id: 'enc_black_market',
    title: '神秘黑市魂商',
    badge: '限时奇遇 · 黑市',
    accentColor: '#facc15',
    description: '一名披着灰袍的游方魂商低声拦住你：“相逢即是缘，这些稀罕货今日只卖半价……”',
    choices: [
      {
        id: 'buy_crystal',
        label: '购入【神赐灵晶 ×1】',
        hint: '仅需 90 魂币（半价）',
        kind: 'buy',
        coinCost: 90,
        itemReward: { id: 'ring_crystal', count: 1 },
      },
      {
        id: 'buy_god_pill',
        label: '购入【神赐仙露丹 ×1】',
        hint: '仅需 70 魂币（大幅升经验）',
        kind: 'buy',
        coinCost: 70,
        itemReward: { id: 'god_exp_pill', count: 1 },
      },
      {
        id: 'leave',
        label: '谢绝离开',
        hint: '不消耗资源',
        kind: 'leave',
      },
    ],
  },
  {
    id: 'enc_spirit_herb',
    title: '冰火遗珍仙草',
    badge: '天地奇遇 · 仙草',
    accentColor: '#34d399',
    description: '灵气缭绕的岩缝间绽放着一株罕见的莹白仙草，淡淡药香令你的精神海微微共鸣。',
    choices: [
      {
        id: 'refine_mental',
        label: '炼化凝神',
        hint: '永久精神力 +25（扩充魂环上限）',
        kind: 'reward',
        mentalReward: 25,
      },
      {
        id: 'absorb_qi',
        label: '汲取灵气',
        hint: '获得大量经验并回满血蓝',
        kind: 'heal',
        expReward: 260,
        healFull: true,
      },
    ],
  },
  {
    id: 'enc_patrol_ambush',
    title: '武魂殿巡逻队',
    badge: '险境奇遇 · 伏击',
    accentColor: '#f87171',
    description: '一队武魂殿执事巡逻至此，目光锐利地打量着你身上的魂环气息：“留下查验！”',
    choices: [
      {
        id: 'fight_patrol',
        label: '⚔ 拔刃迎战',
        hint: '胜利额外得 +280 魂币、强化石 ×2',
        kind: 'battle',
        battle: {
          enemyId: 'duel_lingfeng',
          bonusCoins: 280,
          bonusItem: { id: 'enhance_stone', count: 2 },
        },
      },
      {
        id: 'stealth_away',
        label: '💨 隐匿绕行',
        hint: '安全脱离，不损耗状态',
        kind: 'leave',
      },
    ],
  },
  {
    id: 'enc_ancient_stele',
    title: '远古魂师遗迹碑',
    badge: '机缘奇遇 · 碑文',
    accentColor: '#818cf8',
    description: '半埋于草丛中的残碑刻着上古魂师的修炼手记，字迹虽斑驳却隐含破境玄机。',
    choices: [
      {
        id: 'study_stele',
        label: '🧘 参悟碑意',
        hint: '+220 经验 · 永久精神力 +15',
        kind: 'reward',
        expReward: 220,
        mentalReward: 15,
      },
      {
        id: 'loot_chest',
        label: '🗝 搜寻碑底暗格',
        hint: '直接获得 +220 魂币',
        kind: 'reward',
        coinReward: 220,
      },
    ],
  },
  {
    id: 'enc_wounded_beast',
    title: '受伤的珍稀魂兽',
    badge: '善缘奇遇 · 魂灵',
    accentColor: '#f472b6',
    description: '一只幼小的灵兽蜷缩在古树下轻声哀鸣，似是误触了猎魂者的陷阱。',
    choices: [
      {
        id: 'heal_beast',
        label: '💚 赠金疮药救治',
        hint: '耗 1 金疮药 → 契约珠×2 + 护心丹×1',
        kind: 'buy',
        itemCost: { id: 'hp_potion', count: 1 },
        itemReward: { id: 'soul_seal', count: 2 },
        coinReward: 60,
      },
      {
        id: 'gather_herb',
        label: '🌿 采集周边灵草',
        hint: '获得 +120 魂币',
        kind: 'reward',
        coinReward: 120,
      },
    ],
  },
  {
    id: 'enc_beast_tide',
    title: '魂兽潮先遣精英',
    badge: '限时挑战 · 兽潮',
    accentColor: '#fb923c',
    description: '林间兽吼震天，一只狂躁的精英魂兽率先冲出兽群！击退它可夺得丰厚战利品。',
    choices: [
      {
        id: 'defend_tide',
        label: '⚔ 迎战精英魂兽',
        hint: '胜利额外得 +320 魂币、神赐灵晶 ×1',
        kind: 'battle',
        battle: {
          enemyId: 'qiannian_guihu',
          bonusCoins: 320,
          bonusItem: { id: 'ring_crystal', count: 1 },
          isElite: true,
        },
      },
      {
        id: 'evade_tide',
        label: '🛡 暂避锋芒',
        hint: '安全离开',
        kind: 'leave',
      },
    ],
  },
];

export function getEncounterById(id: string): OverworldEncounterDef | undefined {
  return OVERWORLD_ENCOUNTERS.find((e) => e.id === id);
}

export function rollOverworldEncounter(player: PlayerState): OverworldEncounterDef {
  // Slightly prefer higher-value encounters at higher levels
  const pool =
    player.level >= 20
      ? OVERWORLD_ENCOUNTERS
      : OVERWORLD_ENCOUNTERS.filter((e) => e.id !== 'enc_beast_tide');
  return pool[Math.floor(Math.random() * pool.length)] ?? OVERWORLD_ENCOUNTERS[0];
}
