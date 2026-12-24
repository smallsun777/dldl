import {
  getCompanionById,
  getCompanionScaledStats,
  getConfiguredPartyIds,
  resolveActiveFusionSkill,
} from '../data/companions';
import { getDomainById, getEffectiveDomainDef } from '../data/domains';
import { getRaidDungeonById } from '../data/dungeons';
import { getGodSkillForPath } from '../data/endgame';
import { chooseEnemySkill, getEnemySkillKit } from '../data/enemySkills';
import { getHiddenWeaponById } from '../data/hiddenWeapons';
import { getEquippedAffixBonuses } from '../data/equipment';
import { getMartialSoulById, getSoulEvolutionDef } from '../data/martialSouls';
import { getActiveRogueSynergies } from '../data/roguelike';
import { createOwnedPet, getPetDefForBeast } from '../data/pets';
import { getSoulBeastById } from '../data/soulBeasts';
import { getSoulBoneById } from '../data/soulBones';
import {
  ActiveDomainState,
  BattleBeastInstance,
  BattleCompanionInstance,
  FusionSkillDef,
  GodhoodPath,
  LinkageTier,
  OwnedPet,
  PlayerState,
  RingColor,
  RingIndex,
  RoguePactId,
  RogueRoomKind,
  SoulSkill,
  StatusEffect,
  VfxType,
} from '../types';
import {
  getActiveMartialSoulId,
  getActiveRings,
  getEquippedBoneTotals,
  getMentalBonuses,
  getRingColor,
} from './progression';
import { evaluateRingLinkage, LinkageEvaluation } from './soulLinkage';

export interface FloatingText {
  text: string;
  x: number;
  y: number;
  color: string;
  ttl: number;
}

export interface BattleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  ttl: number;
}

export interface BattleVfxAnim {
  vfxType: VfxType;
  target: 'enemy' | 'player';
  color: string;
  isBurst: boolean;
  isAoe?: boolean;
  soulId?: string | null;
  ringColor?: RingColor;
  hitCount?: number;
  elapsed: number;
  duration: number;
}

export interface BattleCutIn {
  label: string;
  skillName: string;
  accentColor: string;
  ringIndex?: number;
  isResonanceBurst: boolean;
  isFusion?: boolean;
  primaryPortrait?: { kind: 'hero' | 'npc'; id: string };
  secondaryPortrait?: { kind: 'hero' | 'npc'; id: string };
  elapsed: number;
  duration: number;
}

const VFX_COLOR_MAP: Record<VfxType, string> = {
  slash: '#f8fafc',
  pierce: '#38bdf8',
  fire: '#f97316',
  poison: '#4ade80',
  vine: '#38bdf8',
  shield: '#facc15',
  shadow: '#c084fc',
  hammer: '#ef4444',
  light: '#fde047',
};

const RING_CN_NAMES = [
  '',
  '第一魂技',
  '第二魂技',
  '第三魂技',
  '第四魂技',
  '第五魂技',
  '第六魂技',
  '第七魂技',
  '第八魂技',
  '第九魂技',
];

export interface BattleState {
  beast: BattleBeastInstance;
  enemies: BattleBeastInstance[];
  targetEnemyIndex: number;
  roamingUid: string;
  towerFloor?: number;
  capturedPet?: OwnedPet;
  playerStatuses: StatusEffect[];
  soulResonance: number;
  roundNumber: number;
  lastLinkageBanner?: string;
  turn: 'player' | 'enemy' | 'busy' | 'over';
  outcome: 'none' | 'win' | 'lose' | 'fled' | 'captured';
  logs: string[];
  activeRingFlash: RingColor | null;
  activeRingIndex: number | null;
  activeRingTimer: number;
  playerFlashTimer: number;
  enemyFlashTimer: number;
  shakeTimer: number;
  screenFlashTimer: number;
  hitStopTimer: number;
  breakJustTriggered?: boolean;
  phase2JustTriggered?: boolean;
  synergyJustTriggered?: boolean;
  playerLunge: number;
  enemyLunge: number;
  floatingTexts: FloatingText[];
  particles: BattleParticle[];
  vfxAnims: BattleVfxAnim[];
  cutIn: BattleCutIn | null;
  companions: BattleCompanionInstance[];
  fusionEnergy: number;
  activeFusionDef: FusionSkillDef | null;
  activeFusionPartnerIds: string[];
  activeDomain: ActiveDomainState | null;
  domainUsed: boolean;
  tournamentMatchId?: string;
  hellRoadStage?: number;
  hellRoadRule?: boolean;
  godTrial?: { path: GodhoodPath; stage: number };
  raidDungeonId?: string;
  raidEnraged?: boolean;
  rogueFloor?: number;
  rogueBlessings?: string[];
  rogueRelics?: string[];
  rogueUpgradedBlessings?: string[];
  roguePacts?: RoguePactId[];
  rogueRoomKind?: RogueRoomKind;
  rogueExtraTurnRounds?: number[];
  rogueFeatherRevived?: boolean;
  anomalyId?: string;
  storyChapterId?: string;
  storyChoiceId?: string;
  playerRevived?: boolean;
  encounterBonus?: { id: string; coins: number; itemId?: string; itemCount?: number };
  turnQueue: TurnOrderEntry[];
  turnQueueCursor: number;
  currentActorId: string | null;
  actedIdsThisRound: string[];
}

export function computeBattleAnimWaitMs(
  battle: BattleState,
  speedMult = 1,
  minBaseMs = 460
): number {
  const safeSpd = Math.max(0.5, speedMult);
  let maxVfxRem = 0;
  for (const a of battle.vfxAnims) {
    const rem = Math.max(0, a.duration - a.elapsed);
    if (rem > maxVfxRem) maxVfxRem = rem;
  }
  const cutInRem = battle.cutIn
    ? Math.max(0, battle.cutIn.duration - battle.cutIn.elapsed)
    : 0;
  const hitStopMs = Math.max(0, battle.hitStopTimer) * 1000;
  const animMs = (Math.max(maxVfxRem, cutInRem) * 1000) / safeSpd;
  const computed = Math.ceil(hitStopMs + animMs + 120);
  return Math.max(Math.round(minBaseMs / safeSpd), computed);
}

function hasBlessing(battle: BattleState | null | undefined, id: string): boolean {
  return Boolean(battle?.rogueBlessings?.includes(id));
}

function blessingScale(battle: BattleState | null | undefined, id: string): number {
  if (!hasBlessing(battle, id)) return 0;
  return battle?.rogueUpgradedBlessings?.includes(id) ? 1.4 : 1.0;
}

function hasRelic(battle: BattleState | null | undefined, id: string): boolean {
  return Boolean(battle?.rogueRelics?.includes(id));
}

function hasRogueSynergy(
  battle: BattleState | null | undefined,
  category: 'offense' | 'speed' | 'break' | 'survival'
): boolean {
  if (!battle?.rogueBlessings?.length) return false;
  return getActiveRogueSynergies(battle.rogueBlessings).some((s) => s.category === category);
}

export function shouldGrantRogueSpeedExtraTurn(battle: BattleState): boolean {
  if (!hasRogueSynergy(battle, 'speed')) return false;
  if (battle.roundNumber % 3 !== 1) return false;
  if (battle.rogueExtraTurnRounds?.includes(battle.roundNumber)) return false;
  return true;
}

function getEvolutionEffect(player: PlayerState) {
  if (!player.soulEvolved) return undefined;
  return getSoulEvolutionDef(getActiveMartialSoulId(player))?.effect;
}

export function getEffectivePlayerSpd(player: PlayerState, battle?: BattleState | null): number {
  const affix = getEquippedAffixBonuses(player);
  let mult = 1;
  if (affix.setSwift3) mult += 0.15;
  if (battle) {
    const haste = hasStatus(battle.playerStatuses, 'haste');
    if (haste) mult += haste.value || 0.45;
    const speedB = blessingScale(battle, 'bl_speed_surge');
    if (speedB > 0) mult += 0.35 * speedB;
    if (hasRelic(battle, 'rel_time_hourglass')) mult += 0.22;
    if (hasRogueSynergy(battle, 'speed')) mult += 0.2;
  }
  return Math.max(1, Math.round(player.baseSpd * mult));
}

function tryTriggerSoulRevive(player: PlayerState, battle: BattleState): boolean {
  if (player.hp > 0) return false;
  // Relics Phoenix Feather revive (1 time at 45% HP)
  if (hasRelic(battle, 'rel_phoenix_feather') && !battle.rogueFeatherRevived) {
    battle.rogueFeatherRevived = true;
    const heal = Math.max(1, Math.round(player.maxHp * 0.45));
    player.hp = heal;
    battle.playerStatuses = battle.playerStatuses.filter((s) => s.type !== 'poison' && s.type !== 'burn');
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.085);
    battle.screenFlashTimer = 0.28;
    battle.shakeTimer = Math.max(battle.shakeTimer, 0.3);
    battle.cutIn = {
      label: '🪶 秘境奇物 · 涅槃凤羽',
      skillName: '浴火重生',
      accentColor: '#fde047',
      isResonanceBurst: true,
      elapsed: 0,
      duration: 0.95,
    };
    spawnVfxParticles(battle, 'fire', 84, 118);
    addFloating(battle, `🪶凤羽复苏! +${heal}`, 52, 74, '#fde047');
    pushLog(battle, `🪶【涅槃凤羽】绽放神光！净化异常并以 ${heal} 点生命浴火重生！`);
    return true;
  }
  if (battle.playerRevived) return false;
  if (getEvolutionEffect(player) !== 'revive') return false;
  battle.playerRevived = true;
  const evo = getSoulEvolutionDef(getActiveMartialSoulId(player));
  const heal = Math.max(1, Math.round(player.maxHp * 0.4));
  player.hp = heal;
  battle.playerStatuses = battle.playerStatuses.filter((s) => s.type !== 'poison' && s.type !== 'burn');
  battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.085);
  battle.screenFlashTimer = 0.28;
  battle.shakeTimer = Math.max(battle.shakeTimer, 0.3);
  battle.cutIn = {
    label: `✦ 血脉绝境觉醒 · ${evo?.passiveTitle ?? '涅槃重生'}`,
    skillName: evo?.evolvedName ?? '武魂复苏',
    accentColor: evo?.accentColor ?? '#fde047',
    isResonanceBurst: true,
    elapsed: 0,
    duration: 0.95,
  };
  spawnVfxParticles(battle, 'light', 84, 118);
  addFloating(battle, `✦血脉复苏! +${heal}`, 52, 74, evo?.accentColor ?? '#fde047');
  pushLog(
    battle,
    `✦【${evo?.passiveTitle ?? '血脉复苏'}！】濒死之际武魂血脉爆发，净化异常并以 ${heal} 点生命重返战场！`
  );
  return true;
}

export function createBattleBeast(
  beastId: string,
  level: number,
  years: number,
  isElite = false
): BattleBeastInstance {
  const def = getSoulBeastById(beastId);
  const lvOffset = Math.max(0, level - def.levelRange[0]);
  const yearFactor = 1 + Math.min(0.45, Math.log10(Math.max(10, years)) * 0.08);
  const eliteHpMult = isElite && !def.isBoss && !def.isHuman ? 1.2 : 1.0;
  const eliteAtkMult = isElite && !def.isBoss && !def.isHuman ? 1.12 : 1.0;
  const roleHpMult = def.isBoss ? 2.1 : def.isHuman ? 1.75 : 1.22;
  const roleAtkMult = def.isBoss || def.isHuman ? 1.26 : 1.06;
  const roleDefMult = def.isBoss || def.isHuman ? 1.38 : 1.25;
  const maxHp = Math.round((def.baseStats.hp + lvOffset * 26) * yearFactor * eliteHpMult * roleHpMult);
  return {
    def,
    level,
    years,
    color: getRingColor(years),
    hp: maxHp,
    maxHp,
    atk: Math.round((def.baseStats.atk + lvOffset * 3.1) * yearFactor * eliteAtkMult * roleAtkMult),
    defStat: Math.round((def.baseStats.def + lvOffset * 2.1) * roleDefMult),
    spd: Math.round(def.baseStats.spd + lvOffset * 1.4),
    crit: def.baseStats.crit + (isElite ? 0.04 : 0),
    statuses: [],
    cooldownTurn: 0,
    isElite: Boolean(isElite && !def.isBoss && !def.isHuman),
    lunge: 0,
    flashTimer: 0,
    deathFade: 1,
    phase: 1,
    phase2Triggered: false,
  };
}

export function createBattleState(
  roamingUid: string,
  beastId: string,
  level: number,
  years: number,
  towerFloor?: number,
  player?: PlayerState,
  includeParty?: boolean,
  tournamentOpts?: {
    matchId: string;
    atkMult?: number;
    defMult?: number;
    hpMult?: number;
    modifierLabel?: string;
  },
  isElite = false,
  extraEnemies: BattleBeastInstance[] = []
): BattleState {
  const beast = createBattleBeast(beastId, level, years, isElite);
  if (tournamentOpts) {
    if (tournamentOpts.hpMult) {
      beast.maxHp = Math.round(beast.maxHp * tournamentOpts.hpMult);
      beast.hp = beast.maxHp;
    }
    if (tournamentOpts.atkMult) {
      beast.atk = Math.round(beast.atk * tournamentOpts.atkMult);
    }
    if (tournamentOpts.defMult) {
      beast.defStat = Math.round(beast.defStat * tournamentOpts.defMult);
    }
  }
  const enemies: BattleBeastInstance[] = [beast, ...extraEnemies];
  const companions: BattleCompanionInstance[] = [];
  const useParty =
    includeParty !== undefined ? includeParty : Boolean(player?.partyEnabled);
  if (player && useParty) {
    const partyIds = getConfiguredPartyIds(player);
    for (const id of partyIds) {
      const def = getCompanionById(id);
      if (!def) continue;
      const st = getCompanionScaledStats(def, player);
      companions.push({
        def,
        hp: st.hp,
        maxHp: st.hp,
        atk: st.atk,
        defStat: st.defStat,
        spd: st.spd,
        crit: st.crit,
        turnCount: 0,
        lunge: 0,
        flashTimer: 0,
      });
    }
  }
  const fusion =
    player && companions.length > 0
      ? resolveActiveFusionSkill(
          player,
          companions.map((c) => c.def.id)
        )
      : null;
  const logs = beast.def.isHuman
    ? [
        enemies.length > 1
          ? `遭遇【${enemies.map((e) => e.def.name).join('、')}】（${enemies.length} 人战队）！`
          : `${beast.def.name}（${beast.def.martialSoulName ?? '魂师'} · Lv.${beast.level}）请求切磋！`,
      ]
    : [
        enemies.length > 1
          ? `遭遇魂兽群：${enemies.map((e) => `${e.def.name}(${e.years}年)`).join('、')}！`
          : `${towerFloor ? `【试炼塔第 ${towerFloor} 层】` : ''}遭遇 ${beast.years} 年【${beast.def.name}】（Lv.${beast.level}）！`,
      ];
  if (companions.length > 0) {
    logs.push(
      `小队参战：${companions.map((c) => c.def.name).join('、')}${
        fusion ? `（融合技·${fusion.def.name}）` : ''
      }！`
    );
  }
  if (tournamentOpts?.modifierLabel) {
    logs.push(`【精英赛场地词缀·${tournamentOpts.modifierLabel}】已生效！`);
  }
  return {
    beast,
    enemies,
    targetEnemyIndex: 0,
    roamingUid,
    towerFloor,
    playerStatuses: [],
    soulResonance: 0,
    roundNumber: 1,
    turn: 'player',
    outcome: 'none',
    logs,
    activeRingFlash: null,
    activeRingIndex: null,
    activeRingTimer: 0,
    playerFlashTimer: 0,
    enemyFlashTimer: 0,
    shakeTimer: 0,
    screenFlashTimer: 0,
    hitStopTimer: 0,
    playerLunge: 0,
    enemyLunge: 0,
    floatingTexts: [],
    particles: [],
    vfxAnims: [],
    cutIn: null,
    companions,
    fusionEnergy: companions.length > 0 ? 20 : 0,
    activeFusionDef: fusion?.def ?? null,
    activeFusionPartnerIds: fusion?.partnerIds ?? [],
    activeDomain: null,
    domainUsed: false,
    tournamentMatchId: tournamentOpts?.matchId,
    turnQueue: [],
    turnQueueCursor: 0,
    currentActorId: null,
    actedIdsThisRound: [],
  };
}

export function addFusionEnergy(battle: BattleState, amount: number): void {
  if (battle.companions.length === 0) return;
  battle.fusionEnergy = Math.max(0, Math.min(100, battle.fusionEnergy + amount));
}

export function canUseFusionSkill(battle: BattleState): boolean {
  return (
    battle.fusionEnergy >= 100 &&
    battle.activeFusionDef !== null &&
    battle.companions.some((c) => c.hp > 0)
  );
}

/**
 * Temporarily calls preset companions into the current battle (does not alter player.partyEnabled).
 */
