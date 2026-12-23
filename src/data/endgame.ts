import { GodhoodPath, PlayerState, SoulSkill } from '../types';

export interface HellRoadStageDef {
  stage: number;
  id: string;
  title: string;
  subtitle: string;
  enemyId: string;
  enemyLevel: number;
  enemyYears: number;
  escortId?: string;
  escortLevel?: number;
  escortYears?: number;
  telegraphName?: string;
  rewardExp: number;
  rewardCoins: number;
  rewardItem?: { id: string; count: number };
  awakensDomain?: boolean;
}

export interface GodTrialStageDef {
  stage: number;
  id: string;
  path: GodhoodPath;
  title: string;
  subtitle: string;
  enemyId: string;
  enemyLevel: number;
  enemyYears: number;
  telegraphName?: string;
  rewardCoins: number;
  rewardItem?: { id: string; count: number };
  ascendsToGod?: boolean;
}

export const HELL_ROAD_STAGES: HellRoadStageDef[] = [
  {
    stage: 1,
    id: 'hell_1',
    title: '第一关 · 血雾角斗场',
    subtitle: '禁绝普通魂环技，以暗器、魂骨技与领域破阵！',
    enemyId: 'jifeng_langwang',
    enemyLevel: 62,
    enemyYears: 32000,
    escortId: 'youming_bao',
    escortLevel: 58,
    escortYears: 22000,
    telegraphName: '血雾嗜魂爪',
    rewardExp: 1200,
    rewardCoins: 420,
    rewardItem: { id: 'enhance_stone', count: 3 },
  },
  {
    stage: 2,
    id: 'hell_2',
    title: '第二关 · 杀戮暗金殿',
    subtitle: '直面狂暴万年暗金恐爪熊，善用破招打断与异常联动。',
    enemyId: 'anjin_xiong',
    enemyLevel: 72,
    enemyYears: 58000,
    telegraphName: '暗金撕天爪',
    rewardExp: 2200,
    rewardCoins: 680,
    rewardItem: { id: 'ring_crystal', count: 1 },
  },
  {
    stage: 3,
    id: 'hell_3',
    title: '终极关 · 十首烈阳蛇',
    subtitle: '穿越地狱路最终考验，觉醒强化版【杀神领域·修罗真域】！',
    enemyId: 'chiyan_huofenghuang',
    enemyLevel: 82,
    enemyYears: 100000,
    telegraphName: '十首焚天焰',
    rewardExp: 4200,
    rewardCoins: 1800,
    rewardItem: { id: 'ring_crystal', count: 2 },
    awakensDomain: true,
  },
];

