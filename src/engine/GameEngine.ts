import { sfx } from '../audio/sfx';
import {
  getCompanionById,
  getConfiguredPartyIds,
  syncUnlockedCompanions,
} from '../data/companions';
import { getDomainById, syncUnlockedDomains } from '../data/domains';
import {
  attemptEnhanceGear,
  createOwnedGear,
  getGearDefById,
} from '../data/equipment';
import {
  craftHiddenWeapon,
  getHiddenWeaponById,
} from '../data/hiddenWeapons';
import { getItemById } from '../data/items';
import { isTileWalkable, MAPS } from '../data/maps';
import { getMartialSoulById } from '../data/martialSouls';
import { createOwnedPet, gainActivePetExp, rebirthOwnedPet } from '../data/pets';
import { getCurrentQuest } from '../systems/quest';
import { ARENA_TIERS, getSoulBeastById } from '../data/soulBeasts';
import { getTournamentMatchById } from '../data/tournament';
import { getTowerFloor } from '../data/tower';
import {
  BattleBgKey,
  getAvatarPortraitImage,
  getBattleBgImage,
  getBeastSpriteImage,
  getCompanionPortraitImage,
  getCompanionSpriteImage,
  getHeroSpriteImage,
  getNpcSpriteImage,
  getOverworldMapImage,
} from '../graphics/assets';
import {
  renderBattleCutIn,
  renderBattleVfxAnim,
} from '../graphics/vfx';
import {
  drawMartialSoulManifest,
  drawPetCompanion,
  getBattleCharacterCanvas,
  getBattleOpponentSprite,
  getCharacterSprite,
} from '../graphics/sprites';
import {
  getMapBaseCanvas,
  renderDynamicMapProps,
  renderMapAtmosphereOverlay,
} from '../graphics/mapRenderer';
import {
  applyAwakeningToPlayer,
  AwakeningResult,
  grantSecondMartialSoul,
  rollAwakening,
} from '../systems/awakening';
import {
  attemptCapturePet,
  attemptFlee,
  AvailableSkillEntry,
  BattleState,
  canUseFusionSkill,
  chooseAutoBattleAction,
  createBattleBeast,
  createBattleState,
  cycleBattleTarget,
  getBattleTurnOrder,
  getFocusedEnemy,
  getPlayerBattleSkills,
  isEnemyTelegraphingHeavy,
  isEnemyUnitTelegraphing,
  performCompanionTurn,
  performDomainExpansion,
  performEnemyTurn,
  performFusionSkill,
  performHiddenWeapon,
  performPlayerBasicAttack,
  performPlayerGuard,
  performPlayerItem,
  performPlayerSkill,
  selectBattleTarget,
  summonPartyIntoBattle,
} from '../systems/battle';
import { findPath, GridPoint } from '../systems/pathfinding';
import {
  AbsorbResult,
  allocateStatPoint,
  attemptRingAbsorption,
  buildPendingRingDrop,
  equipGearItem,
  equipSoulBone,
  gainExp,
  getActiveMartialSoulId,
  getActiveRings,
  getNeededRingIndex,
  getNeededSecondaryRingIndex,
  getRingColor,
  getRingHexColor,
  getTitleByLevel,
  isAtBottleneck,
  recalcStats,
  resetAllocatedStats,
  rollSoulBoneDrop,
} from '../systems/progression';
import {
  claimBountyReward,
  isNpcQuestTarget,
  recordBattleVictoryForBounties,
  syncAutoQuestProgress,
} from '../systems/quest';
import {
  clearSave,
  createInitialPlayer,
  loadGame,
  saveGame,
} from '../systems/save';
import {
  AllocatedStats,
  AvatarId,
  BattleBeastInstance,
  Direction,
  GameMapDef,
  GameMode,
  MapId,
  NpcDef,
  PendingRingDrop,
  PlayerState,
  RoamingBeast,
} from '../types';

export const VIEWPORT_W = 800;
export const VIEWPORT_H = 600;
const TILE_SIZE = 40;

export interface DialoguePayload {
  speaker: string;
  lines: string[];
  onClose?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  portraitId?: string;
}

export interface PendingBattlePrep {
  kind: 'roaming' | 'duel' | 'tower';
  roamingUid: string;
  beastId: string;
  level: number;
  years: number;
  towerFloor?: number;
  tournamentOpts?: {
    matchId: string;
    atkMult?: number;
    defMult?: number;
    hpMult?: number;
    modifierLabel?: string;
  };
  title: string;
  subtitle: string;
}

export class GameEngine {
  public player: PlayerState;
  public mode: GameMode = 'title';
  public battle: BattleState | null = null;
  public pendingBattlePrep: PendingBattlePrep | null = null;
  public pendingAwakening: AwakeningResult | null = null;
  public pendingDrop: PendingRingDrop | null = null;
  public dialogue: DialoguePayload | null = null;
  public bannerText = '';
  public bannerTimer = 0;

  private roamingBeasts: Record<MapId, RoamingBeast[]> = {
    village: [],
    notting_city: [],
    forest_outer: [],
    forest_deep: [],
    soto_city: [],
    star_dou_forest: [],
    ice_fire_valley: [],
    sea_god_island: [],
  };

  private animTime = 0;
  private stepFrame = 0;
  private moveCooldown = 0;
  private visualX = 0;
  private visualY = 0;
  private playerTrail: Array<{ x: number; y: number }> = [];
  private followerVisuals: Array<{ x: number; y: number }> = [];
  private heldKeys = new Set<string>();
  private dpadDir: Direction | null = null;
  private autoPath: GridPoint[] = [];
  private pendingArrivalInteract: { x: number; y: number } | null = null;
  private hoverTile: { x: number; y: number } | null = null;
  private hoverEntityLabel: string | null = null;
  private minimapRect: { x: number; y: number; w: number; h: number } | null = null;
  private enemyClickRects: Array<{ index: number; x: number; y: number; w: number; h: number }> = [];
  private onUiUpdate: () => void;

  constructor(onUiUpdate: () => void) {
    this.onUiUpdate = onUiUpdate;
    const saved = loadGame();
    this.player = saved ?? createInitialPlayer('林渊');
    this.snapVisualPosition();
    this.initAllBeasts();
  }

  public snapVisualPosition(): void {
    this.visualX = this.player.tileX;
    this.visualY = this.player.tileY;
    this.playerTrail = [
      { x: this.player.tileX, y: this.player.tileY },
      { x: this.player.tileX, y: this.player.tileY },
    ];
    this.followerVisuals = [
      { x: this.player.tileX, y: this.player.tileY },
      { x: this.player.tileX, y: this.player.tileY },
    ];
  }

  private initAllBeasts(): void {
    this.initRoamingBeasts('forest_outer');
    this.initRoamingBeasts('forest_deep');
    this.initRoamingBeasts('star_dou_forest');
    this.initRoamingBeasts('ice_fire_valley');
    this.initRoamingBeasts('sea_god_island');
  }

  public hasSavedGame(): boolean {
    return loadGame() !== null;
  }

  public startNewGame(name: string, avatarId: AvatarId = 'swordsman'): void {
    sfx.playUiClick();
    clearSave();
    this.player = createInitialPlayer(name, avatarId);
    this.pendingBattlePrep = null;
    this.snapVisualPosition();
    this.initAllBeasts();
    this.autoPath = [];
    this.pendingArrivalInteract = null;
    this.mode = 'explore';
    this.showBanner('清风村 · 魂师觉醒之路开启（点击地面可自动寻路）');
    saveGame(this.player);
    this.onUiUpdate();
  }