export function summonPartyIntoBattle(
  player: PlayerState,
  battle: BattleState
): boolean {
  if (battle.companions.length > 0 || battle.outcome !== 'none') return false;
  const partyIds = getConfiguredPartyIds(player);
  if (partyIds.length === 0) return false;

  for (const id of partyIds) {
    const def = getCompanionById(id);
    if (!def) continue;
    const st = getCompanionScaledStats(def, player);
    battle.companions.push({
      def,
      hp: st.hp,
      maxHp: st.hp,
      atk: st.atk,
      defStat: st.defStat,
      spd: st.spd,
      crit: st.crit,
      turnCount: 0,
      lunge: 0,
      flashTimer: 0,
    });
  }
  if (battle.companions.length === 0) return false;

  const fusion = resolveActiveFusionSkill(
    player,
    battle.companions.map((c) => c.def.id)
  );
  battle.fusionEnergy = 25;
  battle.activeFusionDef = fusion?.def ?? null;
  battle.activeFusionPartnerIds = fusion?.partnerIds ?? [];
  if (battle.turnQueue.length > 0) {
    battle.companions.forEach((c, idx) => {
      battle.turnQueue.push({
        id: `c_${c.def.id}`,
        name: c.def.name,
        kind: 'companion',
        spd: c.spd,
        color: c.def.color,
        index: idx,
      });
    });
  }

  spawnVfxParticles(battle, 'light', 64, 128);
  battle.vfxAnims.push({
    vfxType: 'light',
    target: 'player',
    color: '#fde047',
    isBurst: false,
    elapsed: 0,
    duration: 0.65,
  });
  addFloating(battle, '伙伴入阵助战!', 48, 96, '#fde047');
  pushLog(
    battle,
    `★ 临时召援！伙伴【${battle.companions.map((c) => c.def.name).join('、')}】闪身入阵助战（仅限本场战斗）！`
  );
  return true;
}

export function getAliveEnemies(battle: BattleState): BattleBeastInstance[] {
  return battle.enemies.filter((e) => e.hp > 0);
}

export function getFocusedEnemy(battle: BattleState): BattleBeastInstance {
  const cur = battle.enemies[battle.targetEnemyIndex];
  if (cur && cur.hp > 0) {
    battle.beast = cur;
    return cur;
  }
  const nextIdx = battle.enemies.findIndex((e) => e.hp > 0);
  if (nextIdx >= 0) {
    battle.targetEnemyIndex = nextIdx;
    battle.beast = battle.enemies[nextIdx];
    return battle.enemies[nextIdx];
  }
  return battle.beast;
}

export function selectBattleTarget(battle: BattleState, index: number): boolean {
  const e = battle.enemies[index];
  if (!e || e.hp <= 0) return false;
  battle.targetEnemyIndex = index;
  battle.beast = e;
  return true;
}

export function cycleBattleTarget(battle: BattleState): boolean {
  const n = battle.enemies.length;
  if (n <= 1) return false;
  for (let step = 1; step <= n; step++) {
    const idx = (battle.targetEnemyIndex + step) % n;
    if (battle.enemies[idx].hp > 0) {
      battle.targetEnemyIndex = idx;
      battle.beast = battle.enemies[idx];
      return true;
    }
  }
  return false;
}

export function isEnemyUnitTelegraphing(enemy: BattleBeastInstance): boolean {
  return enemy.hp > 0 && enemy.cooldownTurn % 3 === 2;
}

export function isEnemyTelegraphingHeavy(battle: BattleState): boolean {
  return battle.enemies.some(isEnemyUnitTelegraphing);
}

export interface TurnOrderEntry {
  id: string;
  name: string;
  kind: 'player' | 'companion' | 'enemy';
  spd: number;
  color: string;
  index?: number;
  isFocused?: boolean;
}

export function getBattleTurnOrder(
  player: PlayerState,
  battle: BattleState
): TurnOrderEntry[] {
  const list: TurnOrderEntry[] = [
    {
      id: 'player',
      name: player.name,
      kind: 'player',
      spd: getEffectivePlayerSpd(player, battle),
      color: '#fde047',
    },
  ];
  battle.companions.forEach((c, idx) => {
    if (c.hp <= 0) return;
    list.push({
      id: `c_${c.def.id}`,
      name: c.def.name,
      kind: 'companion',
      spd: c.spd,
      color: c.def.color,
      index: idx,
    });
  });
  battle.enemies.forEach((e, idx) => {
    if (e.hp <= 0) return;
    list.push({
      id: `e_${idx}`,
      name: e.def.name.split('·')[0].slice(0, 4),
      kind: 'enemy',
      spd: e.spd,
      color: isEnemyUnitTelegraphing(e) ? '#f87171' : '#cbd5e1',
      index: idx,
      isFocused: idx === battle.targetEnemyIndex,
    });
  });
  const kindRank = (k: TurnOrderEntry['kind']) => (k === 'player' ? 0 : k === 'companion' ? 1 : 2);
  return list.sort((a, b) => {
    if (b.spd !== a.spd) return b.spd - a.spd;
    const kr = kindRank(a.kind) - kindRank(b.kind);
    if (kr !== 0) return kr;
    return (a.index ?? 0) - (b.index ?? 0);
  });
}

export function initRoundTurnQueue(
  player: PlayerState,
  battle: BattleState
): TurnOrderEntry[] {
  const queue = getBattleTurnOrder(player, battle);
  battle.turnQueue = queue;
  battle.turnQueueCursor = 0;
  battle.actedIdsThisRound = [];
  battle.currentActorId = null;
  return queue;
}

export function clearPlayerGuard(battle: BattleState): void {
  battle.playerStatuses = battle.playerStatuses.filter((s) => s.type !== 'guard');
}

function getVulnMult(enemy: BattleBeastInstance): number {
  const v = hasStatus(enemy.statuses, 'vulnerable');
  return v ? 1 + v.value : 1.0;
}

export function getEnemyTelegraphSkillName(enemy: BattleBeastInstance): string {
  if (enemy.telegraphSkillName) return enemy.telegraphSkillName;
  const map: Record<string, string> = {
    titian_juyuan: '泰坦苍穹破',
    anmo_xieshenhu: '邪神灭世雷',
    qiannian_guihu: '幽魂厉啸破',
    duel_huliena: '狐魅噬魂诀',
    duel_bosaixi: '海神惊涛怒',
    duel_dugubo: '碧磷蛇皇毒阵',
    duel_zhaowuji: '大力金刚掌',
    duel_lingfeng: '疾风斩月破',
    tour_huowu: '抗拒火环·爆',
    tour_shuibinger: '冰雪飘零·封',
    tour_fengxiaotian: '疾风魔狼连斩',
    chiyan_huofenghuang: '炽焰焚天羽',
    jifeng_langwang: '啸月狼王破',
  };
  return map[enemy.def.id] ?? (enemy.def.isHuman ? '终极魂技蓄力' : '狂暴兽王重击');
}

export function getRaidEscortReduction(battle: BattleState, target: BattleBeastInstance): number {
  if (!battle.raidDungeonId) return 0;
  const raid = getRaidDungeonById(battle.raidDungeonId);
  const red = raid?.mechanics.escortDamageReduction ?? 0;
  if (red <= 0) return 0;
  if (target !== battle.enemies[0]) return 0;
  const escortAlive = battle.enemies.slice(1).some((e) => e.hp > 0);
  return escortAlive ? red : 0;
}

export function isRaidSoloPressureActive(battle: BattleState): boolean {
  if (!battle.raidDungeonId) return false;
  const raid = getRaidDungeonById(battle.raidDungeonId);
  if (!raid?.mechanics.soloPressure) return false;
  return battle.companions.filter((c) => c.hp > 0).length === 0;
}

export function applyRaidDamageToEnemy(
  player: PlayerState,
  battle: BattleState,
  target: BattleBeastInstance,
  rawDmg: number,
  opts?: { armorPen?: number; isBreaker?: boolean; isFusion?: boolean }
): number {
  if (target.hp <= 0 || rawDmg <= 0) return 0;
  if (!battle.raidDungeonId && (target.shield ?? 0) <= 0) {
    target.hp = Math.max(0, target.hp - rawDmg);
    return rawDmg;
  }

  const raid = battle.raidDungeonId ? getRaidDungeonById(battle.raidDungeonId) : undefined;
  let effDmg = rawDmg;
  if (battle.raidDungeonId) {
    const escRed = getRaidEscortReduction(battle, target);
    if (escRed > 0) effDmg = Math.max(4, Math.round(rawDmg * (1 - escRed)));

    // Ultimate Raid anti-solo suppression: -65% damage dealt when 0 alive companions
    if (isRaidSoloPressureActive(battle)) {
      effDmg = Math.max(4, Math.round(effDmg * 0.35));
    }

    // Cap single non-fusion hit vs Raid Boss to 18% maxHp so bosses cannot be burst down in 2-3 hits
    if (!opts?.isFusion && target === battle.enemies[0]) {
      const cap = Math.max(20, Math.round(target.maxHp * 0.18));
      if (effDmg > cap) effDmg = cap;
    }
  }

  const affix = getEquippedAffixBonuses(player);
  const evoBreak = getEvolutionEffect(player) === 'shield_break' ? 0.28 : 0;
  const breakBonus =
    affix.breakDmg +
    0.45 * blessingScale(battle, 'bl_shield_breaker') +
    (hasRelic(battle, 'rel_breaker_seal') ? 0.4 : 0) +
    evoBreak;

  const curShield = target.shield ?? 0;
  if (curShield > 0) {
    const reflectPct = raid?.mechanics.shieldReflectPct ?? 0;
    if (reflectPct > 0) {
      const refDmg = Math.max(8, Math.round(effDmg * reflectPct));
      player.hp = Math.max(1, player.hp - refDmg);
      addFloating(battle, `反伤-${refDmg}`, 72, 102, '#fb7185');
      pushLog(battle, `⚠ 逆鳞反伤！你受到 ${refDmg} 点反震伤害！`);
    }
    const baseBreakerMult = opts?.isBreaker || (opts?.armorPen ?? 0) >= 0.3 ? 1.8 : 1.0;
    const fusionRaidBonus =
      battle.raidDungeonId && opts?.isFusion && battle.companions.some((c) => c.hp > 0)
        ? 1.5
        : 1.0;
    const breakerMult = baseBreakerMult * (1 + breakBonus) * fusionRaidBonus;
    const shieldHit = Math.round(effDmg * breakerMult);
    const eIdx = Math.max(0, battle.enemies.indexOf(target));
    if (shieldHit >= curShield) {
      const overflow = Math.max(0, Math.round((shieldHit - curShield) / breakerMult));
      target.shield = 0;
      const shatter = Math.max(25, Math.round(target.maxHp * 0.1));
      target.hp = Math.max(0, target.hp - overflow - shatter);
      if (target.hp > 0) {
        upsertStatus(target.statuses, { type: 'bind', turns: 1, value: 0 });
        upsertStatus(target.statuses, { type: 'vulnerable', turns: 2, value: 0.4 });
      }
      if (hasRogueSynergy(battle, 'break')) {
        player.mp = Math.min(player.maxMp, player.mp + 25);
        for (const e of getAliveEnemies(battle)) {
          upsertStatus(e.statuses, { type: 'vulnerable', turns: 2, value: 0.25 });
        }
        pushLog(battle, '🔨【破阵天威！】破盾共鸣恢复 25 MP 并使全体易伤 +25%！');
      }
      battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.09);
      battle.breakJustTriggered = true;
      battle.shakeTimer = Math.max(battle.shakeTimer, 0.34);
      battle.screenFlashTimer = 0.22;
      addFloating(battle, `💥破盾崩解! -${shatter}`, 182 - eIdx * 10, 68 + eIdx * 12, '#38bdf8');
      pushLog(
        battle,
        `💥【破盾崩解！】你击碎了 ${target.def.name} 的护盾，额外造成 ${shatter} 点崩解伤害，使其定身并【易伤 +40%】！`
      );
      return overflow + shatter;
    }
    target.shield = curShield - shieldHit;
    addFloating(battle, `盾-${shieldHit}`, 206 - eIdx * 10, 88 + eIdx * 12, '#7dd3fc');
    return 0;
  }

  target.hp = Math.max(0, target.hp - effDmg);
  return effDmg;
}

function checkRaidTwinEnrage(battle: BattleState): boolean {
  if (!battle.raidDungeonId) return false;
  const raid = getRaidDungeonById(battle.raidDungeonId);
  if (!raid?.mechanics.twinEnrage) return false;
  const anyDead = battle.enemies.some((e) => e.hp <= 0);
  if (!anyDead) return false;
  let triggered = false;
  for (const other of battle.enemies) {
    if (other.hp <= 0 || other.enraged) continue;
    other.enraged = true;
    other.atk = Math.round(other.atk * 1.25);
    other.defStat = Math.round(other.defStat * 1.15);
    other.cooldownTurn = 2;
    other.statuses = other.statuses.filter((s) => s.type !== 'bind');
    battle.phase2JustTriggered = true;
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.09);
    battle.shakeTimer = Math.max(battle.shakeTimer, 0.36);
    battle.cutIn = {
      label: '🔥 秘境双王 · 复仇狂暴',
      skillName: `${other.def.name.split('·')[0]}·血怒`,
      accentColor: '#ef4444',
      isResonanceBurst: true,
      elapsed: 0,
      duration: 1.15,
    };
    addFloating(battle, '🔥复仇狂暴! 攻+25%', 188, 66, '#f87171');
    pushLog(
      battle,
      `🔥【复仇狂暴！】同伴倒下激怒了 ${other.def.name}，攻击 +25%、防御 +15%，并立即进入蓄力状态！`
    );
    triggered = true;
  }
  return triggered;
}

function checkBossPhaseTransition(
  battle: BattleState,
  enemy: BattleBeastInstance
): boolean {
  const raid = battle.raidDungeonId ? getRaidDungeonById(battle.raidDungeonId) : undefined;
  const eligible =
    (enemy.def.isBoss ||
      Boolean(battle.towerFloor) ||
      Boolean(battle.tournamentMatchId) ||
      Boolean(battle.raidDungeonId)) &&
    enemy.maxHp >= 500;
  if (!eligible || enemy.hp <= 0) return false;

  // Phase 3 awakening for high-tier Raid Bosses
  const p3Threshold = raid?.mechanics.phase3Threshold;
  if (
    p3Threshold &&
    enemy.phase2Triggered &&
    !enemy.phase3Triggered &&
    enemy.hp <= enemy.maxHp * p3Threshold
  ) {
    enemy.phase = 3;
    enemy.phase3Triggered = true;
    enemy.atk = Math.round(enemy.atk * 1.2);
    enemy.statuses = enemy.statuses.filter((s) => s.type !== 'bind');
    enemy.cooldownTurn = 2;
    const shieldPct = raid?.mechanics.shieldPct ?? 0.2;
    const newShield = Math.round(enemy.maxHp * shieldPct);
    enemy.maxShield = newShield;
    enemy.shield = newShield;
    const sigName = getEnemyTelegraphSkillName(enemy);
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.095);
    battle.shakeTimer = Math.max(battle.shakeTimer, 0.4);
    battle.screenFlashTimer = 0.28;
    battle.phase2JustTriggered = true;
    battle.cutIn = {
      label: '★ 终极三阶段 · 灭世形态',
      skillName: sigName,
      accentColor: '#e11d48',
      isResonanceBurst: true,
      elapsed: 0,
      duration: 1.25,
    };
    addFloating(battle, '★三阶段灭世! 护盾刷新!', 172, 58, '#fb7185');
    pushLog(
      battle,
      `☠【终极三阶段！】${enemy.def.name} 进入灭世形态！攻击 +20%，刷新 ${newShield} 护盾并蓄力【${sigName}】！`
    );
    return true;
  }

  if (enemy.phase2Triggered) return false;
  if (enemy.hp > enemy.maxHp * 0.55) return false;

  enemy.phase = 2;
  enemy.phase2Triggered = true;
  enemy.atk = Math.round(enemy.atk * 1.14);
  if (raid?.mechanics.phase2HealPct) {
    const heal = Math.round(enemy.maxHp * raid.mechanics.phase2HealPct);
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
    addFloating(battle, `再生+${heal}`, 216, 78, '#4ade80');
    pushLog(battle, `🩸 ${enemy.def.name} 二阶段血脉复苏，恢复了 ${heal} 点生命！`);
  }
  enemy.statuses = enemy.statuses.filter((s) => s.type !== 'bind');
  enemy.cooldownTurn = 2;
  const sigName = getEnemyTelegraphSkillName(enemy);
  enemy.telegraphSkillName = sigName;

  battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.085);
  battle.shakeTimer = Math.max(battle.shakeTimer, 0.36);
  battle.screenFlashTimer = 0.24;
  battle.phase2JustTriggered = true;
  battle.cutIn = {
    label: enemy.def.isHuman ? '★ 首领二阶段 · 武魂真身解放' : '★ 兽王二阶段 · 血脉狂暴',
    skillName: sigName,
    accentColor: '#f43f5e',
    isResonanceBurst: true,
    elapsed: 0,
    duration: 1.15,
  };
  spawnVfxParticles(battle, 'fire', 236, 108);
  spawnVfxParticles(battle, 'light', 236, 108);
  const eIdx = Math.max(0, battle.enemies.indexOf(enemy));
  addFloating(battle, '★二阶段狂暴! 蓄力预警!', 176 - eIdx * 10, 62 + eIdx * 12, '#fb7185');
  pushLog(
    battle,
    `★【${enemy.def.name}】进入二阶段狂暴！攻击 +14% 并立刻蓄力【${sigName}】——快用控制技/魂骨技破招或防御格挡！`
  );
  return true;
}

