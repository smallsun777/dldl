import { sfx } from '../audio/sfx';
import { getItemById } from '../data/items';
import { isTileWalkable, MAPS } from '../data/maps';
import { getMartialSoulById } from '../data/martialSouls';
import { ARENA_TIERS, getSoulBeastById } from '../data/soulBeasts';
import {
  drawMartialSoulManifest,
  getBattleCharacterCanvas,
  getBattleOpponentSprite,
  getCharacterSprite,
} from '../graphics/sprites';
import { getTileCanvas } from '../graphics/tiles';
import {
  applyAwakeningToPlayer,
  AwakeningResult,
  rollAwakening,
} from '../systems/awakening';
import {
  attemptFlee,
  AvailableSkillEntry,
  BattleState,
  createBattleState,
  getPlayerBattleSkills,
  isEnemyTelegraphingHeavy,
  performEnemyTurn,
  performPlayerBasicAttack,
  performPlayerGuard,
  performPlayerItem,
  performPlayerSkill,
} from '../systems/battle';
import {
  AbsorbResult,
  attemptRingAbsorption,
  buildPendingRingDrop,
  equipSoulBone,
  gainExp,
  getNeededRingIndex,
  getRingColor,
  getRingHexColor,
  getTitleByLevel,
  isAtBottleneck,
  recalcStats,
  rollSoulBoneDrop,
} from '../systems/progression';
import {
  clearSave,
  createInitialPlayer,
  loadGame,
  saveGame,
} from '../systems/save';
import {
  claimBountyReward,
  isNpcQuestTarget,
  recordBattleVictoryForBounties,
  syncAutoQuestProgress,
} from '../systems/quest';
import {
  AvatarId,
  Direction,
  GameMapDef,
  GameMode,
  MapId,
  NpcDef,
  PendingRingDrop,
  PlayerState,
  RoamingBeast,
} from '../types';

export const VIEWPORT_W = 320;
export const VIEWPORT_H = 240;
const TILE_SIZE = 16;

export interface DialoguePayload {
  speaker: string;
  lines: string[];
  onClose?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export class GameEngine {
  public player: PlayerState;
  public mode: GameMode = 'title';
  public battle: BattleState | null = null;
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
  };

  private animTime = 0;
  private stepFrame = 0;
  private moveCooldown = 0;
  private heldKeys = new Set<string>();
  private dpadDir: Direction | null = null;
  private onUiUpdate: () => void;

  constructor(onUiUpdate: () => void) {
    this.onUiUpdate = onUiUpdate;
    const saved = loadGame();
    this.player = saved ?? createInitialPlayer('林渊');
    this.initRoamingBeasts('forest_outer');
    this.initRoamingBeasts('forest_deep');
  }

  public hasSavedGame(): boolean {
    return loadGame() !== null;
  }

  public startNewGame(name: string, avatarId: AvatarId = 'swordsman'): void {
    sfx.playUiClick();
    clearSave();
    this.player = createInitialPlayer(name, avatarId);
    this.initRoamingBeasts('forest_outer');
    this.initRoamingBeasts('forest_deep');
    this.mode = 'explore';
    this.showBanner('清风村 · 独立魂师之旅启程');
    saveGame(this.player);
    this.onUiUpdate();
  }

  public continueSavedGame(): void {
    sfx.playUiClick();
    const saved = loadGame();
    if (saved) {
      this.player = saved;
    }
    this.mode = 'explore';
    const map = MAPS[this.player.mapId];
    this.showBanner(`${map.name} · ${map.subtitle}`);
    this.onUiUpdate();
  }

  public showBanner(text: string): void {
    this.bannerText = text;
    this.bannerTimer = 2.6;
  }