export const GOD_TRIAL_STAGES: GodTrialStageDef[] = [
  // Sea God path
  {
    stage: 1,
    id: 'god_sea_1',
    path: 'sea_god',
    title: '海神一考 · 圣柱潮汐',
    subtitle: '迎战海神圣柱守护虚影，凝练神识。',
    enemyId: 'tianqing_niumang',
    enemyLevel: 92,
    enemyYears: 100000,
    telegraphName: '瀚海雷霆劫',
    rewardCoins: 900,
    rewardItem: { id: 'ring_crystal', count: 1 },
  },
  {
    stage: 2,
    id: 'god_sea_2',
    path: 'sea_god',
    title: '海神二考 · 大祭司镜像',
    subtitle: '击败巅峰波塞西的海洋神念投影。',
    enemyId: 'duel_bosaixi',
    enemyLevel: 96,
    enemyYears: 100000,
    telegraphName: '海神惊涛怒',
    rewardCoins: 1400,
    rewardItem: { id: 'god_exp_pill', count: 2 },
  },
  {
    stage: 3,
    id: 'god_sea_3',
    path: 'sea_god',
    title: '海神终考 · 百级飞升',
    subtitle: '斩碎深海百万年魔鲸神劫，晋升 Lv.100【海神】并获第10金红神环！',
    enemyId: 'shenhai_mojing',
    enemyLevel: 99,
    enemyYears: 999999,
    telegraphName: '百万年·瀚海灭世',
    rewardCoins: 3000,
    rewardItem: { id: 'ring_crystal', count: 3 },
    ascendsToGod: true,
  },
  // Asura God path
  {
    stage: 1,
    id: 'god_asura_1',
    path: 'asura_god',
    title: '修罗一考 · 血柱镇煞',
    subtitle: '以杀止杀，直面修罗神柱守卫。',
    enemyId: 'tianqing_niumang',
    enemyLevel: 92,
    enemyYears: 100000,
    telegraphName: '修罗血雷破',
    rewardCoins: 900,
    rewardItem: { id: 'ring_crystal', count: 1 },
  },
  {
    stage: 2,
    id: 'god_asura_2',
    path: 'asura_god',
    title: '修罗二考 · 杀神护法影',
    subtitle: '在极限压迫下破招斩灭护法神影。',
    enemyId: 'duel_huliena',
    enemyLevel: 96,
    enemyYears: 100000,
    telegraphName: '修罗魅魂斩',
    rewardCoins: 1400,
    rewardItem: { id: 'god_exp_pill', count: 2 },
  },
  {
    stage: 3,
    id: 'god_asura_3',
    path: 'asura_god',
    title: '修罗终考 · 百级飞升',
    subtitle: '击溃森林神王泰坦化身，晋升 Lv.100【修罗神】并获第10金红神环！',
    enemyId: 'titian_juyuan',
    enemyLevel: 99,
    enemyYears: 999999,
    telegraphName: '修罗灭界斩',
    rewardCoins: 3000,
    rewardItem: { id: 'ring_crystal', count: 3 },
    ascendsToGod: true,
  },
];

export function isHellRoadUnlocked(player: PlayerState): boolean {
  return player.level >= 55 || player.towerFloor >= 12 || Boolean(player.hellRoadCleared);
}

export function isGodTrialUnlocked(player: PlayerState): boolean {
  return (
    (player.level >= 90 && player.rings.length >= 9) ||
    player.towerFloor >= 20 ||
    Boolean(player.godRingUnlocked)
  );
}

export function getHellRoadStage(stage: number): HellRoadStageDef | undefined {
  return HELL_ROAD_STAGES.find((s) => s.stage === stage);
}

export function getGodTrialStagesByPath(path: GodhoodPath): GodTrialStageDef[] {
  return GOD_TRIAL_STAGES.filter((s) => s.path === path);
}

export function getGodTrialStage(path: GodhoodPath, stage: number): GodTrialStageDef | undefined {
  return GOD_TRIAL_STAGES.find((s) => s.path === path && s.stage === stage);
}

export function getGodSkillForPath(path: GodhoodPath): SoulSkill {
  if (path === 'asura_god') {
    return {
      id: 'god_skill_asura',
      name: '修罗魔剑·审判斩',
      mpCost: 26,
      powerMultiplier: 2.55,
      hitCount: 2,
      isAoe: true,
      target: 'enemy',
      effectType: 'burn',
      effectChance: 0.9,
      effectValue: 0.45,
      effectTurns: 3,
      preferredSoulTypes: [],
      vfxType: 'fire',
      description: '修罗神位终极神技！双段血炎剑罡横扫全体，必可破招并施加 3 回合神火灼烧！',
    };
  }
  return {
    id: 'god_skill_sea',
    name: '海神十三戟·无定风波',
    mpCost: 26,
    powerMultiplier: 2.35,
    isAoe: true,
    target: 'enemy',
    effectType: 'bind',
    effectChance: 0.9,
    effectValue: 0,
    effectTurns: 1,
    preferredSoulTypes: [],
    vfxType: 'light',
    description: '海神神位终极神技！黄金三叉戟镇压全场，必可破招并有 90% 概率定身所有敌方！',
  };
}