function applyStatusSynergy(
  battle: BattleState,
  target: BattleBeastInstance,
  opts: {
    vfxType: VfxType;
    hits: number;
    powerMult: number;
    isBone: boolean;
    anyCrit: boolean;
    skipBurn?: boolean;
    skipPoison?: boolean;
    dotMult?: number;
  },
  baseDmg: number
): string {
  if (target.hp <= 0 || baseDmg <= 0) return '';
  const dm = opts.dotMult ?? 1;
  const notes: string[] = [];
  const eIdx = Math.max(0, battle.enemies.indexOf(target));
  const fx = 196 - eIdx * 10;
  const fy = 82 + eIdx * 12;

  const burn = hasStatus(target.statuses, 'burn');
  if (
    burn &&
    !opts.skipBurn &&
    (opts.anyCrit || opts.vfxType === 'fire' || opts.vfxType === 'light' || opts.vfxType === 'hammer')
  ) {
    const bonus = Math.max(10, Math.round(baseDmg * 0.24 * dm));
    target.hp = Math.max(0, target.hp - bonus);
    spawnVfxParticles(battle, 'fire', 236, 108);
    addFloating(battle, `🔥炽炎引爆-${bonus}`, fx, fy, '#fb923c');
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.06);
    battle.synergyJustTriggered = true;
    notes.push(`🔥炽炎引爆 +${bonus}`);
  }

  const poison = hasStatus(target.statuses, 'poison');
  if (
    target.hp > 0 &&
    poison &&
    !opts.skipPoison &&
    (opts.hits > 1 || opts.isBone || opts.vfxType === 'pierce' || opts.vfxType === 'shadow')
  ) {
    const bonus = Math.max(10, Math.round(baseDmg * 0.2 * dm));
    target.hp = Math.max(0, target.hp - bonus);
    poison.turns = Math.min(4, poison.turns + 1);
    spawnVfxParticles(battle, 'poison', 236, 108);
    addFloating(battle, `☠淬毒蚀骨-${bonus}`, fx, fy - 14, '#4ade80');
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.06);
    battle.synergyJustTriggered = true;
    notes.push(`☠淬毒蚀骨 +${bonus}(毒+1回合)`);
  }

  const bind = hasStatus(target.statuses, 'bind');
  if (
    target.hp > 0 &&
    bind &&
    (opts.isBone ||
      opts.vfxType === 'hammer' ||
      opts.vfxType === 'slash' ||
      opts.vfxType === 'pierce' ||
      opts.powerMult >= 1.35)
  ) {
    const bonus = Math.max(12, Math.round(baseDmg * 0.22 * dm));
    target.hp = Math.max(0, target.hp - bonus);
    upsertStatus(target.statuses, { type: 'vulnerable', turns: 1, value: 0.2 });
    addFloating(battle, `💥破防重击-${bonus}`, fx, fy + 14, '#fde047');
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.06);
    battle.synergyJustTriggered = true;
    notes.push(`💥破防重击 +${bonus}(易伤)`);
  }

  return notes.length > 0 ? `【联动·${notes.join(' · ')}】` : '';
}

function tryBreakInterrupt(
  player: PlayerState,
  battle: BattleState,
  target: BattleBeastInstance,
  sourceLabel: string
): boolean {
  if (!isEnemyUnitTelegraphing(target) || target.hp <= 0) return false;
  target.cooldownTurn = 0;
  const staggerDmg = Math.max(12, Math.round(target.maxHp * 0.08));
  target.hp = Math.max(0, target.hp - staggerDmg);
  upsertStatus(target.statuses, { type: 'bind', turns: 1, value: 0 });
  upsertStatus(target.statuses, { type: 'vulnerable', turns: 2, value: 0.35 });
  player.mp = Math.min(player.maxMp, player.mp + 12 + (hasRogueSynergy(battle, 'break') ? 25 : 0));
  if (hasRogueSynergy(battle, 'break')) {
    for (const e of getAliveEnemies(battle)) {
      upsertStatus(e.statuses, { type: 'vulnerable', turns: 2, value: 0.25 });
    }
  }
  battle.soulResonance = Math.min(3, battle.soulResonance + 1);
  battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.085);
  battle.breakJustTriggered = true;
  battle.screenFlashTimer = 0.22;
  battle.shakeTimer = Math.max(battle.shakeTimer, 0.3);
  const eIdx = Math.max(0, battle.enemies.indexOf(target));
  addFloating(battle, `⚡破招! -${staggerDmg} 易伤+35%`, 182 - eIdx * 10, 74 + eIdx * 12, '#fde047');
  pushLog(
    battle,
    `⚡【破招成功！】你以【${sourceLabel}】打断了 ${target.def.name} 的蓄力重击！造成 ${staggerDmg} 崩解伤害，定身并【易伤 +35%】，回复 12 MP 与 1 层共鸣！`
  );
  return true;
}

function checkAllEnemiesDefeated(battle: BattleState): boolean {
  checkRaidTwinEnrage(battle);
  const alive = getAliveEnemies(battle);
  if (alive.length === 0) {
    battle.outcome = 'win';
    battle.turn = 'over';
    return true;
  }
  getFocusedEnemy(battle);
  return false;
}

export interface TacticalSkillTag {
  label: string;
  kind: 'break' | 'burn' | 'poison' | 'bind' | 'shield-break';
}

export interface AvailableSkillEntry {
  kind: 'possess' | 'innate' | 'ring' | 'bone' | 'god';
  ringIndex?: RingIndex;
  ringColor?: RingColor;
  beastId?: string;
  boneName?: string;
  isDualRedSkill?: boolean;
  sealedReason?: string;
  tacticalTags?: TacticalSkillTag[];
  skill: SoulSkill;
  affinityMatched?: boolean;
  linkageTier?: LinkageTier;
  linkageBadge?: string;
  linkageSummary?: string;
  effectiveMpCost?: number;
  isResonanceReady?: boolean;
}

export function getPlayerBattleSkills(
  player: PlayerState,
  battle?: BattleState | null
): AvailableSkillEntry[] {
  const activeSoulId = getActiveMartialSoulId(player);
  const activeRings = getActiveRings(player);
  const soul = getMartialSoulById(activeSoulId);
  const possessActive = Boolean(
    battle && hasStatus(battle.playerStatuses, 'possess')
  );
  const resonanceReady = Boolean(battle && battle.soulResonance >= 3);
  const hasTrueBody = activeRings.length >= 7;

  const list: AvailableSkillEntry[] = [
    {
      kind: 'possess',
      effectiveMpCost: hasTrueBody ? 18 : 10,
      skill: hasTrueBody
        ? {
            id: 'wuhun_possess',
            name: '第七魂技·武魂真身',
            mpCost: 18,
            powerMultiplier: 0,
            target: 'self',
            effectType: 'shield',
            effectChance: 1,
            effectValue: 0.4,
            effectTurns: 4,
            preferredSoulTypes: [],
            vfxType: 'light',
            description: '魂圣终极质变！展开武魂真身：4 回合攻防 +40%，魂环技耗蓝 -30%，武魂共鸣 +3（立刻满额！）。',
          }
        : {
            id: 'wuhun_possess',
            name: '武魂附体',
            mpCost: 10,
            powerMultiplier: 0,
            target: 'self',
            effectType: 'shield',
            effectChance: 1,
            effectValue: 0.25,
            effectTurns: 4,
            preferredSoulTypes: [],
            vfxType: 'light',
            description: '催动武魂附体！4 回合攻防 +25%，魂环技耗蓝 -20%，武魂共鸣 +2。',
          },
    },
  ];

  if (soul) {
    list.push({
      kind: 'innate',
      effectiveMpCost: soul.innateSkill.mpCost,
      linkageSummary: '本命自带魂技 · 施放后武魂共鸣 +1',
      skill: soul.innateSkill,
    });
  }

  const mpDiscountMult =
    (possessActive ? (hasTrueBody ? 0.7 : 0.8) : 1.0) *
    (hasBlessing(battle, 'bl_mp_flow') ? 0.85 : 1.0);
  for (const ring of activeRings) {
    const evalRes = evaluateRingLinkage(
      activeSoulId,
      player.activeSoulSlot === 2 ? player.martialSoulId : player.secondarySoulId,
      ring.skill,
      ring.beastId
    );
    const baseCost = ring.skill.mpCost;
    const effectiveMpCost = possessActive
      ? Math.max(6, Math.round(baseCost * mpDiscountMult))
      : baseCost;
    list.push({
      kind: 'ring',
      ringIndex: ring.ringIndex,
      ringColor: ring.color,
      beastId: ring.beastId,
      skill: {
        ...ring.skill,
        name: ring.linkageName ? ring.skill.name : evalRes.transformedName,
      },
      affinityMatched: ring.affinityMatched || evalRes.tier !== 'fusion',
      linkageTier: ring.linkageTier ?? evalRes.tier,
      linkageBadge: ring.linkageName ?? evalRes.badgeLabel,
      linkageSummary: ring.linkageDesc ?? evalRes.effectDesc,
      effectiveMpCost,
      isResonanceReady: resonanceReady,
    });
    if (ring.bonusSkill) {
      const bCost = possessActive
        ? Math.max(6, Math.round(ring.bonusSkill.mpCost * mpDiscountMult))
        : ring.bonusSkill.mpCost;
      list.push({
        kind: 'ring',
        ringIndex: ring.ringIndex,
        ringColor: ring.color,
        beastId: ring.beastId,
        isDualRedSkill: true,
        skill: ring.bonusSkill,
        affinityMatched: true,
        linkageTier: 'deep',
        linkageBadge: '十万年双技',
        linkageSummary: ring.bonusSkill.description,
        effectiveMpCost: bCost,
        isResonanceReady: resonanceReady,
      });
    }
  }

  for (const boneId of Object.values(player.equippedBones ?? {})) {
    const bone = getSoulBoneById(boneId);
    if (!bone?.activeSkill) continue;
    list.push({
      kind: 'bone',
      boneName: bone.name,
      skill: bone.activeSkill,
      effectiveMpCost: bone.activeSkill.mpCost,
      linkageSummary: `魂骨主动技 · ${bone.name}`,
    });
  }

  if (player.godRingUnlocked && player.godhoodPath) {
    const godSkill = getGodSkillForPath(player.godhoodPath);
    list.push({
      kind: 'god',
      ringColor: 'red',
      skill: godSkill,
      effectiveMpCost: godSkill.mpCost,
      linkageTier: 'deep',
      linkageBadge: '百级神技',
      linkageSummary: godSkill.description,
    });
  }

  // Seal regular ring skills under Slaughter City Hell Road rules
  if (battle?.hellRoadRule) {
    for (const entry of list) {
      if (entry.kind === 'ring') {
        entry.sealedReason = '地狱路禁环技';
      }
    }
  }

  // Annotate live tactical tags (break-interrupt & elemental/status synergy)
  if (battle) {
    const focused = getFocusedEnemy(battle);
    const teleAny = isEnemyTelegraphingHeavy(battle);
    const teleFocused = isEnemyUnitTelegraphing(focused);
    const hasBurn = Boolean(hasStatus(focused.statuses, 'burn'));
    const hasPoison = Boolean(hasStatus(focused.statuses, 'poison'));
    const hasBind = Boolean(hasStatus(focused.statuses, 'bind'));
    for (const entry of list) {
      if (entry.sealedReason || entry.skill.target !== 'enemy') continue;
      const tags: TacticalSkillTag[] = [];
      const canBreak =
        (entry.skill.isAoe || entry.isResonanceReady ? teleAny : teleFocused) &&
        (entry.kind === 'bone' ||
          entry.kind === 'god' ||
          entry.skill.effectType === 'bind' ||
          entry.skill.effectType === 'poison' ||
          Boolean(entry.isResonanceReady));
      if (canBreak) tags.push({ label: '⚡可破招', kind: 'break' });
      if (
        (focused.shield ?? 0) > 0 &&
        (entry.kind === 'bone' || entry.kind === 'god' || entry.skill.powerMultiplier >= 1.4)
      ) {
        tags.push({ label: '🛡破盾', kind: 'shield-break' });
      }
      const vfx = entry.skill.vfxType;
      if (hasBurn && (vfx === 'fire' || vfx === 'light' || vfx === 'hammer')) {
        tags.push({ label: '🔥引爆', kind: 'burn' });
      }
      if (
        hasPoison &&
        ((entry.skill.hitCount ?? 1) > 1 ||
          entry.kind === 'bone' ||
          vfx === 'pierce' ||
          vfx === 'shadow')
      ) {
        tags.push({ label: '☠蚀骨', kind: 'poison' });
      }
      if (
        hasBind &&
        (entry.kind === 'bone' ||
          entry.kind === 'god' ||
          vfx === 'hammer' ||
          vfx === 'slash' ||
          vfx === 'pierce' ||
          entry.skill.powerMultiplier >= 1.35)
      ) {
        tags.push({ label: '💥破防', kind: 'bind' });
      }
      if (tags.length > 0) entry.tacticalTags = tags;
    }
  }

  return list;
}

function addFloating(
  battle: BattleState,
  text: string,
  x: number,
  y: number,
  color: string
): void {
  battle.floatingTexts.push({ text, x, y, color, ttl: 1.0 });
}

function spawnVfxParticles(
  battle: BattleState,
  vfx: VfxType,
  x: number,
  y: number
): void {
  const colorMap: Record<VfxType, string> = {
    slash: '#f8fafc',
    pierce: '#38bdf8',
    fire: '#f97316',
    poison: '#4ade80',
    vine: '#a855f7',
    shield: '#facc15',
    shadow: '#c084fc',
    hammer: '#ef4444',
    light: '#fde047',
  };
  const color = colorMap[vfx] ?? '#ffffff';
  for (let i = 0; i < 24; i++) {
    const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.35;
    const speed = 36 + Math.random() * 79;
    battle.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      color: i % 3 === 0 ? '#fffbeb' : color,
      size: 1.6 + Math.random() * 2.6,
      ttl: 0.5 + Math.random() * 0.35,
    });
  }
}

function hasStatus(list: StatusEffect[], type: StatusEffect['type']): StatusEffect | undefined {
  return list.find((s) => s.type === type && s.turns > 0);
}

function upsertStatus(list: StatusEffect[], effect: StatusEffect): void {
  const existing = list.find((s) => s.type === effect.type);
  if (existing) {
    existing.turns = Math.max(existing.turns, effect.turns);
    existing.value = Math.max(existing.value, effect.value);
  } else {
    list.push({ ...effect });
  }
}

function computeDamage(
  atk: number,
  def: number,
  multiplier: number,
  critRate: number,
  critMult = 1.38
): { dmg: number; isCrit: boolean } {
  const isCrit = Math.random() < critRate;
  const variance = 0.92 + Math.random() * 0.16;
  const mitigation = 100 / (100 + Math.max(0, def) * 1.15);
  const raw = atk * multiplier * mitigation * 1.12 * variance;
  const baseDmg = Math.max(4, raw);
  const dmg = Math.max(4, Math.round(isCrit ? baseDmg * critMult : baseDmg));
  return { dmg, isCrit };
}

function getEffectivePlayerAtk(player: PlayerState, battle: BattleState): number {
  const possess = hasStatus(battle.playerStatuses, 'possess');
  const domainPct = battle.activeDomain?.def.atkPct ?? 0;
  const edgePct = 0.18 * blessingScale(battle, 'bl_atk_edge');
  const synAtkPct = hasRogueSynergy(battle, 'offense') ? 0.25 : 0;
  return Math.round(
    player.baseAtk *
      (1 + (possess ? possess.value : 0) + domainPct) *
      (1 + edgePct + synAtkPct)
  );
}

function getEffectivePlayerDef(player: PlayerState, battle: BattleState): number {
  const possess = hasStatus(battle.playerStatuses, 'possess');
  const domainPct = battle.activeDomain?.def.defPct ?? 0;
  return Math.round(player.baseDef * (1 + (possess ? possess.value : 0) + domainPct));
}

function getPlayerArmorPen(player: PlayerState, battle: BattleState, extraArmorPen = 0): number {
  const domainDebuff = battle.activeDomain?.def.enemyDefDebuff ?? 0;
  const affix = getEquippedAffixBonuses(player);
  const pen =
    domainDebuff +
    extraArmorPen +
    0.2 * blessingScale(battle, 'bl_armor_pen') +
    (hasRelic(battle, 'rel_breaker_seal') ? 0.14 : 0) +
    (affix.setBreaker3 ? 0.12 : 0);
  return Math.min(0.85, pen);
}

function getEffectiveEnemyDef(battle: BattleState, extraArmorPen = 0, player?: PlayerState): number {
  const totalPen = player
    ? getPlayerArmorPen(player, battle, extraArmorPen)
    : Math.min(0.85, (battle.activeDomain?.def.enemyDefDebuff ?? 0) + extraArmorPen);
  return Math.round(battle.beast.defStat * (1 - totalPen));
}

function getEffectivePlayerCrit(player: PlayerState, battle: BattleState, bonus = 0): number {
  return (
    player.critRate +
    (battle.activeDomain?.def.critBonus ?? 0) +
    0.14 * blessingScale(battle, 'bl_crit_eye') +
    bonus
  );
}

function getEffectiveCritMult(player: PlayerState, battle: BattleState): number {
  return (
    1.38 +
    0.22 * blessingScale(battle, 'bl_crit_eye') +
    (hasRelic(battle, 'rel_blood_chalice') ? 0.18 : 0) +
    (getEvolutionEffect(player) === 'crit_burst' ? 0.25 : 0)
  );
}

function getDotSynergyMult(player: PlayerState, battle: BattleState): number {
  const affix = getEquippedAffixBonuses(player);
  return (
    1 +
    affix.dotDmg +
    0.4 * blessingScale(battle, 'bl_status_amp') +
    (hasRelic(battle, 'rel_venom_fang') ? 0.35 : 0) +
    (getEvolutionEffect(player) === 'status_amp' ? 0.3 : 0)
  );
}