  public continueSavedGame(): void {
    sfx.playUiClick();
    const saved = loadGame();
    if (saved) {
      this.player = saved;
    }
    const unlocked = syncUnlockedCompanions(this.player);
    syncUnlockedDomains(this.player);
    recalcStats(this.player, false);
    this.pendingBattlePrep = null;
    this.snapVisualPosition();
    this.autoPath = [];
    this.pendingArrivalInteract = null;
    this.mode = 'explore';
    const map = MAPS[this.player.mapId];
    this.showBanner(
      unlocked.length > 0
        ? `新队友【${unlocked.join('、')}】已加入小队！`
        : `${map.name} · ${map.subtitle}`
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  public showBanner(text: string): void {
    this.bannerText = text;
    this.bannerTimer = 3.0;
  }

  private unlockMap(mapId: MapId): void {
    if (!this.player.unlockedMaps.includes(mapId)) {
      this.player.unlockedMaps.push(mapId);
    }
  }

  private initRoamingBeasts(mapId: MapId): void {
    const map = MAPS[mapId];
    const list: RoamingBeast[] = [];
    map.beastSpawns.forEach((sp, idx) => {
      list.push(
        this.spawnBeastFromPoint(
          mapId,
          sp.x,
          sp.y,
          sp.beastPool,
          Boolean(sp.fixedBoss),
          idx
        )
      );
    });
    this.roamingBeasts[mapId] = list;
  }

  private spawnBeastFromPoint(
    mapId: MapId,
    x: number,
    y: number,
    pool: string[],
    fixedBoss: boolean,
    idx: number
  ): RoamingBeast {
    const beastId = pool[Math.floor(Math.random() * pool.length)];
    const def = getSoulBeastById(beastId);
    const level =
      def.levelRange[0] +
      Math.floor(Math.random() * (def.levelRange[1] - def.levelRange[0] + 1));
    const rawYears =
      def.yearRange[0] +
      Math.floor(Math.random() * (def.yearRange[1] - def.yearRange[0] + 1));
    const isBoss = fixedBoss || Boolean(def.isBoss);
    const isElite = !isBoss && Math.random() < 0.18;
    const years = isElite ? Math.round(rawYears * 1.35) : rawYears;
    return {
      uid: `${mapId}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
      beastId: def.id,
      level,
      years,
      color: getRingColor(years),
      x,
      y,
      homeX: x,
      homeY: y,
      isBoss,
      isElite,
      moveCooldown: 0.7 + Math.random() * 1.4,
      respawnTimer: 0,
    };
  }

  public setKey(code: string, down: boolean): void {
    if (down) {
      this.heldKeys.add(code);
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(
          code
        )
      ) {
        this.autoPath = [];
        this.pendingArrivalInteract = null;
      }
    } else {
      this.heldKeys.delete(code);
    }
  }

  public setDpad(dir: Direction | null): void {
    this.dpadDir = dir;
    if (dir) {
      this.autoPath = [];
      this.pendingArrivalInteract = null;
    }
  }

  public handleActionKey(): void {
    if (this.mode === 'dialogue') {
      this.closeDialogue();
      return;
    }
    if (this.mode === 'explore') {
      this.interact();
    }
  }

  public closeModalToExplore(): void {
    if (this.mode === 'battle_prep') {
      this.cancelBattlePrep();
      return;
    }
    if (
      this.mode === 'shop' ||
      this.mode === 'dialogue' ||
      this.mode === 'quests' ||
      this.mode === 'character' ||
      this.mode === 'arena' ||
      this.mode === 'world_map' ||
      this.mode === 'pets_forge' ||
      this.mode === 'tower' ||
      this.mode === 'party'
    ) {
      this.dialogue = null;
      this.mode = 'explore';
      this.onUiUpdate();
    }
  }

  public setPartyEnabled(enabled: boolean): void {
    if (enabled && this.player.unlockedCompanions.length === 0) {
      sfx.playFail();
      this.showBanner('尚未解锁任何伙伴！完成武魂觉醒后即可邀请同行。');
      return;
    }
    this.player.partyEnabled = enabled;
    if (enabled && this.player.partyCompanionIds.length === 0) {
      this.player.partyCompanionIds = getConfiguredPartyIds(this.player);
    }
    sfx.playUiClick();
    recalcStats(this.player, false);
    this.snapVisualPosition();
    this.showBanner(
      enabled
        ? '已切换为【常驻小队同行】（大地图跟随 + 全程参战）'
        : '已切换为【单人独行】（遇 Boss 或强敌时可临时召唤小队助战）'
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  private shouldPromptPartyForBattle(
    beastId: string,
    isBossFlag: boolean,
    towerFloor?: number
  ): boolean {
    if (this.player.partyEnabled) return false;
    if (this.player.unlockedCompanions.length === 0) return false;
    const def = getSoulBeastById(beastId);
    if (isBossFlag || def.isBoss || def.isHuman) return true;
    if (towerFloor !== undefined && (towerFloor % 5 === 0 || Boolean(def.isBoss))) return true;
    return false;
  }

  private buildTournamentEscorts(matchId: string): BattleBeastInstance[] {
    const match = getTournamentMatchById(matchId);
    if (!match?.escortIds?.length) return [];
    const leadDef = getSoulBeastById(match.opponentId);
    const baseLv = Math.max(1, leadDef.levelRange[0] - 2);
    const escorts: BattleBeastInstance[] = [];
    for (const eid of match.escortIds) {
      const eDef = getSoulBeastById(eid);
      const inst = createBattleBeast(eid, baseLv, eDef.yearRange[0], false);
      inst.maxHp = Math.max(60, Math.round(inst.maxHp * 0.7 * (match.enemyHpMult ?? 1)));
      inst.hp = inst.maxHp;
      inst.atk = Math.max(10, Math.round(inst.atk * 0.82 * (match.enemyAtkMult ?? 1)));
      escorts.push(inst);
    }
    return escorts;
  }

  private buildWildExtraEnemies(roaming: RoamingBeast): BattleBeastInstance[] {
    if (roaming.isBoss) return [];
    const list = this.roamingBeasts[this.player.mapId] ?? [];
    if (roaming.isElite) {
      const candidates = list.filter(
        (rb) => rb.uid !== roaming.uid && !rb.isBoss && !getSoulBeastById(rb.beastId).isHuman
      );
      const escort =
        candidates[Math.floor(Math.random() * candidates.length)] ?? roaming;
      const inst = createBattleBeast(
        escort.beastId,
        Math.max(1, roaming.level - 2),
        Math.max(10, Math.round(roaming.years * 0.72)),
        false
      );
      inst.maxHp = Math.max(40, Math.round(inst.maxHp * 0.78));
      inst.hp = inst.maxHp;
      return [inst];
    }
    if (Math.random() < 0.4) {
      const inst = createBattleBeast(
        roaming.beastId,
        Math.max(1, roaming.level - 1),
        Math.max(10, Math.round(roaming.years * 0.8)),
        false
      );
      inst.maxHp = Math.max(35, Math.round(inst.maxHp * 0.76));
      inst.hp = inst.maxHp;
      return [inst];
    }
    return [];
  }

  public cycleBattleTargetAction(): void {
    if (!this.battle || this.mode !== 'battle') return;
    if (cycleBattleTarget(this.battle)) {
      sfx.playUiClick();
      this.onUiUpdate();
    }
  }

  public confirmBattlePrep(withSquad: boolean): void {
    const prep = this.pendingBattlePrep;
    if (!prep) return;
    this.pendingBattlePrep = null;
    sfx.playEncounter();
    this.dialogue = null;
    const escorts = prep.tournamentOpts?.matchId
      ? this.buildTournamentEscorts(prep.tournamentOpts.matchId)
      : [];
    this.battle = createBattleState(
      prep.roamingUid,
      prep.beastId,
      prep.level,
      prep.years,
      prep.towerFloor,
      this.player,
      withSquad,
      prep.tournamentOpts,
      false,
      escorts
    );
    this.mode = 'battle';
    this.clearMovement();
    this.onUiUpdate();
    this.maybeTriggerAutoBattleTurn();
  }

  public cancelBattlePrep(): void {
    const prevKind = this.pendingBattlePrep?.kind;
    this.pendingBattlePrep = null;
    sfx.playUiClick();
    this.mode = prevKind === 'tower' ? 'tower' : 'explore';
    this.onUiUpdate();
  }

  public battleActionSummonParty(): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    const ok = summonPartyIntoBattle(this.player, this.battle);
    if (!ok) {
      sfx.playFail();
      return;
    }
    sfx.playRingAbsorb();
    this.onUiUpdate();
  }

  public openPartyModal(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'party';
    this.clearMovement();
    this.onUiUpdate();
  }

  public togglePartyCompanion(compId: string): void {
    const comp = getCompanionById(compId);
    if (!comp || !this.player.unlockedCompanions.includes(compId)) return;
    const idx = this.player.partyCompanionIds.indexOf(compId);
    if (idx >= 0) {
      this.player.partyCompanionIds.splice(idx, 1);
      this.showBanner(`已将【${comp.name}】移出出战小队。`);
    } else if (this.player.partyCompanionIds.length < 2) {
      this.player.partyCompanionIds.push(compId);
      this.showBanner(`【${comp.name}】已加入出战小队！`);
    } else {
      const removed = getCompanionById(this.player.partyCompanionIds[1]);
      this.player.partyCompanionIds[1] = compId;
      this.showBanner(`【${comp.name}】替换【${removed?.name ?? '队友'}】上阵！`);
    }
    sfx.playUiClick();
    recalcStats(this.player, false);
    saveGame(this.player);
    this.onUiUpdate();
  }

  public recruitCompanionEarly(compId: string): void {
    const comp = getCompanionById(compId);
    if (!comp || this.player.unlockedCompanions.includes(compId)) return;
    if (this.player.coins < comp.earlyRecruitCost) {
      sfx.playFail();
      this.showBanner(`魂币不足！提前结交【${comp.name}】需要 ${comp.earlyRecruitCost} 魂币。`);
      return;
    }
    this.player.coins -= comp.earlyRecruitCost;
    this.player.unlockedCompanions.push(compId);
    if (this.player.partyCompanionIds.length < 2) {
      this.player.partyCompanionIds.push(compId);
    }
    sfx.playRingAbsorb();
    recalcStats(this.player, false);
    this.showBanner(`结交成功！伙伴【${comp.name}】加入你的斗罗小队！`);
    saveGame(this.player);
    this.onUiUpdate();
  }

  private checkAndNotifyNewCompanions(): string {
    const newly = syncUnlockedCompanions(this.player);
    const newlyDomains = syncUnlockedDomains(this.player);
    const notes: string[] = [];
    if (newly.length > 0) {
      recalcStats(this.player, false);
      notes.push(`🎉 新伙伴【${newly.join('、')}】加入小队！`);
    }
    if (newlyDomains.length > 0) {
      const names = newlyDomains
        .map((id) => getDomainById(id)?.name ?? id)
        .join('、');
      notes.push(`🌐 解锁武魂领域【${names}】！`);
    }
    return notes.length > 0 ? ` ${notes.join(' ')}` : '';
  }

  public craftHiddenWeaponAction(weaponId: string): void {
    const res = craftHiddenWeapon(this.player, weaponId);
    if (!res.ok) {
      sfx.playFail();
      this.showBanner(res.message);
      this.onUiUpdate();
      return;
    }
    this.player.story.forgedOnce = true;
    const qs = syncAutoQuestProgress(this.player);
    sfx.playRingAbsorb();
    this.showBanner(qs.advanced && qs.message ? `${res.message} · ${qs.message}` : res.message);
    saveGame(this.player);
    this.onUiUpdate();
  }

  public equipDomain(domainId: string): void {
    const def = getDomainById(domainId);
    if (!def || !this.player.unlockedDomains.includes(domainId)) {
      sfx.playFail();
      this.showBanner('该武魂领域尚未解锁！');
      return;
    }
    this.player.equippedDomainId = domainId;
    const qs = syncAutoQuestProgress(this.player);
    sfx.playUiClick();
    this.showBanner(
      qs.advanced && qs.message
        ? qs.message
        : `已装备武魂领域【${def.name}】！战斗中可在魂技菜单展开。`
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  public startTournamentMatch(matchId: string): void {
    const match = getTournamentMatchById(matchId);
    if (!match) return;
    if (match.requireMatchId && !this.player.tournamentWins.includes(match.requireMatchId)) {
      sfx.playFail();
      this.showBanner('请先赢下上一轮全大陆精英大赛对手！');
      return;
    }
    const def = getSoulBeastById(match.opponentId);
    const tourOpts = {
      matchId: match.id,
      atkMult: match.enemyAtkMult,
      defMult: match.enemyDefMult,
      hpMult: match.enemyHpMult,
      modifierLabel: match.arenaModifierLabel,
    };
    if (this.shouldPromptPartyForBattle(def.id, true)) {
      this.dialogue = null;
      this.pendingBattlePrep = {
        kind: 'duel',
        roamingUid: `tour_${match.id}`,
        beastId: def.id,
        level: def.levelRange[0],
        years: def.yearRange[0],
        tournamentOpts: tourOpts,
        title: `🏆 ${match.roundName} · ${match.academyName}`,
        subtitle: `${def.name}（Lv.${def.levelRange[0]}） · 词缀：${match.arenaModifierLabel}`,
      };
      this.mode = 'battle_prep';
      this.clearMovement();
      this.onUiUpdate();
      return;
    }
    sfx.playEncounter();
    this.dialogue = null;
    const escorts = this.buildTournamentEscorts(match.id);
    this.battle = createBattleState(
      `tour_${match.id}`,
      def.id,
      def.levelRange[0],
      def.yearRange[0],
      undefined,
      this.player,
      undefined,
      tourOpts,
      false,
      escorts
    );
    this.mode = 'battle';
    this.clearMovement();
    this.onUiUpdate();
    this.maybeTriggerAutoBattleTurn();
  }

  public openQuestBoard(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'quests';
    this.clearMovement();
    this.onUiUpdate();
  }

  public openCharacterPanel(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'character';
    this.clearMovement();
    this.onUiUpdate();
  }

  public openPetsForgeModal(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'pets_forge';
    this.clearMovement();
    this.onUiUpdate();
  }

  public openWorldMapModal(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'world_map';
    this.clearMovement();
    this.onUiUpdate();
  }

  public openTowerModal(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'tower';
    this.clearMovement();
    this.onUiUpdate();
  }

  public openArenaModal(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'arena';
    this.clearMovement();
    this.onUiUpdate();
  }

  private clearMovement(): void {
    this.heldKeys.clear();
    this.dpadDir = null;
    this.autoPath = [];
    this.pendingArrivalInteract = null;
  }

  public setAvatar(avatarId: AvatarId): void {
    sfx.playUiClick();
    this.player.avatarId = avatarId;
    saveGame(this.player);
    this.onUiUpdate();
  }

  public switchActiveSoulSlot(slot?: 1 | 2): void {
    if (!this.player.secondarySoulId) return;
    const nextSlot: 1 | 2 =
      slot ?? (this.player.activeSoulSlot === 2 ? 1 : 2);
    if (this.player.activeSoulSlot === nextSlot) return;
    this.player.activeSoulSlot = nextSlot;
    const activeSoul = getMartialSoulById(getActiveMartialSoulId(this.player));
    sfx.playUiClick();
    this.showBanner(
      `已切换至${nextSlot === 2 ? '第二武魂' : '第一武魂'}【${activeSoul?.name ?? ''}】（共 ${getActiveRings(this.player).length} 枚独立魂环）！`
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  public togglePendingDropSoulSlot(): void {
    if (!this.pendingDrop || !this.player.secondarySoulId) return;
    const nextSlot: 1 | 2 = this.pendingDrop.targetSoulSlot === 2 ? 1 : 2;
    const ringIdx =
      nextSlot === 2
        ? getNeededSecondaryRingIndex(this.player)
        : getNeededRingIndex(this.player);
    if (!ringIdx) return;
    const beast = getSoulBeastById(this.pendingDrop.beastId);
    this.pendingDrop = buildPendingRingDrop(
      this.player,
      beast,
      this.pendingDrop.years,
      ringIdx,
      nextSlot,
      true
    );
    sfx.playUiClick();
    this.onUiUpdate();
  }

  public setDouluoTitle(title: string): void {
    const clean = title.trim().replace(/\s+/g, '').slice(0, 4);
    this.player.douluoTitle = clean;
    sfx.playRingAbsorb();
    const display = getTitleByLevel(
      this.player.level,
      this.player.rings.length,
      this.player.douluoTitle
    );
    this.showBanner(`👑 封号铭刻成功！大陆从此尊称你为【${display}】！`);
    saveGame(this.player);
    this.onUiUpdate();
  }

  public allocateStat(stat: keyof AllocatedStats): void {
    if (allocateStatPoint(this.player, stat, 1)) {
      sfx.playUiClick();
      saveGame(this.player);
      this.onUiUpdate();
    }
  }

  public equipBone(boneId: string): void {
    if (equipSoulBone(this.player, boneId)) {
      sfx.playRingAbsorb();
      this.showBanner('魂骨已融合装备，属性大幅提升！');
      saveGame(this.player);
      this.onUiUpdate();
    }
  }

  public setActivePet(uid: string): void {
    if (this.player.pets.some((p) => p.uid === uid)) {
      sfx.playUiClick();
      this.player.activePetUid = uid;
      saveGame(this.player);
      this.onUiUpdate();
    }
  }

  public rebirthPet(uid: string): void {
    if ((this.player.items['rebirth_pill'] ?? 0) <= 0) {
      sfx.playFail();
      this.showBanner('魂灵还童丹不足！（可在药铺购买或挑战试炼塔获取）');
      return;
    }
    const pet = this.player.pets.find((p) => p.uid === uid);
    if (!pet) return;
    this.player.items['rebirth_pill'] -= 1;
    const res = rebirthOwnedPet(pet);
    sfx.playRingAbsorb();
    this.showBanner(`洗炼完成！【${pet.name}】变为 ${res.quality}级（悟性 ${res.aptitude}）！`);
    saveGame(this.player);
    this.onUiUpdate();
  }

  public buyGear(defId: string): void {
    const def = getGearDefById(defId);
    if (this.player.coins < def.price) {
      sfx.playFail();
      this.showBanner('魂币不足！');
      return;
    }
    this.player.coins -= def.price;
    const gear = createOwnedGear(def.id, 0);
    this.player.ownedGear.push(gear);
    this.player.story.forgedOnce = true;
    const qsGear = syncAutoQuestProgress(this.player);
    if (!this.player.equippedGear[gear.slot]) {
      equipGearItem(this.player, gear.uid);
    }
    sfx.playRingAbsorb();
    this.showBanner(
      qsGear.advanced && qsGear.message
        ? `锻造成功！【${gear.name}】 · ${qsGear.message}`
        : `锻造成功！获得【${gear.name}】！`
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  public equipGear(uid: string): void {
    if (equipGearItem(this.player, uid)) {
      sfx.playUiClick();
      this.showBanner('魂导器已装备！');
      saveGame(this.player);
      this.onUiUpdate();
    }
  }

  public enhanceGear(uid: string): void {
    const res = attemptEnhanceGear(this.player, uid);
    if (!res.ok) {
      sfx.playFail();
      this.showBanner(res.message);
      this.onUiUpdate();
      return;
    }
    if (res.success) {
      sfx.playLevelUp();
      recalcStats(this.player, false);
    } else {
      sfx.playFail();
    }
    this.showBanner(res.message);
    saveGame(this.player);
    this.onUiUpdate();
  }

  public fastTravel(mapId: MapId): void {
    if (!this.player.awakened && mapId !== 'village') {
      sfx.playFail();
      this.showBanner('请先在清风村完成武魂觉醒后再远行！');
      return;
    }
    const spawnCoords: Record<MapId, { x: number; y: number }> = {
      village: { x: 16, y: 13 },
      forest_outer: { x: 2, y: 15 },
      forest_deep: { x: 20, y: 28 },
      notting_city: { x: 20, y: 20 },
      soto_city: { x: 20, y: 18 },
      star_dou_forest: { x: 2, y: 16 },
      ice_fire_valley: { x: 33, y: 13 },
      sea_god_island: { x: 4, y: 18 },
    };
    const pt = spawnCoords[mapId];
    this.player.mapId = mapId;
    this.player.tileX = pt.x;
    this.player.tileY = pt.y;
    this.snapVisualPosition();
    this.unlockMap(mapId);
    this.clearMovement();
    this.mode = 'explore';
    const dest = MAPS[mapId];
    sfx.playUiClick();
    this.showBanner(`传送抵达【${dest.name}】· ${dest.subtitle}`);
    saveGame(this.player);
    this.onUiUpdate();
  }

  public autoNavigateToQuest(): void {
    if (this.mode !== 'explore') return;
    const q = getCurrentQuest(this.player);
    if (q.targetMap && q.targetMap !== this.player.mapId) {
      if (!this.player.awakened) {
        this.showBanner('请先向北走入武魂觉醒殿找素云涛完成觉醒！');
        return;
      }
      this.fastTravel(q.targetMap);
    }

    const map = MAPS[this.player.mapId];
    if (q.targetNpcId) {
      const npc = map.npcs.find((n) => n.id === q.targetNpcId);
      if (npc) {
        this.setAutoMoveTarget(npc.x, npc.y, true);
        this.showBanner(`🧭 正在自动寻路前往【${npc.name}】...`);
        return;
      }
    }
    // Otherwise guide to center hunting zone on current forest map
    const targetX = Math.floor(map.width / 2);
    const targetY = Math.floor(map.height / 2);
    this.setAutoMoveTarget(targetX, targetY, false);
    this.showBanner(`🧭 已进入【${map.name}】，触碰漫游魂兽即可战斗！`);
  }

  public startArenaChallenge(tierId: string): void {
    const tier = ARENA_TIERS.find((t) => t.id === tierId);
    if (!tier) return;
    if (tier.requireTierId && !this.player.arenaWins.includes(tier.requireTierId)) {
      sfx.playFail();
      this.showBanner('请先击败上一阶斗魂对手！');
      return;
    }
    this.startDuelBattle(tier.opponentId);
  }

  public startTowerFloor(floorNum: number): void {
    if (floorNum > this.player.towerFloor + 1 || floorNum < 1 || floorNum > 20) {
      sfx.playFail();
      this.showBanner('请按顺序逐层挑战斗罗试炼塔！');
      return;
    }
    const f = getTowerFloor(floorNum);
    if (!f) return;
    if (this.shouldPromptPartyForBattle(f.enemyId, floorNum % 5 === 0, floorNum)) {
      const eDef = getSoulBeastById(f.enemyId);
      this.dialogue = null;
      this.pendingBattlePrep = {
        kind: 'tower',
        roamingUid: `tower_${floorNum}`,
        beastId: f.enemyId,
        level: f.enemyLevel,
        years: f.enemyYears,
        towerFloor: floorNum,
        title: `试炼塔第 ${floorNum} 层 · ${eDef.name}`,
        subtitle: `Lv.${f.enemyLevel} · ${f.enemyYears} 年${eDef.isHuman ? ' 魂师' : ' 首领'}`,
      };
      this.mode = 'battle_prep';
      this.clearMovement();
      this.onUiUpdate();
      return;
    }
    sfx.playEncounter();
    this.dialogue = null;
    this.battle = createBattleState(
      `tower_${floorNum}`,
      f.enemyId,
      f.enemyLevel,
      f.enemyYears,
      floorNum,
      this.player
    );
    this.mode = 'battle';
    this.clearMovement();
    this.onUiUpdate();
  }

  public claimBounty(bountyId: string): void {
    const res = claimBountyReward(this.player, bountyId);
    if (!res.ok) {
      sfx.playFail();
      this.showBanner(res.message);
      this.onUiUpdate();
      return;
    }
    if (res.levelsGained > 0) {
      sfx.playLevelUp();
    } else {
      sfx.playHeal();
    }
    this.showBanner(res.message);
    saveGame(this.player);
    this.onUiUpdate();
  }

  private getCamera(map: GameMapDef): { camX: number; camY: number } {
    const mapPxW = map.width * TILE_SIZE;
    const mapPxH = map.height * TILE_SIZE;
    const camX = Math.max(
      0,
      Math.min(
        mapPxW - VIEWPORT_W,
        Math.floor(this.visualX * TILE_SIZE + TILE_SIZE / 2 - VIEWPORT_W / 2)
      )
    );
    const camY = Math.max(
      0,
      Math.min(
        mapPxH - VIEWPORT_H,
        Math.floor(this.visualY * TILE_SIZE + TILE_SIZE / 2 - VIEWPORT_H / 2)
      )
    );
    return { camX, camY };
  }

  public clearCanvasHover(): void {
    this.hoverTile = null;
    this.hoverEntityLabel = null;
  }

  public handleCanvasMove(canvasX: number, canvasY: number): 'pointer' | 'default' {
    if (this.mode === 'battle' && this.battle) {
      for (let i = this.enemyClickRects.length - 1; i >= 0; i--) {
        const r = this.enemyClickRects[i];
        if (
          canvasX >= r.x &&
          canvasX <= r.x + r.w &&
          canvasY >= r.y &&
          canvasY <= r.y + r.h
        ) {
          return 'pointer';
        }
      }
      return 'default';
    }
    if (this.mode !== 'explore') {
      this.hoverTile = null;
      this.hoverEntityLabel = null;
      return 'default';
    }
    if (this.minimapRect) {
      const m = this.minimapRect;
      if (canvasX >= m.x && canvasX <= m.x + m.w && canvasY >= m.y && canvasY <= m.y + m.h) {
        this.hoverTile = null;
        this.hoverEntityLabel = '点击小地图快速寻路';
        return 'pointer';
      }
    }
    const map = MAPS[this.player.mapId];
    const { camX, camY } = this.getCamera(map);
    const tx = Math.floor((canvasX + camX) / TILE_SIZE);
    const ty = Math.floor((canvasY + camY) / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) {
      this.hoverTile = null;
      this.hoverEntityLabel = null;
      return 'default';
    }
    this.hoverTile = { x: tx, y: ty };
    const npc = map.npcs.find((n) => n.x === tx && n.y === ty);
    if (npc) {
      this.hoverEntityLabel = `对话：${npc.name}`;
      return 'pointer';
    }
    const prop = map.interactables.find((o) => o.x === tx && o.y === ty);
    if (prop) {
      this.hoverEntityLabel = `互动：${prop.label}`;
      return 'pointer';
    }
    const portal = map.portals.find((p) => p.x === tx && p.y === ty);
    if (portal) {
      this.hoverEntityLabel = `传送：${portal.label}`;
      return 'pointer';
    }
    const beast = this.roamingBeasts[this.player.mapId].find(
      (rb) => rb.respawnTimer <= 0 && Math.abs(rb.x - tx) <= 0.65 && Math.abs(rb.y - ty) <= 0.65
    );
    if (beast) {
      const bDef = getSoulBeastById(beast.beastId);
      this.hoverEntityLabel = `迎战：${bDef.name} (${beast.years}年)`;
      return 'pointer';
    }
    this.hoverEntityLabel = null;
    return isTileWalkable(map.tiles[ty][tx]) ? 'default' : 'default';
  }

  public handleCanvasClick(canvasX: number, canvasY: number): void {
    if (this.mode === 'battle' && this.battle) {
      for (let i = this.enemyClickRects.length - 1; i >= 0; i--) {
        const r = this.enemyClickRects[i];
        if (
          canvasX >= r.x &&
          canvasX <= r.x + r.w &&
          canvasY >= r.y &&
          canvasY <= r.y + r.h
        ) {
          if (selectBattleTarget(this.battle, r.index)) {
            sfx.playUiClick();
            this.onUiUpdate();
          }
          return;
        }
      }
      return;
    }
    if (this.mode !== 'explore') return;
    const map = MAPS[this.player.mapId];
    if (this.minimapRect) {
      const m = this.minimapRect;
      if (canvasX >= m.x && canvasX <= m.x + m.w && canvasY >= m.y && canvasY <= m.y + m.h) {
        const tx = Math.max(0, Math.min(map.width - 1, Math.floor(((canvasX - m.x) / m.w) * map.width)));
        const ty = Math.max(0, Math.min(map.height - 1, Math.floor(((canvasY - m.y) / m.h) * map.height)));
        this.setAutoMoveTarget(tx, ty, false);
        return;
      }
    }
    const { camX, camY } = this.getCamera(map);
    const tx = Math.floor((canvasX + camX) / TILE_SIZE);
    const ty = Math.floor((canvasY + camY) / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return;

    const hasNpc = map.npcs.some((n) => n.x === tx && n.y === ty);
    const hasProp = map.interactables.some((o) => o.x === tx && o.y === ty);
    this.setAutoMoveTarget(tx, ty, hasNpc || hasProp);
  }

  private setAutoMoveTarget(tx: number, ty: number, interactOnArrival: boolean): void {
    const map = MAPS[this.player.mapId];
    const blocked = new Set<string>();
    for (const npc of map.npcs) {
      blocked.add(`${npc.x},${npc.y}`);
    }
    const path = findPath(
      map,
      this.player.tileX,
      this.player.tileY,
      tx,
      ty,
      blocked,
      interactOnArrival
    );
    if (path.length === 0) {
      if (
        interactOnArrival &&
        Math.abs(tx - this.player.tileX) + Math.abs(ty - this.player.tileY) <= 1
      ) {
        this.faceToward(tx, ty);
        this.interact();
      }
      return;
    }
    this.autoPath = path;
    this.pendingArrivalInteract = interactOnArrival ? { x: tx, y: ty } : null;
  }

  private faceToward(tx: number, ty: number): void {
    const dx = tx - this.player.tileX;
    const dy = ty - this.player.tileY;
    if (Math.abs(dx) >= Math.abs(dy)) {
      this.player.facing = dx >= 0 ? 'right' : 'left';
    } else {
      this.player.facing = dy >= 0 ? 'down' : 'up';
    }
  }

  public update(dt: number): void {
    this.animTime += dt;
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }

    sfx.setBgmMode(
      this.mode === 'battle'
        ? 'battle'
        : this.mode === 'title'
          ? 'none'
          : 'explore'
    );

    if (this.mode === 'explore') {
      this.updateExplore(dt);
    } else if (this.mode === 'battle' && this.battle) {
      this.updateBattleVisuals(dt);
    }
  }

  private updateBattleVisuals(dt: number): void {
    const b = this.battle;
    if (!b) return;
    if (b.activeRingTimer > 0) {
      b.activeRingTimer = Math.max(0, b.activeRingTimer - dt);
      if (b.activeRingTimer === 0) {
        b.activeRingFlash = null;
        b.activeRingIndex = null;
      }
    }
    if (b.screenFlashTimer > 0) {
      b.screenFlashTimer = Math.max(0, b.screenFlashTimer - dt);
    }
    if (b.playerFlashTimer > 0) b.playerFlashTimer = Math.max(0, b.playerFlashTimer - dt);
    if (b.enemyFlashTimer > 0) b.enemyFlashTimer = Math.max(0, b.enemyFlashTimer - dt);
    if (b.shakeTimer > 0) b.shakeTimer = Math.max(0, b.shakeTimer - dt);
    if (b.playerLunge > 0) b.playerLunge = Math.max(0, b.playerLunge - 90 * dt);
    if (b.enemyLunge > 0) b.enemyLunge = Math.max(0, b.enemyLunge - 90 * dt);

    b.floatingTexts = b.floatingTexts
      .map((ft) => ({ ...ft, y: ft.y - 18 * dt, ttl: ft.ttl - dt }))
      .filter((ft) => ft.ttl > 0);

    b.particles = b.particles
      .map((p) => ({
        ...p,
        x: p.x + p.vx * dt,
        y: p.y + p.vy * dt,
        ttl: p.ttl - dt,
      }))
      .filter((p) => p.ttl > 0);

    b.vfxAnims = b.vfxAnims
      .map((a) => ({ ...a, elapsed: a.elapsed + dt }))
      .filter((a) => a.elapsed < a.duration);

    if (b.cutIn) {
      b.cutIn.elapsed += dt;
      if (b.cutIn.elapsed >= b.cutIn.duration) {
        b.cutIn = null;
      }
    }

    for (const c of b.companions) {
      if (c.lunge > 0) c.lunge = Math.max(0, c.lunge - 90 * dt);
      if (c.flashTimer > 0) c.flashTimer = Math.max(0, c.flashTimer - dt);
    }
    for (const e of b.enemies) {
      if ((e.lunge ?? 0) > 0) e.lunge = Math.max(0, (e.lunge ?? 0) - 90 * dt);
      if ((e.flashTimer ?? 0) > 0) e.flashTimer = Math.max(0, (e.flashTimer ?? 0) - dt);
    }
  }

  private getInputDirection(): Direction | null {
    if (this.dpadDir) return this.dpadDir;
    if (this.heldKeys.has('ArrowUp') || this.heldKeys.has('KeyW')) return 'up';
    if (this.heldKeys.has('ArrowDown') || this.heldKeys.has('KeyS')) return 'down';
    if (this.heldKeys.has('ArrowLeft') || this.heldKeys.has('KeyA')) return 'left';
    if (this.heldKeys.has('ArrowRight') || this.heldKeys.has('KeyD')) return 'right';
    return null;
  }

  private updateExplore(dt: number): void {
    // 60fps smooth continuous interpolation toward target tile
    const lerp = 1 - Math.exp(-18 * dt);
    this.visualX += (this.player.tileX - this.visualX) * lerp;
    this.visualY += (this.player.tileY - this.visualY) * lerp;
    if (Math.abs(this.player.tileX - this.visualX) < 0.01) this.visualX = this.player.tileX;
    if (Math.abs(this.player.tileY - this.visualY) < 0.01) this.visualY = this.player.tileY;

    // Smoothly interpolate deployed companions along player trail
    for (let i = 0; i < 2; i++) {
      const target = this.playerTrail[i] ?? {
        x: this.player.tileX - (i + 1) * 0.65,
        y: this.player.tileY,
      };
      if (!this.followerVisuals[i]) {
        this.followerVisuals[i] = { x: target.x, y: target.y };
      }
      const fLerp = 1 - Math.exp(-(14 - i * 2) * dt);
      this.followerVisuals[i].x += (target.x - this.followerVisuals[i].x) * fLerp;
      this.followerVisuals[i].y += (target.y - this.followerVisuals[i].y) * fLerp;
    }

    if (this.moveCooldown > 0) {
      this.moveCooldown = Math.max(0, this.moveCooldown - dt);
    }

    const dir = this.getInputDirection();
    if (dir && this.moveCooldown === 0) {
      this.tryMovePlayer(dir);
      this.moveCooldown = 0.13;
    } else if (!dir && this.autoPath.length > 0 && this.moveCooldown === 0) {
      const next = this.autoPath.shift()!;
      const dx = next.x - this.player.tileX;
      const dy = next.y - this.player.tileY;
      const stepDir: Direction =
        dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
      this.tryMovePlayer(stepDir);
      this.moveCooldown = 0.115;

      if (this.autoPath.length === 0 && this.pendingArrivalInteract && this.mode === 'explore') {
        const target = this.pendingArrivalInteract;
        this.pendingArrivalInteract = null;
        if (Math.abs(target.x - this.player.tileX) + Math.abs(target.y - this.player.tileY) <= 1) {
          this.faceToward(target.x, target.y);
          this.interact();
        }
      }
    }

    const map = MAPS[this.player.mapId];
    const beasts = this.roamingBeasts[this.player.mapId];
    for (let i = 0; i < beasts.length; i++) {
      const rb = beasts[i];
      if (rb.respawnTimer > 0) {
        rb.respawnTimer = Math.max(0, rb.respawnTimer - dt);
        if (rb.respawnTimer === 0) {
          const sp = map.beastSpawns[i];
          beasts[i] = this.spawnBeastFromPoint(
            this.player.mapId,
            sp.x,
            sp.y,
            sp.beastPool,
            Boolean(sp.fixedBoss),
            i
          );
        }
        continue;
      }

      if (rb.isBoss) continue;

      rb.moveCooldown -= dt;
      if (rb.moveCooldown <= 0) {
        rb.moveCooldown = 0.9 + Math.random() * 1.4;
        const dirs = [
          { dx: 0, dy: -1 },
          { dx: 0, dy: 1 },
          { dx: -1, dy: 0 },
          { dx: 1, dy: 0 },
        ];
        const pick = dirs[Math.floor(Math.random() * dirs.length)];
        const nx = rb.x + pick.dx;
        const ny = rb.y + pick.dy;
        const distFromHome = Math.abs(nx - rb.homeX) + Math.abs(ny - rb.homeY);
        if (
          distFromHome <= 3 &&
          nx >= 1 &&
          ny >= 1 &&
          nx < map.width - 1 &&
          ny < map.height - 1 &&
          isTileWalkable(map.tiles[ny][nx]) &&
          map.tiles[ny][nx] !== 'portal'
        ) {
          rb.x = nx;
          rb.y = ny;
          if (nx === this.player.tileX && ny === this.player.tileY) {
            this.startBattle(rb);
            return;
          }
        }
      }
    }
  }

  private tryMovePlayer(dir: Direction): void {
    this.player.facing = dir;
    const map = MAPS[this.player.mapId];
    const delta =
      dir === 'up'
        ? { dx: 0, dy: -1 }
        : dir === 'down'
          ? { dx: 0, dy: 1 }
          : dir === 'left'
            ? { dx: -1, dy: 0 }
            : { dx: 1, dy: 0 };

    const nx = this.player.tileX + delta.dx;
    const ny = this.player.tileY + delta.dy;
    if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) return;

    const npcBlocking = map.npcs.some((n) => n.x === nx && n.y === ny);
    if (npcBlocking) {
      this.autoPath = [];
      return;
    }

    const hitBeast = this.roamingBeasts[this.player.mapId].find(
      (b) => b.respawnTimer === 0 && b.x === nx && b.y === ny
    );
    if (hitBeast) {
      this.autoPath = [];
      this.startBattle(hitBeast);
      return;
    }

    const tile = map.tiles[ny][nx];
    if (!isTileWalkable(tile)) {
      this.autoPath = [];
      return;
    }

    const prevX = this.player.tileX;
    const prevY = this.player.tileY;
    this.playerTrail.unshift({ x: prevX, y: prevY });
    if (this.playerTrail.length > 4) this.playerTrail.length = 4;
    this.player.tileX = nx;
    this.player.tileY = ny;
    this.stepFrame = (this.stepFrame + 1) % 2;
    sfx.playStep();

    const portal = map.portals.find((p) => p.x === nx && p.y === ny);
    if (portal) {
      if (portal.requireAwakened && !this.player.awakened) {
        this.autoPath = [];
        this.openDialogue(
          '村口守卫提示',
          ['前面就是村外险地，没有觉醒武魂太危险了！', '请先去北面蓝顶【武魂觉醒殿】找素云涛执事觉醒武魂。'],
          () => {
            this.player.tileX = prevX;
            this.player.tileY = prevY;
          }
        );
        return;
      }

      this.player.mapId = portal.targetMap;
      this.player.tileX = portal.targetX;
      this.player.tileY = portal.targetY;
      this.snapVisualPosition();
      this.unlockMap(portal.targetMap);
      this.autoPath = [];
      this.pendingArrivalInteract = null;
      const destMap = MAPS[portal.targetMap];
      this.showBanner(`${destMap.name} · ${destMap.subtitle}`);
      saveGame(this.player);
      this.onUiUpdate();
    }
  }

  public interact(): void {
    const map = MAPS[this.player.mapId];
    const { tileX, tileY, facing } = this.player;
    const front =
      facing === 'up'
        ? { x: tileX, y: tileY - 1 }
        : facing === 'down'
          ? { x: tileX, y: tileY + 1 }
          : facing === 'left'
            ? { x: tileX - 1, y: tileY }
            : { x: tileX + 1, y: tileY };

    const npc =
      map.npcs.find((n) => n.x === front.x && n.y === front.y) ??
      map.npcs.find(
        (n) => Math.abs(n.x - tileX) + Math.abs(n.y - tileY) <= 1
      );
    if (npc) {
      this.interactWithNpc(npc);
      return;
    }

    const obj =
      map.interactables.find((o) => o.x === tileX && o.y === tileY) ??
      map.interactables.find((o) => o.x === front.x && o.y === front.y) ??
      map.interactables.find(
        (o) => Math.abs(o.x - tileX) + Math.abs(o.y - tileY) <= 1
      );

    if (obj) {
      if (obj.kind === 'meditate') {
        this.doMeditate();
      } else if (obj.kind === 'campfire') {
        sfx.playHeal();
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;
        this.showBanner('林间篝火整顿：生命与魂力已完全恢复！');
        saveGame(this.player);
        this.onUiUpdate();
      } else if (obj.kind === 'sign' && obj.text) {
        this.openDialogue(obj.label, [obj.text]);
      } else if (obj.kind === 'monolith' && obj.text) {
        let extra = '';
        if (!this.player.openedChests.includes(obj.id)) {
          this.player.openedChests.push(obj.id);
          gainExp(this.player, 35);
          extra = '（参悟石碑铭文，魂力经验 +35！）';
          if (obj.id === 'deep_monolith') {
            this.player.story.petPactDone = true;
            syncAutoQuestProgress(this.player);
          }
          saveGame(this.player);
        }
        this.openDialogue(obj.label, [obj.text + extra]);
      } else if (obj.kind === 'ice_fire_spring') {
        if (this.player.story.iceFireRefined) {
          sfx.playHeal();
          this.player.hp = this.player.maxHp;
          this.player.mp = this.player.maxMp;
          this.showBanner('冰火聚灵泉温养经脉：状态已完全恢复！');
        } else {
          this.player.story.iceFireRefined = true;
          this.player.permBonusHp += 40;
          this.player.permBonusAtk += 6;
          this.checkAndNotifyNewCompanions();
          recalcStats(this.player, true);
          gainExp(this.player, 300);
          sfx.playRingAbsorb();
          if (this.player.story.step === 'q12_ice_fire_dugu') {
            this.player.story.step = 'q13_ring4_black';
          }
          this.openDialogue(
            '冰火两仪眼·淬体顿悟',
            [
              '你在冰火极寒与极热交汇处盘膝运功，冰火灵泉洗涤奇经八脉！',
              '获得永久属性提升：【最大生命 +40、基础攻击 +6】，魂力经验 +300！',
              '如今你体魄已臻至巅峰，可前往【星斗大森林】挑战万年魂兽冲击第四魂环！',
            ],
            () => {
              this.showBanner('主线推进：冰火淬体完成！下一站星斗大森林第四环');
            }
          );
        }
        saveGame(this.player);
        this.onUiUpdate();
      } else if (obj.kind === 'chest') {
        if (this.player.openedChests.includes(obj.id)) {
          this.showBanner('这个宝箱已经被搜刮空了。');
          return;
        }
        this.player.openedChests.push(obj.id);
        sfx.playRingAbsorb();
        const chestRewards: Record<string, { coins: number; items: Record<string, number>; msg: string }> = {
          village_chest_1: {
            coins: 60,
            items: { hp_potion: 1, soul_seal: 2 },
            msg: '开启【后山百宝箱】：魂币 +60、金疮药 ×1、魂灵契约珠 ×2！',
          },
          outer_chest_1: {
            coins: 70,
            items: { hp_potion: 1, mp_potion: 1, enhance_stone: 1 },
            msg: '开启【猎魂补给箱】：魂币 +70、金疮药 ×1、回魂丹 ×1、魂导强化石 ×1！',
          },
          outer_chest_2: {
            coins: 80,
            items: { soul_seal: 2, exp_pill: 1 },
            msg: '开启【林间猎人匣】：魂币 +80、魂灵契约珠 ×2、聚灵草 ×1！',
          },
          deep_chest_1: {
            coins: 120,
            items: { heart_pill: 1, exp_pill: 1, enhance_stone: 1 },
            msg: '开启【古林遗迹宝箱】：魂币 +120、护心丹 ×1、聚灵草 ×1、魂导强化石 ×1！',
          },
          soto_chest_1: {
            coins: 180,
            items: { rebirth_pill: 1, enhance_stone: 2 },
            msg: '开启【索托商会密箱】：魂币 +180、魂灵还童丹 ×1、魂导强化石 ×2！',
          },
          stardou_chest_1: {
            coins: 240,
            items: { heart_pill: 1, enhance_stone: 2 },
            msg: '开启【星斗秘宝匣】：魂币 +240、护心丹 ×1、魂导强化石 ×2！',
          },
          stardou_chest_2: {
            coins: 320,
            items: { heart_pill: 2, rebirth_pill: 2 },
            msg: '开启【生命之湖宝藏】：魂币 +320、护心丹 ×2、魂灵还童丹 ×2！',
          },
          seagod_chest_1: {
            coins: 650,
            items: { heart_pill: 2, god_exp_pill: 1 },
            msg: '开启【海神赐福箱】：魂币 +650、护心丹 ×2、神赐仙露丹 ×1！',
          },
          seagod_chest_2: {
            coins: 880,
            items: { enhance_stone: 3, god_exp_pill: 2 },
            msg: '开启【深海秘宝匣】：魂币 +880、魂导强化石 ×3、神赐仙露丹 ×2！',
          },
        };
        const reward = chestRewards[obj.id] ?? chestRewards.outer_chest_1;
        this.player.coins += reward.coins;
        for (const [itemId, cnt] of Object.entries(reward.items)) {
          this.player.items[itemId] = (this.player.items[itemId] ?? 0) + cnt;
        }
        if (obj.id === 'village_chest_1') {
          this.player.story.exploredRearMountain = true;
        }
        const qsChest = syncAutoQuestProgress(this.player);
        this.showBanner(
          qsChest.advanced && qsChest.message ? `${reward.msg} ${qsChest.message}` : reward.msg
        );
        saveGame(this.player);
        this.onUiUpdate();
      } else if (obj.kind === 'herb') {
        if (this.player.openedChests.includes(obj.id)) {
          this.showBanner('这株天材地宝已被采摘炼化。');
          return;
        }
        this.player.openedChests.push(obj.id);
        sfx.playLevelUp();
        if (obj.id === 'outer_herb_1') {
          this.player.permBonusHp += 15;
          recalcStats(this.player, false);
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 15);
          this.showBanner('炼化【百年灵芝草】：永久提升 最大生命 +15！');
        } else if (obj.id === 'deep_herb_1') {
          this.player.permBonusAtk += 4;
          recalcStats(this.player, false);
          this.showBanner('炼化【炽阳朱果】：永久提升 基础攻击 +4！');
        } else if (obj.id === 'stardou_herb_1') {
          this.player.permBonusHp += 30;
          this.player.permBonusAtk += 6;
          recalcStats(this.player, false);
          this.showBanner('炼化仙品【奇茸通天菊】：永久提升 生命 +30、攻击 +6！');
        } else if (obj.id === 'seagod_herb_1') {
          this.player.permBonusHp += 90;
          this.player.permBonusAtk += 18;
          gainExp(this.player, 1200);
          recalcStats(this.player, false);
          this.showBanner('炼化海神仙品【海神仙露草】：永久生命 +90、攻击 +18、经验 +1200！');
        } else {
          this.player.permBonusHp += 45;
          this.player.permBonusAtk += 8;
          gainExp(this.player, 180);
          recalcStats(this.player, false);
          this.showBanner(`炼化绝世仙草【${obj.label}】：生命 +45、攻击 +8、经验 +180！`);
        }
        saveGame(this.player);
        this.onUiUpdate();
      }
      return;
    }

    if (map.tiles[tileY][tileX] === 'awakening_circle') {
      this.triggerAwakeningCeremony();
    }
  }

  private interactWithNpc(npc: NpcDef): void {
    sfx.playUiClick();
    if (npc.role === 'awakening') {
      if (!this.player.awakened) {
        this.triggerAwakeningCeremony();
      } else {
        const soul = getMartialSoulById(this.player.martialSoulId);
        this.openDialogue(
          npc.name,
          [
            `你的武魂是【${soul?.name ?? ''}】（先天魂力 ${this.player.innateLevel} 级）。`,
            '如果想重走觉醒之路，也可以再站上金色觉醒阵。',
          ],
          undefined,
          undefined,
          undefined,
          npc.spriteId
        );
      }
    } else if (npc.role === 'shop') {
      this.mode = 'shop';
      this.onUiUpdate();
    } else if (npc.role === 'forge_master') {
      if (npc.id === 'village_forge' && !this.player.story.forgedOnce) {
        this.player.story.forgedOnce = true;
        const qs = syncAutoQuestProgress(this.player);
        if (qs.advanced && qs.message) {
          this.showBanner(qs.message);
        }
        saveGame(this.player);
      }
      this.openPetsForgeModal();
    } else if (npc.role === 'tower_keeper') {
      this.openTowerModal();
    } else if (npc.role === 'elder') {
      if (!this.player.awakened) {
        this.openDialogue(
          npc.name,
          [
            '孩子，武魂殿的素云涛执事正在北面的蓝色大殿里主持觉醒仪式。',
            '快去看看自己能觉醒出什么武魂吧！点击地面或右侧【🧭 寻路】可以自动走过去哦！',
          ],
          undefined,
          undefined,
          undefined,
          npc.spriteId
        );
      } else if (this.player.story.step === 'q2_elder_letter') {
        this.player.story.step = 'q2b_village_forge';
        this.player.coins += 60;
        this.player.items['hp_potion'] = (this.player.items['hp_potion'] ?? 0) + 1;
        gainExp(this.player, 35);
        syncAutoQuestProgress(this.player);
        sfx.playLevelUp();
        saveGame(this.player);
        const soul = getMartialSoulById(this.player.martialSoulId);
        this.openDialogue(
          npc.name,
          [
            `好孩子！觉醒了【${soul?.name ?? ''}】（先天魂力 ${this.player.innateLevel} 级）${
              this.player.secondarySoulId ? '，竟然还是万中无一的【双生武魂】！' : '！'
            }`,
            '这是诺丁初级魂师学院的【工读生推荐信】，还有村里凑出的 60 魂币、1 瓶金疮药与修炼心得（+35 经验）。',
            '向南前往【诺丁城】找玉小刚大师报到吧！',
          ],
          () => {
            this.showBanner('主线推进：获得 60 魂币、35 经验与推荐信！前往诺丁城');
          },
          undefined,
          undefined,
          npc.spriteId
        );
      } else if (isAtBottleneck(this.player)) {
        const idx = getNeededRingIndex(this.player);
        this.openDialogue(
          npc.name,
          [
            `你已修炼到 ${this.player.level} 级瓶颈，需要第 ${idx} 枚魂环！`,
            '别忘了去【魂灵/锻造】打造强力魂导器，或收服魂兽做随行战宠！',
          ],
          undefined,
          undefined,
          undefined,
          npc.spriteId
        );
      } else {
        this.openDialogue(
          npc.name,
          [
            '清风村东山后藏着百宝箱，外围森林也有灵芝草与猎人匣，探索时记得多留意角落！',
          ],
          undefined,
          undefined,
          undefined,
          npc.spriteId
        );
      }
    } else if (npc.role === 'traveler') {
      this.openDialogue(
        npc.name,
        [
          '斗罗大陆除了猎杀魂环，还有【魂导器强化】【契约魂灵洗炼】【20层试炼塔】等修行之道！',
          '听说索托城西面的冰火两仪眼藏着不少绝世仙草呢。',
        ],
        undefined,
        undefined,
        undefined,
        npc.spriteId
      );
    } else if (npc.role === 'master_yu') {
      if (this.player.story.step === 'q3_enroll_notting') {
        this.player.story.step =
          this.player.rings.length >= 1 ? 'q4b_hall_register' : 'q3b_outer_scout';
        this.player.items['exp_pill'] = (this.player.items['exp_pill'] ?? 0) + 1;
        gainExp(this.player, 60);
        syncAutoQuestProgress(this.player);
        sfx.playHeal();
        saveGame(this.player);
        this.openDialogue(
          npc.name,
          [
            `没有废物的武魂，只有废物的魂师——记住这句话，${this.player.name}。`,
            '这是学院发给你的【聚灵草】×1 与理论指导（+60 经验）。去外围森林打怪、接悬赏、收服魂灵，并突破至 10 级吧！',
          ],
          () => {
            this.showBanner('主线推进：已正式入读诺丁学院！经验 +60');
          },
          undefined,
          undefined,
          npc.spriteId
        );
      } else if (this.player.story.step === 'q7_graduation') {
        this.player.story.step = 'q8_arrive_soto';
        this.player.story.graduated = true;
        this.player.coins += 200;
        this.player.items['exp_pill'] = (this.player.items['exp_pill'] ?? 0) + 2;
        gainExp(this.player, 220);
        this.unlockMap('soto_city');
        sfx.playRingAbsorb();
        saveGame(this.player);
        this.openDialogue(
          npc.name,
          [
            `短短时日平息千年鬼虎暴动晋升大魂师，你已远超普通学院的培养极限！`,
            '拿着这封【史莱克/索托推荐函】、200 魂币、220 经验与聚灵草 ×2，南下前往【索托城】拜见我的老友弗兰德院长吧！',
          ],
          () => {
            this.showBanner('卷二完结！已解锁【索托城】，开启卷三史莱克与星斗篇！');
          },
          undefined,
          undefined,
          npc.spriteId
        );
      } else {
        this.openDialogue(
          npc.name,
          [
            '武魂的搭配在于魂环年限、魂骨共鸣与自由加点的平衡。继续磨砺吧！',
          ],
          undefined,
          undefined,
          undefined,
          npc.spriteId
        );
      }
    } else if (npc.role === 'duel_xiao') {
      if (this.player.rings.length === 0 && !this.player.story.duelWon) {
        this.openDialogue(
          npc.name,
          [
            '连第一魂环都没有就敢来挑战我萧尘宇？先去猎魂森林拿个魂环再来吧！',
          ],
          undefined,
          undefined,
          undefined,
          npc.spriteId
        );
      } else {
        this.openDialogue(
          npc.name,
          ['准备好在演武场跟我过招了吗？'],
          undefined,
          '⚔ 发起切磋',
          () => this.startDuelBattle('duel_xiaochenyu'),
          npc.spriteId
        );
      }
    } else if (npc.role === 'hall_deacon') {
      if (this.player.rings.length >= 1 && !this.player.story.claimedSubsidy) {
        this.player.story.claimedSubsidy = true;
        this.player.story.hallRegistered = true;
        this.player.coins += 80;
        this.player.items['hp_potion'] = (this.player.items['hp_potion'] ?? 0) + 1;
        const qsHall = syncAutoQuestProgress(this.player);
        if (qsHall.advanced && qsHall.message) this.showBanner(qsHall.message);
        sfx.playHeal();
        saveGame(this.player);
      }
      this.openDialogue(
        npc.name,
        [
          '诺丁武魂分殿随时为你提供魂师补贴与悬赏委托！接取悬赏打怪升级效率极高。',
        ],
        undefined,
        '📜 打开悬赏任务板',
        () => this.openQuestBoard(),
        npc.spriteId
      );
    } else if (npc.role === 'arena_host') {
      this.openDialogue(
        npc.name,
        [
          '大斗魂场汇聚六阶斗魂高手！首通不仅赠高额经验魂币，更有强化石、还童丹与护心丹！',
        ],
        undefined,
        '⚔ 进入斗魂擂台',
        () => this.openArenaModal(),
        npc.spriteId
      );
    } else if (npc.role === 'flender') {
      if (this.player.story.step === 'q8_arrive_soto') {
        this.player.story.step = 'q9_zhao_trial';
        this.player.coins += 120;
        this.player.items['enhance_stone'] = (this.player.items['enhance_stone'] ?? 0) + 2;
        gainExp(this.player, 150);
        sfx.playLevelUp();
        saveGame(this.player);
        this.openDialogue(
          npc.name,
          [
            `哈哈！小刚写信夸赞过的天才【${this.player.name}】终于来索托城了！`,
            '这是史莱克的见面礼（120 魂币、150 经验、魂导强化石 ×2）。',
            '想真正站稳脚跟，先接下旁边副院长【赵无极（不动明王）】的三环考核吧！',
          ],
          () => {
            this.showBanner('主线推进：请挑战史莱克副院长赵无极！');
          },
          undefined,
          undefined,
          npc.spriteId
        );
      } else {
        this.openDialogue(
          npc.name,
          [
            '西南角那座【斗罗试炼塔】共有 20 层！第 8 层通关送极品治疗魂灵【翡翠天鹅】，第 18 层更是有传说瑞兽【三眼金猊】！',
          ],
          undefined,
          undefined,
          undefined,
          npc.spriteId
        );
      }
    } else if (npc.role === 'zhao_wuji') {
      this.openDialogue(
        npc.name,
        [
          '老夫赵无极！让我看看小刚教出来的弟子能抗住我几拳！准备好了吗？',
        ],
        undefined,
        '⚔ 接受不动明王考核',
        () => this.startDuelBattle('duel_zhaowuji'),
        npc.spriteId
      );
    } else if (npc.role === 'soto_arena') {
      this.openDialogue(
        npc.name,
        [
          '我是戴沐白！索托大斗魂场可不讲虚名，来与我的邪眸白虎碰一碰吧！',
        ],
        undefined,
        '⚔ 挑战戴沐白',
        () => this.startDuelBattle('duel_daimubai'),
        npc.spriteId
      );
    } else if (npc.role === 'golden_gen') {
      this.openDialogue(
        npc.name,
        [
          '武魂殿黄金一代·胡列娜在此。让我见识一下外面的年轻魂宗究竟有几分本事！',
        ],
        undefined,
        '⚔ 迎战胡列娜',
        () => this.startDuelBattle('duel_huliena'),
        npc.spriteId
      );
    } else if (npc.role === 'dugu_bo') {
      this.openDialogue(
        npc.name,
        [
          '老夫独孤博的冰火两仪眼可不是谁都能来的。若想借这里的仙草与聚灵泉淬炼体魄，先接老夫四环压制态一试！',
          '（提示：也可直接与泉水旁的【冰火聚灵泉】和三株仙草互动炼化！）',
        ],
        undefined,
        '⚔ 挑战毒斗罗试炼',
        () => this.startDuelBattle('duel_dugubo'),
        npc.spriteId
      );
    } else if (npc.role === 'sea_god_priest') {
      if (this.player.story.step === 'q16_epilogue_king') {
        this.player.story.step =
          this.player.rings.length >= 7 ? 'q18_ring9_douluo' : 'q16b_seagod_shark';
        this.player.items['god_exp_pill'] = (this.player.items['god_exp_pill'] ?? 0) + 1;
        syncAutoQuestProgress(this.player);
        sfx.playRingAbsorb();
        saveGame(this.player);
        this.onUiUpdate();
      }
      if (this.player.level >= 70 && !this.player.secondarySoulId) {
        this.openDialogue(
          npc.name,
          [
            `年轻的强者【${this.player.name}】，你已跨入 70 级以上魂圣之境！`,
            '海神之力感受到你的不屈意志，我可以为你开启一次【神赐第二武魂觉醒】，让你同时执掌双生武魂与两套独立魂环！',
          ],
          undefined,
          '★ 领受神赐第二武魂',
          () => {
            const granted = grantSecondMartialSoul(this.player);
            if (granted) {
              sfx.playAwaken();
              saveGame(this.player);
              this.openDialogue(
                npc.name,
                [
                  `神光降世！恭喜你觉醒第二武魂【${granted.name}】（${granted.soulType} · ${granted.rarity}）！`,
                  '此后可在右侧栏、角色面板或战斗技能栏中随时无消耗切换【第一/第二武魂】，并分别为两套武魂吸收独立魂环！',
                ],
                () => this.showBanner(`★ 觉醒第二武魂【${granted.name}】！可独立吸收九枚魂环`),
                undefined,
                undefined,
                npc.spriteId
              );
            }
          },
          npc.spriteId
        );
      } else {
        this.openDialogue(
          npc.name,
          [
            `欢迎踏上海神岛，${this.player.name}。这里是通往 99 级绝世斗罗的终极试炼之地！`,
            '岛北深海盘踞着【天青牛蟒·领域化身】与十万年巅峰【深海魔鲸王】。若已准备妥当，也可直接挑战老身！',
          ],
          undefined,
          '⚔ 接受波塞西九十九级试炼',
          () => this.startDuelBattle('duel_bosaixi'),
          npc.spriteId
        );
      }
    } else if (npc.role === 'sea_god_guardian') {
      this.openDialogue(
        npc.name,
        [
          '海神岛灵气充沛，南面的【海神圣阶蒲团】拥有 2.5 倍冥想修炼加成！',
          '集齐 9 枚魂环踏入封号斗罗后，别忘了在【角色】面板铭刻你的专属封号！',
        ],
        undefined,
        undefined,
        undefined,
        npc.spriteId
      );
    }
  }

  public triggerAwakeningCeremony(): void {
    sfx.playAwaken();
    const res = rollAwakening();
    this.pendingAwakening = res;
    applyAwakeningToPlayer(this.player, res, false);
    this.mode = 'awakening';
    saveGame(this.player);
    this.onUiUpdate();
  }

  public rerollAwakening(): void {
    sfx.playAwaken();
    const res = rollAwakening();
    this.pendingAwakening = res;
    applyAwakeningToPlayer(this.player, res, true);
    saveGame(this.player);
    this.onUiUpdate();
  }

  public confirmAwakening(): void {
    sfx.playUiClick();
    this.pendingAwakening = null;
    this.mode = 'explore';
    syncAutoQuestProgress(this.player);
    const compNote = this.checkAndNotifyNewCompanions();
    this.unlockMap('forest_outer');
    this.unlockMap('notting_city');
    const soul = getMartialSoulById(this.player.martialSoulId);
    this.showBanner(
      `武魂【${soul?.name ?? ''}】${
        this.player.secondarySoulId ? '（★双生武魂！）' : ''
      }觉醒完成！${compNote || '请向村中央老村长复命'}`
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  private doMeditate(): void {
    if (!this.player.awakened) {
      this.openDialogue('修炼蒲团', [
        '你尚未觉醒武魂，请先前往北面的武魂觉醒殿！',
      ]);
      return;
    }

    sfx.playHeal();
    this.player.hp = this.player.maxHp;
    this.player.mp = this.player.maxMp;
    this.player.stats.meditateCount += 1;
    this.player.story.exploredRearMountain = true;
    syncAutoQuestProgress(this.player);

    if (isAtBottleneck(this.player)) {
      const idx = getNeededRingIndex(this.player);
      this.showBanner(`状态已满！当前 ${this.player.level} 级瓶颈，请猎杀魂兽吸收第 ${idx} 魂环`);
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }

    const baseGain = 22 + this.player.level * 5;
    const mult =
      this.player.mapId === 'sea_god_island'
        ? 2.5
        : this.player.mapId === 'soto_city'
          ? 1.75
          : this.player.mapId === 'notting_city'
            ? 1.35
            : 1.0;
    const expGain = Math.round(baseGain * mult);
    const res = gainExp(this.player, expGain);
    const unlockNote = this.checkAndNotifyNewCompanions();
    if (res.levelsGained > 0) {
      sfx.playLevelUp();
      this.showBanner(
        `冥想突破！升至 ${res.newLevel} 级（+3 自由属性点）${
          res.hitBottleneck ? '（已触及瓶颈，需猎取魂环！）' : ''
        }${unlockNote}`
      );
    } else {
      this.showBanner(`打坐冥想：状态全满，魂力经验 +${expGain}${unlockNote}`);
    }
    saveGame(this.player);
    this.onUiUpdate();
  }

  public useFieldItem(itemId: string): void {
    const count = this.player.items[itemId] ?? 0;
    if (count <= 0) return;
    if (itemId === 'hp_potion') {
      if (this.player.hp >= this.player.maxHp) {
        this.showBanner('生命值已满，无需使用金疮药');
        return;
      }
      sfx.playHeal();
      this.player.items[itemId] -= 1;
      const heal = Math.round(this.player.maxHp * 0.45);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      this.showBanner(`服下金疮药，生命恢复 +${heal}`);
    } else if (itemId === 'exp_pill' || itemId === 'god_exp_pill') {
      if (!this.player.awakened) {
        this.showBanner('请先觉醒武魂再服用经验丹药');
        return;
      }
      if (isAtBottleneck(this.player)) {
        this.showBanner('当前处于魂环瓶颈，无法靠丹药直接升级');
        return;
      }
      const isGod = itemId === 'god_exp_pill';
      const expAmt = isGod ? 1800 : 95;
      const pillName = isGod ? '神赐仙露丹' : '聚灵草';
      sfx.playHeal();
      this.player.items[itemId] -= 1;
      const res = gainExp(this.player, expAmt);
      const unlockNote = this.checkAndNotifyNewCompanions();
      if (res.levelsGained > 0) sfx.playLevelUp();
      this.showBanner(
        (res.levelsGained > 0
          ? `服下${pillName}！魂力直达 ${res.newLevel} 级！`
          : `服下${pillName}，获得 ${expAmt} 点魂力经验！`) + unlockNote
      );
    } else if (itemId === 'stat_reset_scroll') {
      this.player.items[itemId] -= 1;
      const pts = resetAllocatedStats(this.player);
      sfx.playRingAbsorb();
      this.showBanner(`洗髓成功！返还了 ${pts} 点自由属性点，可在【角色】面板重新分配。`);
    }
    saveGame(this.player);
    this.onUiUpdate();
  }

  public buyItem(itemId: string): boolean {
    const item = getItemById(itemId);
    if (!item) return false;
    if (this.player.coins < item.price) {
      sfx.playFail();
      this.showBanner('魂币不足！击败魂兽或完成悬赏可获得更多魂币。');
      return false;
    }
    sfx.playUiClick();
    this.player.coins -= item.price;
    this.player.items[itemId] = (this.player.items[itemId] ?? 0) + 1;
    saveGame(this.player);
    this.onUiUpdate();
    return true;
  }

  private startBattle(roaming: RoamingBeast): void {
    if (this.shouldPromptPartyForBattle(roaming.beastId, roaming.isBoss)) {
      const def = getSoulBeastById(roaming.beastId);
      this.pendingBattlePrep = {
        kind: 'roaming',
        roamingUid: roaming.uid,
        beastId: roaming.beastId,
        level: roaming.level,
        years: roaming.years,
        title: `👑 ${def.name}`,
        subtitle: `Lv.${roaming.level} · ${roaming.years} 年首领魂兽`,
      };
      this.mode = 'battle_prep';
      this.clearMovement();
      this.onUiUpdate();
      return;
    }
    sfx.playEncounter();
    const extraEnemies = this.buildWildExtraEnemies(roaming);
    this.battle = createBattleState(
      roaming.uid,
      roaming.beastId,
      roaming.level,
      roaming.years,
      undefined,
      this.player,
      undefined,
      undefined,
      Boolean(roaming.isElite),
      extraEnemies
    );
    this.mode = 'battle';
    this.clearMovement();
    this.onUiUpdate();
    this.maybeTriggerAutoBattleTurn();
  }

  public startDuelBattle(opponentId: string): void {
    const def = getSoulBeastById(opponentId);
    if (this.shouldPromptPartyForBattle(def.id, false)) {
      this.dialogue = null;
      this.pendingBattlePrep = {
        kind: 'duel',
        roamingUid: `duel_${opponentId}`,
        beastId: def.id,
        level: def.levelRange[0],
        years: def.yearRange[0],
        title: `⚔ ${def.name}`,
        subtitle: `Lv.${def.levelRange[0]} · ${def.martialSoulName ?? '魂师强敌'}`,
      };
      this.mode = 'battle_prep';
      this.clearMovement();
      this.onUiUpdate();
      return;
    }
    sfx.playEncounter();
    this.dialogue = null;
    this.battle = createBattleState(
      `duel_${opponentId}`,
      def.id,
      def.levelRange[0],
      def.yearRange[0],
      undefined,
      this.player
    );
    this.mode = 'battle';
    this.clearMovement();
    this.onUiUpdate();
    this.maybeTriggerAutoBattleTurn();
  }

  public getBattleSkills(): AvailableSkillEntry[] {
    return getPlayerBattleSkills(this.player, this.battle);
  }

  public toggleAutoBattle(): void {
    sfx.playUiClick();
    this.player.autoBattle = !this.player.autoBattle;
    saveGame(this.player);
    this.onUiUpdate();
    this.maybeTriggerAutoBattleTurn();
  }

  private maybeTriggerAutoBattleTurn(): void {
    if (!this.player.autoBattle || this.mode !== 'battle' || !this.battle) return;
    if (this.battle.turn !== 'player' || this.battle.outcome !== 'none') return;

    window.setTimeout(() => {
      if (!this.player.autoBattle || this.mode !== 'battle' || !this.battle) return;
      if (this.battle.turn !== 'player') return;
      const act = chooseAutoBattleAction(this.player, this.battle);
      if (act.type === 'fusion') this.battleActionFusion();
      else if (act.type === 'guard') this.battleActionGuard();
      else if (act.type === 'skill') this.battleActionSkill(act.entry);
      else this.battleActionBasic();
    }, 360);
  }

  public battleActionFusion(): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    if (!canUseFusionSkill(this.battle)) {
      sfx.playFail();
      this.onUiUpdate();
      return;
    }
    const ok = performFusionSkill(this.player, this.battle);
    if (!ok) {
      sfx.playFail();
      this.onUiUpdate();
      return;
    }
    sfx.playFusionBurst();
    this.afterPlayerAction();
  }

  public battleActionBasic(): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    sfx.playHit();
    performPlayerBasicAttack(this.player, this.battle);
    this.afterPlayerAction();
  }

  public battleActionGuard(): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    sfx.playHeal();
    performPlayerGuard(this.player, this.battle);
    this.afterPlayerAction();
  }

  public battleActionSkill(entry: AvailableSkillEntry): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    const ok = performPlayerSkill(this.player, this.battle, entry);
    if (!ok) {
      sfx.playFail();
      this.onUiUpdate();
      return;
    }
    if (this.battle.cutIn?.isResonanceBurst) {
      sfx.playResonanceBurst();
    } else if (entry.kind === 'possess' || entry.skill.target === 'self') {
      sfx.playHeal();
    } else {
      sfx.playSkill();
    }
    this.afterPlayerAction();
  }

  public battleActionItem(itemId: 'hp_potion' | 'mp_potion'): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    const ok = performPlayerItem(this.player, this.battle, itemId);
    if (!ok) {
      sfx.playFail();
      this.onUiUpdate();
      return;
    }
    sfx.playHeal();
    this.afterPlayerAction();
  }

  public battleActionHiddenWeapon(weaponId: string): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    const ok = performHiddenWeapon(this.player, this.battle, weaponId);
    if (!ok) {
      sfx.playFail();
      this.onUiUpdate();
      return;
    }
    const def = getHiddenWeaponById(weaponId);
    if (def?.rank === '绝世神兵' || def?.rank === '天器') {
      sfx.playResonanceBurst();
    } else {
      sfx.playSkill();
    }
    this.afterPlayerAction();
  }

  public battleActionDomain(): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    const ok = performDomainExpansion(this.player, this.battle);
    if (!ok) {
      sfx.playFail();
      this.onUiUpdate();
      return;
    }
    sfx.playResonanceBurst();
    this.afterPlayerAction();
  }

  public battleActionCapture(): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    const res = attemptCapturePet(this.player, this.battle);
    if (!res.ok) {
      sfx.playFail();
      this.showBanner(res.message);
      this.onUiUpdate();
      return;
    }
    if (res.captured && this.battle.capturedPet) {
      sfx.playRingAbsorb();
      // Mark roaming beast respawning and finish battle
      const list = this.roamingBeasts[this.player.mapId];
      const target = list.find((rb) => rb.uid === this.battle?.roamingUid);
      if (target) target.respawnTimer = 14;
      const pet = this.battle.capturedPet;
      this.player.story.petPactDone = true;
      const qsPet = syncAutoQuestProgress(this.player);
      this.battle = null;
      this.mode = 'explore';
      this.showBanner(
        `🎉 收服成功！获得 ${pet.quality}级魂灵【${pet.name}】（悟性 ${pet.aptitude}）！${
          qsPet.advanced && qsPet.message ? ` ${qsPet.message}` : ''
        }`
      );
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }
    sfx.playFail();
    this.afterPlayerAction();
  }

  public battleActionFlee(): void {
    if (!this.battle || this.battle.turn !== 'player') return;
    const ok = attemptFlee(this.player, this.battle);
    if (ok) {
      sfx.playUiClick();
      this.battle = null;
      this.mode = 'explore';
      this.showBanner('已脱离战斗');
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }
    sfx.playFail();
    this.afterPlayerAction();
  }

  private afterPlayerAction(): void {
    const activeBattle = this.battle;
    if (!activeBattle) return;

    if (activeBattle.outcome === 'win') {
      this.handleBattleVictory();
      return;
    }

    activeBattle.turn = 'busy';
    this.onUiUpdate();

    const aliveIndices: number[] = [];
    for (let i = 0; i < activeBattle.companions.length; i++) {
      if (activeBattle.companions[i].hp > 0) aliveIndices.push(i);
    }

    const runEnemyStep = () => {
      if (this.battle !== activeBattle || this.mode !== 'battle' || activeBattle.outcome !== 'none') return;
      performEnemyTurn(this.player, activeBattle);
      const outcome = this.battle?.outcome;
      if (outcome === 'win') {
        this.handleBattleVictory();
        return;
      }
      if (outcome === 'lose') {
        this.handleBattleDefeat();
        return;
      }
      sfx.playHit();
      this.onUiUpdate();
      this.maybeTriggerAutoBattleTurn();
    };

    const runCompanionStep = (step: number) => {
      if (this.battle !== activeBattle || this.mode !== 'battle' || activeBattle.outcome !== 'none') return;
      if (step >= aliveIndices.length) {
        window.setTimeout(runEnemyStep, 320);
        return;
      }
      const res = performCompanionTurn(this.player, activeBattle, aliveIndices[step]);
      if (res === 'heal') sfx.playHeal();
      else if (res === 'skill') sfx.playSkill();
      else if (res === 'basic') sfx.playHit();

      if (this.battle?.outcome === 'win') {
        this.handleBattleVictory();
        return;
      }
      this.onUiUpdate();
      window.setTimeout(() => runCompanionStep(step + 1), 240);
    };

    if (aliveIndices.length > 0) {
      window.setTimeout(() => runCompanionStep(0), 260);
    } else {
      window.setTimeout(runEnemyStep, 420);
    }
  }

  private handleBattleVictory(): void {
    const b = this.battle;
    if (!b) return;

    // Trial Tower Victory handling
    if (b.towerFloor) {
      const floorDef = getTowerFloor(b.towerFloor);
      this.battle = null;
      this.player.hp = this.player.maxHp;
      this.player.mp = this.player.maxMp;
      const isFirstClear = b.towerFloor > this.player.towerFloor;
      if (floorDef) {
        const mult = isFirstClear ? 1 : 0.45;
        const expGain = Math.round(floorDef.rewardExp * mult);
        const coinGain = Math.round(floorDef.rewardCoins * mult);
        this.player.coins += coinGain;
        gainExp(this.player, expGain);
        gainActivePetExp(this.player, expGain);

        let extraMsg = '';
        if (isFirstClear) {
          this.player.towerFloor = b.towerFloor;
          if (floorDef.bonusItem) {
            const id = floorDef.bonusItem.id;
            const cnt = floorDef.bonusItem.count;
            this.player.items[id] = (this.player.items[id] ?? 0) + cnt;
            extraMsg += `，${getItemById(id)?.name ?? id}×${cnt}`;
          }
          if (floorDef.bonusPetId) {
            const pet = createOwnedPet(floorDef.bonusPetId, Math.max(1, this.player.level));
            this.player.pets.push(pet);
            if (!this.player.activePetUid) this.player.activePetUid = pet.uid;
            extraMsg += `，🎁 获赠稀有魂灵【${pet.name}】！`;
          }
        }
        sfx.playRingAbsorb();
        this.mode = 'tower';
        this.showBanner(
          `试炼塔第 ${b.towerFloor} 层通关！经验 +${expGain}，魂币 +${coinGain}${extraMsg}`
        );
      } else {
        this.mode = 'explore';
      }
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }

    const leadEnemy = b.enemies[0] ?? b.beast;
    const isHuman = Boolean(leadEnemy.def.isHuman);
    if (!isHuman) {
      const list = this.roamingBeasts[this.player.mapId];
      const target = list.find((rb) => rb.uid === b.roamingUid);
      if (target) {
        target.respawnTimer = target.isBoss ? 25 : 14;
      }
      this.player.stats.beastsDefeated += b.enemies.length;
    }

    let isAnyFirstKill = false;
    const newlyClaimableSet = new Set<string>();
    for (const defeated of b.enemies) {
      const bu = recordBattleVictoryForBounties(
        this.player,
        defeated.def,
        defeated.years,
        Boolean(defeated.isElite)
      );
      if (bu.isFirstKill) isAnyFirstKill = true;
      for (const bid of bu.newlyClaimable) newlyClaimableSet.add(bid);
    }
    const bountyUpdate = {
      isFirstKill: isAnyFirstKill,
      newlyClaimable: Array.from(newlyClaimableSet),
    };

    const baseExpRaw = isHuman
      ? leadEnemy.def.expReward
      : Math.round(
          (leadEnemy.def.expReward + leadEnemy.level * 5) *
            (1 + Math.min(0.45, Math.log10(Math.max(10, leadEnemy.years)) * 0.1))
        );
    const eliteMult = leadEnemy.isElite ? 1.45 : 1.0;
    const packMult = 1 + Math.max(0, b.enemies.length - 1) * 0.35;
    const baseExp = Math.round(baseExpRaw * eliteMult * packMult);
    const firstKillBonus = bountyUpdate.isFirstKill
      ? Math.round(baseExp * 0.5)
      : 0;
    const expGain = baseExp + firstKillBonus;
    const coinGain = Math.round(leadEnemy.def.coinReward * eliteMult * packMult);
    this.player.coins += coinGain;

    let bonusDropText = '';
    if (!isHuman && Math.random() < 0.3) {
      const dropId =
        Math.random() < 0.45
          ? 'hp_potion'
          : Math.random() < 0.75
            ? 'mp_potion'
            : 'enhance_stone';
      this.player.items[dropId] = (this.player.items[dropId] ?? 0) + 1;
      bonusDropText = `，拾取【${getItemById(dropId)?.name}】×1`;
    }

    const expRes = gainExp(this.player, expGain);
    gainActivePetExp(this.player, expGain);
    const compNote = this.checkAndNotifyNewCompanions();
    if (expRes.levelsGained > 0) {
      sfx.playLevelUp();
    } else {
      sfx.playUiClick();
    }

    const bountyAlert =
      bountyUpdate.newlyClaimable.length > 0 ? ' 【悬赏可领奖！】' : '';

    if (isHuman) {
      this.battle = null;
      this.player.hp = this.player.maxHp;
      this.player.mp = this.player.maxMp;

      const oppId = leadEnemy.def.id;
      if (oppId === 'duel_xiaochenyu') {
        const firstExamWin = this.player.story.step === 'q5_academy_duel';
        this.player.story.duelWon = true;
        if (firstExamWin) {
          this.player.story.step = 'q6_deep_crisis';
          this.player.items['heart_pill'] = (this.player.items['heart_pill'] ?? 0) + 1;
          if (!this.player.arenaWins.includes('bronze')) this.player.arenaWins.push('bronze');
          sfx.playLevelUp();
          saveGame(this.player);
          this.openDialogue(
            '萧尘宇（学长）',
            [
              '厉害！你正式通过诺丁学院魂师考核了！',
              `获赠【护心丹】×1、${expGain} 经验与 ${coinGain} 魂币。接下来练至 20 级去平息深林千年鬼虎暴动吧！`,
            ],
            () => this.showBanner(`主线推进：考核通过！经验 +${expGain}${bountyAlert}`),
            undefined,
            undefined,
            'npc_xiao'
          );
          return;
        }
      } else if (oppId === 'duel_zhaowuji') {
        this.player.story.zhaoDefeated = true;
        if (this.player.story.step === 'q9_zhao_trial') {
          this.player.story.step = 'q10_soto_arena';
          this.player.items['enhance_stone'] = (this.player.items['enhance_stone'] ?? 0) + 2;
          sfx.playLevelUp();
          saveGame(this.player);
          this.openDialogue(
            '赵无极（不动明王）',
            [
              '好小子，果真有几把刷子！老夫这一关算你过了！',
              '去东侧【索托大斗魂场】挑战戴沐白，让索托城记住你的名字！',
            ],
            () => this.showBanner(`主线推进：通过赵无极考核！下一站索托大斗魂场`),
            undefined,
            undefined,
            'npc_zhao'
          );
          return;
        }
      } else if (oppId === 'duel_daimubai') {
        this.player.story.sotoArenaWon = true;
        if (this.player.story.step === 'q10_soto_arena') {
          this.player.story.step = this.player.rings.length >= 3 ? 'q12_ice_fire_dugu' : 'q11_star_dou_ring3';
          this.unlockMap('star_dou_forest');
          sfx.playLevelUp();
          saveGame(this.player);
          this.openDialogue(
            '戴沐白（邪眸白虎）',
            [
              '痛快！能正面击败我的三环白虎，你已经有资格冲击 30 级魂尊了！',
              '东出索托便是【星斗大森林】，去猎取属于你的千年紫色第三魂环吧！',
            ],
            () => this.showBanner(`主线推进：击败戴沐白！已解锁【星斗大森林】`),
            undefined,
            undefined,
            'npc_daimubai'
          );
          return;
        }
      } else if (oppId === 'duel_liulong') {
        this.player.story.nottingArenaWon = true;
      } else if (oppId === 'duel_dugubo') {
        this.player.story.duguTrialWon = true;
        this.player.story.iceFireRefined = true;
        if (this.player.story.step === 'q12_ice_fire_dugu') {
          this.player.story.step = 'q13_ring4_black';
          sfx.playLevelUp();
          saveGame(this.player);
          this.openDialogue(
            '独孤博（毒斗罗）',
            [
              '哈哈，连老夫的四环压制都被你破了！南面药圃的三株仙草和冰火灵泉随便你取用！',
              '淬体之后可赴星斗核心挑战【万年暗金恐爪熊】，凝聚你的第四万年黑环！',
            ],
            () => this.showBanner(`主线推进：通过毒斗罗试炼！可炼化仙草并赴星斗第四环`),
            undefined,
            undefined,
            'npc_dugubo'
          );
          return;
        }
      } else if (oppId === 'duel_huliena') {
        this.player.story.goldenGenDefeated = true;
        if (this.player.story.step === 'q14_golden_gen') {
          this.player.story.step = this.player.rings.length >= 5 ? 'q16_epilogue_king' : 'q15_ring5_king';
          sfx.playLevelUp();
          saveGame(this.player);
          this.openDialogue(
            '胡列娜（黄金一代）',
            [
              '你竟然破开了我的妖狐魅惑……大陆果然卧虎藏龙。',
              '接下来就看你能否跨入 50 级魂王之境，甚至挑战星斗十万年泰坦化身了！',
            ],
            () => this.showBanner(`主线推进：击败黄金一代胡列娜！冲刺 50 级魂王！`),
            undefined,
            undefined,
            'npc_huliena'
          );
          return;
        }
      } else if (oppId === 'duel_bosaixi') {
        this.player.story.bosaixiDefeated = true;
        this.player.items['god_exp_pill'] = (this.player.items['god_exp_pill'] ?? 0) + 2;
        sfx.playLevelUp();
        saveGame(this.player);
        this.openDialogue(
          '波塞西（海神斗罗）',
          [
            `震撼人心！你竟然正面战胜了海神岛大供奉！`,
            '获赠【神赐仙露丹】×2！你的名字已足以刻入斗罗大陆史册，去创造属于你的绝世斗罗传奇吧！',
          ],
          () => this.showBanner(`🏆 登峰造极！战胜海神斗罗波塞西，获得神赐仙露丹 ×2！`),
          undefined,
          undefined,
          'npc_bosaixi'
        );
        return;
      }

      const arenaTier = ARENA_TIERS.find((t) => t.opponentId === oppId);
      let arenaBonusText = '';
      if (arenaTier && !this.player.arenaWins.includes(arenaTier.id)) {
        this.player.arenaWins.push(arenaTier.id);
        if (arenaTier.firstClearItem) {
          const itemId = arenaTier.firstClearItem.id;
          const cnt = arenaTier.firstClearItem.count;
          this.player.items[itemId] = (this.player.items[itemId] ?? 0) + cnt;
          arenaBonusText = `，首通【${arenaTier.tierName}】赠 ${getItemById(itemId)?.name ?? itemId}×${cnt}`;
        }
        sfx.playRingAbsorb();
      }

      let tourBonusText = '';
      if (b.tournamentMatchId) {
        const match = getTournamentMatchById(b.tournamentMatchId);
        if (match && !this.player.tournamentWins.includes(match.id)) {
          this.player.tournamentWins.push(match.id);
          this.player.coins += match.firstClearCoins;
          const parts: string[] = [`魂币+${match.firstClearCoins}`];
          for (const it of match.firstClearItems) {
            this.player.items[it.id] = (this.player.items[it.id] ?? 0) + it.count;
            parts.push(`${getItemById(it.id)?.name ?? it.id}×${it.count}`);
          }
          if (match.firstClearHiddenWeapon) {
            const hwId = match.firstClearHiddenWeapon.id;
            const hwCnt = match.firstClearHiddenWeapon.count;
            this.player.hiddenWeapons[hwId] =
              (this.player.hiddenWeapons[hwId] ?? 0) + hwCnt;
            parts.push(`${getHiddenWeaponById(hwId)?.name ?? hwId}×${hwCnt}`);
          }
          tourBonusText = `，🏆首通精英赛【${match.academyName}】(${parts.join('、')})`;
          sfx.playLevelUp();
        }
      }

      const lateCompNote = this.checkAndNotifyNewCompanions();
      const qsWin = syncAutoQuestProgress(this.player);
      this.mode = 'explore';
      this.showBanner(
        (qsWin.advanced && qsWin.message ? `${qsWin.message} ` : '') +
          `切磋获胜！经验 +${expGain}，魂币 +${coinGain}${arenaBonusText}${tourBonusText}${bountyAlert}${compNote}${lateCompNote}`
      );
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }

    if (leadEnemy.def.id === 'qiannian_guihu') {
      this.player.story.bossDefeated = true;
    }
    if (leadEnemy.def.id === 'anjin_xiong') {
      this.player.story.starDouBossDefeated = true;
    }

    let droppedBone = rollSoulBoneDrop(this.player, leadEnemy.def);
    if (!droppedBone && leadEnemy.isElite) {
      // Elite wild beasts enjoy 2x soul bone roll chance
      droppedBone = rollSoulBoneDrop(this.player, leadEnemy.def);
    }
    const boneText = droppedBone ? ` 💎掉落魂骨【${droppedBone.name}】！` : '';

    const neededPrimary = getNeededRingIndex(this.player);
    const neededSecondary = getNeededSecondaryRingIndex(this.player);
    if (neededPrimary !== null) {
      this.pendingDrop = buildPendingRingDrop(
        this.player,
        leadEnemy.def,
        leadEnemy.years,
        neededPrimary,
        1,
        neededSecondary !== null
      );
      this.battle = null;
      this.mode = 'absorb';
      if (droppedBone) {
        this.showBanner(`💎 战利品掉落魂骨【${droppedBone.name}】！`);
      }
      saveGame(this.player);
      this.onUiUpdate();
      return;
    } else if (
      neededSecondary !== null &&
      (leadEnemy.years >= 1000 || leadEnemy.def.isBoss)
    ) {
      this.pendingDrop = buildPendingRingDrop(
        this.player,
        leadEnemy.def,
        leadEnemy.years,
        neededSecondary,
        2,
        false
      );
      this.battle = null;
      this.mode = 'absorb';
      this.showBanner(
        `★ 第二武魂可吸收此枚 ${leadEnemy.years} 年魂环（${droppedBone ? `并获魂骨【${droppedBone.name}】` : '独立魂环位'}）！`
      );
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }

    const questSync = syncAutoQuestProgress(this.player);
    const firstKillTag =
      firstKillBonus > 0 ? `（首杀图鉴 +${firstKillBonus}！）` : '';
    this.battle = null;
    this.mode = 'explore';
    this.showBanner(
      questSync.advanced && questSync.message
        ? `${questSync.message}${boneText}${compNote}`
        : `击败${b.beast.def.name}！经验 +${expGain}${firstKillTag}，魂币 +${coinGain}${bonusDropText}${
            expRes.levelsGained > 0 ? `（升至 ${this.player.level} 级！）` : ''
          }${boneText}${bountyAlert}${compNote}`
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  private handleBattleDefeat(): void {
    const isHuman = Boolean(this.battle?.beast.def.isHuman);
    const isTower = Boolean(this.battle?.towerFloor);
    sfx.playFail();
    this.battle = null;
    this.player.hp = this.player.maxHp;
    this.player.mp = this.player.maxMp;
    if (isTower) {
      this.mode = 'tower';
      this.showBanner('试炼塔挑战惜败，状态已恢复，可强化装备或调整战宠后再试！');
    } else if (isHuman) {
      this.mode = 'explore';
      this.showBanner('切磋惜败！休整后恢复了全满状态。');
    } else {
      this.mode = 'explore';
      this.player.mapId = 'village';
      this.player.tileX = 16;
      this.player.tileY = 13;
      this.player.facing = 'down';
      this.snapVisualPosition();
      this.showBanner('不敌重伤，被好心魂师救回清风村并恢复了状态！');
    }
    saveGame(this.player);
    this.onUiUpdate();
  }

  public confirmAbsorbRing(useHeartPill: boolean): AbsorbResult | null {
    if (!this.pendingDrop) return null;
    const res = attemptRingAbsorption(this.player, this.pendingDrop, useHeartPill);
    if (res.success) {
      sfx.playRingAbsorb();
      const questSync = syncAutoQuestProgress(this.player);
      const compNote = this.checkAndNotifyNewCompanions();
      this.pendingDrop = null;
      this.mode = 'explore';
      this.showBanner(
        (questSync.advanced && questSync.message ? questSync.message : res.message) + compNote
      );
    } else {
      sfx.playFail();
      this.pendingDrop = null;
      this.mode = 'explore';
      this.showBanner(res.message);
    }
    saveGame(this.player);
    this.onUiUpdate();
    return res;
  }

  public discardRingDrop(): void {
    sfx.playUiClick();
    this.pendingDrop = null;
    this.mode = 'explore';
    this.showBanner('你放弃吸收此枚魂环，继续寻找更契合的魂兽。');
    this.onUiUpdate();
  }

  public openDialogue(
    speaker: string,
    lines: string[],
    onClose?: () => void,
    actionLabel?: string,
    onAction?: () => void,
    portraitId?: string
  ): void {
    this.dialogue = { speaker, lines, onClose, actionLabel, onAction, portraitId };
    this.mode = 'dialogue';
    this.clearMovement();
    this.onUiUpdate();
  }

  public triggerDialogueAction(): void {
    const act = this.dialogue?.onAction;
    if (act) {
      act();
    } else {
      this.closeDialogue();
    }
  }

  public closeDialogue(): void {
    sfx.playUiClick();
    const cb = this.dialogue?.onClose;
    this.dialogue = null;
    this.mode = 'explore';
    if (cb) cb();
    this.onUiUpdate();
  }

  public render(ctx: CanvasRenderingContext2D): void {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (this.mode === 'battle' && this.battle) {
      this.renderBattleScene(ctx, this.battle);
      return;
    }
    this.renderOverworld(ctx);
  }

  private drawNameplatePill(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    text: string,
    textColor: string,
    borderColor = 'rgba(212, 168, 79, 0.55)'
  ): void {
    ctx.save();
    ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    const w = Math.ceil(ctx.measureText(text).width) + 14;
    const h = 19;
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - h);
    ctx.fillStyle = 'rgba(18, 15, 28, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 9);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + h / 2 + 0.5);
    ctx.restore();
  }

  private renderAmbientParticles(ctx: CanvasRenderingContext2D, mapId: MapId): void {
    ctx.save();
    const isTown = mapId === 'village' || mapId === 'notting_city' || mapId === 'soto_city';
    const isValley = mapId === 'ice_fire_valley';
    const isStarDou = mapId === 'star_dou_forest';
    const isSeaGod = mapId === 'sea_god_island';

    // Town sunbeams / Sea God ocean radiance
    if (isTown || isSeaGod) {
      const sunG = ctx.createLinearGradient(0, 0, 360, 380);
      sunG.addColorStop(
        0,
        isSeaGod ? 'rgba(125, 211, 252, 0.18)' : 'rgba(254, 243, 199, 0.13)'
      );
      sunG.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = sunG;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
    }

    // Star Dou Forest spiritual rain + occasional cyan lightning glint
    if (isStarDou) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 28; i++) {
        const rx = ((i * 53 + this.animTime * 110) % VIEWPORT_W + VIEWPORT_W) % VIEWPORT_W;
        const ry = ((i * 41 + this.animTime * 340) % VIEWPORT_H + VIEWPORT_H) % VIEWPORT_H;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 22);
        ctx.stroke();
      }
      const thunder = Math.sin(this.animTime * 0.9) > 0.992;
      if (thunder) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.14)';
        ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
      }
    }

    const count = isValley ? 26 : 18;
    for (let i = 0; i < count; i++) {
      const t = this.animTime * (isTown ? 0.55 : 0.42) + i * 3.17;
      const x = ((i * 97 + Math.sin(t + i) * 38 + t * (isTown ? 24 : 12)) % VIEWPORT_W + VIEWPORT_W) % VIEWPORT_W;
      const y = ((i * 61 + t * (isTown ? 32 : 16) + Math.cos(t * 1.4) * 20) % VIEWPORT_H + VIEWPORT_H) % VIEWPORT_H;

      if (isTown) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 1.5);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 207, 232, 0.78)' : 'rgba(244, 114, 182, 0.68)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.5, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isValley) {
        // Split ice snow (left) & rising fiery embers (right)
        const isIceSide = x < VIEWPORT_W * 0.5;
        ctx.fillStyle = isIceSide ? 'rgba(186, 230, 253, 0.78)' : 'rgba(251, 146, 60, 0.8)';
        const vy = isIceSide ? y : VIEWPORT_H - y;
        ctx.beginPath();
        ctx.arc(x, vy, 2.4 + Math.sin(t * 2) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = isSeaGod
          ? i % 2 === 0
            ? 'rgba(125, 211, 252, 0.78)'
            : 'rgba(254, 240, 138, 0.72)'
          : isStarDou
            ? 'rgba(103, 232, 249, 0.72)'
            : i % 3 === 0
              ? 'rgba(253, 224, 71, 0.65)'
              : 'rgba(134, 239, 172, 0.65)';
        ctx.beginPath();
        ctx.arc(x, y, 2.3 + Math.sin(t * 2.5) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private renderOverworld(ctx: CanvasRenderingContext2D): void {
    const map: GameMapDef = MAPS[this.player.mapId];
    const { camX, camY } = this.getCamera(map);

    ctx.fillStyle = '#0e141f';
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

    // Full-bleed 天书奇谈-style 2.5D hand-painted scenic overworld map (fallback to procedural scroll while loading)
    const mapImg = getOverworldMapImage(map.id);
    const mapPxW = map.width * TILE_SIZE;
    const mapPxH = map.height * TILE_SIZE;
    if (mapImg) {
      const srcX = (camX / mapPxW) * mapImg.naturalWidth;
      const srcY = (camY / mapPxH) * mapImg.naturalHeight;
      const srcW = (VIEWPORT_W / mapPxW) * mapImg.naturalWidth;
      const srcH = (VIEWPORT_H / mapPxH) * mapImg.naturalHeight;
      ctx.drawImage(mapImg, srcX, srcY, srcW, srcH, 0, 0, VIEWPORT_W, VIEWPORT_H);
    } else {
      const baseCanvas = getMapBaseCanvas(map);
      const sx = Math.max(0, Math.floor(camX));
      const sy = Math.max(0, Math.floor(camY));
      const sw = Math.min(VIEWPORT_W, baseCanvas.width - sx);
      const sh = Math.min(VIEWPORT_H, baseCanvas.height - sy);
      ctx.drawImage(baseCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
    }

    ctx.save();
    ctx.translate(-Math.floor(camX), -Math.floor(camY));
    renderDynamicMapProps(
      ctx,
      map,
      camX,
      camY,
      VIEWPORT_W,
      VIEWPORT_H,
      this.animTime,
      new Set(this.player.openedChests),
      Boolean(mapImg)
    );
    ctx.restore();

    // Draw glowing auto-path breadcrumbs + pulsing golden destination ring
    if (this.autoPath.length > 0) {
      ctx.save();
      for (let i = 0; i < this.autoPath.length; i++) {
        const pt = this.autoPath[i];
        const bx = pt.x * TILE_SIZE - camX + TILE_SIZE / 2;
        const by = pt.y * TILE_SIZE - camY + TILE_SIZE / 2;
        if (i === this.autoPath.length - 1) {
          const pulse = 1 + Math.sin(this.animTime * 6) * 0.22;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(bx, by + 4, 14 * pulse, 7 * pulse, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(bx, by, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.78)';
          ctx.beginPath();
          ctx.arc(bx, by, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Hover ring + interaction tooltip pill on overworld tiles/entities
    if (this.hoverTile && this.hoverEntityLabel) {
      const hx = Math.floor(this.hoverTile.x * TILE_SIZE - camX);
      const hy = Math.floor(this.hoverTile.y * TILE_SIZE - camY);
      const hPulse = 1 + Math.sin(this.animTime * 7) * 0.12;
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.ellipse(hx + TILE_SIZE / 2, hy + TILE_SIZE - 4, 21 * hPulse, 8 * hPulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      this.drawNameplatePill(
        ctx,
        hx + TILE_SIZE / 2,
        Math.max(48, hy - 54),
        this.hoverEntityLabel,
        '#fef08a',
        '#f59e0b'
      );
    }

    // Draw NPCs (Douluo donghua full-body image with subtle breathing bob)
    for (const npc of map.npcs) {
      const sx = Math.floor(npc.x * TILE_SIZE - camX);
      const sy = Math.floor(npc.y * TILE_SIZE - camY);
      const npcBob = Math.sin(this.animTime * 2.2 + npc.x) * 1.4;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(sx + TILE_SIZE / 2, sy + TILE_SIZE - 3, 15, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const npcImg = getNpcSpriteImage(npc.spriteId);
      let headTopY = sy - 15;
      if (npcImg) {
        const { dw, dh } = this.fitImageBox(npcImg, 54, 62);
        ctx.drawImage(
          npcImg,
          Math.round(sx + (TILE_SIZE - dw) / 2),
          Math.round(sy + TILE_SIZE - dh - 2 + npcBob),
          dw,
          dh
        );
        headTopY = Math.round(sy + TILE_SIZE - dh - 4 + npcBob);
      } else {
        const sprite = getCharacterSprite(npc.spriteId, 'down', 0);
        ctx.drawImage(sprite, sx, sy - 15 + npcBob, 40, 54);
      }

      const isTarget = isNpcQuestTarget(this.player, npc.id);
      this.drawNameplatePill(
        ctx,
        sx + TILE_SIZE / 2,
        headTopY - 2,
        npc.name,
        isTarget ? '#fde047' : '#a7f3d0',
        isTarget ? 'rgba(250, 204, 21, 0.85)' : 'rgba(52, 211, 153, 0.45)'
      );

      if (isTarget) {
        const bob = Math.sin(this.animTime * 5) * 4;
        ctx.save();
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx + TILE_SIZE / 2, headTopY - 38 + bob);
        ctx.lineTo(sx + TILE_SIZE / 2 + 7, headTopY - 29 + bob);
        ctx.lineTo(sx + TILE_SIZE / 2, headTopY - 22 + bob);
        ctx.lineTo(sx + TILE_SIZE / 2 - 7, headTopY - 29 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', sx + TILE_SIZE / 2, headTopY - 29 + bob);
        ctx.restore();
      }
    }

    // Draw Roaming Soul Beasts
    for (const rb of this.roamingBeasts[this.player.mapId]) {
      if (rb.respawnTimer > 0) continue;
      const sx = Math.floor(rb.x * TILE_SIZE - camX);
      const sy = Math.floor(rb.y * TILE_SIZE - camY);
      const ringCol = getRingHexColor(rb.color);

      ctx.save();
      ctx.fillStyle = rb.isElite ? '#fde047' : ringCol;
      ctx.globalAlpha = rb.isBoss ? 0.5 : rb.isElite ? 0.45 : 0.3;
      ctx.beginPath();
      ctx.ellipse(sx + TILE_SIZE / 2, sy + TILE_SIZE - 3, rb.isBoss ? 24 : rb.isElite ? 20 : 17, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (rb.isElite) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.75 + Math.sin(this.animTime * 5) * 0.2;
        ctx.beginPath();
        ctx.ellipse(sx + TILE_SIZE / 2, sy + TILE_SIZE - 3, 22, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      const def = getSoulBeastById(rb.beastId);
      const bobY = Math.sin(this.animTime * 4 + rb.homeX) * 2.5;
      const beastImg = def.isHuman
        ? getNpcSpriteImage(def.spriteId)
        : getBeastSpriteImage(def.spriteId);
      let beastTopY = sy - 10;
      if (beastImg) {
        const { dw, dh } = this.fitImageBox(
          beastImg,
          rb.isBoss ? 78 : rb.isElite ? 70 : 64,
          rb.isBoss ? 68 : rb.isElite ? 60 : 56
        );
        ctx.save();
        if (def.spriteId === 'beast_vine') ctx.filter = 'hue-rotate(-32deg) brightness(0.95)';
        ctx.drawImage(
          beastImg,
          Math.round(sx + (TILE_SIZE - dw) / 2),
          Math.round(sy + TILE_SIZE - dh - 2 + bobY),
          dw,
          dh
        );
        ctx.restore();
        beastTopY = Math.round(sy + TILE_SIZE - dh - 6);
      } else {
        const sprite = getBattleOpponentSprite(def.spriteId, def.isHuman);
        const drawW = def.isHuman ? 40 : rb.isBoss ? 62 : 52;
        const drawH = def.isHuman ? 54 : rb.isBoss ? 58 : 48;
        ctx.drawImage(
          sprite,
          sx + (TILE_SIZE - drawW) / 2,
          sy + TILE_SIZE - drawH - 2 + bobY,
          drawW,
          drawH
        );
      }

      this.drawNameplatePill(
        ctx,
        sx + TILE_SIZE / 2,
        beastTopY,
        `${rb.isBoss ? '👑 ' : rb.isElite ? '✨精英·' : ''}${def.name}·${rb.years}年`,
        rb.isElite ? '#fde047' : ringCol,
        rb.isElite ? '#f59e0b' : ringCol
      );
    }

    // Draw deployed Party Companions trailing behind player only when squad mode is ON
    const partyIds = this.player.partyEnabled ? this.player.partyCompanionIds ?? [] : [];
    for (let i = partyIds.length - 1; i >= 0; i--) {
      const comp = getCompanionById(partyIds[i]);
      const fv = this.followerVisuals[i];
      if (!comp || !fv) continue;
      const fx = Math.floor(fv.x * TILE_SIZE - camX);
      const fy = Math.floor(fv.y * TILE_SIZE - camY);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(fx + TILE_SIZE / 2, fy + TILE_SIZE - 3, 12, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const cImg = getCompanionSpriteImage(comp.assetKind, comp.assetId);
      const bobF = Math.sin(this.animTime * 4 + i * 1.4) * 1.4;
      let cTopY = fy - 10;
      if (cImg) {
        const { dw, dh } = this.fitImageBox(cImg, 44, 52);
        ctx.drawImage(
          cImg,
          Math.round(fx + (TILE_SIZE - dw) / 2),
          Math.round(fy + TILE_SIZE - dh - 2 + bobF),
          dw,
          dh
        );
        cTopY = Math.round(fy + TILE_SIZE - dh - 4);
      }
      this.drawNameplatePill(
        ctx,
        fx + TILE_SIZE / 2,
        cTopY,
        comp.name,
        comp.color,
        'rgba(240, 207, 123, 0.5)'
      );
    }

    // Draw Player (60fps smoothly interpolated Douluo donghua full-body image)
    const px = Math.floor(this.visualX * TILE_SIZE - camX);
    const py = Math.floor(this.visualY * TILE_SIZE - camY);
    const isMoving =
      this.autoPath.length > 0 ||
      Boolean(this.getInputDirection()) ||
      Math.abs(this.player.tileX - this.visualX) > 0.04 ||
      Math.abs(this.player.tileY - this.visualY) > 0.04;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(px + TILE_SIZE / 2, py + TILE_SIZE - 3, 15, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const heroImg = getHeroSpriteImage(this.player.avatarId);
    let playerTopY = py - 15;
    if (heroImg) {
      const { dw, dh } = this.fitImageBox(heroImg, 54, 62);
      const drawX = px + TILE_SIZE / 2;
      const drawY = py + TILE_SIZE - dh - 2;
      const walkBob = isMoving ? Math.sin(this.animTime * 16) * 2.2 : Math.sin(this.animTime * 2.5) * 0.8;
      ctx.save();
      ctx.translate(drawX, drawY + walkBob);
      if (this.player.facing === 'left') ctx.scale(-1, 1);
      ctx.drawImage(heroImg, -dw / 2, 0, dw, dh);
      ctx.restore();
      playerTopY = Math.round(drawY - 4);
    } else {
      const playerSprite = getCharacterSprite(
        'player',
        this.player.facing,
        this.stepFrame,
        this.player.avatarId
      );
      ctx.drawImage(playerSprite, px, py - 15, 40, 54);
    }

    const playerTitle = this.player.awakened
      ? getTitleByLevel(this.player.level, this.player.rings.length, this.player.douluoTitle)
      : '见习魂士';
    this.drawNameplatePill(
      ctx,
      px + TILE_SIZE / 2,
      playerTopY - 2,
      `[${playerTitle}] ${this.player.name}`,
      '#fef08a',
      'rgba(243, 210, 122, 0.85)'
    );

    // Ambient Xianxia petals / motes & gentle drifting cloud shadows + painterly vignette
    this.renderAmbientParticles(ctx, map.id);
    renderMapAtmosphereOverlay(ctx, map.id, VIEWPORT_W, VIEWPORT_H, this.animTime);

    // Top-left Xianxia scroll zone banner
    ctx.save();
    const bannerLabel = `${map.name} · ${map.recommendedLevel}`;
    ctx.font = 'bold 14px "STKaiti", "KaiTi", "Microsoft YaHei", serif';
    const bw = Math.max(190, Math.ceil(ctx.measureText(bannerLabel).width) + 28);
    ctx.fillStyle = 'rgba(20, 18, 30, 0.86)';
    ctx.beginPath();
    ctx.roundRect(12, 12, bw, 32, 8);
    ctx.fill();
    ctx.strokeStyle = '#d4a84f';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.textBaseline = 'middle';
    ctx.fillText(bannerLabel, 24, 28);
    ctx.restore();

    // Top-right Jade-rimmed Minimap
    this.renderMinimap(ctx, map);
  }

  private renderMinimap(ctx: CanvasRenderingContext2D, map: GameMapDef): void {
    const mw = 156;
    const mh = Math.max(96, Math.round((map.height / map.width) * mw));
    const mx = VIEWPORT_W - mw - 14;
    const my = 14;
    this.minimapRect = { x: mx, y: my, w: mw, h: mh };

    ctx.save();
    ctx.fillStyle = 'rgba(18, 16, 28, 0.9)';
    ctx.beginPath();
    ctx.roundRect(mx - 5, my - 5, mw + 10, mh + 24, 7);
    ctx.fill();
    ctx.strokeStyle = '#d4a84f';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const mapImg = getOverworldMapImage(map.id);
    if (mapImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(mx, my, mw, mh, 4);
      ctx.clip();
      ctx.drawImage(mapImg, mx, my, mw, mh);
      ctx.fillStyle = 'rgba(8, 10, 18, 0.14)';
      ctx.fillRect(mx, my, mw, mh);
      ctx.restore();
    } else {
      const sx = mw / map.width;
      const sy = mh / map.height;
      for (let y = 0; y < map.height; y++) {
        for (let x = 0; x < map.width; x++) {
          const t = map.tiles[y][x];
          if (t === 'tree' || t === 'wall' || t === 'ruin_pillar') ctx.fillStyle = '#1f2937';
          else if (t === 'water' || t === 'ice_spring') ctx.fillStyle = '#0ea5e9';
          else if (t === 'fire_spring') ctx.fillStyle = '#ef4444';
          else if (t === 'portal') ctx.fillStyle = '#38bdf8';
          else if (t === 'path' || t === 'stone' || t === 'bridge') ctx.fillStyle = '#cbd5e1';
          else ctx.fillStyle = '#3b7a4f';
          ctx.fillRect(mx + x * sx, my + y * sy, Math.ceil(sx), Math.ceil(sy));
        }
      }
    }

    const { camX, camY } = this.getCamera(map);
    const mapPxW = map.width * TILE_SIZE;
    const mapPxH = map.height * TILE_SIZE;
    const vx = mx + (camX / mapPxW) * mw;
    const vy = my + (camY / mapPxH) * mh;
    const vw = Math.min(mw, (VIEWPORT_W / mapPxW) * mw);
    const vh = Math.min(mh, (VIEWPORT_H / mapPxH) * mh);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1;
    ctx.strokeRect(vx, vy, vw, vh);

    const toMx = (tx: number) => mx + ((tx + 0.5) / map.width) * mw;
    const toMy = (ty: number) => my + ((ty + 0.5) / map.height) * mh;

    // Portals (cyan diamonds)
    for (const p of map.portals) {
      const px = toMx(p.x);
      const py = toMy(p.y);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(px, py - 3.5);
      ctx.lineTo(px + 3.5, py);
      ctx.lineTo(px, py + 3.5);
      ctx.lineTo(px - 3.5, py);
      ctx.closePath();
      ctx.fill();
    }

    // Boss & Elite beasts
    for (const rb of this.roamingBeasts[this.player.mapId] ?? []) {
      if (rb.respawnTimer > 0) continue;
      if (!rb.isBoss && !rb.isElite) continue;
      ctx.fillStyle = rb.isBoss ? '#ef4444' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(toMx(rb.x), toMy(rb.y), rb.isBoss ? 3.8 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // NPCs (gold if quest target, emerald otherwise)
    for (const npc of map.npcs) {
      const isQ = isNpcQuestTarget(this.player, npc.id);
      ctx.fillStyle = isQ ? '#fde047' : '#4ade80';
      ctx.beginPath();
      ctx.arc(toMx(npc.x), toMy(npc.y), isQ ? 3.6 : 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Player pulsing marker
    const pulse = 1 + Math.sin(this.animTime * 6) * 0.2;
    const plx = toMx(this.visualX);
    const ply = toMy(this.visualY);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(plx, ply, 4 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('点击小地图寻路', mx + mw / 2, my + mh + 10);
    ctx.restore();
  }

  private resolveBattleBgKey(b: BattleState): BattleBgKey {
    if (b.towerFloor) return 'bg_tower';
    if (b.beast.def.isHuman) return 'bg_arena';
    const zone = b.beast.def.zone;
    if (zone === 'sea_god_island') return 'bg_seagod';
    if (zone === 'ice_fire_valley') return 'bg_icefire';
    if (zone === 'star_dou_forest') return 'bg_stardou';
    return 'bg_forest';
  }

  private fitImageBox(
    img: HTMLImageElement,
    maxW: number,
    maxH: number
  ): { dw: number; dh: number } {
    const iw = Math.max(1, img.naturalWidth);
    const ih = Math.max(1, img.naturalHeight);
    const scale = Math.min(maxW / iw, maxH / ih);
    return {
      dw: Math.round(iw * scale),
      dh: Math.round(ih * scale),
    };
  }

  private drawImageCover(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    w: number,
    h: number
  ): void {
    const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const boxRatio = w / h;
    let dw = w;
    let dh = h;
    let dx = 0;
    let dy = 0;
    if (imgRatio > boxRatio) {
      dh = h;
      dw = h * imgRatio;
      dx = (w - dw) / 2;
    } else {
      dw = w;
      dh = w / imgRatio;
      dy = (h - dh) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  private renderBattleScene(ctx: CanvasRenderingContext2D, b: BattleState): void {
    const S = VIEWPORT_W / 320; // 2.5 scale from logical battle.ts coordinates
    const shakeX =
      b.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 14) : 0;
    const shakeY =
      b.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 10) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    const bgKey = this.resolveBattleBgKey(b);
    const bgImg = getBattleBgImage(bgKey);
    if (bgImg) {
      this.drawImageCover(ctx, bgImg, VIEWPORT_W, VIEWPORT_H);
      // Soft atmospheric scrim so characters & battle dock remain crisp
      const scrim = ctx.createLinearGradient(0, 0, 0, VIEWPORT_H);
      scrim.addColorStop(0, 'rgba(10, 12, 20, 0.18)');
      scrim.addColorStop(0.65, 'rgba(10, 12, 20, 0.08)');
      scrim.addColorStop(1, 'rgba(10, 12, 20, 0.48)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
    } else {
      // Painterly fallback backdrop while image is loading
      const sky = ctx.createLinearGradient(0, 0, 0, VIEWPORT_H);
      sky.addColorStop(0, bgKey === 'bg_icefire' ? '#241c42' : '#1b3530');
      sky.addColorStop(0.55, '#2b4d3e');
      sky.addColorStop(1, '#1d3229');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
    }

    // Active Martial Soul Domain atmospheric field wash & rotating arcane floor ring
    if (b.activeDomain) {
      const dom = b.activeDomain.def;
      ctx.save();
      ctx.fillStyle = dom.overlayColor;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
      // Radial glowing floor rune under battlefield center
      ctx.translate(VIEWPORT_W / 2, 418);
      ctx.scale(1, 0.28);
      ctx.rotate(this.animTime * 0.45);
      ctx.strokeStyle = dom.accentColor;
      ctx.globalAlpha = 0.52 + 0.16 * Math.sin(this.animTime * 3.2);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 290, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 225, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 140, Math.sin(a) * 140);
        ctx.lineTo(Math.cos(a) * 285, Math.sin(a) * 285);
        ctx.stroke();
      }
      ctx.restore();
    }

    const focused = getFocusedEnemy(b);
    const hasParty = b.companions.length > 0;
    const playerX = hasParty
      ? Math.round(294 + b.playerLunge * S)
      : Math.round((84 + b.playerLunge) * S);
    const playerGroundY = hasParty ? 442 : 434;
    const enemyCount = Math.max(1, b.enemies.length);
    const enemySlots =
      enemyCount === 1
        ? [{ cx: hasParty ? 594 : Math.round(234 * S), gy: focused.def.isHuman ? 434 : 418, scale: 1.0 }]
        : enemyCount === 2
          ? [
              { cx: hasParty ? 534 : 520, gy: 438, scale: 0.86 },
              { cx: hasParty ? 668 : 660, gy: 416, scale: 0.78 },
            ]
          : [
              { cx: hasParty ? 514 : 498, gy: 440, scale: 0.78 },
              { cx: hasParty ? 616 : 604, gy: 414, scale: 0.72 },
              { cx: hasParty ? 710 : 702, gy: 434, scale: 0.76 },
            ];
    const focusedSlot = enemySlots[b.targetEnemyIndex] ?? enemySlots[0];
    const enemyX = Math.round(focusedSlot.cx - (focused.lunge ?? 0) * S);
    const enemyGroundY = focusedSlot.gy;

    // Companion formation slots behind hero (drawn before hero so depth reads cleanly)
    const compSlots = [
      { cx: 104, groundY: 408, maxW: 140, maxH: 164 },
      { cx: 184, groundY: 446, maxW: 144, maxH: 168 },
    ];
    b.companions.forEach((comp, idx) => {
      const slot = compSlots[idx] ?? compSlots[1];
      const cx = Math.round(slot.cx + comp.lunge * S);
      const gy = slot.groundY;
      const alive = comp.hp > 0;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx, gy, 48, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      if (!alive) ctx.globalAlpha = 0.35;
      else if (comp.flashTimer > 0 && Math.floor(comp.flashTimer * 25) % 2 === 1) ctx.globalAlpha = 0.48;

      const cImg = getCompanionSpriteImage(comp.def.assetKind, comp.def.assetId);
      const cBob = alive ? Math.sin(this.animTime * 2.8 + idx * 1.3) * 2 : 0;
      let cTop = gy - slot.maxH;
      if (cImg) {
        const { dw, dh } = this.fitImageBox(cImg, slot.maxW, slot.maxH);
        ctx.drawImage(cImg, Math.round(cx - dw / 2), Math.round(gy - dh + 4 + cBob), dw, dh);
        cTop = gy - dh;
      }
      ctx.restore();

      // Compact HP bar + name pill for each companion
      const barW = 72;
      const barX = Math.round(cx - barW / 2);
      const barY = Math.round(Math.max(150, cTop - 16));
      const cRatio = Math.max(0, comp.hp / Math.max(1, comp.maxHp));
      ctx.save();
      ctx.fillStyle = 'rgba(15, 16, 26, 0.85)';
      ctx.beginPath();
      ctx.roundRect(barX - 4, barY - 16, barW + 8, 26, 5);
      ctx.fill();
      ctx.strokeStyle = alive ? comp.def.color : '#64748b';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = alive ? comp.def.color : '#94a3b8';
      ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(alive ? comp.def.name : `${comp.def.name}(退场)`, cx, barY - 5);
      ctx.fillStyle = '#242236';
      ctx.fillRect(barX, barY, barW, 6);
      if (alive && cRatio > 0) {
        ctx.fillStyle = cRatio > 0.35 ? '#4ade80' : '#f59e0b';
        ctx.fillRect(barX, barY, Math.max(3, Math.round(barW * cRatio)), 6);
      }
      ctx.restore();
    });

    // Ground shadow under hero
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(playerX, playerGroundY, hasParty ? 64 : 76, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    const activeSoulId = getActiveMartialSoulId(this.player);
    const dormantSoulId =
      this.player.activeSoulSlot === 2
        ? this.player.martialSoulId
        : this.player.secondarySoulId;
    const activeRings = getActiveRings(this.player);
    const soul = getMartialSoulById(activeSoulId);
    const hasPossess = b.playerStatuses.some((s) => s.type === 'possess');
    const hasGuard = b.playerStatuses.some((s) => s.type === 'guard');
    if (hasPossess && soul) {
      ctx.save();
      ctx.strokeStyle = soul.color;
      ctx.shadowColor = soul.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.72 + Math.sin(this.animTime * 8) * 0.22;
      ctx.beginPath();
      ctx.ellipse(playerX, 318, 86, 118, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (hasGuard) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.ellipse(playerX, 322, 74, 108, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.player.awakened && activeSoulId) {
      drawMartialSoulManifest(
        ctx,
        activeSoulId,
        hasParty ? playerX - 36 : playerX - 96,
        hasParty ? 204 : 228,
        this.animTime,
        hasPossess,
        hasParty ? 1.85 : 2.3
      );
      if (dormantSoulId) {
        drawMartialSoulManifest(
          ctx,
          dormantSoulId,
          hasParty ? playerX + 62 : playerX + 82,
          hasParty ? 198 : 220,
          this.animTime + 1.2,
          hasPossess,
          hasParty ? 1.5 : 1.75
        );
      }
    }

    // Player luminous Soul Rings (adaptive spacing for 1~9 rings!)
    const ringStep = activeRings.length > 5 ? 14 : 21;
    activeRings.forEach((ring, idx) => {
      const isFlashing =
        b.activeRingTimer > 0 &&
        (b.activeRingIndex === ring.ringIndex || b.activeRingFlash === ring.color);
      const lift = isFlashing ? Math.sin(Math.min(1, 1 - b.activeRingTimer / 1.05) * Math.PI) * 52 : 0;
      const orbitY = 398 - idx * ringStep - lift + Math.sin(this.animTime * 4 + idx) * 3.5;
      const hex = getRingHexColor(ring.color);
      ctx.save();
      if (isFlashing && b.activeRingIndex === ring.ringIndex) {
        const pillarG = ctx.createLinearGradient(playerX - 88, 0, playerX + 88, 0);
        pillarG.addColorStop(0, 'rgba(255,255,255,0)');
        pillarG.addColorStop(0.5, hex);
        pillarG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.min(0.45, b.activeRingTimer * 0.55);
        ctx.fillStyle = pillarG;
        ctx.fillRect(playerX - 88, 0, 176, playerGroundY + 12);
      }
      ctx.strokeStyle = hex;
      ctx.shadowColor = hex;
      ctx.shadowBlur = isFlashing ? 26 : 12;
      ctx.lineWidth = isFlashing ? 7 : 3.5;
      ctx.globalAlpha = isFlashing ? 1 : 0.9;
      ctx.beginPath();
      ctx.ellipse(playerX, orbitY, isFlashing ? 106 : 78, isFlashing ? 26 : 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    ctx.save();
    if (b.playerFlashTimer > 0 && Math.floor(b.playerFlashTimer * 25) % 2 === 1) {
      ctx.globalAlpha = 0.48;
    }
    const bob = Math.sin(this.animTime * 2.4) * 2.5;
    const heroImg = getHeroSpriteImage(this.player.avatarId);
    if (heroImg) {
      const { dw, dh } = this.fitImageBox(heroImg, hasParty ? 186 : 210, hasParty ? 218 : 246);
      ctx.drawImage(
        heroImg,
        Math.round(playerX - dw / 2),
        Math.round(playerGroundY - dh + 4 + bob),
        dw,
        dh
      );
    } else {
      const pSprite = getBattleCharacterCanvas(this.player.avatarId);
      ctx.drawImage(pSprite, playerX - 72, playerGroundY - 178 + bob, 144, 180);
    }
    ctx.restore();

    // Active Pet Companion beside player
    if (this.player.activePetUid) {
      const pet = this.player.pets.find((p) => p.uid === this.player.activePetUid);
      if (pet) {
        drawPetCompanion(
          ctx,
          pet.spriteId,
          pet.color,
          hasParty ? 248 : playerX - 116,
          hasParty ? 244 : 376,
          this.animTime,
          hasParty ? 1.8 : 2.2
        );
      }
    }

    // Multi-enemy formation (sorted back-to-front by ground Y)
    this.enemyClickRects = [];
    const renderEntries = b.enemies
      .map((enemy, idx) => ({
        enemy,
        idx,
        slot: enemySlots[idx] ?? enemySlots[enemySlots.length - 1],
      }))
      .sort((a, c) => a.slot.gy - c.slot.gy);

    for (const { enemy, idx, slot } of renderEntries) {
      if (enemy.hp <= 0) continue;
      const ex = Math.round(slot.cx - (enemy.lunge ?? 0) * S);
      const egy = slot.gy;
      const isFocused = idx === b.targetEnemyIndex;
      const isTele = isEnemyUnitTelegraphing(enemy);
      const isVuln = enemy.statuses.some((st) => st.type === 'vulnerable' && st.turns > 0);
      const eRingHex = getRingHexColor(enemy.color);

      // Enemy shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(ex, egy, Math.round(84 * slot.scale), Math.round(18 * slot.scale), 0, 0, Math.PI * 2);
      ctx.fill();

      // Break-Vulnerable pulsing aura ring
      if (isVuln) {
        ctx.save();
        ctx.strokeStyle = '#e879f9';
        ctx.shadowColor = '#f0abfc';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.72 + Math.sin(this.animTime * 9) * 0.25;
        ctx.beginPath();
        ctx.ellipse(ex, egy, Math.round(92 * slot.scale), Math.round(22 * slot.scale), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Enemy Soul Rings
      if (enemy.def.isHuman && enemy.def.fixedRings) {
        const rStep = enemy.def.fixedRings.length > 5 ? 14 : 20;
        enemy.def.fixedRings.forEach((ringColor, rIdx) => {
          const orbitY = egy - 42 - rIdx * rStep * slot.scale + Math.sin(this.animTime * 4 + rIdx + idx) * 3.5;
          const hex = getRingHexColor(ringColor);
          ctx.save();
          ctx.strokeStyle = hex;
          ctx.shadowColor = hex;
          ctx.shadowBlur = 10;
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.88;
          ctx.beginPath();
          ctx.ellipse(ex, orbitY, Math.round(74 * slot.scale), Math.round(15 * slot.scale), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
      } else {
        ctx.save();
        ctx.strokeStyle = eRingHex;
        ctx.shadowColor = eRingHex;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(ex, egy - 14, Math.round(88 * slot.scale), Math.round(18 * slot.scale), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const beastBob = enemy.def.isHuman
        ? Math.sin(this.animTime * 2.4 + 1 + idx) * 2.4
        : Math.sin(this.animTime * 3.2 + idx * 1.1) * 3.2;
      const eFlash = enemy.flashTimer ?? (isFocused ? b.enemyFlashTimer : 0);
      let topY = egy - Math.round(190 * slot.scale);
      let hitW = Math.round(150 * slot.scale);
      let hitH = Math.round(180 * slot.scale);
      ctx.save();
      if (eFlash > 0 && Math.floor(eFlash * 25) % 2 === 1) {
        ctx.globalAlpha = 0.45;
      }
      const enemyImg = enemy.def.isHuman
        ? getNpcSpriteImage(enemy.def.spriteId)
        : getBeastSpriteImage(enemy.def.spriteId);
      if (enemyImg) {
        const maxW = Math.round((enemy.def.isHuman ? 206 : enemy.def.isBoss ? 286 : 246) * slot.scale);
        const maxH = Math.round((enemy.def.isHuman ? 242 : enemy.def.isBoss ? 236 : 206) * slot.scale);
        const { dw, dh } = this.fitImageBox(enemyImg, maxW, maxH);
        if (enemy.def.spriteId === 'beast_vine') {
          ctx.filter = 'hue-rotate(-32deg) brightness(0.95)';
        }
        ctx.drawImage(
          enemyImg,
          Math.round(ex - dw / 2),
          Math.round(egy - dh + 6 + beastBob),
          dw,
          dh
        );
        topY = egy - dh;
        hitW = Math.max(96, dw);
        hitH = Math.max(120, dh);
      } else {
        const beastW = Math.round((enemy.def.isHuman ? 140 : enemy.def.isBoss ? 172 : 152) * slot.scale);
        const beastH = Math.round((enemy.def.isHuman ? 176 : enemy.def.isBoss ? 162 : 142) * slot.scale);
        const eSprite = getBattleOpponentSprite(enemy.def.spriteId, enemy.def.isHuman);
        ctx.drawImage(
          eSprite,
          Math.round(ex - beastW / 2),
          Math.round(egy - beastH + 6 + beastBob),
          beastW,
          beastH
        );
        topY = egy - beastH;
        hitW = beastW;
        hitH = beastH;
      }
      ctx.restore();

      this.enemyClickRects.push({
        index: idx,
        x: Math.round(ex - hitW / 2),
        y: Math.round(topY - 24),
        w: hitW,
        h: hitH + 34,
      });

      // Per-enemy mini HP bar + name when fighting 2+ enemies
      const mbY = Math.max(194, topY - 10);
      if (enemyCount > 1) {
        const mbW = 86;
        const mbX = Math.round(ex - mbW / 2);
        const ratio = Math.max(0, enemy.hp / Math.max(1, enemy.maxHp));
        ctx.save();
        ctx.fillStyle = 'rgba(15, 16, 26, 0.88)';
        ctx.beginPath();
        ctx.roundRect(mbX - 5, mbY - 16, mbW + 10, 27, 5);
        ctx.fill();
        ctx.strokeStyle = isFocused ? '#fde047' : isTele ? '#f87171' : eRingHex;
        ctx.lineWidth = isFocused ? 1.8 : 1.1;
        ctx.stroke();
        ctx.fillStyle = isFocused ? '#fef08a' : '#e2e8f0';
        ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(enemy.def.name.split('·')[0].slice(0, 5), ex, mbY - 5);
        ctx.fillStyle = '#242236';
        ctx.fillRect(mbX, mbY, mbW, 6);
        if (ratio > 0) {
          ctx.fillStyle = isTele ? '#f97316' : ratio > 0.35 ? '#ef4444' : '#b91c1c';
          ctx.fillRect(mbX, mbY, Math.max(3, Math.round(mbW * ratio)), 6);
        }
        ctx.restore();
      }

      // Focused golden reticle ▼ 集火 (drawn cleanly ABOVE the mini HP pill!)
      if (enemyCount > 1 && isFocused) {
        const rBob = Math.sin(this.animTime * 8) * 3;
        ctx.save();
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.5;
        ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('▼ 集火', ex, mbY - 24 + rBob);
        ctx.fillText('▼ 集火', ex, mbY - 24 + rBob);
        ctx.restore();
      }

      // Telegraphing warning badge directly above enemy (and above ▼ 集火 if focused)
      if (isTele && !b.cutIn) {
        const teleY = enemyCount > 1 && isFocused ? mbY - 58 : mbY - 40;
        ctx.save();
        ctx.fillStyle = 'rgba(185, 28, 28, 0.92)';
        ctx.beginPath();
        ctx.roundRect(ex - 32, Math.max(166, teleY), 64, 18, 5);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚠ 蓄力', ex, Math.max(175, teleY + 9));
        ctx.restore();
      }
    }

    // Top Speed Turn-Order Ribbon (行动顺序 — sits cleanly right of player plate & below enemy plate)
    if (!b.cutIn) {
      const order = getBattleTurnOrder(this.player, b).slice(0, 6);
      const rx = 382;
      const ry = 108;
      const rw = 402;
      const rh = 24;
      ctx.save();
      ctx.fillStyle = 'rgba(16, 15, 28, 0.88)';
      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, rh, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 168, 79, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('行动顺序', rx + 7, ry + rh / 2);
      let cx = rx + 54;
      for (let i = 0; i < order.length; i++) {
        const entry = order[i];
        const tag = `${entry.name.slice(0, 3)}${entry.kind === 'enemy' && entry.isFocused ? '★' : ''}`;
        ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
        const tw = Math.min(54, Math.ceil(ctx.measureText(tag).width) + 10);
        if (cx + tw > rx + rw - 5) break;
        ctx.fillStyle =
          entry.kind === 'player'
            ? 'rgba(202, 138, 4, 0.4)'
            : entry.kind === 'companion'
              ? 'rgba(16, 185, 129, 0.3)'
              : 'rgba(185, 28, 28, 0.32)';
        ctx.beginPath();
        ctx.roundRect(cx, ry + 3, tw, 18, 4);
        ctx.fill();
        ctx.strokeStyle = entry.color;
        ctx.lineWidth = entry.isFocused ? 1.5 : 0.8;
        ctx.stroke();
        ctx.fillStyle = entry.color;
        ctx.textAlign = 'center';
        ctx.fillText(tag, cx + tw / 2, ry + rh / 2, tw - 4);
        ctx.textAlign = 'left';
        cx += tw + 4;
      }
      ctx.restore();
    }

    if (isEnemyTelegraphingHeavy(b) && b.turn === 'player' && !b.cutIn) {
      const warnPulse = 0.78 + Math.sin(this.animTime * 8) * 0.22;
      ctx.save();
      ctx.fillStyle = `rgba(185, 28, 28, ${warnPulse * 0.92})`;
      ctx.beginPath();
      ctx.roundRect(382, 136, 402, 26, 7);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚠ 敌方蓄力重击！控制技 / 暗器 / 真身可 ⚡破招打断', 583, 149, 390);
      ctx.restore();
    }

    // Glowing battle VFX particles (scaled from battle.ts 320x240 coords)
    ctx.save();
    for (const p of b.particles) {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x * S, p.y * S, p.size * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Top-right Enemy Classical Plate (reflects focused enemy + status pills + alive count)
    const aliveEnemyCount = b.enemies.filter((e) => e.hp > 0).length;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 17, 30, 0.88)';
    ctx.beginPath();
    ctx.roundRect(430, 16, 354, 86, 10);
    ctx.fill();
    ctx.strokeStyle = getRingHexColor(focused.color);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 16px "STKaiti", "KaiTi", "Microsoft YaHei", sans-serif';
    ctx.fillText(`${focused.def.name} · Lv.${focused.level}`, 446, 42, 182);
    ctx.fillStyle = getRingHexColor(focused.color);
    ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'right';
    const shortTag = focused.def.isHuman
      ? (focused.def.martialSoulName ?? '魂师').split('·')[0]
      : `${focused.years}年`;
    ctx.fillText(
      `${enemyCount > 1 ? `敌 ${aliveEnemyCount}/${enemyCount} · ` : ''}${shortTag}`,
      768,
      42,
      132
    );
    ctx.textAlign = 'left';

    const hpRatio = Math.max(0, focused.hp / Math.max(1, focused.maxHp));
    ctx.fillStyle = '#292238';
    ctx.beginPath();
    ctx.roundRect(446, 56, 322, 14, 7);
    ctx.fill();
    ctx.fillStyle = hpRatio > 0.4 ? '#ef4444' : hpRatio > 0.2 ? '#f59e0b' : '#b91c1c';
    if (hpRatio > 0) {
      ctx.beginPath();
      ctx.roundRect(446, 56, Math.max(8, Math.round(322 * hpRatio)), 14, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`生命 HP  ${focused.hp} / ${focused.maxHp}`, 446, 89);
    const statusMap: Record<string, string> = {
      bind: '定身',
      poison: '剧毒',
      burn: '灼烧',
      vulnerable: '易伤+35%',
    };
    const stLabels = focused.statuses
      .filter((s) => s.turns > 0 && statusMap[s.type])
      .map((s) => statusMap[s.type]);
    if (stLabels.length > 0) {
      ctx.fillStyle = '#f0abfc';
      ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(stLabels.join(' '), 768, 89);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    // Top-left Player Classical Plate (+ Fusion Gauge only when fighting in a squad)
    const title = getTitleByLevel(
      this.player.level,
      this.player.rings.length,
      this.player.douluoTitle
    );
    const pHpRatio = Math.max(0, this.player.hp / Math.max(1, this.player.maxHp));
    const pMpRatio = Math.max(0, this.player.mp / Math.max(1, this.player.maxMp));
    const resCount = b.soulResonance ?? 0;
    const resReady = resCount >= 3;
    const fusionReady = canUseFusionSkill(b);
    const plateH = hasParty ? 122 : 104;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 16, 26, 0.9)';
    ctx.beginPath();
    ctx.roundRect(16, 14, 354, plateH, 10);
    ctx.fill();
    ctx.strokeStyle = fusionReady ? '#f97316' : resReady ? '#fde047' : '#d4a84f';
    ctx.lineWidth = fusionReady || resReady ? 2.5 : 2;
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 16px "STKaiti", "KaiTi", "Microsoft YaHei", sans-serif';
    ctx.fillText(`${this.player.name} · ${title}`, 30, 36);

    ctx.fillStyle = '#242236';
    ctx.beginPath();
    ctx.roundRect(30, 45, 154, 10, 5);
    ctx.roundRect(198, 45, 154, 10, 5);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    if (pHpRatio > 0) {
      ctx.beginPath();
      ctx.roundRect(30, 45, Math.max(6, Math.round(154 * pHpRatio)), 10, 5);
      ctx.fill();
    }
    ctx.fillStyle = '#0ea5e9';
    if (pMpRatio > 0) {
      ctx.beginPath();
      ctx.roundRect(198, 45, Math.max(6, Math.round(154 * pMpRatio)), 10, 5);
      ctx.fill();
    }

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`HP ${this.player.hp}/${this.player.maxHp}`, 30, 71);
    ctx.fillText(`MP ${this.player.mp}/${this.player.maxMp}`, 198, 71);

    // Soul Resonance Crystals (0/3 .. 3/3)
    const canBurstNow = resReady && this.player.rings.length > 0;
    ctx.fillStyle = resReady ? '#fde047' : '#cbd5e1';
    ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
    ctx.fillText(
      canBurstNow
        ? '★ 真身联动就绪！释放魂环技引爆'
        : resReady
          ? '共鸣 3/3（获首环后引爆真身）'
          : `武魂共鸣 ${resCount}/3`,
      102,
      95
    );
    for (let i = 0; i < 3; i++) {
      const cx = 42 + i * 20;
      const cy = 91;
      const lit = i < resCount;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = lit ? (soul?.color ?? '#facc15') : '#29273a';
      if (lit) {
        ctx.shadowColor = soul?.color ?? '#facc15';
        ctx.shadowBlur = resReady ? 10 : 5;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = lit ? '#fef08a' : '#64748b';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Fusion Energy Gauge (shown only when fighting with companions)
    if (hasParty) {
      const fPct = Math.max(0, Math.min(100, b.fusionEnergy ?? 0));
      const fBarW = 216;
      ctx.fillStyle = fusionReady ? '#fde047' : '#fdba74';
      ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
      ctx.fillText('融合度', 30, 118);
      ctx.fillStyle = '#242236';
      ctx.beginPath();
      ctx.roundRect(82, 109, fBarW, 10, 5);
      ctx.fill();
      if (fPct > 0) {
        const fg = ctx.createLinearGradient(82, 0, 82 + fBarW, 0);
        fg.addColorStop(0, '#f97316');
        fg.addColorStop(1, '#fde047');
        ctx.fillStyle = fg;
        if (fusionReady) {
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.roundRect(82, 109, Math.max(6, Math.round(fBarW * (fPct / 100))), 10, 5);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = fusionReady ? '#fde047' : '#f8fafc';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(fusionReady ? 'MAX!' : `${fPct}%`, 306, 118);
    }
    ctx.restore();

    // Sleek active Domain status badge (hidden during cut-in banners so UI stays clean)
    if (b.activeDomain && !b.cutIn) {
      const dom = b.activeDomain.def;
      const by = hasParty ? 146 : 128;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 16, 26, 0.88)';
      ctx.beginPath();
      ctx.roundRect(16, by, 268, 28, 7);
      ctx.fill();
      ctx.strokeStyle = dom.accentColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = dom.accentColor;
      ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `🌐 ${dom.name} · 剩余 ${b.activeDomain.turnsLeft} 回合`,
        28,
        by + 14
      );
      ctx.restore();
    }

    // Bespoke 9-type Skill VFX animations
    const playerPos = { x: playerX, y: playerGroundY - 115 };
    const enemyPos = { x: enemyX, y: enemyGroundY - 108 };
    for (const anim of b.vfxAnims) {
      renderBattleVfxAnim(ctx, anim, playerPos, enemyPos);
    }

    // Floating Damage Numbers (scaled from battle.ts 320x240 coords)
    ctx.save();
    ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#140f1e';
    for (const ft of b.floatingTexts) {
      const fx = Math.round(ft.x * S);
      const fy = Math.round(ft.y * S);
      ctx.strokeText(ft.text, fx, fy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fx, fy);
    }
    ctx.restore();

    // Douluo "亮环喊招" / Dual-Portrait Fusion Cut-In Banner (drawn above damage numbers)
    if (b.cutIn) {
      const p1 = b.cutIn.primaryPortrait
        ? getCompanionPortraitImage(b.cutIn.primaryPortrait.kind, b.cutIn.primaryPortrait.id)
        : getAvatarPortraitImage(this.player.avatarId);
      const p2 = b.cutIn.secondaryPortrait
        ? getCompanionPortraitImage(b.cutIn.secondaryPortrait.kind, b.cutIn.secondaryPortrait.id)
        : null;
      renderBattleCutIn(
        ctx,
        b.cutIn,
        p1,
        soul?.color ?? '#fde047',
        VIEWPORT_W,
        VIEWPORT_H,
        p2
      );
    }

    // Brief golden/white screen flash on crit or Resonance Burst
    if (b.screenFlashTimer > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 250, 224, ${Math.min(0.45, b.screenFlashTimer * 2.1)})`;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
      ctx.restore();
    }

    ctx.restore();
  }
}