  private initRoamingBeasts(mapId: MapId): void {
    const map = MAPS[mapId];
    const list: RoamingBeast[] = [];
    map.beastSpawns.forEach((sp, idx) => {
      list.push(this.spawnBeastFromPoint(mapId, sp.x, sp.y, sp.beastPool, Boolean(sp.fixedBoss), idx));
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
    const years =
      def.yearRange[0] +
      Math.floor(Math.random() * (def.yearRange[1] - def.yearRange[0] + 1));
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
      isBoss: fixedBoss || Boolean(def.isBoss),
      moveCooldown: 0.7 + Math.random() * 1.4,
      respawnTimer: 0,
    };
  }

  public setKey(code: string, down: boolean): void {
    if (down) {
      this.heldKeys.add(code);
    } else {
      this.heldKeys.delete(code);
    }
  }

  public setDpad(dir: Direction | null): void {
    this.dpadDir = dir;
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
    if (
      this.mode === 'shop' ||
      this.mode === 'dialogue' ||
      this.mode === 'quests' ||
      this.mode === 'character' ||
      this.mode === 'arena'
    ) {
      this.dialogue = null;
      this.mode = 'explore';
      this.onUiUpdate();
    }
  }

  public openCharacterPanel(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'character';
    this.heldKeys.clear();
    this.dpadDir = null;
    this.onUiUpdate();
  }

  public setAvatar(avatarId: AvatarId): void {
    sfx.playUiClick();
    this.player.avatarId = avatarId;
    saveGame(this.player);
    this.onUiUpdate();
  }

  public equipBone(boneId: string): void {
    if (equipSoulBone(this.player, boneId)) {
      sfx.playRingAbsorb();
      this.showBanner('魂骨已融合装备，属性大幅提升！');
      saveGame(this.player);
      this.onUiUpdate();
    }
  }

  public openArenaModal(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'arena';
    this.heldKeys.clear();
    this.dpadDir = null;
    this.onUiUpdate();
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

  public openQuestBoard(): void {
    sfx.playUiClick();
    this.dialogue = null;
    this.mode = 'quests';
    this.heldKeys.clear();
    this.dpadDir = null;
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

  public update(dt: number): void {
    this.animTime += dt;
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }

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
      if (b.activeRingTimer === 0) b.activeRingFlash = null;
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
    if (this.moveCooldown > 0) {
      this.moveCooldown = Math.max(0, this.moveCooldown - dt);
    }

    const dir = this.getInputDirection();
    if (dir && this.moveCooldown === 0) {
      this.tryMovePlayer(dir);
      this.moveCooldown = 0.145;
    }

    // Update roaming beasts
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

      if (rb.isBoss) continue; // Boss stands in ruin altar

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

    // Check NPC collision
    const npcBlocking = map.npcs.some((n) => n.x === nx && n.y === ny);
    if (npcBlocking) return;

    // Check Roaming Beast collision -> start battle!
    const hitBeast = this.roamingBeasts[this.player.mapId].find(
      (b) => b.respawnTimer === 0 && b.x === nx && b.y === ny
    );
    if (hitBeast) {
      this.startBattle(hitBeast);
      return;
    }

    const tile = map.tiles[ny][nx];
    if (!isTileWalkable(tile)) return;

    const prevX = this.player.tileX;
    const prevY = this.player.tileY;
    this.player.tileX = nx;
    this.player.tileY = ny;
    this.stepFrame = (this.stepFrame + 1) % 2;
    sfx.playStep();

    // Check portal
    const portal = map.portals.find((p) => p.x === nx && p.y === ny);
    if (portal) {
      if (portal.requireAwakened && !this.player.awakened) {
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

    // Check NPC in front or adjacent
    const npc =
      map.npcs.find((n) => n.x === front.x && n.y === front.y) ??
      map.npcs.find(
        (n) => Math.abs(n.x - tileX) + Math.abs(n.y - tileY) <= 1
      );
    if (npc) {
      this.interactWithNpc(npc);
      return;
    }

    // Check interactable at feet or in front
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
      } else if (obj.kind === 'chest') {
        if (this.player.openedChests.includes(obj.id)) {
          this.showBanner('这个宝箱已经被搜刮空了。');
          return;
        }
        this.player.openedChests.push(obj.id);
        sfx.playRingAbsorb();
        if (obj.id === 'outer_chest_1') {
          this.player.coins += 65;
          this.player.items['hp_potion'] = (this.player.items['hp_potion'] ?? 0) + 1;
          this.player.items['mp_potion'] = (this.player.items['mp_potion'] ?? 0) + 1;
          this.showBanner('开启【猎魂补给箱】：获得 65 魂币、金疮药 ×1、回魂丹 ×1！');
        } else {
          this.player.coins += 110;
          this.player.items['heart_pill'] = (this.player.items['heart_pill'] ?? 0) + 1;
          this.player.items['exp_pill'] = (this.player.items['exp_pill'] ?? 0) + 1;
          this.showBanner('开启【古林遗迹宝箱】：获得 110 魂币、护心丹 ×1、聚灵草 ×1！');
        }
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
          this.showBanner('采摘炼化【百年灵芝草】：永久提升 最大生命 +15！');
        } else {
          this.player.permBonusAtk += 4;
          recalcStats(this.player, false);
          this.showBanner('采摘炼化【炽阳朱果】：永久提升 基础攻击 +4！');
        }
        saveGame(this.player);
        this.onUiUpdate();
      }
      return;
    }

    // Standing on awakening circle triggers awakening!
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
        this.openDialogue(npc.name, [
          `你的武魂是【${soul?.name ?? ''}】（先天魂力 ${this.player.innateLevel} 级）。`,
          '如果想重走觉醒之路，也可以再站上金色觉醒阵，或者直接去村东修炼、出村猎取魂环！',
        ]);
      }
    } else if (npc.role === 'shop') {
      this.mode = 'shop';
      this.onUiUpdate();
    } else if (npc.role === 'elder') {
      if (!this.player.awakened) {
        this.openDialogue(npc.name, [
          '孩子，武魂殿的素云涛执事正在北面的蓝色大殿里主持觉醒仪式。',
          '快去看看自己能觉醒出什么武魂吧！顺便记住：每逢 10 级、20 级瓶颈，都必须猎杀魂兽吸收魂环才能继续突破。',
        ]);
      } else if (this.player.story.step === 'q2_elder_letter') {
        this.player.story.step = 'q3_enroll_notting';
        this.player.coins += 60;
        this.player.items['hp_potion'] = (this.player.items['hp_potion'] ?? 0) + 1;
        const expRes = gainExp(this.player, 30);
        if (expRes.levelsGained > 0) sfx.playLevelUp();
        else sfx.playLevelUp();
        saveGame(this.player);
        const soul = getMartialSoulById(this.player.martialSoulId);
        this.openDialogue(
          npc.name,
          [
            `好孩子！觉醒了【${soul?.name ?? ''}】（先天魂力 ${this.player.innateLevel} 级），我们清风村也有自己的魂师苗子了！`,
            '这是诺丁初级魂师学院的【工读生推荐信】，还有村里凑出的 60 魂币、1 瓶金疮药与老夫的修炼心得（+30 魂力经验）。',
            '顺着村子正南面的大路一直走就能抵达【诺丁城】，快去找大师玉小刚报到吧！',
          ],
          () => {
            this.showBanner('主线推进：获得 60 魂币、30 经验与推荐信！前往正南出口赴诺丁城');
          }
        );
      } else if (isAtBottleneck(this.player)) {
        const idx = getNeededRingIndex(this.player);
        this.openDialogue(npc.name, [
          `你已修炼到 ${this.player.level} 级瓶颈，需要第 ${idx} 枚魂环！`,
          idx === 1
            ? '第一魂环理论极限为 423 年，建议去村东【猎魂森林·外围】寻找百年内的风狒狒、铁甲龟或鬼藤。'
            : '第二魂环理论极限为 764 年，请穿过大森林前往【深处】猎取曼陀罗蛇、火焰魔狮等高百年魂兽；若敢挑战千年鬼虎，别忘了买「护心丹」！',
        ]);
      } else {
        this.openDialogue(npc.name, [
          '村东北角的【修炼蒲团】可以打坐冥想，或者去南边诺丁城学院的拟态席修炼，效率更高！',
          '攒够魂币后不妨去西边找药师阿婆备些金疮药与回魂丹，森林深处可不比村里安全。',
        ]);
      }
    } else if (npc.role === 'traveler') {
      this.openDialogue(npc.name, [
        '听说隔壁圣魂村前阵子有个叫唐三的孩子，竟然觉醒了“废武魂”蓝银草却测出先天满魂力……',
        '斗罗大陆天才辈出，但身为独立魂师的你，同样能走出自己的道路！记住，同系别的魂环会带来额外 15% 的魂技威力加成。',
      ]);
    } else if (npc.role === 'master_yu') {
      if (this.player.story.step === 'q3_enroll_notting') {
        this.player.story.step =
          this.player.rings.length >= 1 ? 'q5_academy_duel' : 'q4_first_ring';
        this.player.items['exp_pill'] = (this.player.items['exp_pill'] ?? 0) + 1;
        const expRes = gainExp(this.player, 60);
        if (expRes.levelsGained > 0) sfx.playLevelUp();
        else sfx.playHeal();
        const nextMsg =
          this.player.story.step === 'q5_academy_duel'
            ? '你已凝结第一魂环，可直接去演武场挑战萧尘宇完成魂师考核！'
            : '当务之急是修炼至 10 级，去猎魂森林外围打怪、接取悬赏并吸收不超过 423 年的契合魂环，再来参加学院考核。';
        saveGame(this.player);
        this.openDialogue(
          npc.name,
          [
            `我读过村长的推荐信了，${this.player.name}。没有废物的武魂，只有废物的魂师——记住这句话。`,
            '这是学院发给你的【聚灵草】×1 与理论指导（+60 魂力经验），东侧席位可供你打坐修炼，也可去右侧任务板接取猎魂悬赏！',
            nextMsg,
          ],
          () => {
            this.showBanner('主线推进：已正式入读诺丁学院！经验 +60');
          }
        );
      } else if (this.player.story.step === 'q7_graduation') {
        this.player.story.step = 'q8_epilogue_free';
        this.player.story.graduated = true;
        this.player.coins += 200;
        this.player.items['exp_pill'] = (this.player.items['exp_pill'] ?? 0) + 2;
        gainExp(this.player, 200);
        sfx.playRingAbsorb();
        saveGame(this.player);
        this.openDialogue(
          npc.name,
          [
            `不可思议……短短时日你便平息了猎魂深处的千年鬼虎暴动，晋升 ${this.player.level} 级大魂师！`,
            '这是诺丁学院的【大魂师毕业证明】与【索托大斗魂场推荐函】，另赠 200 魂币、200 经验与聚灵草 ×2。',
            '真正的舞台在索托城与全大陆高级魂师学院精英大赛！第一章主线已圆满完成，你可继续自由历练、刷悬赏或刷取极品魂环。',
          ],
          () => {
            this.showBanner('🎉 第一章主线完结！获得大魂师毕业证明、200 经验与 200 魂币！');
          }
        );
      } else if (this.player.story.step === 'q4_first_ring') {
        this.openDialogue(npc.name, [
          '第一魂环的理论极限在 423 年左右，切忌盲目贪图千年魂环。',
          '去东侧席位打坐至 10 级，再穿过清风村东门进入【猎魂森林·外围】完成突破吧！',
        ]);
      } else if (this.player.story.step === 'q5_academy_duel') {
        this.openDialogue(npc.name, [
          '既已取得第一魂环晋升魂师，便去演武场找六年级的【萧尘宇】完成学院实战考核吧。',
        ]);
      } else if (this.player.story.step === 'q6_deep_crisis') {
        this.openDialogue(npc.name, [
          '据武魂分殿探报，猎魂森林深处近日有千年魂兽暴动，疑似一头【千年鬼虎】失控。',
          '你先修炼至 20 级，去深处平息暴动并吸收第二魂环（极限约 764 年；若要强行吸收千年鬼虎，务必在清风村药铺买好【护心丹】）。',
        ]);
      } else {
        this.openDialogue(npc.name, [
          '索托城的大斗魂场高手如云，你如今已打下极佳的大魂师根基，继续锤炼魂技与实战意识吧！',
        ]);
      }
    } else if (npc.role === 'duel_xiao') {
      if (this.player.rings.length === 0 && !this.player.story.duelWon) {
        this.openDialogue(npc.name, [
          '哼，新来的工读生？连第一魂环都没有就敢来演武场挑战我萧尘宇？',
          '等你先去猎魂森林拿到第一魂环成为正式魂师再来吧！',
        ]);
      } else if (this.player.story.step === 'q5_academy_duel') {
        this.openDialogue(
          npc.name,
          [
            '不错嘛，这么快就拿到第一魂环晋升魂师了！',
            '按照学院规矩，接我这头【180 年百年狼武魂】十招不败甚至击败我，才算通过魂师考核！准备好了吗？',
          ],
          undefined,
          '⚔ 接受考核切磋',
          () => this.startDuelBattle('duel_xiaochenyu')
        );
      } else {
        this.openDialogue(
          npc.name,
          [
            '上次切磋败给你真是心服口服！要再上演武场切磋两招练练手吗？',
          ],
          undefined,
          '⚔ 再次切磋',
          () => this.startDuelBattle('duel_xiaochenyu')
        );
      }
    } else if (npc.role === 'hall_deacon') {
      if (this.player.rings.length >= 1 && !this.player.story.claimedSubsidy) {
        this.player.story.claimedSubsidy = true;
        this.player.coins += 80;
        this.player.items['hp_potion'] = (this.player.items['hp_potion'] ?? 0) + 1;
        sfx.playHeal();
        saveGame(this.player);
        this.openDialogue(
          npc.name,
          [
            '武魂已核验！恭喜你凝结魂环成为正式魂师，这是武魂分殿发放的【魂师月度补贴】：80 魂币与金疮药 ×1。',
            '分殿同时发布了猎魂与切磋悬赏委托，完成后能快速积攒魂力经验与魂币！',
          ],
          () => {
            this.showBanner('领取武魂分殿补贴：+80 魂币，金疮药 ×1');
          },
          '📜 打开悬赏任务板',
          () => this.openQuestBoard()
        );
      } else if (this.player.rings.length === 0) {
        this.openDialogue(
          npc.name,
          [
            '我是诺丁武魂分殿执事马修诺。等你吸收了第一枚魂环晋升魂师后，记得来我这里登记领取武魂殿补贴！',
            '平时也可以接取猎魂悬赏委托，打怪既能练级又能赚取魂币与丹药。',
          ],
          undefined,
          '📜 打开悬赏任务板',
          () => this.openQuestBoard()
        );
      } else {
        this.openDialogue(
          npc.name,
          [
            '你的魂师补贴已登记发放。若想快速提升魂力与备齐丹药，不妨看看分殿最新的悬赏委托！',
          ],
          undefined,
          '📜 打开悬赏任务板',
          () => this.openQuestBoard()
        );
      }
    } else if (npc.role === 'arena_host') {
      this.openDialogue(
        npc.name,
        [
          '欢迎来到【诺丁城斗魂擂台】！这里汇聚了青铜至紫金四阶魂师高手，包括客串切磋的神秘双环天才！',
          '击败更高阶斗魂不仅可获得大量经验与魂币，首通更能获赠珍贵丹药。',
        ],
        undefined,
        '⚔ 进入斗魂擂台',
        () => this.openArenaModal()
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
    const soul = getMartialSoulById(this.player.martialSoulId);
    if (isAtBottleneck(this.player)) {
      this.showBanner(`先天满魂力！${soul?.name ?? ''}已达 10 级瓶颈，可向老村长复命并出村历练！`);
    } else {
      this.showBanner(`武魂【${soul?.name ?? ''}】觉醒完成！请向村中央老村长复命`);
    }
    saveGame(this.player);
    this.onUiUpdate();
  }

  private doMeditate(): void {
    if (!this.player.awakened) {
      this.openDialogue('修炼蒲团', [
        '你尚未觉醒武魂，无法引导天地魂力入体。请先前往北面的武魂觉醒殿！',
      ]);
      return;
    }

    sfx.playHeal();
    this.player.hp = this.player.maxHp;
    this.player.mp = this.player.maxMp;
    this.player.stats.meditateCount += 1;

    if (isAtBottleneck(this.player)) {
      const idx = getNeededRingIndex(this.player);
      this.showBanner(`状态已满！当前 ${this.player.level} 级瓶颈，请前往猎魂森林吸收第 ${idx} 魂环`);
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }

    const baseGain = 18 + this.player.level * 4;
    const expGain =
      this.player.mapId === 'notting_city'
        ? Math.round(baseGain * 1.35)
        : baseGain;
    const res = gainExp(this.player, expGain);
    if (res.levelsGained > 0) {
      sfx.playLevelUp();
      this.showBanner(
        `冥想突破！魂力升至 ${res.newLevel} 级${
          res.hitBottleneck ? '（已触及瓶颈，需猎取魂环！）' : ''
        }`
      );
    } else {
      this.showBanner(`打坐冥想：状态全满，魂力经验 +${expGain}`);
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
    } else if (itemId === 'exp_pill') {
      if (!this.player.awakened) {
        this.showBanner('请先觉醒武魂再服用聚灵草');
        return;
      }
      if (isAtBottleneck(this.player)) {
        this.showBanner('当前处于魂环瓶颈，无法靠聚灵草直接升级');
        return;
      }
      sfx.playHeal();
      this.player.items[itemId] -= 1;
      const res = gainExp(this.player, 75);
      if (res.levelsGained > 0) sfx.playLevelUp();
      this.showBanner(
        res.levelsGained > 0
          ? `服下聚灵草！魂力直达 ${res.newLevel} 级！`
          : '服下聚灵草，获得 75 点魂力经验！'
      );
    }
    saveGame(this.player);
    this.onUiUpdate();
  }

  public buyItem(itemId: string): boolean {
    const item = getItemById(itemId);
    if (!item) return false;
    if (this.player.coins < item.price) {
      sfx.playFail();
      this.showBanner('魂币不足！击败魂兽可获得更多魂币。');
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
    sfx.playEncounter();
    this.battle = createBattleState(
      roaming.uid,
      roaming.beastId,
      roaming.level,
      roaming.years
    );
    this.mode = 'battle';
    this.heldKeys.clear();
    this.dpadDir = null;
    this.onUiUpdate();
  }

  public startDuelBattle(opponentId: string): void {
    const def = getSoulBeastById(opponentId);
    sfx.playEncounter();
    this.dialogue = null;
    this.battle = createBattleState(
      `duel_${opponentId}`,
      def.id,
      def.levelRange[0],
      def.yearRange[0]
    );
    this.mode = 'battle';
    this.heldKeys.clear();
    this.dpadDir = null;
    this.onUiUpdate();
  }

  public getBattleSkills(): AvailableSkillEntry[] {
    return getPlayerBattleSkills(this.player);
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
    if (entry.kind === 'possess' || entry.skill.target === 'self') {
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
    const b = this.battle;
    if (!b) return;

    if (b.outcome === 'win') {
      this.handleBattleVictory();
      return;
    }

    b.turn = 'busy';
    this.onUiUpdate();

    window.setTimeout(() => {
      if (!this.battle || this.mode !== 'battle') return;
      performEnemyTurn(this.player, this.battle);
      if (this.battle.outcome === 'win') {
        this.handleBattleVictory();
        return;
      }
      if (this.battle.outcome === 'lose') {
        this.handleBattleDefeat();
        return;
      }
      sfx.playHit();
      this.onUiUpdate();
    }, 450);
  }

  private handleBattleVictory(): void {
    const b = this.battle;
    if (!b) return;

    const isHuman = Boolean(b.beast.def.isHuman);
    if (!isHuman) {
      // Mark roaming beast as defeated & schedule respawn
      const list = this.roamingBeasts[this.player.mapId];
      const target = list.find((rb) => rb.uid === b.roamingUid);
      if (target) {
        target.respawnTimer = target.isBoss ? 25 : 14;
      }
      this.player.stats.beastsDefeated += 1;
    }

    const bountyUpdate = recordBattleVictoryForBounties(
      this.player,
      b.beast.def,
      b.beast.years
    );

    const baseExp = isHuman
      ? b.beast.def.expReward
      : Math.round(
          (b.beast.def.expReward + b.beast.level * 4) *
            (1 + Math.min(0.4, b.beast.years / 1500))
        );
    const firstKillBonus = bountyUpdate.isFirstKill
      ? Math.round(baseExp * 0.5)
      : 0;
    const expGain = baseExp + firstKillBonus;
    const coinGain = b.beast.def.coinReward;
    this.player.coins += coinGain;

    // Small drop chance for potions (beasts only)
    let bonusDropText = '';
    if (!isHuman && Math.random() < 0.28) {
      const dropId = Math.random() < 0.6 ? 'hp_potion' : 'mp_potion';
      this.player.items[dropId] = (this.player.items[dropId] ?? 0) + 1;
      bonusDropText = `，额外拾取【${getItemById(dropId)?.name}】×1`;
    }

    const expRes = gainExp(this.player, expGain);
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

      if (b.beast.def.id === 'duel_xiaochenyu') {
        const firstExamWin = this.player.story.step === 'q5_academy_duel';
        this.player.story.duelWon = true;
        if (firstExamWin) {
          this.player.story.step = 'q6_deep_crisis';
          this.player.items['heart_pill'] =
            (this.player.items['heart_pill'] ?? 0) + 1;
          if (!this.player.arenaWins.includes('bronze')) {
            this.player.arenaWins.push('bronze');
          }
          sfx.playLevelUp();
          saveGame(this.player);
          this.openDialogue(
            '萧尘宇（学长）',
            [
              '厉害！连我的百年狼武魂都压不住你的攻势，你正式通过诺丁学院魂师考核了！',
              `这是学院嘉奖的【护心丹】×1（越级吸环可提升 20% 成功率）、${expGain} 经验与 ${coinGain} 魂币。`,
              '另外听说猎魂森林深处最近有【千年鬼虎】暴动，等你修炼到 20 级再去平息异变、凝结第二魂环吧！',
            ],
            () => {
              this.showBanner(`主线推进：考核通过！经验 +${expGain}，获赠护心丹 ×1${bountyAlert}`);
            }
          );
          return;
        }
      }

      const arenaTier = ARENA_TIERS.find((t) => t.opponentId === b.beast.def.id);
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

      this.mode = 'explore';
      this.showBanner(`切磋获胜！经验 +${expGain}，魂币 +${coinGain}${arenaBonusText}${bountyAlert}`);
      saveGame(this.player);
      this.onUiUpdate();
      return;
    }

    if (b.beast.def.id === 'qiannian_guihu') {
      this.player.story.bossDefeated = true;
    }

    const droppedBone = rollSoulBoneDrop(this.player, b.beast.def);
    const boneText = droppedBone ? ` 💎掉落魂骨【${droppedBone.name}】！` : '';

    const neededRing = getNeededRingIndex(this.player);
    if (neededRing !== null) {
      // Trigger Soul Ring absorption choice!
      this.pendingDrop = buildPendingRingDrop(
        this.player,
        b.beast.def,
        b.beast.years,
        neededRing
      );
      this.battle = null;
      this.mode = 'absorb';
      if (droppedBone) {
        this.showBanner(`💎 战利品掉落魂骨【${droppedBone.name}】！`);
      }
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
        ? `${questSync.message}${boneText}`
        : `击败${b.beast.def.name}！经验 +${expGain}${firstKillTag}，魂币 +${coinGain}${bonusDropText}${
            expRes.levelsGained > 0 ? `（升至 ${this.player.level} 级！）` : ''
          }${boneText}${bountyAlert}`
    );
    saveGame(this.player);
    this.onUiUpdate();
  }

  private handleBattleDefeat(): void {
    const isHuman = Boolean(this.battle?.beast.def.isHuman);
    sfx.playFail();
    this.battle = null;
    this.mode = 'explore';
    this.player.hp = this.player.maxHp;
    this.player.mp = this.player.maxMp;
    if (isHuman) {
      this.showBanner('切磋惜败！你在演武场休整后恢复了状态，可整备后再战。');
    } else {
      this.player.mapId = 'village';
      this.player.tileX = 11;
      this.player.tileY = 9;
      this.player.facing = 'down';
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
      this.pendingDrop = null;
      this.mode = 'explore';
      this.showBanner(
        questSync.advanced && questSync.message ? questSync.message : res.message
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
    onAction?: () => void
  ): void {
    this.dialogue = { speaker, lines, onClose, actionLabel, onAction };
    this.mode = 'dialogue';
    this.heldKeys.clear();
    this.dpadDir = null;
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
    ctx.imageSmoothingEnabled = false;
    if (this.mode === 'battle' && this.battle) {
      this.renderBattleScene(ctx, this.battle);
      return;
    }
    this.renderOverworld(ctx);
  }

  private renderOverworld(ctx: CanvasRenderingContext2D): void {
    const map: GameMapDef = MAPS[this.player.mapId];
    const frame = Math.floor(this.animTime * 2.5);

    const mapPxW = map.width * TILE_SIZE;
    const mapPxH = map.height * TILE_SIZE;
    const camX = Math.max(
      0,
      Math.min(
        mapPxW - VIEWPORT_W,
        Math.floor(this.player.tileX * TILE_SIZE + 8 - VIEWPORT_W / 2)
      )
    );
    const camY = Math.max(
      0,
      Math.min(
        mapPxH - VIEWPORT_H,
        Math.floor(this.player.tileY * TILE_SIZE + 8 - VIEWPORT_H / 2)
      )
    );

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

    // Draw visible tiles
    const startCol = Math.max(0, Math.floor(camX / TILE_SIZE));
    const endCol = Math.min(map.width - 1, Math.ceil((camX + VIEWPORT_W) / TILE_SIZE));
    const startRow = Math.max(0, Math.floor(camY / TILE_SIZE));
    const endRow = Math.min(map.height - 1, Math.ceil((camY + VIEWPORT_H) / TILE_SIZE));

    for (let y = startRow; y <= endRow; y++) {
      for (let x = startCol; x <= endCol; x++) {
        let tile = map.tiles[y][x];
        if (tile === 'chest_closed' || tile === 'herb_glow') {
          const obj = map.interactables.find((o) => o.x === x && o.y === y);
          if (obj && this.player.openedChests.includes(obj.id)) {
            tile = tile === 'chest_closed' ? 'chest_open' : 'grass';
          }
        }
        const tileCanvas = getTileCanvas(tile, frame);
        ctx.drawImage(
          tileCanvas,
          Math.floor(x * TILE_SIZE - camX),
          Math.floor(y * TILE_SIZE - camY)
        );
      }
    }

    // Draw NPCs
    for (const npc of map.npcs) {
      const sx = Math.floor(npc.x * TILE_SIZE - camX);
      const sy = Math.floor(npc.y * TILE_SIZE - camY);
      const sprite = getCharacterSprite(npc.spriteId, 'down', 0);
      ctx.drawImage(sprite, sx, sy);

      // Quest indicator above active Main Quest NPC
      if (isNpcQuestTarget(this.player, npc.id)) {
        const bob = Math.round(Math.sin(this.animTime * 5) * 2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(sx + 6, sy - 9 + bob, 4, 5);
        ctx.fillRect(sx + 6, sy - 3 + bob, 4, 2);
      }
    }

    // Draw Roaming Soul Beasts
    for (const rb of this.roamingBeasts[this.player.mapId]) {
      if (rb.respawnTimer > 0) continue;
      const sx = Math.floor(rb.x * TILE_SIZE - camX);
      const sy = Math.floor(rb.y * TILE_SIZE - camY);

      // Ring color aura dot underneath
      ctx.fillStyle = getRingHexColor(rb.color);
      ctx.globalAlpha = rb.isBoss ? 0.55 : 0.35;
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 13, rb.isBoss ? 8 : 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      const def = getSoulBeastById(rb.beastId);
      const sprite = getBattleOpponentSprite(def.spriteId, def.isHuman);
      const bobY = Math.round(Math.sin(this.animTime * 4 + rb.homeX) * 1);
      ctx.drawImage(sprite, sx, sy + bobY);

      // Small ring color indicator above beast
      ctx.fillStyle = getRingHexColor(rb.color);
      ctx.fillRect(sx + 6, sy - 4, 4, 2);
    }

    // Draw Player
    const px = Math.floor(this.player.tileX * TILE_SIZE - camX);
    const py = Math.floor(this.player.tileY * TILE_SIZE - camY);
    const playerSprite = getCharacterSprite(
      'player',
      this.player.facing,
      this.stepFrame,
      this.player.avatarId
    );
    ctx.drawImage(playerSprite, px, py);

    // Subtle zone label in top-left of canvas
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(6, 6, 118, 16);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.strokeRect(6.5, 6.5, 117, 15);
    ctx.fillStyle = '#fef08a';
    ctx.font = '10px monospace';
    ctx.fillText(map.name, 11, 17);
  }

  private renderBattleScene(ctx: CanvasRenderingContext2D, b: BattleState): void {
    const shakeX =
      b.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
    const shakeY =
      b.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Forest battle sky & backdrop
    const isDeep = b.beast.def.zone === 'forest_deep';
    ctx.fillStyle = isDeep ? '#161329' : '#132a24';
    ctx.fillRect(0, 0, VIEWPORT_W, 130);

    // Distant silhouette trees
    ctx.fillStyle = isDeep ? '#231e42' : '#1d4034';
    for (let x = 0; x < VIEWPORT_W; x += 28) {
      ctx.fillRect(x, 45 + (x % 3) * 8, 22, 90);
      ctx.fillRect(x + 4, 30 + (x % 2) * 10, 14, 20);
    }

    // Ground
    ctx.fillStyle = isDeep ? '#2e294e' : '#285238';
    ctx.fillRect(0, 130, VIEWPORT_W, 110);
    ctx.fillStyle = isDeep ? '#3d3766' : '#336646';
    ctx.fillRect(0, 130, VIEWPORT_W, 8);

    // Battle platforms
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(84, 156, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(234, 138, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting Soul Rings behind Player!
    const playerX = Math.floor(84 + b.playerLunge);
    const soul = getMartialSoulById(this.player.martialSoulId);
    const hasPossess = b.playerStatuses.some((s) => s.type === 'possess');
    const hasGuard = b.playerStatuses.some((s) => s.type === 'guard');
    if (hasPossess && soul) {
      ctx.strokeStyle = soul.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55 + Math.sin(this.animTime * 8) * 0.25;
      ctx.beginPath();
      ctx.ellipse(playerX, 126, 28, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (hasGuard) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(playerX, 128, 24, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Martial Soul manifestation behind/beside player
    if (this.player.awakened && this.player.martialSoulId) {
      drawMartialSoulManifest(
        ctx,
        this.player.martialSoulId,
        playerX - 28,
        104,
        this.animTime,
        hasPossess
      );
    }

    this.player.rings.forEach((ring, idx) => {
      const orbitY = 132 - idx * 11 + Math.sin(this.animTime * 4 + idx) * 2;
      const isFlashing = b.activeRingFlash === ring.color && b.activeRingTimer > 0;
      ctx.strokeStyle = getRingHexColor(ring.color);
      ctx.lineWidth = isFlashing ? 4 : 2;
      ctx.globalAlpha = isFlashing ? 1 : 0.85;
      ctx.beginPath();
      ctx.ellipse(playerX, orbitY, isFlashing ? 34 : 26, isFlashing ? 10 : 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // Dedicated 32x32 Player Battle Model (scaled 1.5x = 48x48)
    if (b.playerFlashTimer === 0 || Math.floor(b.playerFlashTimer * 25) % 2 === 0) {
      const pSprite = getBattleCharacterCanvas(this.player.avatarId);
      const bob = Math.round(Math.sin(this.animTime * 2.5) * 1);
      ctx.drawImage(pSprite, playerX - 24, 108 + bob, 48, 48);
    }

    // Enemy orbiting rings (for human Soul Masters) or ground aura (for beasts)
    const enemyX = Math.floor(234 - b.enemyLunge);
    if (b.beast.def.isHuman && b.beast.def.fixedRings) {
      b.beast.def.fixedRings.forEach((ringColor, idx) => {
        const orbitY = 126 - idx * 11 + Math.sin(this.animTime * 4 + idx) * 2;
        ctx.strokeStyle = getRingHexColor(ringColor);
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(enemyX, orbitY, 26, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
    } else {
      ctx.strokeStyle = getRingHexColor(b.beast.color);
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(enemyX, 136, 34, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Enemy sprite (48x48 for human Soul Master, 52x52 for boss, 42x42 for normal beast)
    const beastSize = b.beast.def.isHuman ? 48 : b.beast.def.isBoss ? 52 : 42;
    const beastBob = b.beast.def.isHuman
      ? Math.round(Math.sin(this.animTime * 2.5 + 1) * 1)
      : Math.round(Math.sin(this.animTime * 3.5) * 2);
    if (b.enemyFlashTimer === 0 || Math.floor(b.enemyFlashTimer * 25) % 2 === 0) {
      const eSprite = getBattleOpponentSprite(
        b.beast.def.spriteId,
        b.beast.def.isHuman
      );
      ctx.drawImage(
        eSprite,
        Math.floor(enemyX - beastSize / 2),
        Math.floor((b.beast.def.isHuman ? 148 : 132) - beastSize + beastBob),
        beastSize,
        beastSize
      );
    }

    // Enemy heavy attack telegraph banner
    if (isEnemyTelegraphingHeavy(b) && b.turn === 'player') {
      const warnPulse = 0.75 + Math.sin(this.animTime * 8) * 0.25;
      ctx.fillStyle = `rgba(220, 38, 38, ${warnPulse * 0.85})`;
      ctx.fillRect(154, 52, 156, 15);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('⚠ 敌方蓄力重击！建议防御', 162, 63);
    }

    // Particles
    for (const p of b.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    // Top-right Enemy HUD box on battle canvas
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(154, 10, 156, 38);
    ctx.strokeStyle = getRingHexColor(b.beast.color);
    ctx.lineWidth = 1;
    ctx.strokeRect(154.5, 10.5, 155, 37);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '10px sans-serif';
    ctx.fillText(
      `${b.beast.def.name} Lv.${b.beast.level}`,
      160,
      23
    );
    ctx.fillStyle = getRingHexColor(b.beast.color);
    ctx.fillText(
      b.beast.def.isHuman
        ? b.beast.def.martialSoulName ?? '魂师'
        : `${b.beast.years}年`,
      264,
      23
    );

    // Enemy HP bar
    const hpRatio = Math.max(0, b.beast.hp / b.beast.maxHp);
    ctx.fillStyle = '#334155';
    ctx.fillRect(160, 29, 144, 6);
    ctx.fillStyle = hpRatio > 0.4 ? '#22c55e' : hpRatio > 0.2 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(160, 29, Math.round(144 * hpRatio), 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '9px monospace';
    ctx.fillText(`HP ${b.beast.hp}/${b.beast.maxHp}`, 160, 44);

    // Top-left Player status mini box
    const title = getTitleByLevel(this.player.level, this.player.rings.length);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(10, 10, 134, 34);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
    ctx.strokeRect(10.5, 10.5, 133, 33);
    ctx.fillStyle = '#fef08a';
    ctx.font = '10px sans-serif';
    ctx.fillText(`${this.player.name} · ${title}`, 16, 22);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '9px monospace';
    ctx.fillText(`HP ${this.player.hp}/${this.player.maxHp}  MP ${this.player.mp}/${this.player.maxMp}`, 16, 36);

    // Floating damage/heal texts
    ctx.font = 'bold 11px sans-serif';
    for (const ft of b.floatingTexts) {
      ctx.fillStyle = '#000000';
      ctx.fillText(ft.text, Math.floor(ft.x) + 1, Math.floor(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    }

    ctx.restore();
  }
}