function getPlayerSituationMult(
  player: PlayerState,
  battle: BattleState,
  target: BattleBeastInstance,
  opts?: { isComboOrBone?: boolean; isFusion?: boolean }
): number {
  let mult = 1;
  const execB = blessingScale(battle, 'bl_exec_blade');
  if (execB > 0 && target.hp / Math.max(1, target.maxHp) <= 0.4) {
    mult *= 1 + 0.35 * execB;
  }
  const comboB = blessingScale(battle, 'bl_combo_rhythm');
  if (opts?.isComboOrBone && comboB > 0) {
    mult *= 1 + 0.26 * comboB;
  }
  const resB = blessingScale(battle, 'bl_resonance_fast');
  if (opts?.isFusion && (resB > 0 || hasRelic(battle, 'rel_resonance_bell'))) {
    mult *= 1 + 0.2 * resB + (hasRelic(battle, 'rel_resonance_bell') ? 0.22 : 0);
  }
  const affix = getEquippedAffixBonuses(player);
  const faster = getEffectivePlayerSpd(player, battle) > target.spd;
  if (affix.setSwift3 && faster) {
    mult *= 1.15;
  }
  if (hasRelic(battle, 'rel_time_hourglass') && faster) {
    mult *= 1.18;
  }
  const breakB = blessingScale(battle, 'bl_shield_breaker');
  if (
    isEnemyUnitTelegraphing(target) &&
    (breakB > 0 || hasRelic(battle, 'rel_breaker_seal') || getEvolutionEffect(player) === 'shield_break')
  ) {
    mult *=
      1 +
      0.45 * breakB +
      (hasRelic(battle, 'rel_breaker_seal') ? 0.4 : 0) +
      (getEvolutionEffect(player) === 'shield_break' ? 0.28 : 0);
  }
  return mult;
}

function getEffectiveLifesteal(player: PlayerState, battle: BattleState): number {
  const raw =
    getEquippedBoneTotals(player).lifesteal +
    (battle.activeDomain?.def.lifesteal ?? 0) +
    0.1 * blessingScale(battle, 'bl_vampiric') +
    (hasRelic(battle, 'rel_blood_chalice') ? 0.1 : 0);
  if (battle.raidDungeonId && raw > 0) {
    return raw * (hasBlessing(battle, 'bl_vampiric') ? 0.75 : 0.5);
  }
  return raw;
}

function pushLog(battle: BattleState, line: string): void {
  battle.logs.push(line);
  if (battle.logs.length > 6) {
    battle.logs.shift();
  }
}

export function performPlayerBasicAttack(
  player: PlayerState,
  battle: BattleState
): void {
  const soul = getMartialSoulById(getActiveMartialSoulId(player));
  const atkName = soul?.basicAttackName ?? '普通攻击';
  const bones = getEquippedBoneTotals(player);
  const atk = getEffectivePlayerAtk(player, battle);
  const target = getFocusedEnemy(battle);
  const { dmg, isCrit } = computeDamage(
    atk,
    getEffectiveEnemyDef(battle, 0, player),
    bones.damageMult * getVulnMult(target) * getPlayerSituationMult(player, battle, target),
    getEffectivePlayerCrit(player, battle),
    getEffectiveCritMult(player, battle)
  );

  target.flashTimer = 0.25;
  applyRaidDamageToEnemy(player, battle, target, dmg);
  player.mp = Math.min(player.maxMp, player.mp + 8);
  battle.soulResonance = Math.min(3, battle.soulResonance + 1);
  addFusionEnergy(battle, 18);
  battle.playerLunge = 18;
  battle.enemyFlashTimer = 0.25;
  battle.shakeTimer = 0.18;
  if (isCrit) {
    battle.screenFlashTimer = 0.12;
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.045);
  }
  const basicSynergy = isCrit
    ? applyStatusSynergy(
        battle,
        target,
        {
          vfxType: 'slash',
          hits: 1,
          powerMult: 1,
          isBone: false,
          anyCrit: true,
          dotMult: getDotSynergyMult(player, battle),
        },
        dmg
      )
    : '';
  spawnVfxParticles(battle, 'slash', 236, 108);
  battle.vfxAnims.push({
    vfxType: 'slash',
    target: 'enemy',
    color: isCrit ? '#fde047' : '#e0f2fe',
    isBurst: false,
    soulId: getActiveMartialSoulId(player),
    elapsed: 0,
    duration: 0.52,
  });
  addFloating(
    battle,
    `${isCrit ? '暴击!' : ''}-${dmg}`,
    220,
    104,
    isCrit ? '#facc15' : '#ffffff'
  );
  let stealNote = '';
  const totalLifesteal = getEffectiveLifesteal(player, battle);
  if (totalLifesteal > 0) {
    const heal = Math.max(2, Math.round(dmg * totalLifesteal));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    addFloating(battle, `+${heal}`, 72, 92, '#4ade80');
    stealNote = `，吸血 +${heal}`;
  }
  pushLog(
    battle,
    `你使用【${atkName}】攻击 ${target.def.name}，造成 ${dmg} 点伤害并回复 8 魂力（共鸣 ${battle.soulResonance}/3）${stealNote}${basicSynergy}。`
  );

  if (target.hp > 0) checkBossPhaseTransition(battle, target);
  if (!checkAllEnemiesDefeated(battle)) {
    performPetAssist(player, battle);
  }
}

export function performPetAssist(player: PlayerState, battle: BattleState): void {
  if (!player.activePetUid || battle.outcome !== 'none') return;
  const pet = player.pets.find((p) => p.uid === player.activePetUid);
  if (!pet) return;

  if (pet.role === 'heal') {
    const heal = Math.max(8, Math.round(pet.atk * 1.45));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    addFloating(battle, `+${heal}`, 50, 95, '#4ade80');
    pushLog(battle, `魂灵【${pet.name}】施展${pet.skillName}，为主人恢复 ${heal} 生命！`);
  } else if (pet.role === 'mp') {
    const mpHeal = Math.max(8, Math.round(pet.atk * 0.9));
    player.mp = Math.min(player.maxMp, player.mp + mpHeal);
    addFloating(battle, `+${mpHeal}MP`, 50, 95, '#38bdf8');
    pushLog(battle, `魂灵【${pet.name}】施展${pet.skillName}，为主人回复 ${mpHeal} 魂力！`);
  } else {
    const target = getFocusedEnemy(battle);
    const { dmg } = computeDamage(
      pet.atk * 1.15,
      target.defStat * 0.6,
      1.0 * getVulnMult(target),
      0.12
    );
    target.hp = Math.max(0, target.hp - dmg);
    target.flashTimer = 0.2;
    addFloating(battle, `宠-${dmg}`, 220, 96, pet.color);
    let extra = '';
    if (pet.role === 'control' && Math.random() < 0.28 && target.hp > 0) {
      upsertStatus(target.statuses, { type: 'bind', turns: 1, value: 0 });
      tryBreakInterrupt(player, battle, target, pet.name);
      extra = '（目标被定身！）';
    }
    pushLog(battle, `魂灵【${pet.name}】协同【${pet.skillName}】攻击 ${target.def.name}，造成 ${dmg} 伤害${extra}`);
    checkAllEnemiesDefeated(battle);
  }
}

export function attemptCapturePet(
  player: PlayerState,
  battle: BattleState
): { ok: boolean; captured: boolean; message: string } {
  if (battle.beast.def.isHuman) {
    return { ok: false, captured: false, message: '不能收服人类魂师为魂灵！' };
  }
  if (battle.towerFloor) {
    return { ok: false, captured: false, message: '试炼塔投影无法收服为魂灵！' };
  }
  if (battle.beast.def.id === 'titian_juyuan') {
    return { ok: false, captured: false, message: '泰坦巨猿意志过于恐怖，无法契约收服！' };
  }
  if (getAliveEnemies(battle).length > 1) {
    return { ok: false, captured: false, message: '请先击败多余敌方，剩 1 只魂兽时才可契约收服！' };
  }
  const target = getFocusedEnemy(battle);
  const hpPct = target.hp / Math.max(1, target.maxHp);
  if (hpPct > 0.6) {
    pushLog(battle, '目标生命高于 60%，先削弱它再尝试收服魂灵！');
    return { ok: false, captured: false, message: '需将魂兽生命削弱至 60% 以下！' };
  }

  let usedBead = false;
  if ((player.items['soul_seal'] ?? 0) > 0) {
    player.items['soul_seal'] -= 1;
    usedBead = true;
  }

  const rate = Math.min(0.95, 0.35 + (0.6 - hpPct) * 0.7 + (usedBead ? 0.32 : 0));
  if (Math.random() <= rate) {
    const petDef = getPetDefForBeast(battle.beast.def.id);
    const pet = createOwnedPet(petDef.id, Math.max(1, Math.min(player.level, battle.beast.level)));
    player.pets.push(pet);
    if (!player.activePetUid) {
      player.activePetUid = pet.uid;
    }
    battle.capturedPet = pet;
    battle.outcome = 'captured';
    battle.turn = 'over';
    spawnVfxParticles(battle, 'light', 236, 108);
    pushLog(battle, `契约成功！收服了 ${pet.quality}级魂灵【${pet.name}】（悟性 ${pet.aptitude}）！`);
    return { ok: true, captured: true, message: `收服成功！获得【${pet.name}】！` };
  }

  pushLog(
    battle,
    `收服失败！${usedBead ? '契约珠碎裂，' : '可备好【魂灵契约珠】提升成功率，'}魂兽挣脱了束缚！`
  );
  return { ok: true, captured: false, message: '魂兽挣脱了契约！' };
}

export function chooseAutoBattleAction(
  player: PlayerState,
  battle: BattleState
):
  | { type: 'fusion' }
  | { type: 'guard' }
  | { type: 'skill'; entry: AvailableSkillEntry }
  | { type: 'basic' } {
  if (canUseFusionSkill(battle)) {
    return { type: 'fusion' };
  }
  if (isEnemyTelegraphingHeavy(battle)) {
    const breakSkill = getPlayerBattleSkills(player, battle).find(
      (s) =>
        !s.sealedReason &&
        s.skill.target === 'enemy' &&
        (s.kind === 'god' || s.kind === 'bone' || s.skill.effectType === 'bind' || s.skill.effectType === 'poison') &&
        player.mp >= (s.effectiveMpCost ?? s.skill.mpCost)
    );
    if (breakSkill) return { type: 'skill', entry: breakSkill };
    if (player.hp < player.maxHp * 0.6) return { type: 'guard' };
  }
  const skills = getPlayerBattleSkills(player, battle);
  const needsHeal = player.hp < player.maxHp * 0.52;
  if (needsHeal) {
    const healSkill = skills.find(
      (s) =>
        !s.sealedReason &&
        s.skill.target === 'self' &&
        s.kind !== 'possess' &&
        player.mp >= (s.effectiveMpCost ?? s.skill.mpCost)
    );
    if (healSkill) return { type: 'skill', entry: healSkill };
  }
  if (battle.soulResonance >= 3) {
    const burstSkill = skills
      .filter(
        (s) =>
          !s.sealedReason &&
          s.kind === 'ring' &&
          s.skill.target === 'enemy' &&
          player.mp >= (s.effectiveMpCost ?? s.skill.mpCost)
      )
      .sort((a, b) => b.skill.powerMultiplier - a.skill.powerMultiplier)[0];
    if (burstSkill) return { type: 'skill', entry: burstSkill };
  }
  const offensive = skills
    .filter(
      (s) =>
        !s.sealedReason &&
        s.skill.target === 'enemy' &&
        player.mp >= (s.effectiveMpCost ?? s.skill.mpCost)
    )
    .sort((a, b) => {
      const bonusA = a.linkageTier === 'deep' ? 0.3 : 0;
      const bonusB = b.linkageTier === 'deep' ? 0.3 : 0;
      return b.skill.powerMultiplier + bonusB - (a.skill.powerMultiplier + bonusA);
    });
  if (offensive.length > 0) {
    return { type: 'skill', entry: offensive[0] };
  }
  return { type: 'basic' };
}

export function performPlayerGuard(
  player: PlayerState,
  battle: BattleState
): void {
  upsertStatus(battle.playerStatuses, {
    type: 'guard',
    turns: 2,
    value: 0.45,
  });
  const mpGain = 22;
  const affix = getEquippedAffixBonuses(player);
  const hpRatio =
    0.1 +
    (hasBlessing(battle, 'bl_cleanse_guard') ? 0.18 : 0) +
    (affix.setVenom3 ? 0.1 : 0);
  const hpGain = Math.max(5, Math.round(player.maxHp * hpRatio));
  player.mp = Math.min(player.maxMp, player.mp + mpGain);
  player.hp = Math.min(player.maxHp, player.hp + hpGain);
  let purified = false;
  if (hasBlessing(battle, 'bl_cleanse_guard')) {
    const before = battle.playerStatuses.length;
    battle.playerStatuses = battle.playerStatuses.filter(
      (s) => s.type !== 'poison' && s.type !== 'burn'
    );
    purified = battle.playerStatuses.length < before;
  } else {
    for (const s of battle.playerStatuses) {
      if (s.type === 'poison' || s.type === 'burn') {
        s.turns -= 1;
        purified = true;
      }
    }
    battle.playerStatuses = battle.playerStatuses.filter((s) => s.turns > 0);
  }
  addFusionEnergy(battle, 15);
  spawnVfxParticles(battle, 'shield', 84, 118);
  addFloating(battle, `防御 +${mpGain}MP`, 52, 78, '#facc15');
  pushLog(
    battle,
    `你沉气格挡蓄力！下回合受击减伤 45%（破蓄力 62%），回复 ${hpGain} 生命与 ${mpGain} 魂力${purified ? '，并净化了部分负面异常' : ''}。`
  );
}

function applyLinkageEffects(
  player: PlayerState,
  battle: BattleState,
  evalRes: LinkageEvaluation,
  totalDmg: number,
  anyCrit: boolean,
  isResonanceBurst: boolean
): string {
  const notes: string[] = [];
  const mechanic = evalRes.mechanic;
  const enemy = battle.beast;
  const atk = getEffectivePlayerAtk(player, battle);

  if (mechanic === 'vine_sustain') {
    const hasDotOrBind = enemy.statuses.some(
      (s) => s.type === 'poison' || s.type === 'bind'
    );
    if (hasDotOrBind || isResonanceBurst) {
      const heal = Math.max(8, Math.round(player.maxHp * (isResonanceBurst ? 0.16 : 0.1)));
      const mpGain = isResonanceBurst ? 14 : 8;
      player.hp = Math.min(player.maxHp, player.hp + heal);
      player.mp = Math.min(player.maxMp, player.mp + mpGain);
      addFloating(battle, `+${heal}HP +${mpGain}MP`, 58, 92, '#4ade80');
      notes.push(`蓝银汲取生机(+${heal}HP,+${mpGain}MP)`);
    }
    if (isResonanceBurst && enemy.hp > 0) {
      upsertStatus(enemy.statuses, { type: 'bind', turns: 1, value: 0 });
      notes.push('蓝银皇强制缠绕定身');
    }
  } else if (mechanic === 'blade_crit' && enemy.hp > 0) {
    if (anyCrit || isResonanceBurst) {
      const extra = Math.max(6, Math.round(totalDmg * (isResonanceBurst ? 0.45 : 0.32)));
      enemy.hp = Math.max(0, enemy.hp - extra);
      addFloating(battle, `剑气追击-${extra}`, 212, 92, '#bae6fd');
      notes.push(`剑意二段追斩 ${extra}`);
    }
  } else if (mechanic === 'swift_echo' && enemy.hp > 0) {
    const extra = Math.max(5, Math.round(totalDmg * (isResonanceBurst ? 0.44 : 0.28)));
    enemy.hp = Math.max(0, enemy.hp - extra);
    addFloating(battle, `影击-${extra}`, 218, 92, '#c084fc');
    notes.push(`幻影追加追击 ${extra}`);
    if (isResonanceBurst && enemy.hp > 0) {
      upsertStatus(enemy.statuses, { type: 'bind', turns: 1, value: 0 });
      notes.push('瞬狱震慑定身');
    }
  } else if (mechanic === 'flame_detonate' && enemy.hp > 0) {
    const burnStatus = hasStatus(enemy.statuses, 'burn');
    if (burnStatus) {
      const boom = Math.max(8, Math.round(totalDmg * (isResonanceBurst ? 0.55 : 0.42)));
      enemy.hp = Math.max(0, enemy.hp - boom);
      spawnVfxParticles(battle, 'fire', 236, 108);
      addFloating(battle, `烈焰引爆-${boom}`, 206, 92, '#fb923c');
      notes.push(`引爆灼烧额外爆发 ${boom}`);
    } else if (isResonanceBurst) {
      upsertStatus(enemy.statuses, {
        type: 'burn',
        turns: 2,
        value: Math.max(8, Math.round(atk * 0.45)),
      });
      notes.push('真身神火附体灼烧');
    }
  } else if (mechanic === 'venom_burst' && enemy.hp > 0) {
    const poisonStatus = hasStatus(enemy.statuses, 'poison');
    if (poisonStatus) {
      const boom = Math.max(8, Math.round(totalDmg * (isResonanceBurst ? 0.55 : 0.42)));
      enemy.hp = Math.max(0, enemy.hp - boom);
      spawnVfxParticles(battle, 'poison', 236, 108);
      addFloating(battle, `剧毒引爆-${boom}`, 206, 92, '#4ade80');
      notes.push(`引爆余毒额外重创 ${boom}`);
    } else if (isResonanceBurst) {
      upsertStatus(enemy.statuses, {
        type: 'poison',
        turns: 3,
        value: Math.max(8, Math.round(atk * 0.48)),
      });
      notes.push('碧磷真身万毒侵体');
    }
  } else if (mechanic === 'heavy_crush' && enemy.hp > 0) {
    if (isResonanceBurst) {
      upsertStatus(enemy.statuses, { type: 'bind', turns: 1, value: 0 });
      addFloating(battle, '碎甲震晕!', 212, 92, '#facc15');
      notes.push('真身重力碎甲震晕');
    }
  } else if (mechanic === 'tiger_fury') {
    const shieldVal = Math.round(player.maxHp * (isResonanceBurst ? 0.22 : 0.12));
    upsertStatus(battle.playerStatuses, { type: 'shield', turns: 2, value: shieldVal });
    addFloating(battle, `虎啸盾+${shieldVal}`, 54, 92, '#f8fafc');
    notes.push(`白虎金刚护体+${shieldVal}盾`);
  } else if (mechanic === 'thunder_shock' && enemy.hp > 0) {
    const shockRate = isResonanceBurst ? 0.85 : 0.25;
    if (Math.random() < shockRate) {
      upsertStatus(enemy.statuses, { type: 'bind', turns: 1, value: 0 });
      addFloating(battle, '雷霆麻痹!', 212, 92, '#7dd3fc');
      notes.push('雷龙麻痹定身');
    }
  } else if (mechanic === 'support_aegis') {
    const heal = Math.max(8, Math.round(player.maxHp * (isResonanceBurst ? 0.18 : 0.1)));
    const shieldVal = Math.round(player.maxHp * (isResonanceBurst ? 0.24 : 0.14));
    const mpGain = isResonanceBurst ? 14 : 8;
    player.hp = Math.min(player.maxHp, player.hp + heal);
    player.mp = Math.min(player.maxMp, player.mp + mpGain);
    upsertStatus(battle.playerStatuses, { type: 'shield', turns: 2, value: shieldVal });
    addFloating(battle, `+${heal}HP +${shieldVal}盾`, 50, 92, '#fde047');
    notes.push(`辅助共鸣回血+${heal}、护盾+${shieldVal}、回蓝+${mpGain}`);
  } else if (mechanic === 'mind_control') {
    const hasCtrl = enemy.statuses.some((s) => s.type === 'bind' || s.type === 'poison');
    if (hasCtrl || isResonanceBurst) {
      const mpGain = isResonanceBurst ? 18 : 12;
      player.mp = Math.min(player.maxMp, player.mp + mpGain);
      addFloating(battle, `摄魂+${mpGain}MP`, 58, 92, '#f472b6');
      notes.push(`摄魂返还 ${mpGain} MP`);
    }
  }

  return notes.length > 0 ? `【${notes.join(' · ')}】` : '';
}

export function performPlayerSkill(
  player: PlayerState,
  battle: BattleState,
  entry: AvailableSkillEntry
): boolean {
  if (battle.hellRoadRule && entry.kind === 'ring') {
    pushLog(battle, '【杀戮之都·地狱路禁令】无法使用普通魂环技！请使用魂骨技、本命技、暗器或领域！');
    return false;
  }
  const skill = entry.skill;
  const actualCost = entry.effectiveMpCost ?? skill.mpCost;
  if (player.mp < actualCost) {
    pushLog(battle, `魂力不足（需要 ${actualCost} 点）！`);
    return false;
  }

  player.mp -= actualCost;
  const isRingPre = entry.kind === 'ring';
  addFusionEnergy(battle, isRingPre && battle.soulResonance >= 3 ? 28 : 20);
  if (entry.ringColor) {
    battle.activeRingFlash = entry.ringColor;
    battle.activeRingIndex = entry.ringIndex ?? 1;
    battle.activeRingTimer = 1.05;
  }

  if (entry.kind === 'possess') {
    const activeSoulId = getActiveMartialSoulId(player);
    const hasTrueBody = getActiveRings(player).length >= 7;
    const soul = getMartialSoulById(activeSoulId);
    const buffVal = hasTrueBody ? 0.4 : 0.25;
    const resGain = hasTrueBody ? 3 : 2;
    upsertStatus(battle.playerStatuses, {
      type: 'possess',
      turns: 4,
      value: buffVal,
    });
    battle.soulResonance = Math.min(3, battle.soulResonance + resGain);
    spawnVfxParticles(battle, 'light', 84, 118);
    const possessRingColor = hasTrueBody ? (getActiveRings(player)[6]?.color ?? 'black') : undefined;
    battle.vfxAnims.push({
      vfxType: 'light',
      target: 'player',
      color: soul?.color ?? '#fde047',
      isBurst: hasTrueBody,
      soulId: activeSoulId,
      ringColor: possessRingColor,
      elapsed: 0,
      duration: hasTrueBody ? 0.92 : 0.72,
    });
    if (hasTrueBody) {
      battle.screenFlashTimer = 0.22;
      battle.activeRingFlash = getActiveRings(player)[6]?.color ?? 'black';
      battle.activeRingIndex = 7;
      battle.activeRingTimer = 0.92;
    }
    battle.cutIn = {
      label: hasTrueBody ? '★ 第七魂技 · 武魂真身降临' : '武魂附体展开',
      skillName: hasTrueBody
        ? `${soul?.name ?? ''}·真身`
        : soul?.name
          ? `${soul.name} · 附体`
          : '武魂附体',
      accentColor: hasTrueBody ? '#fde047' : soul?.color ?? '#fde047',
      ringIndex: hasTrueBody ? 7 : undefined,
      isResonanceBurst: hasTrueBody,
      elapsed: 0,
      duration: hasTrueBody ? 0.9 : 0.72,
    };
    addFloating(
      battle,
      hasTrueBody ? '武魂真身! 攻防+40%' : '武魂附体! 共鸣+2',
      52,
      96,
      '#facc15'
    );
    pushLog(
      battle,
      hasTrueBody
        ? `★【第七魂技·武魂真身】展开！4 回合攻防 +40%，魂环技耗蓝 -30%，武魂共鸣瞬间充盈至 3/3！`
        : `【武魂附体】展开！4 回合攻防 +25%，魂环技耗蓝 -20%，武魂共鸣升至 ${battle.soulResonance}/3！`
    );
    return true;
  }

  const isRing = entry.kind === 'ring';
  const activeSoulId = getActiveMartialSoulId(player);
  const otherSoulId =
    player.activeSoulSlot === 2 ? player.martialSoulId : player.secondarySoulId;
  const evalRes = isRing
    ? evaluateRingLinkage(activeSoulId, otherSoulId, skill, entry.beastId)
    : null;
  const isResonanceBurst = Boolean(isRing && battle.soulResonance >= 3);
  const accentCol = entry.ringColor
    ? entry.ringColor === 'yellow'
      ? '#facc15'
      : entry.ringColor === 'purple'
        ? '#c084fc'
        : entry.ringColor === 'black'
          ? '#cbd5e1'
          : entry.ringColor === 'red'
            ? '#ef4444'
            : '#f8fafc'
    : VFX_COLOR_MAP[skill.vfxType] ?? '#38bdf8';

  if (isResonanceBurst && evalRes) {
    battle.soulResonance = 0;
    battle.lastLinkageBanner = evalRes.resonanceTitle;
    battle.screenFlashTimer = 0.22;
    battle.cutIn = {
      label: `★ 武魂真身联动 · ${RING_CN_NAMES[entry.ringIndex ?? 1] || '魂环技'}`,
      skillName: evalRes.resonanceTitle,
      accentColor: '#fde047',
      ringIndex: entry.ringIndex,
      isResonanceBurst: true,
      elapsed: 0,
      duration: 0.95,
    };
  } else if (isRing && evalRes) {
    battle.cutIn = {
      label: `${RING_CN_NAMES[entry.ringIndex ?? 1] || '魂环技'} · ${evalRes.badgeLabel}`,
      skillName: skill.name,
      accentColor: accentCol,
      ringIndex: entry.ringIndex,
      isResonanceBurst: false,
      elapsed: 0,
      duration: 0.74,
    };
  } else if (entry.kind === 'innate') {
    battle.soulResonance = Math.min(3, battle.soulResonance + 1);
    battle.cutIn = {
      label: '本命武魂技',
      skillName: skill.name,
      accentColor: VFX_COLOR_MAP[skill.vfxType] ?? '#38bdf8',
      isResonanceBurst: false,
      elapsed: 0,
      duration: 0.68,
    };
  } else if (entry.kind === 'bone') {
    battle.soulResonance = Math.min(3, battle.soulResonance + 1);
    battle.cutIn = {
      label: `★ 魂骨技 · ${entry.boneName ?? '魂骨'}`,
      skillName: skill.name,
      accentColor: '#34d399',
      isResonanceBurst: false,
      elapsed: 0,
      duration: 0.74,
    };
  } else if (entry.kind === 'god') {
    battle.soulResonance = Math.min(3, battle.soulResonance + 2);
    battle.screenFlashTimer = 0.28;
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.095);
    battle.cutIn = {
      label: player.godhoodPath === 'asura_god' ? '★ 百级神技 · 修罗神威' : '★ 百级神技 · 海神神威',
      skillName: skill.name,
      accentColor: player.godhoodPath === 'asura_god' ? '#f43f5e' : '#fde047',
      ringIndex: 10,
      isResonanceBurst: true,
      elapsed: 0,
      duration: 1.05,
    };
  }

  const skillIsAoeAnim = Boolean(
    skill.target !== 'self' && (skill.isAoe || isResonanceBurst) && getAliveEnemies(battle).length > 1
  );
  battle.vfxAnims.push({
    vfxType: skill.vfxType,
    target: skill.target === 'self' ? 'player' : 'enemy',
    color: VFX_COLOR_MAP[skill.vfxType] ?? accentCol,
    isBurst: isResonanceBurst,
    isAoe: skillIsAoeAnim,
    soulId: activeSoulId,
    ringColor: entry.ringColor,
    hitCount: skill.hitCount,
    elapsed: 0,
    duration: isResonanceBurst ? 0.96 : 0.72,
  });
  if (isResonanceBurst) {
    battle.vfxAnims.push({
      vfxType: 'light',
      target: skill.target === 'self' ? 'player' : 'enemy',
      color: '#fde047',
      isBurst: true,
      isAoe: skillIsAoeAnim,
      soulId: activeSoulId,
      ringColor: entry.ringColor,
      elapsed: 0,
      duration: 0.9,
    });
  }

  const mental = getMentalBonuses(player);
  if (skill.target === 'self') {
    const burstScale = (isResonanceBurst ? 1.35 : 1.0) * mental.skillPowerMult;
    const shieldVal = Math.round(player.maxHp * skill.effectValue * burstScale);
    upsertStatus(battle.playerStatuses, {
      type: 'shield',
      turns: skill.effectTurns,
      value: shieldVal,
    });
    const healVal = Math.round(player.maxHp * 0.22 * burstScale);
    player.hp = Math.min(player.maxHp, player.hp + healVal);
    spawnVfxParticles(battle, skill.vfxType, 84, 118);
    if (isResonanceBurst && evalRes) {
      addFloating(battle, `★${evalRes.resonanceTitle}!`, 54, 60, '#fde047');
      const shockDmg = Math.max(
        10,
        Math.round(getEffectivePlayerAtk(player, battle) * 1.15)
      );
      for (const tgt of getAliveEnemies(battle)) {
        tgt.hp = Math.max(0, tgt.hp - shockDmg);
        tgt.flashTimer = 0.28;
      }
      addFloating(battle, `真身震波-${shockDmg}`, 216, 78, '#fde047');
    } else {
      addFloating(battle, `+${healVal} 护盾${shieldVal}`, 54, 78, '#4ade80');
    }
    if (evalRes && (evalRes.tier === 'deep' || isResonanceBurst)) {
      applyLinkageEffects(player, battle, evalRes, 0, false, isResonanceBurst);
    }
    if (!isResonanceBurst && isRing && evalRes?.tier === 'deep') {
      battle.soulResonance = Math.min(3, battle.soulResonance + 1);
    }
    pushLog(
      battle,
      `${isResonanceBurst && evalRes ? `★引爆【${evalRes.resonanceTitle}】！` : ''}施展【${skill.name}】，恢复 ${healVal} 生命并获得 ${shieldVal} 点护盾！`
    );
    checkAllEnemiesDefeated(battle);
    return true;
  }

  const bones = getEquippedBoneTotals(player);
  const atk = getEffectivePlayerAtk(player, battle);
  const hits = skill.hitCount ?? 1;
  let totalDmg = 0;
  let anyCrit = false;

  const possessActive = Boolean(hasStatus(battle.playerStatuses, 'possess'));
  const armorPen = evalRes ? evalRes.armorPen : 0;
  let furyBonus = 1.0;
  if (evalRes?.mechanic === 'tiger_fury') {
    const missingRatio = Math.max(0, 1 - player.hp / Math.max(1, player.maxHp));
    furyBonus += missingRatio * 0.35;
  }
  if (evalRes?.mechanic === 'heavy_crush' && possessActive) {
    furyBonus += 0.15;
  }
  const twinBurstMult = isResonanceBurst && player.secondarySoulId ? 1.15 : 1.0;
  const resonanceMult = isResonanceBurst ? 1.35 * twinBurstMult : 1.0;

  const primaryTarget = getFocusedEnemy(battle);
  const isAoeHit = Boolean(skill.isAoe || isResonanceBurst);
  const targets = isAoeHit ? getAliveEnemies(battle) : [primaryTarget];
  let synergyNote = '';

  for (let tIdx = 0; tIdx < targets.length; tIdx++) {
    const tgt = targets[tIdx];
    const tDef = Math.round(
      tgt.defStat * (1 - getPlayerArmorPen(player, battle, armorPen))
    );
    const sitMult = getPlayerSituationMult(player, battle, tgt, {
      isComboOrBone: hits > 1 || entry.kind === 'bone',
    });
    const critMult = getEffectiveCritMult(player, battle);
    const splashScale = tIdx === 0 ? 1.0 : 0.85;
    let tgtDmg = 0;
    for (let i = 0; i < hits; i++) {
      const critChance = getEffectivePlayerCrit(
        player,
        battle,
        (skill.vfxType === 'shadow' ? 0.1 : 0) +
          (evalRes ? evalRes.bonusCrit : 0) +
          (isResonanceBurst ? 0.15 : 0)
      );
      const { dmg, isCrit } = computeDamage(
        atk,
        tDef,
        skill.powerMultiplier *
          mental.skillPowerMult *
          bones.damageMult *
          furyBonus *
          resonanceMult *
          sitMult *
          splashScale *
          getVulnMult(tgt),
        critChance,
        critMult
      );
      tgtDmg += dmg;
      if (isCrit) anyCrit = true;
    }
    applyRaidDamageToEnemy(player, battle, tgt, tgtDmg, {
      armorPen: getPlayerArmorPen(player, battle, armorPen),
      isBreaker: entry.kind === 'bone' || entry.kind === 'god' || isResonanceBurst,
    });
    tgt.flashTimer = 0.3;
    totalDmg += tgtDmg;
    if (
      tgt.hp > 0 &&
      (entry.kind === 'god' || entry.kind === 'bone' || skill.effectType === 'bind' || skill.effectType === 'poison' || isResonanceBurst)
    ) {
      tryBreakInterrupt(player, battle, tgt, skill.name);
    }
    if (tgt.hp > 0) {
      const sNote = applyStatusSynergy(
        battle,
        tgt,
        {
          vfxType: skill.vfxType,
          hits,
          powerMult: skill.powerMultiplier,
          isBone: entry.kind === 'bone',
          anyCrit,
          skipBurn: evalRes?.mechanic === 'flame_detonate',
          skipPoison: evalRes?.mechanic === 'venom_burst',
          dotMult: getDotSynergyMult(player, battle),
        },
        tgtDmg
      );
      if (sNote && tIdx === 0) synergyNote = sNote;
    }
    if (tgt.hp > 0) {
      checkBossPhaseTransition(battle, tgt);
    }
    if (tIdx > 0) {
      addFloating(battle, `-${tgtDmg}`, 248, 86 + tIdx * 16, '#fda4af');
    }
  }

  battle.playerLunge = isResonanceBurst ? 28 : 22;
  battle.enemyFlashTimer = 0.3;
  battle.shakeTimer = isResonanceBurst ? 0.35 : 0.25;
  if (isResonanceBurst) {
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.085);
  } else if (anyCrit) {
    battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.045);
  }
  spawnVfxParticles(battle, isResonanceBurst ? 'light' : skill.vfxType, 236, 108);
  if (isResonanceBurst && evalRes) {
    addFloating(battle, `★真身联动·${evalRes.resonanceTitle}!`, 176, 92, '#fde047');
  }
  addFloating(
    battle,
    `${isAoeHit && targets.length > 1 ? '群体 ' : ''}${hits > 1 ? `${hits}连击 ` : ''}${anyCrit ? '暴击!' : ''}-${totalDmg}`,
    210,
    104,
    anyCrit ? '#facc15' : '#fb7185'
  );
  const totalLifesteal = getEffectiveLifesteal(player, battle);
  if (totalLifesteal > 0) {
    const heal = Math.max(2, Math.round(totalDmg * totalLifesteal));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    addFloating(battle, `+${heal}`, 72, 92, '#4ade80');
  }

  let statusNote = '';
  const effChance = Math.min(
    1,
    skill.effectChance +
      (evalRes ? evalRes.bonusEffectChance : 0) +
      mental.statusChanceBonus
  );
  if (effChance > 0) {
    let appliedBind = false;
    let appliedBindPoison = false;
    let appliedPoison = false;
    let appliedBurn = false;
    for (const tgt of targets) {
      if (tgt.hp <= 0 || Math.random() >= effChance) continue;
      if (skill.effectType === 'bind') {
        const raidDef = battle.raidDungeonId
          ? getRaidDungeonById(battle.raidDungeonId)
          : undefined;
        const immuneControl = Boolean(
          raidDef?.mechanics.controlImmune && !isResonanceBurst && entry.kind !== 'god'
        );
        if (immuneControl) {
          addFloating(battle, '神威免控!', 206, 84, '#f87171');
          statusNote = '（敌方【神威免控】，仅破招/破盾/融合技可打断！）';
        } else {
          upsertStatus(tgt.statuses, {
            type: 'bind',
            turns: skill.effectTurns,
            value: 0,
          });
          if (skill.effectValue > 0) {
            upsertStatus(tgt.statuses, {
              type: 'poison',
              turns: 2,
              value: Math.max(4, Math.round(atk * skill.effectValue)),
            });
            appliedBindPoison = true;
          } else {
            appliedBind = true;
          }
        }
      } else if (skill.effectType === 'poison') {
        upsertStatus(tgt.statuses, {
          type: 'poison',
          turns: skill.effectTurns,
          value: Math.max(5, Math.round(atk * skill.effectValue)),
        });
        appliedPoison = true;
      } else if (skill.effectType === 'burn') {
        upsertStatus(tgt.statuses, {
          type: 'burn',
          turns: skill.effectTurns,
          value: Math.max(6, Math.round(atk * skill.effectValue)),
        });
        appliedBurn = true;
      }
    }
    if (appliedBindPoison) {
      statusNote = '，目标被【束缚并中毒】！';
    } else if (appliedBind) {
      statusNote = '，目标被【缠绕定身】！';
    } else if (appliedPoison) {
      statusNote = '，目标进入【中毒】状态！';
    } else if (appliedBurn) {
      statusNote = '，目标陷入【灼烧】！';
    }
  }

  let linkageNote = '';
  if (evalRes && (evalRes.tier === 'deep' || isResonanceBurst)) {
    linkageNote = applyLinkageEffects(
      player,
      battle,
      evalRes,
      totalDmg,
      anyCrit,
      isResonanceBurst
    );
  }

  if (!isResonanceBurst && isRing && evalRes?.tier === 'deep') {
    battle.soulResonance = Math.min(3, battle.soulResonance + 1);
  }

  const headPrefix =
    isResonanceBurst && evalRes
      ? `★武魂真身联动【${evalRes.resonanceTitle}】引爆！`
      : '';
  pushLog(
    battle,
    `${headPrefix}施展${entry.ringIndex ? `第${entry.ringIndex}魂技` : ''}【${skill.name}】，造成 ${totalDmg} 伤害${statusNote}${synergyNote}${linkageNote}`
  );

  if (!checkAllEnemiesDefeated(battle)) {
    performPetAssist(player, battle);
  }
  return true;
}

export function performPlayerItem(
  player: PlayerState,
  battle: BattleState,
  itemId: 'hp_potion' | 'mp_potion' | 'cleanse_pill' | 'haste_pill' | 'resonance_pill'
): boolean {
  if (itemId === 'hp_potion' && battle.roguePacts?.includes('pact_no_heal')) {
    pushLog(battle, '🚫【禁药契约】生效中，本轮星斗秘境无法使用金疮药！');
    return false;
  }
  if ((player.items[itemId] ?? 0) <= 0) {
    pushLog(battle, '该丹药数量不足！');
    return false;
  }

  player.items[itemId] -= 1;
  if (itemId === 'hp_potion') {
    const heal = Math.round(player.maxHp * 0.45);
    player.hp = Math.min(player.maxHp, player.hp + heal);
    spawnVfxParticles(battle, 'light', 84, 118);
    addFloating(battle, `+${heal} HP`, 66, 78, '#4ade80');
    pushLog(battle, `服下【金疮药】，恢复了 ${heal} 点生命！`);
  } else if (itemId === 'mp_potion') {
    const mpHeal = Math.round(player.maxMp * 0.5);
    player.mp = Math.min(player.maxMp, player.mp + mpHeal);
    spawnVfxParticles(battle, 'pierce', 84, 118);
    addFloating(battle, `+${mpHeal} MP`, 66, 78, '#38bdf8');
    pushLog(battle, `服下【回魂丹】，恢复了 ${mpHeal} 点魂力！`);
  } else if (itemId === 'cleanse_pill') {
    battle.playerStatuses = battle.playerStatuses.filter(
      (s) => s.type !== 'poison' && s.type !== 'burn'
    );
    const heal = Math.round(player.maxHp * 0.22);
    player.hp = Math.min(player.maxHp, player.hp + heal);
    spawnVfxParticles(battle, 'light', 84, 118);
    addFloating(battle, `净化 +${heal}HP`, 58, 78, '#34d399');
    pushLog(battle, `服下【清心解毒丹】！立即驱散中毒与灼烧，并恢复 ${heal} 点生命！`);
  } else if (itemId === 'haste_pill') {
    upsertStatus(battle.playerStatuses, {
      type: 'haste',
      turns: 3,
      value: 0.45,
    });
    spawnVfxParticles(battle, 'pierce', 84, 118);
    addFloating(battle, '疾风 速+45%!', 56, 78, '#38bdf8');
    pushLog(battle, `服下【疾风提速散】！速度临时 +45%（3 回合），下回合将抢占出手先机！`);
  } else {
    const mpHeal = Math.round(player.maxMp * 0.25);
    player.mp = Math.min(player.maxMp, player.mp + mpHeal);
    addFusionEnergy(battle, 35);
    spawnVfxParticles(battle, 'shadow', 84, 118);
    addFloating(battle, `共鸣+35 +${mpHeal}MP`, 52, 78, '#c084fc');
    pushLog(battle, `服下【凝魂共鸣露】！融合能量 +35% 并恢复 ${mpHeal} 点魂力！`);
  }
  return true;
}

export function performHiddenWeapon(
  player: PlayerState,
  battle: BattleState,
  weaponId: string
): boolean {
  const def = getHiddenWeaponById(weaponId);
  if (!def) return false;
  const owned = player.hiddenWeapons[weaponId] ?? 0;
  if (owned <= 0) {
    pushLog(battle, `【${def.name}】已耗尽，请前往【唐门暗器】工坊锻造！`);
    return false;
  }

  player.hiddenWeapons[weaponId] = owned - 1;
  battle.soulResonance = Math.min(3, battle.soulResonance + 1);
  addFusionEnergy(battle, 20);

  const atk = getEffectivePlayerAtk(player, battle);
  const hwTargets = def.isAoe ? getAliveEnemies(battle) : [getFocusedEnemy(battle)];
  const isExecute = hwTargets.some(
    (t) => Boolean(def.executeBonus) && t.hp / Math.max(1, t.maxHp) <= 0.4
  );
  const hits = def.hitCount ?? 1;
  let totalDmg = 0;
  let anyCrit = false;
  for (let tIdx = 0; tIdx < hwTargets.length; tIdx++) {
    const tgt = hwTargets[tIdx];
    const tPen = getPlayerArmorPen(player, battle, def.armorPen);
    const tDef = Math.round(tgt.defStat * (1 - tPen));
    const tExec = Boolean(def.executeBonus) && tgt.hp / Math.max(1, tgt.maxHp) <= 0.4;
    const tMult =
      def.powerMultiplier *
      (tExec ? 1 + (def.executeBonus ?? 0) : 1) *
      getPlayerSituationMult(player, battle, tgt, { isComboOrBone: true }) *
      (tIdx === 0 ? 1.0 : 0.85) *
      getVulnMult(tgt);
    let tgtDmg = 0;
    for (let i = 0; i < hits; i++) {
      const { dmg, isCrit } = computeDamage(
        atk,
        tDef,
        tMult,
        getEffectivePlayerCrit(player, battle, def.bonusCrit ?? 0),
        getEffectiveCritMult(player, battle)
      );
      tgtDmg += dmg;
      if (isCrit) anyCrit = true;
    }
    applyRaidDamageToEnemy(player, battle, tgt, tgtDmg, {
      armorPen: tPen,
      isBreaker: true,
    });
    tgt.flashTimer = 0.34;
    totalDmg += tgtDmg;
    if (tgt.hp > 0) {
      tryBreakInterrupt(player, battle, tgt, def.name);
      if (def.statusEffect && Math.random() < def.statusEffect.chance) {
        upsertStatus(tgt.statuses, {
          type: def.statusEffect.type,
          turns: def.statusEffect.turns,
          value: Math.max(6, Math.round(atk * def.statusEffect.valueMult)),
        });
      }
      checkBossPhaseTransition(battle, tgt);
    }
  }
  battle.playerLunge = 20;
  battle.enemyFlashTimer = 0.34;
  battle.shakeTimer = def.rank === '绝世神兵' ? 0.38 : 0.24;
  if (def.rank === '绝世神兵' || def.rank === '天器' || anyCrit) {
    battle.screenFlashTimer = 0.2;
  }
  battle.cutIn = {
    label: `唐门暗器 · ${def.rank}${def.isAoe ? ' · 群体' : ''}`,
    skillName: def.name,
    accentColor: def.accentColor,
    isResonanceBurst: def.rank === '绝世神兵' || def.rank === '天器',
    elapsed: 0,
    duration: def.rank === '绝世神兵' ? 1.15 : 0.88,
  };
  battle.vfxAnims.push({
    vfxType: def.vfxType,
    target: 'enemy',
    color: def.accentColor,
    isBurst: def.rank === '绝世神兵' || def.rank === '天器',
    isAoe: Boolean(def.isAoe && hwTargets.length > 1),
    hitCount: def.hitCount,
    elapsed: 0,
    duration: def.rank === '绝世神兵' ? 1.15 : 0.92,
  });
  spawnVfxParticles(battle, def.vfxType, 236, 108);
  addFloating(
    battle,
    `${def.isAoe && hwTargets.length > 1 ? '群体 ' : ''}${isExecute ? '斩杀!' : ''}${hits > 1 ? `${hits}连 ` : ''}${anyCrit ? '暴!' : ''}-${totalDmg}`,
    200,
    100,
    def.accentColor
  );

  const extra = def.statusEffect
    ? def.statusEffect.type === 'poison'
      ? '，附带【剧毒】'
      : def.statusEffect.type === 'burn'
        ? '，附带【灼烧】'
        : '，附带【定身】'
    : '';

  pushLog(
    battle,
    `你甩出唐门暗器【${def.name}】（0 MP，破甲 ${Math.round(def.armorPen * 100)}%${def.isAoe ? '，群体' : ''}），总计造成 ${totalDmg} 伤害${isExecute ? '【残血斩杀！】' : ''}${extra}！`
  );

  if (!checkAllEnemiesDefeated(battle)) {
    performPetAssist(player, battle);
  }
  return true;
}

export function performDomainExpansion(
  player: PlayerState,
  battle: BattleState
): boolean {
  if (battle.domainUsed) {
    pushLog(battle, '本场战斗已经展开过武魂领域！');
    return false;
  }
  const rawDef = getDomainById(player.equippedDomainId);
  if (!rawDef) {
    pushLog(battle, '尚未装备武魂领域，请前往【角色 → 武魂领域】装备！');
    return false;
  }
  const def = getEffectiveDomainDef(rawDef, player);

  battle.domainUsed = true;
  battle.activeDomain = {
    def,
    turnsLeft: def.durationTurns,
  };
  battle.soulResonance = Math.min(3, battle.soulResonance + 2);
  addFusionEnergy(battle, 22);
  battle.screenFlashTimer = 0.28;
  battle.shakeTimer = 0.3;

  battle.cutIn = {
    label: `★ 武魂领域展开 · ${def.durationTurns} 回合`,
    skillName: def.name,
    accentColor: def.accentColor,
    isResonanceBurst: true,
    elapsed: 0,
    duration: 0.95,
  };
  battle.vfxAnims.push({
    vfxType: 'light',
    target: 'player',
    color: def.accentColor,
    isBurst: true,
    soulId: getActiveMartialSoulId(player),
    elapsed: 0,
    duration: 0.92,
  });
  spawnVfxParticles(battle, 'light', 156, 118);

  const notes: string[] = [];
  if (def.openingShieldPct) {
    const sVal = Math.round(player.maxHp * def.openingShieldPct);
    upsertStatus(battle.playerStatuses, { type: 'shield', turns: 3, value: sVal });
    addFloating(battle, `域盾+${sVal}`, 54, 86, def.accentColor);
    notes.push(`获得 ${sVal} 点领域护盾`);
  }
  if (def.openingShockMult) {
    let shockSum = 0;
    for (const tgt of getAliveEnemies(battle)) {
      const { dmg } = computeDamage(
        getEffectivePlayerAtk(player, battle),
        Math.round(tgt.defStat * (1 - (battle.activeDomain?.def.enemyDefDebuff ?? 0))),
        def.openingShockMult * getVulnMult(tgt),
        getEffectivePlayerCrit(player, battle, 0.1)
      );
      applyRaidDamageToEnemy(player, battle, tgt, dmg, {
        armorPen: battle.activeDomain?.def.enemyDefDebuff ?? 0,
      });
      tgt.flashTimer = 0.3;
      if (tgt.hp > 0) checkBossPhaseTransition(battle, tgt);
      shockSum += dmg;
    }
    battle.enemyFlashTimer = 0.3;
    addFloating(battle, `领域震波-${shockSum}`, 200, 88, def.accentColor);
    notes.push(`开场冲击总计造成 ${shockSum} 伤害`);
  }

  pushLog(
    battle,
    `★展开【${def.name}】（${def.durationTurns} 回合）！${def.subtitle}${
      notes.length > 0 ? `，${notes.join(' · ')}` : ''
    }！`
  );

  checkAllEnemiesDefeated(battle);
  return true;
}

export function attemptFlee(player: PlayerState, battle: BattleState): boolean {
  const chance = getEffectivePlayerSpd(player, battle) >= battle.beast.spd ? 0.92 : 0.72;
  if (Math.random() < chance) {
    battle.outcome = 'fled';
    battle.turn = 'over';
    pushLog(battle, '你身形一闪，成功脱离战斗！');
    return true;
  }
  pushLog(battle, '撤退失败！魂兽封住了去路！');
  return false;
}

export function performCompanionTurn(
  player: PlayerState,
  battle: BattleState,
  compIdx: number
): 'none' | 'basic' | 'skill' | 'heal' {
  if (battle.outcome !== 'none') return 'none';
  const comp = battle.companions[compIdx];
  if (!comp || comp.hp <= 0) return 'none';

  comp.turnCount += 1;
  addFusionEnergy(battle, 12);
  comp.lunge = 18;
  const skill = comp.def.skill;
  const baseFloatX = compIdx === 0 ? 40 : 72;
  const baseFloatY = compIdx === 0 ? 114 : 136;

  if (skill.isSupport) {
    const anyHurt =
      player.hp < player.maxHp * 0.75 ||
      battle.companions.some((c) => c.hp > 0 && c.hp < c.maxHp * 0.75);
    if (anyHurt || comp.turnCount % 2 === 0) {
      const pHeal = Math.max(10, Math.round(player.maxHp * skill.effectValue));
      player.hp = Math.min(player.maxHp, player.hp + pHeal);
      for (const ally of battle.companions) {
        if (ally.hp > 0) {
          ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.2));
        }
      }
      const shieldVal = Math.round(player.maxHp * 0.12);
      upsertStatus(battle.playerStatuses, {
        type: 'shield',
        turns: skill.effectTurns,
        value: shieldVal,
      });
      battle.vfxAnims.push({
        vfxType: 'light',
        target: 'player',
        color: comp.def.color,
        isBurst: false,
        elapsed: 0,
        duration: 0.56,
      });
      let purifiedNote = '';
      if (skill.purify) {
        const beforeLen = battle.playerStatuses.length;
        battle.playerStatuses = battle.playerStatuses.filter(
          (s) => s.type !== 'poison' && s.type !== 'burn'
        );
        if (battle.playerStatuses.length < beforeLen) {
          purifiedNote = '，并驱散了毒灼';
        }
      }
      addFloating(battle, `${comp.def.name}+${pHeal}HP`, baseFloatX, baseFloatY, '#4ade80');
      pushLog(
        battle,
        `队友【${comp.def.name}】施展【${skill.name}】，全队恢复并赋予 ${shieldVal} 点护盾${purifiedNote}！`
      );
      return 'heal';
    }
  }

  const useSkill = !skill.isSupport && comp.turnCount % 2 === 0;
  const target = getFocusedEnemy(battle);
  if (useSkill) {
    const hits = skill.hitCount ?? 1;
    let totalDmg = 0;
    let anyCrit = false;
    for (let i = 0; i < hits; i++) {
      const { dmg, isCrit } = computeDamage(
        comp.atk,
        target.defStat * 0.85,
        skill.powerMultiplier * getVulnMult(target),
        comp.crit
      );
      totalDmg += dmg;
      if (isCrit) anyCrit = true;
    }
    applyRaidDamageToEnemy(player, battle, target, totalDmg, { isBreaker: false });
    target.flashTimer = 0.22;
    battle.enemyFlashTimer = 0.22;
    battle.shakeTimer = 0.18;
    spawnVfxParticles(battle, skill.vfxType, 236, 108);
    battle.vfxAnims.push({
      vfxType: skill.vfxType,
      target: 'enemy',
      color: VFX_COLOR_MAP[skill.vfxType] ?? comp.def.color,
      isBurst: false,
      elapsed: 0,
      duration: 0.52,
    });
    addFloating(
      battle,
      `${comp.def.name}${anyCrit ? '暴!' : '-'}${totalDmg}`,
      212,
      106 + compIdx * 14,
      comp.def.color
    );

    let extra = '';
    if (target.hp > 0 && skill.effectType === 'shield') {
      const shieldVal = Math.round(player.maxHp * skill.effectValue);
      upsertStatus(battle.playerStatuses, {
        type: 'shield',
        turns: skill.effectTurns,
        value: shieldVal,
      });
      extra = `，主角获 ${shieldVal} 护盾`;
    } else if (
      target.hp > 0 &&
      skill.effectChance > 0 &&
      Math.random() < skill.effectChance
    ) {
      if (skill.effectType === 'poison') {
        upsertStatus(target.statuses, {
          type: 'poison',
          turns: skill.effectTurns,
          value: Math.max(6, Math.round(comp.atk * skill.effectValue)),
        });
        tryBreakInterrupt(player, battle, target, `${comp.def.name}·${skill.name}`);
        extra = '（目标中毒！）';
      } else if (skill.effectType === 'bind') {
        upsertStatus(target.statuses, {
          type: 'bind',
          turns: skill.effectTurns,
          value: 0,
        });
        tryBreakInterrupt(player, battle, target, `${comp.def.name}·${skill.name}`);
        if (skill.effectValue > 0) {
          upsertStatus(target.statuses, {
            type: 'burn',
            turns: 2,
            value: Math.max(6, Math.round(comp.atk * skill.effectValue)),
          });
          extra = '（定身+灼烧！）';
        } else {
          extra = '（目标定身！）';
        }
      }
    }
    pushLog(
      battle,
      `队友【${comp.def.name}】施展【${skill.name}】攻击 ${target.def.name}，造成 ${totalDmg} 伤害${extra}！`
    );
    if (target.hp > 0) checkBossPhaseTransition(battle, target);
    checkAllEnemiesDefeated(battle);
    return 'skill';
  }

  const { dmg, isCrit } = computeDamage(
    comp.atk,
    target.defStat * 0.9,
    0.95 * getVulnMult(target),
    comp.crit
  );
  applyRaidDamageToEnemy(player, battle, target, dmg);
  target.flashTimer = 0.16;
  battle.enemyFlashTimer = 0.16;
  spawnVfxParticles(battle, 'slash', 236, 108);
  addFloating(
    battle,
    `${comp.def.name}-${dmg}`,
    214,
    108 + compIdx * 14,
    isCrit ? '#fde047' : comp.def.color
  );
  pushLog(battle, `队友【${comp.def.name}】使用${comp.def.basicAttackName}攻击 ${target.def.name}，造成 ${dmg} 伤害。`);
  checkAllEnemiesDefeated(battle);
  return 'basic';
}

export function performAllCompanionTurns(
  player: PlayerState,
  battle: BattleState
): void {
  for (let i = 0; i < battle.companions.length; i++) {
    if (battle.outcome !== 'none') break;
    performCompanionTurn(player, battle, i);
  }
}

export function performFusionSkill(
  player: PlayerState,
  battle: BattleState
): boolean {
  if (!canUseFusionSkill(battle)) {
    pushLog(battle, `融合度不足（当前 ${battle.fusionEnergy}/100%）！`);
    return false;
  }

  const aliveComps = battle.companions.filter((c) => c.hp > 0);
  const resolved = resolveActiveFusionSkill(
    player,
    aliveComps.map((c) => c.def.id)
  );
  if (!resolved) return false;
  const { def, partnerIds } = resolved;
  battle.activeFusionDef = def;
  battle.activeFusionPartnerIds = partnerIds;
  battle.fusionEnergy = 0;

  const toPortrait = (pid: string): { kind: 'hero' | 'npc'; id: string } => {
    if (pid === 'player') {
      return { kind: 'hero', id: player.avatarId };
    }
    const cDef = getCompanionById(pid);
    return cDef
      ? { kind: cDef.assetKind, id: cDef.assetId }
      : { kind: 'hero', id: player.avatarId };
  };
  const labelNames = partnerIds
    .map((pid) => (pid === 'player' ? player.name : getCompanionById(pid)?.name ?? ''))
    .filter(Boolean)
    .join(' × ');

  battle.playerLunge = 28;
  for (const c of aliveComps) {
    c.lunge = 24;
  }
  battle.enemyFlashTimer = 0.42;
  battle.shakeTimer = 0.42;
  battle.screenFlashTimer = 0.3;
  battle.hitStopTimer = Math.max(battle.hitStopTimer, 0.085);

  battle.cutIn = {
    label: `★ 武魂融合技 · ${labelNames}`,
    skillName: def.name,
    accentColor: def.accentColor,
    isResonanceBurst: true,
    isFusion: true,
    primaryPortrait: toPortrait(partnerIds[0]),
    secondaryPortrait: partnerIds[1] ? toPortrait(partnerIds[1]) : undefined,
    elapsed: 0,
    duration: 1.1,
  };

  const fusionIsAoe = getAliveEnemies(battle).length > 1;
  const fusionSoulId = getActiveMartialSoulId(player);
  battle.vfxAnims.push({
    vfxType: def.vfxPrimary,
    target: 'enemy',
    color: def.accentColor,
    isBurst: true,
    isAoe: fusionIsAoe,
    soulId: fusionSoulId,
    elapsed: 0,
    duration: 1.02,
  });
  battle.vfxAnims.push({
    vfxType: def.vfxSecondary,
    target: 'enemy',
    color: '#fde047',
    isBurst: true,
    isAoe: fusionIsAoe,
    soulId: fusionSoulId,
    elapsed: 0,
    duration: 1.06,
  });
  spawnVfxParticles(battle, def.vfxPrimary, 236, 108);
  spawnVfxParticles(battle, 'light', 236, 108);

  const playerAtk = getEffectivePlayerAtk(player, battle);
  const compAtkSum = aliveComps.reduce((sum, c) => sum + c.atk, 0);
  const combinedAtk = playerAtk + compAtkSum * 0.45;
  const hits = def.hitCount ?? 1;
  let totalDmg = 0;
  let anyCrit = false;

  const fusionMentalMult = 1 + (getMentalBonuses(player).skillPowerMult - 1) * 0.5;
  const fTargets = getAliveEnemies(battle);
  for (let tIdx = 0; tIdx < fTargets.length; tIdx++) {
    const tgt = fTargets[tIdx];
    const tPen = getPlayerArmorPen(player, battle, def.armorPen ?? 0);
    const tDef = Math.round(tgt.defStat * (1 - tPen));
    let tgtDmg = 0;
    for (let i = 0; i < hits; i++) {
      const { dmg, isCrit } = computeDamage(
        combinedAtk,
        tDef,
        def.powerMultiplier *
          fusionMentalMult *
          getPlayerSituationMult(player, battle, tgt, { isFusion: true }) *
          (tIdx === 0 ? 1.0 : 0.85) *
          getVulnMult(tgt),
        getEffectivePlayerCrit(player, battle, def.bonusCrit ?? 0.15),
        getEffectiveCritMult(player, battle)
      );
      tgtDmg += dmg;
      if (isCrit) anyCrit = true;
    }
    applyRaidDamageToEnemy(player, battle, tgt, tgtDmg, {
      armorPen: tPen,
      isBreaker: true,
      isFusion: true,
    });
    tgt.flashTimer = 0.42;
    totalDmg += tgtDmg;
    if (tgt.hp > 0) {
      tryBreakInterrupt(player, battle, tgt, def.name);
      if (def.statusEffect && Math.random() < def.statusEffect.chance) {
        upsertStatus(tgt.statuses, {
          type: def.statusEffect.type,
          turns: def.statusEffect.turns,
          value: Math.max(8, Math.round(combinedAtk * def.statusEffect.valueMult)),
        });
      }
      checkBossPhaseTransition(battle, tgt);
    }
  }
  addFloating(
    battle,
    `★融合技${fTargets.length > 1 ? '群体' : ''}${hits > 1 ? ` ${hits}连` : ''}${anyCrit ? '暴!' : ''}-${totalDmg}`,
    194,
    102,
    '#fde047'
  );

  const notes: string[] = [];
  if (def.detonateDot) {
    let boomSum = 0;
    for (const tgt of fTargets) {
      if (tgt.hp <= 0) continue;
      const hasDot = tgt.statuses.some((s) => s.type === 'poison' || s.type === 'burn');
      if (hasDot) {
        const boom = Math.max(12, Math.round((totalDmg / Math.max(1, fTargets.length)) * 0.45));
        tgt.hp = Math.max(0, tgt.hp - boom);
        boomSum += boom;
      }
    }
    if (boomSum > 0) {
      addFloating(battle, `引爆-${boomSum}`, 206, 86, '#4ade80');
      notes.push(`引爆异常追加 ${boomSum}`);
    }
  }
  if (def.statusEffect) {
    notes.push(
      def.statusEffect.type === 'bind'
        ? '几率【强制禁锢】'
        : def.statusEffect.type === 'poison'
          ? '几率【剧毒侵体】'
          : '几率【烈焰灼烧】'
    );
  }

  if (def.healPct) {
    const pHeal = Math.round(player.maxHp * def.healPct);
    player.hp = Math.min(player.maxHp, player.hp + pHeal);
    for (const c of aliveComps) {
      c.hp = Math.min(c.maxHp, c.hp + Math.round(c.maxHp * def.healPct));
    }
    addFloating(battle, `全队+${pHeal}HP`, 60, 82, '#4ade80');
    notes.push(`全队回血 +${pHeal}`);
  }
  if (def.shieldPct) {
    const sVal = Math.round(player.maxHp * def.shieldPct);
    upsertStatus(battle.playerStatuses, { type: 'shield', turns: 3, value: sVal });
    notes.push(`护盾 +${sVal}`);
  }
  if (def.mpRestore) {
    player.mp = Math.min(player.maxMp, player.mp + def.mpRestore);
    notes.push(`回蓝 +${def.mpRestore}MP`);
  }

  pushLog(
    battle,
    `★武魂融合技【${def.name}】（${labelNames}）释放！造成 ${totalDmg} 毁灭伤害${
      notes.length > 0 ? `（${notes.join(' · ')}）` : ''
    }！`
  );

  checkAllEnemiesDefeated(battle);
  return true;
}

export interface SingleEnemyTurnResult {
  acted: boolean;
  bound?: boolean;
  vfxType: VfxType;
  isHeavy: boolean;
  skillName: string;
  hasCutIn: boolean;
}

function tickRoundEnvironment(
  player: PlayerState,
  battle: BattleState,
  keepGuard: boolean
): void {
  // Tick player DoT (from raid bosses or enemy skills)
  const dotRedMult = hasBlessing(battle, 'bl_iron_will') ? 0.84 : 1.0;
  for (const s of battle.playerStatuses) {
    if (s.type === 'poison' || s.type === 'burn') {
      const dotDmg = Math.max(1, Math.round(s.value * dotRedMult));
      player.hp = Math.max(0, player.hp - dotDmg);
      addFloating(
        battle,
        `-${dotDmg} ${s.type === 'poison' ? '毒' : '灼'}`,
        68,
        92,
        s.type === 'poison' ? '#4ade80' : '#f97316'
      );
      pushLog(
        battle,
        `你受到${s.type === 'poison' ? '剧毒' : '灼烧'}持续伤害 ${dotDmg} 点！`
      );
    }
  }
  if (player.hp <= 0 && !tryTriggerSoulRevive(player, battle)) {
    battle.outcome = 'lose';
    battle.turn = 'over';
    return;
  }

  // Tick player buffs & debuffs (keep guard until player's own turn when running turn queue)
  for (const s of battle.playerStatuses) {
    if (keepGuard && s.type === 'guard') continue;
    s.turns -= 1;
  }
  battle.playerStatuses = battle.playerStatuses.filter((s) => s.turns > 0);

  // Raid Dungeon periodic mechanics (shield refresh, player DoT, MP drain, hard enrage timer)
  if (battle.raidDungeonId) {
    const raid = getRaidDungeonById(battle.raidDungeonId);
    if (raid) {
      const m = raid.mechanics;
      const leadAlive =
        battle.enemies[0]?.hp > 0 ? battle.enemies[0] : getAliveEnemies(battle)[0];
      if (
        leadAlive &&
        m.shieldPct &&
        m.shieldEveryTurns &&
        battle.roundNumber % m.shieldEveryTurns === 0 &&
        (leadAlive.shield ?? 0) <= 0
      ) {
        const sVal = Math.round(leadAlive.maxHp * m.shieldPct);
        leadAlive.maxShield = sVal;
        leadAlive.shield = sVal;
        spawnVfxParticles(battle, 'shield', 236, 108);
        addFloating(battle, `逆鳞盾+${sVal}`, 196, 74, '#38bdf8');
        pushLog(
          battle,
          `🛡 秘境首领 ${leadAlive.def.name} 刷新了 ${sVal} 点【逆鳞护盾】！快用破招技/暗器击碎它！`
        );
      }
      if (
        m.inflictPlayerDot &&
        battle.roundNumber % m.inflictPlayerDot.everyTurns === 0
      ) {
        const dotVal = Math.max(
          15,
          Math.round(player.maxHp * m.inflictPlayerDot.pct)
        );
        upsertStatus(battle.playerStatuses, {
          type: m.inflictPlayerDot.type,
          turns: m.inflictPlayerDot.turns,
          value: dotVal,
        });
        addFloating(
          battle,
          m.inflictPlayerDot.type === 'poison' ? '⚠剧毒侵体!' : '⚠灼烧侵体!',
          64,
          72,
          m.inflictPlayerDot.type === 'poison' ? '#4ade80' : '#f97316'
        );
        pushLog(
          battle,
          `⚠ 秘境压迫！你被施加【${
            m.inflictPlayerDot.type === 'poison' ? '剧毒' : '灼烧'
          }】（每回合 -${dotVal} HP，格挡可净化减回合）！`
        );
      }
      if (m.mpDrainPerTurn && m.mpDrainPerTurn > 0) {
        const drain = Math.min(player.mp, m.mpDrainPerTurn);
        if (drain > 0) {
          player.mp -= drain;
          addFloating(battle, `-${drain}MP`, 74, 112, '#38bdf8');
          pushLog(battle, `深海吸魂！你被吸取了 ${drain} 点魂力。`);
        }
      }
      if (isRaidSoloPressureActive(battle)) {
        const penalty = Math.max(50, Math.round(player.maxHp * 0.14));
        player.hp = Math.max(0, player.hp - penalty);
        addFloating(battle, `⚡孤立神罚-${penalty}`, 56, 62, '#ef4444');
        pushLog(
          battle,
          `⚠【神界孤立威压！】无人助战触发天罚 -${penalty} 真伤（我方伤害-65%），请点击【召援】破除！`
        );
        if (leadAlive && battle.roundNumber % 2 === 0) {
          const healBoss = Math.round(leadAlive.maxHp * 0.1);
          leadAlive.hp = Math.min(leadAlive.maxHp, leadAlive.hp + healBoss);
          addFloating(battle, `神域复苏+${healBoss}`, 206, 64, '#4ade80');
          pushLog(battle, `☠ ${leadAlive.def.name} 借孤立神域恢复了 ${healBoss} 点生命！`);
        }
        if (player.hp <= 0 && !tryTriggerSoulRevive(player, battle)) {
          battle.outcome = 'lose';
          battle.turn = 'over';
          return;
        }
      }
      if (battle.raidEnraged && raid.difficultyTier >= 5) {
        const enrDmg = Math.max(60, Math.round(player.maxHp * 0.15));
        player.hp = Math.max(0, player.hp - enrDmg);
        addFloating(battle, `☠天劫真伤-${enrDmg}`, 56, 48, '#dc2626');
        pushLog(battle, `☠【天劫裁决】狂暴余波造成 ${enrDmg} 点无视防御真伤！`);
        if (player.hp <= 0 && !tryTriggerSoulRevive(player, battle)) {
          battle.outcome = 'lose';
          battle.turn = 'over';
          return;
        }
      }
      if (
        m.enrageTurn &&
        battle.roundNumber >= m.enrageTurn &&
        !battle.raidEnraged
      ) {
        battle.raidEnraged = true;
        for (const e of getAliveEnemies(battle)) {
          e.atk = Math.round(e.atk * 1.85);
          e.enraged = true;
        }
        battle.phase2JustTriggered = true;
        battle.shakeTimer = Math.max(battle.shakeTimer, 0.42);
        battle.cutIn = {
          label: '☠ 秘境天劫狂暴 · 输出超时',
          skillName: '全员攻击 +85%',
          accentColor: '#dc2626',
          isResonanceBurst: true,
          elapsed: 0,
          duration: 1.25,
        };
        pushLog(
          battle,
          `☠【天劫狂暴！】已达第 ${m.enrageTurn} 回合，所有秘境首领进入毁灭狂暴（攻击 +85%）！`
        );
      }
    }
  }

  // Tick active domain DoT & regeneration & turn countdown across ALL alive enemies
  if (battle.activeDomain) {
    const d = battle.activeDomain.def;
    if (d.dotPct > 0) {
      let domSum = 0;
      for (const tgt of getAliveEnemies(battle)) {
        const dotDmg = Math.max(
          8,
          Math.min(
            Math.round(getEffectivePlayerAtk(player, battle) * 1.15),
            Math.round(tgt.maxHp * d.dotPct)
          )
        );
        tgt.hp = Math.max(0, tgt.hp - dotDmg);
        domSum += dotDmg;
      }
      if (domSum > 0) {
        addFloating(battle, `-${domSum} 域`, 220, 126, d.accentColor);
        pushLog(battle, `【${d.name}】压制侵蚀敌阵，造成总计 ${domSum} 点领域伤害！`);
        if (checkAllEnemiesDefeated(battle)) return;
      }
    }
    if (d.hpRegenPct > 0) {
      const rHp = Math.max(5, Math.round(player.maxHp * d.hpRegenPct));
      player.hp = Math.min(player.maxHp, player.hp + rHp);
      addFloating(battle, `+${rHp}`, 48, 86, '#4ade80');
    }
    if (d.mpRegen > 0) {
      player.mp = Math.min(player.maxMp, player.mp + d.mpRegen);
    }
    battle.activeDomain.turnsLeft -= 1;
    if (battle.activeDomain.turnsLeft <= 0) {
      pushLog(battle, `【${d.name}】的余韵渐渐消散。`);
      battle.activeDomain = null;
    }
  }

  // Tick DoT across ALL alive enemies
  const enemyDotMult = getDotSynergyMult(player, battle);
  for (const tgt of getAliveEnemies(battle)) {
    for (const s of tgt.statuses) {
      if (s.type === 'poison' || s.type === 'burn') {
        const dotVal = Math.max(1, Math.round(s.value * enemyDotMult));
        tgt.hp = Math.max(0, tgt.hp - dotVal);
        addFloating(
          battle,
          `-${dotVal} ${s.type === 'poison' ? '毒' : '灼'}`,
          222,
          114,
          s.type === 'poison' ? '#4ade80' : '#f97316'
        );
        pushLog(
          battle,
          `${tgt.def.name}受到${s.type === 'poison' ? '毒素' : '灼烧'}伤害 ${dotVal} 点。`
        );
      }
    }
  }
  checkAllEnemiesDefeated(battle);
}

export function performSingleEnemyTurn(
  player: PlayerState,
  battle: BattleState,
  enemyIndex: number
): SingleEnemyTurnResult {
  const actor = battle.enemies[enemyIndex];
  if (!actor || actor.hp <= 0 || battle.outcome !== 'none' || player.hp <= 0) {
    return {
      acted: false,
      vfxType: 'slash',
      isHeavy: false,
      skillName: '',
      hasCutIn: false,
    };
  }

  const bound = hasStatus(actor.statuses, 'bind');
  for (const s of actor.statuses) {
    s.turns -= 1;
  }
  actor.statuses = actor.statuses.filter((s) => s.turns > 0);

  if (bound) {
    addFloating(battle, `${actor.def.name.slice(0, 3)}定身`, 206 - enemyIndex * 10, 126, '#c084fc');
    pushLog(battle, `${actor.def.name}被控制定身，本回合无法行动！`);
    return {
      acted: false,
      bound: true,
      vfxType: 'vine',
      isHeavy: false,
      skillName: '定身',
      hasCutIn: false,
    };
  }

  const guard = hasStatus(battle.playerStatuses, 'guard');
  const aliveComps = battle.companions.filter((c) => c.hp > 0);
  const pDef = getEffectivePlayerDef(player, battle);
  const aliveCount = getAliveEnemies(battle).length;
  const packScale = aliveCount >= 2 ? 0.78 : 1.0;

  actor.cooldownTurn += 1;
  const useHeavy = actor.cooldownTurn % 3 === 0;
  const kit = getEnemySkillKit(actor);
  const chosenSkill = chooseEnemySkill(actor, useHeavy);
  const skillName = chosenSkill ? chosenSkill.name : kit.basicName;
  const vfxType: VfxType = chosenSkill?.vfxType ?? 'slash';
  const eFloatX = 204 - enemyIndex * 14;
  const eFloatY = 74 + enemyIndex * 10;

  actor.lunge = 18;
  battle.enemyLunge = 18;
  battle.shakeTimer = chosenSkill?.isHeavy ? 0.28 : 0.18;
  addFusionEnergy(battle, 10);

  // Support / Shield / Self-heal Enemy Skill
  if (chosenSkill?.isSupport) {
    const notes: string[] = [];
    if (chosenSkill.selfShieldPct) {
      const shVal = Math.max(25, Math.round(actor.maxHp * chosenSkill.selfShieldPct));
      actor.maxShield = Math.max(actor.maxShield ?? 0, shVal);
      actor.shield = (actor.shield ?? 0) + shVal;
      notes.push(`获得 ${shVal} 护盾`);
    }
    if (chosenSkill.selfHealPct) {
      const hVal = Math.max(15, Math.round(actor.maxHp * chosenSkill.selfHealPct));
      actor.hp = Math.min(actor.maxHp, actor.hp + hVal);
      notes.push(`恢复 ${hVal} 生命`);
    }
    spawnVfxParticles(battle, chosenSkill.vfxType, 236, 108);
    battle.vfxAnims.push({
      vfxType: chosenSkill.vfxType,
      target: 'enemy',
      color: '#fde047',
      isBurst: false,
      elapsed: 0,
      duration: 0.56,
    });
    addFloating(battle, `【${skillName}】`, eFloatX, eFloatY, '#7dd3fc');
    pushLog(battle, `${actor.def.name}施展【${skillName}】，${notes.join('并')}！`);
    return {
      acted: true,
      vfxType,
      isHeavy: false,
      skillName,
      hasCutIn: false,
    };
  }

  let hasCutIn = false;
  if (
    chosenSkill?.cutIn &&
    (actor.def.isBoss || actor.def.isHuman || Boolean(battle.raidDungeonId))
  ) {
    hasCutIn = true;
    battle.cutIn = {
      label: `★ ${actor.def.isHuman ? '魂师绝技' : '首领绝技'} · ${actor.def.name.split('·')[0]}`,
      skillName,
      accentColor: '#f43f5e',
      isResonanceBurst: false,
      elapsed: 0,
      duration: 0.92,
    };
  }

  const damagePlayer = (mult: number, noteTag?: string): number => {
    const enemyAtkDebuff = battle.activeDomain?.def.enemyAtkDebuff ?? 0;
    const soloAtkMult = isRaidSoloPressureActive(battle) ? 1.45 : 1.0;
    const effEnemyAtk = Math.round(actor.atk * (1 - enemyAtkDebuff) * soloAtkMult);
    // Hardcore Boss/Raid DEF penetration so bosses always deal meaningful threat
    const raidDef = battle.raidDungeonId ? getRaidDungeonById(battle.raidDungeonId) : undefined;
    let enemyPen = 0;
    if (battle.raidDungeonId) {
      enemyPen = actor === battle.enemies[0] ? 0.38 : 0.24;
    } else if (actor.def.isBoss || actor.def.isHuman) {
      enemyPen = 0.24;
    }
    if (useHeavy) enemyPen += 0.12;
    enemyPen = Math.min(0.7, enemyPen);
    const effPDef = Math.round(pDef * (1 - enemyPen));
    const { dmg, isCrit } = computeDamage(effEnemyAtk, effPDef, mult * packScale, actor.crit);
    let remainingDmg = dmg;
    if (raidDef) {
      const tdPct = useHeavy
        ? (raidDef.mechanics.heavyTrueDmgPct ?? 0)
        : (raidDef.mechanics.hitTrueDmgPct ?? 0);
      if (tdPct > 0) {
        let trueDmg = Math.max(20, Math.round(player.maxHp * tdPct * (actor === battle.enemies[0] ? 1.0 : 0.6)));
        if (guard) {
          trueDmg = Math.round(trueDmg * (useHeavy ? 0.28 : 0.45));
        }
        remainingDmg += trueDmg;
      }
    }
    if (hasBlessing(battle, 'bl_iron_will')) {
      remainingDmg = Math.max(1, Math.round(remainingDmg * (1 - 0.16 * blessingScale(battle, 'bl_iron_will'))));
    }
    if (hasRelic(battle, 'rel_mirror_aegis')) {
      remainingDmg = Math.max(1, Math.round(remainingDmg * 0.9));
    }
    const isPerfectBlock = Boolean(guard && useHeavy);
    if (guard) {
      const blockRatio = isPerfectBlock ? 0.62 : guard.value;
      remainingDmg = Math.max(1, Math.round(remainingDmg * (1 - blockRatio)));
    }
    const shield = hasStatus(battle.playerStatuses, 'shield');
    if (shield && shield.value > 0) {
      const absorbed = Math.min(shield.value, remainingDmg);
      shield.value -= absorbed;
      remainingDmg -= absorbed;
      if (shield.value <= 0) {
        battle.playerStatuses = battle.playerStatuses.filter((s) => s.type !== 'shield');
      }
    }
    player.hp = Math.max(0, player.hp - remainingDmg);
    if (remainingDmg > 0 && hasBlessing(battle, 'bl_thorns') && actor.hp > 0) {
      const thorns = Math.max(6, Math.round(remainingDmg * 0.18));
      actor.hp = Math.max(0, actor.hp - thorns);
      addFloating(battle, `反震-${thorns}`, eFloatX, eFloatY + 18, '#e879f9');
    }
    battle.playerFlashTimer = 0.25;
    addFloating(
      battle,
      remainingDmg === 0
        ? '护盾抵挡!'
        : `${isPerfectBlock ? '完美格挡!' : guard ? '格挡!' : isCrit ? '痛击!' : ''}-${remainingDmg}`,
      noteTag ? 76 : 66,
      78,
      remainingDmg === 0 ? '#facc15' : guard ? '#7dd3fc' : '#ef4444'
    );
    return remainingDmg;
  };

  const damageCompanion = (comp: BattleCompanionInstance, mult: number): number => {
    const { dmg } = computeDamage(
      actor.atk,
      comp.defStat,
      mult * packScale * (guard ? 0.8 : 1.0),
      actor.crit * 0.75
    );
    comp.hp = Math.max(0, comp.hp - dmg);
    comp.flashTimer = 0.25;
    const idx = battle.companions.indexOf(comp);
    addFloating(
      battle,
      comp.hp === 0 ? `${comp.def.name}退场!` : `${comp.def.name}-${dmg}`,
      idx === 0 ? 32 : 58,
      idx === 0 ? 114 : 136,
      '#fb7185'
    );
    return dmg;
  };

  const phaseBonus = actor.phase === 3 ? 1.15 : actor.phase === 2 ? 1.08 : 1.0;
  const isAoe = Boolean(chosenSkill?.isAoe || (useHeavy && aliveComps.length > 0));
  const hits = chosenSkill?.hitCount ?? 1;
  let totalPlayerDmg = 0;
  const extraNotes: string[] = [];

  if (chosenSkill) {
    addFloating(battle, `【${skillName}】`, eFloatX, eFloatY, '#fde047');
  }

  if (isAoe && aliveComps.length > 0) {
    const baseMult = (chosenSkill?.powerMultiplier ?? 0.78) * 0.74 * phaseBonus;
    for (let h = 0; h < hits; h++) {
      totalPlayerDmg += damagePlayer(baseMult, 'aoe');
    }
    const cNotes = aliveComps
      .filter((c) => c.hp > 0)
      .map((c) => {
        let ch = 0;
        for (let h = 0; h < hits; h++) {
          ch += damageCompanion(c, baseMult * 0.92);
        }
        return `${c.def.name}-${ch}${c.hp === 0 ? '(退场)' : ''}`;
      });
    spawnVfxParticles(battle, vfxType, 92, 122);
    battle.vfxAnims.push({
      vfxType,
      target: 'player',
      color: VFX_COLOR_MAP[vfxType] ?? '#ef4444',
      isBurst: useHeavy,
      hitCount: hits,
      elapsed: 0,
      duration: useHeavy ? 0.65 : 0.48,
    });
    if (cNotes.length > 0) extraNotes.push(`队友受击：${cNotes.join('，')}`);
  } else if (!useHeavy && !chosenSkill?.isAoe && aliveComps.some((c) => c.hp > 0) && Math.random() < (guard ? 0.1 : 0.3)) {
    const valid = aliveComps.filter((c) => c.hp > 0);
    const targetComp = valid[Math.floor(Math.random() * valid.length)];
    const baseMult = (chosenSkill?.powerMultiplier ?? 0.96) * phaseBonus;
    let ch = 0;
    for (let h = 0; h < hits; h++) {
      ch += damageCompanion(targetComp, baseMult);
    }
    spawnVfxParticles(battle, vfxType, 56, 126);
    battle.vfxAnims.push({
      vfxType,
      target: 'player',
      color: VFX_COLOR_MAP[vfxType] ?? '#fca5a5',
      isBurst: false,
      elapsed: 0,
      duration: 0.42,
    });
    pushLog(
      battle,
      `${actor.def.name}施展【${skillName}】突袭队友【${targetComp.def.name}】，造成 ${ch} 伤害！`
    );
    return { acted: true, vfxType, isHeavy: useHeavy, skillName, hasCutIn };
  } else {
    const baseMult = (chosenSkill?.powerMultiplier ?? 1.0) * phaseBonus;
    for (let h = 0; h < hits; h++) {
      totalPlayerDmg += damagePlayer(baseMult);
    }
    spawnVfxParticles(battle, vfxType, 84, 118);
    battle.vfxAnims.push({
      vfxType,
      target: 'player',
      color: VFX_COLOR_MAP[vfxType] ?? (useHeavy ? '#ef4444' : '#fca5a5'),
      isBurst: useHeavy,
      hitCount: hits,
      elapsed: 0,
      duration: useHeavy ? 0.65 : 0.44,
    });
  }

  // Secondary skill effects (self-shield, self-heal, mpDrain, poison/burn on player)
  if (chosenSkill?.selfShieldPct && actor.hp > 0) {
    const shVal = Math.max(20, Math.round(actor.maxHp * chosenSkill.selfShieldPct));
    actor.maxShield = Math.max(actor.maxShield ?? 0, shVal);
    actor.shield = (actor.shield ?? 0) + shVal;
    extraNotes.push(`获盾+${shVal}`);
  }
  if (chosenSkill?.selfHealPct && actor.hp > 0) {
    const hVal = Math.max(12, Math.round(actor.maxHp * chosenSkill.selfHealPct));
    actor.hp = Math.min(actor.maxHp, actor.hp + hVal);
    extraNotes.push(`回血+${hVal}`);
  }
  if (chosenSkill?.mpDrain && player.mp > 0) {
    const drain = Math.min(player.mp, chosenSkill.mpDrain);
    player.mp -= drain;
    addFloating(battle, `-${drain}MP`, 74, 112, '#38bdf8');
    extraNotes.push(`吸蓝${drain}`);
  }
  if (
    chosenSkill?.inflictStatus &&
    player.hp > 0 &&
    Math.random() < chosenSkill.inflictStatus.chance
  ) {
    const inf = chosenSkill.inflictStatus;
    const dotVal = Math.max(8, Math.round(player.maxHp * inf.pct));
    upsertStatus(battle.playerStatuses, {
      type: inf.type,
      turns: inf.turns,
      value: dotVal,
    });
    extraNotes.push(inf.type === 'poison' ? '施加【剧毒】' : '施加【灼烧】');
  }

  const tail = extraNotes.length > 0 ? `（${extraNotes.join(' · ')}）` : '';
  pushLog(
    battle,
    `${actor.def.name}${useHeavy ? '释放重击' : '施展'}【${skillName}】${hits > 1 ? `(${hits}连)` : ''}，对你造成 ${totalPlayerDmg} 点伤害${tail}！`
  );

  if (player.hp <= 0 && !tryTriggerSoulRevive(player, battle)) {
    battle.outcome = 'lose';
    battle.turn = 'over';
  }
  if (battle.outcome === 'none') checkAllEnemiesDefeated(battle);
  return { acted: true, vfxType, isHeavy: useHeavy, skillName, hasCutIn };
}

export function endBattleRound(player: PlayerState, battle: BattleState): void {
  if (battle.outcome !== 'none') return;
  tickRoundEnvironment(player, battle, true);
  if (battle.outcome !== 'none') return;
  const bones = getEquippedBoneTotals(player);
  const activePartyMpRegen = battle.companions
    .filter((c) => c.hp > 0)
    .reduce((sum, c) => sum + (c.def.passiveBonus.mpRegen ?? 0), 0);
  const evoRegen = getEvolutionEffect(player) === 'regen';
  const regen =
    bones.mpRegen +
    activePartyMpRegen +
    Math.round(14 * blessingScale(battle, 'bl_mp_flow')) +
    (hasRelic(battle, 'rel_soul_core') ? 15 : 0) +
    (evoRegen ? 6 : 0);
  if (regen > 0) {
    player.mp = Math.min(player.maxMp, player.mp + regen);
  }
  let hpRegen = 0;
  if (hasBlessing(battle, 'bl_regen_spring')) {
    hpRegen += Math.round(player.maxHp * 0.06 * blessingScale(battle, 'bl_regen_spring'));
  }
  if (hasRogueSynergy(battle, 'survival')) {
    hpRegen += Math.round(player.maxHp * 0.08);
    const sVal = Math.round(player.maxHp * 0.15);
    upsertStatus(battle.playerStatuses, { type: 'shield', turns: 2, value: sVal });
  }
  if (evoRegen) {
    hpRegen += Math.round(player.maxHp * 0.05);
  }
  if (hpRegen > 0) {
    player.hp = Math.min(player.maxHp, player.hp + hpRegen);
    addFloating(battle, `+${hpRegen}HP`, 48, 86, '#4ade80');
  }
  if (hasBlessing(battle, 'bl_resonance_fast')) {
    addFusionEnergy(battle, Math.round(8 * blessingScale(battle, 'bl_resonance_fast')));
  }
  battle.roundNumber += 1;
}

export function performEnemyTurn(player: PlayerState, battle: BattleState): void {
  if (battle.outcome !== 'none') return;
  tickRoundEnvironment(player, battle, false);
  if (battle.outcome !== 'none') return;

  for (let i = 0; i < battle.enemies.length; i++) {
    if (player.hp <= 0 || battle.outcome !== 'none') break;
    performSingleEnemyTurn(player, battle, i);
  }

  clearPlayerGuard(battle);
  if (player.hp <= 0) {
    battle.outcome = 'lose';
    battle.turn = 'over';
  } else {
    const bones = getEquippedBoneTotals(player);
    const activePartyMpRegen = battle.companions
      .filter((c) => c.hp > 0)
      .reduce((sum, c) => sum + (c.def.passiveBonus.mpRegen ?? 0), 0);
    const regen = bones.mpRegen + activePartyMpRegen;
    if (regen > 0) {
      player.mp = Math.min(player.maxMp, player.mp + regen);
    }
    battle.roundNumber += 1;
    battle.turn = 'player';
  }
}
