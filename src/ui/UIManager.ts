import { sfx } from '../audio/sfx';
import {
  COMPANIONS,
  getCompanionById,
  getConfiguredPartyIds,
  resolveActiveFusionSkill,
} from '../data/companions';
import { DOMAINS, getDomainById } from '../data/domains';
import { getRaidDungeonById, isRaidUnlocked, RAID_DUNGEONS } from '../data/dungeons';
import {
  getGodTrialStagesByPath,
  HELL_ROAD_STAGES,
  isGodTrialUnlocked,
  isHellRoadUnlocked,
} from '../data/endgame';
import { DISPATCH_ROUTES } from '../data/dispatch';
import {
  GEAR_DEFS,
  GEAR_SETS,
  getActiveGearSetSummary,
  getEnhanceRate,
  getGearEffectiveStats,
  getGearSetDef,
  getGearSlotLabel,
} from '../data/equipment';
import {
  getActiveRogueSynergies,
  getPactRewardMult,
  getRogueBlessingById,
  getRogueRelicById,
  ROGUE_PACTS,
} from '../data/roguelike';
import { HIDDEN_WEAPONS, getHiddenWeaponById } from '../data/hiddenWeapons';
import { ITEMS, getItemById } from '../data/items';
import { MAPS } from '../data/maps';
import { getMartialSoulById, getSoulEvolutionDef } from '../data/martialSouls';
import { getPetDefById } from '../data/pets';
import { BOUNTY_QUESTS, MAIN_QUEST_ORDER, MAIN_QUESTS } from '../data/quests';
import { ARENA_TIERS, getSoulBeastById, SOUL_BEASTS } from '../data/soulBeasts';
import {
  getSoulBoneById,
  getSoulBoneSlotLabel,
  SOUL_BONES,
} from '../data/soulBones';
import { TOURNAMENT_MATCHES } from '../data/tournament';
import { getTowerFloor } from '../data/tower';
import { GameEngine, VIEWPORT_H, VIEWPORT_W } from '../engine/GameEngine';
import {
  FACTIONS,
  getFactionById,
  getFactionChapters,
  getSideChapters,
  getStoryChapterById,
  isStoryChapterUnlocked,
} from '../data/storylines';
import { getActiveMountDef, MOUNTS } from '../data/mounts';
import {
  getAvatarPortraitUrl,
  getBeastSpriteUrl,
  getCompanionPortraitUrl,
  getNpcPortraitUrl,
} from '../graphics/assets';
import {
  AVATAR_LIST,
  drawAvatarPreview,
  getAvatarDef,
  getBattleHumanOpponentCanvas,
} from '../graphics/sprites';
import {
  canUseFusionSkill,
  getFocusedEnemy,
  getRaidEscortReduction,
  isEnemyTelegraphingHeavy,
  isRaidSoloPressureActive,
} from '../systems/battle';
import {
  calcAbsorptionRate,
  getActiveMartialSoulId,
  getActiveRings,
  getEquippedBoneTotals,
  getMentalBonuses,
  getRingColorLabel,
  getRingHexColor,
  getRingLimit,
  getTitleByLevel,
  isAtBottleneck,
} from '../systems/progression';
import {
  countClaimableBounties,
  getBountyProgress,
  getCurrentQuest,
  getQuestProgressSummary,
} from '../systems/quest';
import {
  exportSaveCode,
  getAutoSaveMeta,
  hasAnySaveSlot,
  listSaveSlots,
  SaveSlotId,
} from '../systems/save';
import { evaluateRingLinkage, getSoulLinkProfile } from '../systems/soulLinkage';
import { AllocatedStats, AvatarId, GearSlot, GodhoodPath, MapId, SoulBoneSlot } from '../types';

export class UIManager {
  private root: HTMLElement;
  private engine: GameEngine;
  public canvas!: HTMLCanvasElement;
  private overlayEl!: HTMLElement;
  private hudEl!: HTMLElement;
  private bannerEl!: HTMLElement;
  private battleSubmenu: 'root' | 'skills' | 'items' = 'root';
  private useHeartPillChecked = false;
  private selectedAvatar: AvatarId = 'swordsman';
  private charTab: 'stats' | 'bones' | 'domains' | 'rings' = 'stats';
  private petsForgeTab: 'pets' | 'mounts' | 'forge' | 'weapons' | 'dispatch' = 'pets';
  private partyRoleFilter: 'all' | '强攻系' | '敏攻系' | '控制系' | '辅助系' = 'all';
  private selectedFactionView: 'shrek' | 'spirit_hall' | 'haotian' = 'shrek';
  private lockedAffixByGear: Record<string, number> = {};
  private targetSetId: 'set_swift' | 'set_breaker' | 'set_venom' = 'set_swift';
  private targetSlot: GearSlot = 'weapon';
  private arenaTab: 'ladder' | 'tournament' = 'ladder';
  private questTab: 'story' | 'faction' | 'bounty' | 'bestiary' = 'story';
  private towerTab: 'tower' | 'raid' | 'rogue' | 'hell' | 'god' = 'tower';
  private godPath: GodhoodPath = 'sea_god';
  private shopQty: 1 | 5 | 10 = 1;
  private lastMode = '';

  constructor(root: HTMLElement, engine: GameEngine) {
    this.root = root;
    this.engine = engine;
    this.buildShell();
  }

  private buildShell(): void {
    this.root.innerHTML = `
      <div class="game-layout">
        <div class="cabinet-left">
          <div class="top-bar">
            <div class="brand">
              <span class="brand-badge">斗罗魂师录</span>
              <span class="brand-sub">20.0 · 坐骑剧情</span>
            </div>
            <div class="top-actions">
              <button id="btn-char-top" class="btn-mini">👤 角色</button>
              <button id="btn-party-top" class="btn-mini">👥 小队</button>
              <button id="btn-pf-top" class="btn-mini">🐾 魂灵</button>
              <button id="btn-map-top" class="btn-mini">🗺 舆图</button>
              <button id="btn-tower-top" class="btn-mini">🗼 试炼塔</button>
              <button id="btn-quests-top" class="btn-mini">📜 任务</button>
              <button id="btn-mute" class="btn-mini">🔊</button>
              <button id="btn-save-io" class="btn-mini">💾 存档</button>
              <button id="btn-reset" class="btn-mini danger">↺</button>
            </div>
          </div>

          <div class="viewport-wrap">
            <canvas id="game-canvas" width="${VIEWPORT_W}" height="${VIEWPORT_H}"></canvas>
            <div id="toast-banner" class="toast-banner hidden"></div>
            <div id="modal-overlay" class="modal-overlay hidden"></div>
          </div>

          <div class="controls-bar">
            <div class="controls-hint">
              <span><kbd>WASD</kbd> / <kbd>点击地图</kbd> 自动寻路</span>
              <span><kbd>E</kbd> / <kbd>空格</kbd> 对话·采草·开箱</span>
              <span>残血魂兽可收服为魂灵战宠</span>
            </div>
            <div class="touch-pad">
              <div class="dpad-grid">
                <span></span>
                <button class="pad-btn" data-dir="up">▲</button>
                <span></span>
                <button class="pad-btn" data-dir="left">◀</button>
                <button class="pad-btn" data-dir="down">▼</button>
                <button class="pad-btn" data-dir="right">▶</button>
              </div>
              <button id="btn-interact" class="btn-interact">互动 / 确认</button>
            </div>
          </div>
        </div>

        <aside id="side-hud" class="side-hud"></aside>
      </div>
    `;

    this.canvas = this.root.querySelector('#game-canvas')!;
    this.overlayEl = this.root.querySelector('#modal-overlay')!;
    this.hudEl = this.root.querySelector('#side-hud')!;
    this.bannerEl = this.root.querySelector('#toast-banner')!;

    this.bindStaticEvents();
    this.renderAll();
  }

  private bindStaticEvents(): void {
    this.canvas.addEventListener('click', (e) => {
      if (this.engine.mode !== 'explore' && this.engine.mode !== 'battle') return;
      const rect = this.canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * VIEWPORT_W;
      const cy = ((e.clientY - rect.top) / rect.height) * VIEWPORT_H;
      this.engine.handleCanvasClick(cx, cy);
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * VIEWPORT_W;
      const cy = ((e.clientY - rect.top) / rect.height) * VIEWPORT_H;
      this.canvas.style.cursor = this.engine.handleCanvasMove(cx, cy);
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.engine.clearCanvasHover();
      this.canvas.style.cursor = 'default';
    });

    this.root.querySelector('#btn-char-top')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openCharacterPanel();
      else if (this.engine.mode === 'character') this.engine.closeModalToExplore();
    });

    this.root.querySelector('#btn-party-top')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openPartyModal();
      else if (this.engine.mode === 'party') this.engine.closeModalToExplore();
    });

    this.root.querySelector('#btn-pf-top')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openPetsForgeModal();
      else if (this.engine.mode === 'pets_forge') this.engine.closeModalToExplore();
    });

    this.root.querySelector('#btn-map-top')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openWorldMapModal();
      else if (this.engine.mode === 'world_map') this.engine.closeModalToExplore();
    });

    this.root.querySelector('#btn-tower-top')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openTowerModal();
      else if (this.engine.mode === 'tower') this.engine.closeModalToExplore();
    });

    this.root.querySelector('#btn-quests-top')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openQuestBoard();
      else if (this.engine.mode === 'quests') this.engine.closeModalToExplore();
    });

    const muteBtn = this.root.querySelector('#btn-mute') as HTMLButtonElement;
    muteBtn.addEventListener('click', () => {
      sfx.setMuted(!sfx.muted);
      muteBtn.textContent = sfx.muted ? '🔇' : '🔊';
    });

    const resetBtn = this.root.querySelector('#btn-reset') as HTMLButtonElement;
    resetBtn.addEventListener('click', () => {
      if (window.confirm('确定要清空当前进度并重新开始独立魂师之旅吗？')) {
        this.engine.startNewGame(this.engine.player.name, this.selectedAvatar);
        this.engine.mode = 'title';
        this.renderAll();
      }
    });

    const unlockOnce = () => {
      sfx.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce);

    const saveIoBtn = this.root.querySelector('#btn-save-io') as HTMLButtonElement;
    saveIoBtn.addEventListener('click', () => {
      if (this.engine.mode === 'saves') {
        this.engine.closeSaveModal();
      } else if (this.engine.mode === 'explore' || this.engine.mode === 'title') {
        this.engine.openSaveModal(this.engine.mode);
      } else {
        this.engine.showBanner('请先结束当前界面再管理存档。');
      }
    });

    this.root.querySelectorAll('.pad-btn').forEach((btn) => {
      const dir = (btn as HTMLElement).dataset.dir as 'up' | 'down' | 'left' | 'right';
      const start = (e: Event) => {
        e.preventDefault();
        this.engine.setDpad(dir);
      };
      const stop = () => this.engine.setDpad(null);
      btn.addEventListener('mousedown', start);
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('mouseup', stop);
      btn.addEventListener('mouseleave', stop);
      btn.addEventListener('touchend', stop);
    });

    this.root.querySelector('#btn-interact')?.addEventListener('click', () => {
      this.engine.handleActionKey();
    });
  }

  public updatePreviews(time: number): void {
    const charCanvas = this.overlayEl.querySelector('#char-preview-canvas') as HTMLCanvasElement | null;
    if (charCanvas) {
      drawAvatarPreview(
        charCanvas,
        this.engine.player.avatarId,
        this.engine.player.awakened ? getActiveMartialSoulId(this.engine.player) : null,
        getActiveRings(this.engine.player),
        time
      );
    }

    this.overlayEl.querySelectorAll('.avatar-thumb-canvas').forEach((el) => {
      const c = el as HTMLCanvasElement;
      const avId = c.dataset.avatar as AvatarId;
      drawAvatarPreview(c, avId, null, [], time);
    });
  }

  public updateToast(): void {
    const hideForCutIn = this.engine.mode === 'battle' && Boolean(this.engine.battle?.cutIn);
    if (this.engine.bannerTimer > 0 && this.engine.bannerText && !hideForCutIn) {
      this.bannerEl.textContent = this.engine.bannerText;
      this.bannerEl.classList.remove('hidden');
      this.bannerEl.classList.toggle('in-battle', this.engine.mode === 'battle');
    } else {
      this.bannerEl.classList.add('hidden');
    }
  }

  public renderAll(): void {
    if (this.engine.mode !== this.lastMode) {
      this.battleSubmenu = 'root';
      this.useHeartPillChecked = false;
      this.lastMode = this.engine.mode;
    }
    this.renderHud();
    this.renderOverlay();
  }

  private renderHud(): void {
    const p = this.engine.player;
    const activeSoulId = getActiveMartialSoulId(p);
    const activeRings = getActiveRings(p);
    const soul = getMartialSoulById(activeSoulId);
    const twinSoul = getMartialSoulById(
      p.activeSoulSlot === 2 ? p.martialSoulId : p.secondarySoulId
    );
    const linkProfile = getSoulLinkProfile(activeSoulId);
    const title = p.awakened
      ? getTitleByLevel(p.level, p.rings.length, p.douluoTitle)
      : '未觉醒';
    const bottleneck = isAtBottleneck(p);
    const hpPct = Math.round((p.hp / Math.max(1, p.maxHp)) * 100);
    const mpPct = Math.round((p.mp / Math.max(1, p.maxMp)) * 100);
    const expPct = bottleneck
      ? 100
      : Math.min(100, Math.round((p.exp / Math.max(1, p.expToNext)) * 100));

    const ringOrbsHtml = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map((num) => {
        const ring = activeRings[num - 1];
        if (!ring) {
          return `<div class="ring-pip empty" title="第${num}环（${num * 10}级解锁，上限约${getRingLimit(num as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9)}年）">${num}</div>`;
        }
        const hex = getRingHexColor(ring.color);
        return `<div class="ring-pip filled" style="border-color:${hex}; box-shadow:0 0 6px ${hex}; color:${hex}" title="第${num}环·${ring.skill.name} (${ring.years}年)">${num}</div>`;
      })
      .join('');

    const activePet = p.activePetUid
      ? p.pets.find((pet) => pet.uid === p.activePetUid)
      : undefined;
    const deployedNames = (p.partyCompanionIds ?? [])
      .map((id) => getCompanionById(id)?.name)
      .filter(Boolean);
    const activeFusion = resolveActiveFusionSkill(p);
    const squadLine = p.partyEnabled
      ? `👥 小队同行：${deployedNames.join(' · ')}${activeFusion ? ` · ★${activeFusion.def.name}` : ''}`
      : '✦ 单人独行（打Boss可临时召援 · 点此切小队）';

    const bagQuickIds = ['hp_potion', 'mp_potion', 'exp_pill', 'god_exp_pill', 'mental_pill', 'heart_pill', 'soul_seal'];
    const bagHtml = bagQuickIds
      .map((id) => {
        const item = getItemById(id);
        if (!item) return '';
        const count = p.items[item.id] ?? 0;
        const canUseInExplore =
          this.engine.mode === 'explore' &&
          count > 0 &&
          (item.id === 'hp_potion' ||
            item.id === 'exp_pill' ||
            item.id === 'god_exp_pill' ||
            item.id === 'mental_pill');
        return `
          <div class="bag-row">
            <div><span class="bag-name">${item.name}</span><span class="bag-count">×${count}</span></div>
            ${
              canUseInExplore
                ? `<button class="btn-use-item" data-item="${item.id}">用</button>`
                : `<span class="bag-tag">${item.category === 'forge' ? '锻造' : item.category === 'absorb' ? '吸环' : '战斗'}</span>`
            }
          </div>
        `;
      })
      .join('');

    const quest = getCurrentQuest(p);
    const questSummary = getQuestProgressSummary(p);
    const claimableCount = countClaimableBounties(p);

    const questsTopBtn = this.root.querySelector('#btn-quests-top') as HTMLButtonElement | null;
    if (questsTopBtn) {
      questsTopBtn.innerHTML =
        claimableCount > 0
          ? `📜 任务 <span class="badge-dot">${claimableCount}</span>`
          : '📜 任务';
    }
    const charTopBtn = this.root.querySelector('#btn-char-top') as HTMLButtonElement | null;
    if (charTopBtn) {
      charTopBtn.innerHTML =
        p.unspentStatPoints > 0
          ? `👤 角色 <span class="badge-dot">${p.unspentStatPoints}</span>`
          : '👤 角色';
    }

    this.hudEl.innerHTML = `
      <div class="hud-card quest-card">
        <div class="quest-head">
          <span class="quest-chapter">${quest.chapter}</span>
          <span class="quest-title">📜 ${quest.title}</span>
          <div class="quest-btns">
            <button id="btn-nav-quest" class="btn-quest-open" title="自动传送并寻路到当前主线目标">🧭 寻路</button>
            <button id="btn-open-quests" class="btn-quest-open">
              悬赏${claimableCount > 0 ? `<span class="badge-dot">${claimableCount}</span>` : ''}
            </button>
          </div>
        </div>
        <div class="quest-obj">${quest.objective}</div>
        <div class="quest-meta">
          <span class="quest-progress">${questSummary}</span>
        </div>
      </div>

      <div class="hud-card">
        <div class="hud-header">
          <div class="hud-hero-left">
            <div class="hud-hero-frame">
              <img class="hud-hero-portrait" src="${getAvatarPortraitUrl(p.avatarId)}" alt="${this.escapeHtml(p.name)}" />
            </div>
            <div>
              <div class="player-name">${this.escapeHtml(p.name)}</div>
              <div class="player-rank">${title} · Lv.${p.level} ${
                p.unspentStatPoints > 0
                  ? `<button id="btn-hud-alloc" class="btn-mini-gold">+${p.unspentStatPoints}属性点</button>`
                  : ''
              }</div>
            </div>
          </div>
          <div class="coins-pill"><span class="coin-dot">币</span> ${p.coins}</div>
        </div>

        ${
          bottleneck
            ? `<div class="bottleneck-alert">⚠ 已达 ${p.level} 级瓶颈！击杀魂兽吸收第 ${p.rings.length + 1} 魂环即可突破！</div>`
            : ''
        }

        <div class="bar-group">
          <div class="bar-label"><span>生命 HP</span><span>${p.hp}/${p.maxHp}</span></div>
          <div class="bar-track"><div class="bar-fill hp" style="width:${hpPct}%"></div></div>
        </div>
        <div class="bar-group">
          <div class="bar-label"><span>魂力 MP</span><span>${p.mp}/${p.maxMp}</span></div>
          <div class="bar-track"><div class="bar-fill mp" style="width:${mpPct}%"></div></div>
        </div>
        <div class="bar-group">
          <div class="bar-label"><span>修炼 EXP</span><span>${bottleneck ? '瓶颈' : `${p.exp}/${p.expToNext}`}</span></div>
          <div class="bar-track"><div class="bar-fill exp" style="width:${expPct}%"></div></div>
        </div>

        ${(() => {
          const m = getMentalBonuses(p);
          return `<div class="stats-grid five">
            <div>攻 ${p.baseAtk}</div>
            <div>防 ${p.baseDef}</div>
            <div>速 ${p.baseSpd}</div>
            <div>暴 ${Math.round(p.critRate * 100)}%</div>
            <div class="stat-mental" title="精神境界：${m.realm.name} | 吸环上限×${m.ringLimitMult.toFixed(2)} | 魂技威力+${Math.round((m.skillPowerMult - 1) * 100)}%">神 ${m.mentalPower}</div>
          </div>`;
        })()}
      </div>

      <div class="hud-card">
        <div class="card-title-row">
          <span class="card-title">武魂 · 1~9魂环${p.secondarySoulId ? `（${p.activeSoulSlot === 2 ? '副' : '主'}）` : ''}</span>
          ${
            p.secondarySoulId
              ? `<button id="btn-hud-switch-soul" class="twin-switch-btn" title="切换第一/第二武魂及独立魂环">⇄ 切${p.activeSoulSlot === 2 ? '主' : '副'}魂</button>`
              : twinSoul
                ? `<span class="twin-badge">★ 双生武魂</span>`
                : ''
          }
        </div>
        ${
          soul
            ? `
          <div class="soul-badge-row">
            <span class="soul-dot" style="background:${soul.color}"></span>
            <strong>${soul.name}</strong>${twinSoul ? ` <span class="muted-tiny">/ ${twinSoul.name}</span>` : ''}
            <span class="tag">${soul.soulType}</span>
          </div>
          <div class="ring-pips-row">${ringOrbsHtml}</div>
          <div class="soul-meta">${
            activeRings.length > 0
              ? activeRings
                  .slice(-4)
                  .map((r) => {
                    const ev = evaluateRingLinkage(activeSoulId, null, r.skill, r.beastId);
                    const tag = ev.tier === 'deep' ? '★' : ev.tier === 'affinity' ? '✦' : '◆';
                    return `${tag}${ev.transformedName}`;
                  })
                  .join(' · ')
              : '尚未吸收魂环'
          }</div>
          ${
            linkProfile
              ? `<div class="soul-linkage-box"><strong>联动·${linkProfile.resonanceTitle}</strong>：${linkProfile.passiveSummary}</div>`
              : ''
          }
        `
            : `<div class="soul-empty">尚未觉醒！点右上角【🧭 寻路】去找素云涛觉醒武魂。</div>`
        }
      </div>

      <div class="hud-card">
        <div class="card-title-row">
          <span class="card-title">小队 · 随行魂灵 & 行囊</span>
          <span class="soul-meta">${
            activePet ? `${activePet.name}(Lv.${activePet.level})` : '无战宠'
          }</span>
        </div>
        <div class="hud-squad-strip" id="hud-squad-open" title="点击打开小队编队与武魂融合技">${squadLine}</div>
        ${(() => {
          const am = getActiveMountDef(p);
          const fDef = getFactionById(p.faction);
          const mBtn =
            (p.ownedMounts?.length ?? 0) > 0
              ? `<button id="btn-hud-mount" class="hud-mount-pill ${p.ridingMount ? 'riding' : ''}">${p.ridingMount ? '🐎 下马' : '🐎 上马'}[M]${am ? ` · ${am.name.split('·')[0]}` : ''}</button>`
              : '';
          const fBadge = fDef
            ? `<span class="hud-faction-pill" style="border-color:${fDef.accentColor};color:${fDef.accentColor}">${fDef.name}</span>`
            : '';
          return mBtn || fBadge ? `<div class="hud-mini-meta">${fBadge}${mBtn}</div>` : '';
        })()}
        <div class="bag-grid">${bagHtml}</div>
      </div>
    `;

    this.hudEl.querySelector('#hud-squad-open')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openPartyModal();
      else if (this.engine.mode === 'party') this.engine.closeModalToExplore();
    });
    this.hudEl.querySelector('#btn-hud-mount')?.addEventListener('click', () => {
      this.engine.toggleRideMount();
    });

    this.hudEl.querySelector('#btn-nav-quest')?.addEventListener('click', () => {
      this.engine.autoNavigateToQuest();
    });
    this.hudEl.querySelector('#btn-open-quests')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') this.engine.openQuestBoard();
      else if (this.engine.mode === 'quests') this.engine.closeModalToExplore();
    });
    this.hudEl.querySelector('#btn-hud-alloc')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') {
        this.charTab = 'stats';
        this.engine.openCharacterPanel();
      }
    });
    this.hudEl.querySelector('#btn-hud-switch-soul')?.addEventListener('click', () => {
      this.engine.switchActiveSoulSlot();
    });
    this.hudEl.querySelectorAll('.btn-use-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.useFieldItem((btn as HTMLElement).dataset.item!);
      });
    });
  }

  private renderOverlay(): void {
    const mode = this.engine.mode;
    if (mode === 'explore') {
      this.overlayEl.classList.add('hidden');
      this.overlayEl.classList.remove('battle-dock');
      this.overlayEl.innerHTML = '';
      return;
    }

    this.overlayEl.classList.remove('hidden');

    if (mode === 'title') {
      this.overlayEl.classList.remove('battle-dock');
      const hasSave = this.engine.hasSavedGame();
      const avatarCards = AVATAR_LIST.map(
        (av) => `
          <button type="button" class="avatar-pick ${
            this.selectedAvatar === av.id ? 'selected' : ''
          }" data-avatar="${av.id}">
            <div class="avatar-portrait-frame">
              <img class="avatar-portrait-img" src="${getAvatarPortraitUrl(av.id)}" alt="${av.name}" />
            </div>
            <div class="avatar-pick-name">${av.name}</div>
            <div class="avatar-pick-tag">${av.tag}</div>
          </button>
        `
      ).join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card title-card wide-title">
          <div class="title-emblem">✦ 斗罗魂师录 · 天书绘卷篇 ✦</div>
          <p class="title-desc">Lv.1~99 封号飞升 · 双生武魂独立配环 · 海神岛 · 武魂真身 · 写实绘卷</p>
          <div class="avatar-grid">${avatarCards}</div>
          <div class="field-row">
            <label for="hero-name">魂师名号：</label>
            <input id="hero-name" type="text" maxlength="10" value="${this.escapeHtml(this.engine.player.name)}" />
          </div>
          <div class="modal-actions">
            ${hasSave ? `<button id="btn-continue" class="btn-primary">继续上次旅程</button>` : ''}
            ${hasSave || hasAnySaveSlot() ? `<button id="btn-title-saves" class="btn-secondary">💾 存档槽</button>` : ''}
            <button id="btn-start-new" class="${hasSave ? 'btn-secondary' : 'btn-primary'}">开启新魂师之路</button>
          </div>
        </div>
      `;

      const nameInput = this.overlayEl.querySelector('#hero-name') as HTMLInputElement;
      this.overlayEl.querySelectorAll('.avatar-pick').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedAvatar = (btn as HTMLElement).dataset.avatar as AvatarId;
          this.overlayEl.querySelectorAll('.avatar-pick').forEach((b) =>
            b.classList.toggle('selected', (b as HTMLElement).dataset.avatar === this.selectedAvatar)
          );
        });
      });
      this.overlayEl.querySelector('#btn-start-new')?.addEventListener('click', () => {
        this.engine.startNewGame(nameInput.value, this.selectedAvatar);
      });
      this.overlayEl.querySelector('#btn-continue')?.addEventListener('click', () => {
        this.engine.continueSavedGame();
      });
      this.overlayEl.querySelector('#btn-title-saves')?.addEventListener('click', () => {
        this.engine.openSaveModal('title');
      });
      this.updatePreviews(0);
      return;
    }

    if (mode === 'saves') {
      this.overlayEl.classList.remove('battle-dock');
      const fromExplore = this.engine.saveModalReturnMode === 'explore';
      const autoMeta = getAutoSaveMeta();
      const slots = listSaveSlots();
      const fmtTime = (ts: number) => {
        if (!ts) return '未记录时间';
        const d = new Date(ts);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      };
      const soulLabel = (mId: string | null, sId: string | null) => {
        const m = getMartialSoulById(mId)?.name ?? '未觉醒';
        const s = sId ? getMartialSoulById(sId)?.name : null;
        return s ? `${m} / ${s}` : m;
      };
      const mapLabel = (mapId: MapId) => MAPS[mapId]?.name ?? mapId;
      const autoHtml = autoMeta
        ? `
          <div class="save-auto-strip">
            <div class="save-auto-info">
              <span class="save-auto-tag">自动存档</span>
              <strong>${this.escapeHtml(autoMeta.name)}</strong>
              <span>Lv.${autoMeta.level} · ${this.escapeHtml(autoMeta.title)}</span>
              <span>${soulLabel(autoMeta.martialSoulId, autoMeta.secondarySoulId)} · ${mapLabel(autoMeta.mapId)}</span>
              <span class="save-time">${fmtTime(autoMeta.savedAt)}</span>
            </div>
            <button id="btn-load-autosave" class="btn-mini">读取</button>
          </div>
        `
        : `<div class="save-auto-strip empty"><span>自动存档：暂无记录</span></div>`;

      const slotsHtml = slots
        .map(({ slotId, record }) => {
          if (!record) {
            return `
              <div class="save-slot-card save-slot-empty">
                <div class="save-slot-badge">${slotId}</div>
                <div class="save-slot-body">
                  <div class="save-slot-title">存档槽 ${slotId} · 空</div>
                  <div class="save-slot-sub">可在此独立保存一套武魂流派进度</div>
                </div>
                <div class="save-slot-actions">
                  <button class="btn-mini btn-save-primary" data-save-slot="${slotId}" ${fromExplore ? '' : 'disabled'}>存入</button>
                  <button class="btn-mini" data-load-slot="${slotId}" disabled>读取</button>
                  <button class="btn-mini danger" data-del-slot="${slotId}" disabled>删除</button>
                </div>
              </div>
            `;
          }
          const m = record.meta;
          return `
            <div class="save-slot-card">
              <img class="save-slot-avatar" src="${getAvatarPortraitUrl(m.avatarId)}" alt="${this.escapeHtml(m.name)}" />
              <div class="save-slot-body">
                <div class="save-slot-title">
                  <span class="save-slot-idx">槽 ${slotId}</span>
                  <strong>${this.escapeHtml(m.name)}</strong>
                  <span class="save-lv">Lv.${m.level} · ${this.escapeHtml(m.title)}</span>
                </div>
                <div class="save-slot-sub">
                  ${soulLabel(m.martialSoulId, m.secondarySoulId)} · ${mapLabel(m.mapId)} · ${m.ringsCount}环 · 塔${m.towerFloor}层 · ${m.coins}币
                </div>
                <div class="save-time">${fmtTime(m.savedAt)}</div>
              </div>
              <div class="save-slot-actions">
                <button class="btn-mini btn-save-primary" data-save-slot="${slotId}" ${fromExplore ? '' : 'disabled'}>覆盖</button>
                <button class="btn-mini" data-load-slot="${slotId}">读取</button>
                <button class="btn-mini danger" data-del-slot="${slotId}">删除</button>
              </div>
            </div>
          `;
        })
        .join('');

      const exportCode = exportSaveCode(this.engine.player);
      this.overlayEl.innerHTML = `
        <div class="modal-card save-manager-modal">
          <div class="shop-header">
            <span>💾 存档管理 · 多槽位与备份</span>
            ${fromExplore ? `<button id="btn-quick-save" class="btn-mini btn-save-primary">⚡ 立即保存</button>` : '<span class="coins-pill">标题界面</span>'}
          </div>
          ${autoHtml}
          <div class="save-slots-list">${slotsHtml}</div>
          <div class="save-code-row">
            <input id="save-code-input" type="text" placeholder="粘贴朋友的存档码点击导入..." />
            <button id="btn-copy-save-code" class="btn-mini">📋 复制存档码</button>
            <button id="btn-import-save-code" class="btn-mini btn-save-primary">📥 导入</button>
          </div>
          <div class="modal-actions">
            <button id="btn-close-saves" class="btn-secondary">关闭 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelector('#btn-quick-save')?.addEventListener('click', () => {
        this.engine.quickManualSave();
      });
      this.overlayEl.querySelector('#btn-load-autosave')?.addEventListener('click', () => {
        this.engine.loadAutoSaveAction();
      });
      this.overlayEl.querySelectorAll('[data-save-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const slotId = Number((btn as HTMLElement).dataset.saveSlot) as SaveSlotId;
          this.engine.saveToSlotAction(slotId);
        });
      });
      this.overlayEl.querySelectorAll('[data-load-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const slotId = Number((btn as HTMLElement).dataset.loadSlot) as SaveSlotId;
          this.engine.loadFromSlotAction(slotId);
        });
      });
      this.overlayEl.querySelectorAll('[data-del-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const slotId = Number((btn as HTMLElement).dataset.delSlot) as SaveSlotId;
          this.engine.deleteSaveSlotAction(slotId);
        });
      });
      const codeInput = this.overlayEl.querySelector('#save-code-input') as HTMLInputElement | null;
      this.overlayEl.querySelector('#btn-copy-save-code')?.addEventListener('click', () => {
        if (codeInput) {
          codeInput.value = exportCode;
          codeInput.select();
        }
        if (navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText(exportCode)
            .then(() => this.engine.showBanner('存档码已复制到剪贴板！'))
            .catch(() => this.engine.showBanner('存档码已填入输入框，请按 Ctrl+C 复制。'));
        } else {
          this.engine.showBanner('存档码已填入输入框，请按 Ctrl+C 复制。');
        }
      });
      this.overlayEl.querySelector('#btn-import-save-code')?.addEventListener('click', () => {
        const val = codeInput?.value.trim() ?? '';
        if (!val) {
          this.engine.showBanner('请先在输入框中粘贴存档码。');
          return;
        }
        this.engine.importSaveCodeAction(val);
      });
      this.overlayEl.querySelector('#btn-close-saves')?.addEventListener('click', () => {
        this.engine.closeSaveModal();
      });
      return;
    }

    if (mode === 'awakening' && this.engine.pendingAwakening) {
      this.overlayEl.classList.remove('battle-dock');
      const res = this.engine.pendingAwakening;
      const s = res.soul;
      this.overlayEl.innerHTML = `
        <div class="modal-card awakening-card">
          <div class="modal-eyebrow">武魂觉醒仪式 · 20 种武魂随机共鸣</div>
          <div class="awaken-soul-name" style="color:${s.color}">【${s.name}】${
            res.secondarySoul ? ` + 【${res.secondarySoul.name}】` : ''
          }</div>
          <div class="awaken-tags">
            <span class="tag">${s.category}</span>
            <span class="tag accent">${s.soulType}</span>
            <span class="tag rarity-${s.rarity}">${s.rarity}</span>
            ${res.isTwinSoul ? `<span class="tag rarity-神话">★ 双生武魂(+10%全属性)</span>` : ''}
          </div>
          <div class="awaken-innate ${res.isFullInnate ? 'full' : ''}">
            先天魂力：<strong>${res.innateLevel} 级</strong>
            ${res.isFullInnate ? ' ★ 先天满魂力！' : ''}
            ${res.isEasterEgg ? '（废武魂的奇迹！）' : ''}
          </div>
          <p class="awaken-desc">${s.description}</p>
          <div class="awaken-skill-box">
            <strong>自带魂技·${s.innateSkill.name}</strong>：${s.innateSkill.description}
          </div>
          <div class="modal-actions">
            <button id="btn-reroll" class="btn-secondary">🎲 逆天改命·重新觉醒</button>
            <button id="btn-confirm-awaken" class="btn-primary">确认此武魂</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelector('#btn-reroll')?.addEventListener('click', () => {
        this.engine.rerollAwakening();
      });
      this.overlayEl.querySelector('#btn-confirm-awaken')?.addEventListener('click', () => {
        this.engine.confirmAwakening();
      });
      return;
    }

    if (mode === 'character') {
      this.overlayEl.classList.remove('battle-dock');
      const p = this.engine.player;
      const av = getAvatarDef(p.avatarId);
      const soul = getMartialSoulById(p.martialSoulId);
      const twin = getMartialSoulById(p.secondarySoulId);
      const linkProfile = getSoulLinkProfile(p.martialSoulId);
      const bones = getEquippedBoneTotals(p);

      const tabButtons = `
        <div class="tab-bar">
          <button class="tab-btn ${this.charTab === 'stats' ? 'active' : ''}" data-ctab="stats">属性</button>
          <button class="tab-btn ${this.charTab === 'rings' ? 'active' : ''}" data-ctab="rings">💫 魂环淬炼</button>
          <button class="tab-btn ${this.charTab === 'bones' ? 'active' : ''}" data-ctab="bones">魂骨(${p.ownedBones.length}/${SOUL_BONES.length})</button>
          <button class="tab-btn ${this.charTab === 'domains' ? 'active' : ''}" data-ctab="domains">领域(${p.unlockedDomains.length}/${DOMAINS.length})</button>
        </div>
      `;

      let rightContent = '';
      if (this.charTab === 'stats') {
        const mInfo = getMentalBonuses(p);
        const statRows: Array<{ key: keyof AllocatedStats; label: string; desc: string }> = [
          { key: 'str', label: '力量', desc: '+2 攻击, +4 生命' },
          { key: 'vit', label: '体魄', desc: '+16 生命, +1 防御' },
          { key: 'agi', label: '敏捷', desc: '+2 速度, +0.6% 暴击' },
          { key: 'spi', label: '精神', desc: '+18 精神力(扩吸环上限/概率/魂技威力), +10 魂力, +1 攻击' },
        ];
        rightContent = `
          <div class="mental-realm-card">
            <div class="mental-realm-top">
              <span>🧠 精神力：<strong style="color:${mInfo.realm.color}">${mInfo.mentalPower}</strong></span>
              <span class="mental-realm-badge" style="border-color:${mInfo.realm.color};color:${mInfo.realm.color}">【${mInfo.realm.name}】</span>
            </div>
            <div class="mental-realm-sub">
              吸环上限 <strong>+${Math.round((mInfo.ringLimitMult - 1) * 100)}%</strong> ·
              越级稳魂 <strong>+${Math.round(mInfo.absorbBonus * 100)}%</strong> ·
              魂技威力 <strong>+${Math.round((mInfo.skillPowerMult - 1) * 100)}%</strong> ·
              控场命中 <strong>+${Math.round(mInfo.statusChanceBonus * 100)}%</strong>
            </div>
          </div>
          <div class="alloc-header">
            <span>剩余可分配属性点：<strong class="safe">${p.unspentStatPoints}</strong></span>
            ${
              (p.items['stat_reset_scroll'] ?? 0) > 0
                ? `<button id="btn-reset-stats" class="btn-mini">使用洗髓丹洗点</button>`
                : ''
            }
          </div>
          <div class="alloc-list">
            ${statRows
              .map(
                (r) => `
              <div class="alloc-row">
                <div>
                  <strong>${r.label}：${p.allocStats[r.key]}</strong>
                  <div class="bone-slot-desc">${r.desc}</div>
                </div>
                <div class="alloc-btn-group">
                  <button class="btn-alloc" data-stat="${r.key}" data-amt="1" ${p.unspentStatPoints <= 0 ? 'disabled' : ''}>+1</button>
                  ${
                    p.unspentStatPoints >= 5
                      ? `<button class="btn-alloc plus5" data-stat="${r.key}" data-amt="5">+5</button>`
                      : ''
                  }
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="char-bonus-box" style="margin-top:8px;">
            ${
              linkProfile
                ? `<div class="safe">武魂联动【${linkProfile.resonanceTitle}】：${linkProfile.passiveSummary}</div>`
                : ''
            }
            <div>天材地宝永久加成：生命 +${p.permBonusHp} · 攻击 +${p.permBonusAtk}</div>
            <div>魂骨总加成：HP+${bones.hp} 攻+${bones.atk} 防+${bones.def} 速+${bones.spd}</div>
            ${bones.mpRegen > 0 ? `<div class="safe">魂骨被动：每回合回复 ${bones.mpRegen} MP</div>` : ''}
            ${bones.lifesteal > 0 ? `<div class="safe">魂骨被动：造成伤害 ${Math.round(bones.lifesteal * 100)}% 吸血</div>` : ''}
          </div>
          ${(() => {
            const evo = getSoulEvolutionDef(p.martialSoulId);
            if (!evo) return '';
            const canEvo =
              p.awakened &&
              !p.soulEvolved &&
              p.level >= 40 &&
              p.rings.length >= 4 &&
              (p.items['ring_crystal'] ?? 0) >= 2 &&
              p.coins >= 500;
            return `
              <div class="evo-soul-card ${p.soulEvolved ? 'evolved' : ''}" style="border-color:${p.soulEvolved ? evo.accentColor : 'rgba(148,163,184,0.3)'}">
                <div class="evo-soul-head">
                  <span style="color:${evo.accentColor};font-weight:700;">${p.soulEvolved ? `✦ 已进化：${evo.evolvedName}` : `血脉进化 → ${evo.evolvedName}`}</span>
                  <span class="evo-tag">${evo.passiveTitle}</span>
                </div>
                <div class="evo-soul-desc">${evo.passiveDesc}</div>
                ${
                  p.soulEvolved
                    ? ''
                    : `<button id="btn-evolve-soul" class="btn-evo-soul" ${canEvo ? '' : 'disabled'}>✦ 血脉二次觉醒进化（Lv.40+·4环·2灵晶+500币）</button>`
                }
              </div>
            `;
          })()}
        `;
      } else if (this.charTab === 'bones') {
        const slots: SoulBoneSlot[] = ['torso', 'arm', 'leg', 'external'];
        const slotHtml = slots
          .map((slot) => {
            const bone = getSoulBoneById(p.equippedBones[slot]);
            return `
              <div class="bone-slot ${bone ? 'filled' : ''}">
                <div class="bone-slot-label">${getSoulBoneSlotLabel(slot)}</div>
                <div class="bone-slot-name">${bone ? bone.name : '（未融合）'}</div>
              </div>
            `;
          })
          .join('');
        const ownedHtml =
          p.ownedBones.length === 0
            ? `<div class="bone-empty">暂未获得魂骨。猎杀幽冥狼、铁甲龟、火焰魔狮、幽冥影豹、人面魔蛛（八蛛矛）、千年鬼虎（必掉）有机会掉落！</div>`
            : p.ownedBones
                .map((id) => {
                  const b = getSoulBoneById(id);
                  if (!b) return '';
                  const isEq = p.equippedBones[b.slot] === b.id;
                  return `
                    <div class="owned-bone-row">
                      <div>
                        <strong>${b.name}</strong>
                        <div class="bone-slot-desc">${b.description}</div>
                        ${b.activeSkill ? `<div class="bone-active-line">✦ 魂骨技【${b.activeSkill.name}】(${b.activeSkill.mpCost}MP)：${b.activeSkill.description}</div>` : ''}
                      </div>
                      <button class="btn-equip-bone" data-bone="${b.id}" ${isEq ? 'disabled' : ''}>${isEq ? '已装备' : '装备'}</button>
                    </div>
                  `;
                })
                .join('');
        rightContent = `
          <div class="bone-slots-grid">${slotHtml}</div>
          <div class="owned-bones-list">${ownedHtml}</div>
        `;
      } else if (this.charTab === 'rings') {
        const curRings = getActiveRings(p);
        const crystals = p.items['ring_crystal'] ?? 0;
        const ringRows =
          curRings.length === 0
            ? `<div class="bone-empty">当前武魂尚未吸收魂环！前往猎魂森林击杀魂兽即可凝结第一魂环。</div>`
            : curRings
                .map((r) => {
                  const hex = getRingHexColor(r.color);
                  const isMax = r.years >= 100000;
                  const canRef = !isMax && crystals >= 1 && p.coins >= 120;
                  const addStep = r.years < 1000 ? 350 : r.years < 10000 ? 2200 : 18000;
                  return `
                    <div class="ring-refine-row">
                      <div class="ring-orb" style="border-color:${hex}; box-shadow:0 0 8px ${hex}"></div>
                      <div class="ring-refine-main">
                        <div class="ring-refine-title">
                          <span style="color:${hex}">第${r.ringIndex}环 · ${r.years}年</span>
                          <strong>${r.skill.name}</strong>
                          ${r.bonusSkill ? `<span class="red-dual-tag">双技·${r.bonusSkill.name}</span>` : ''}
                        </div>
                        <div class="bone-slot-desc">${getRingColorLabel(r.color)} · 源自 ${r.beastName}${isMax ? ' · ★已达十万年红环巅峰' : ` · 下次淬炼 +${addStep}年`}</div>
                      </div>
                      <button class="btn-equip-bone" data-refine-ring="${r.ringIndex}" ${!canRef ? 'disabled' : ''}>${isMax ? '已巅峰' : '淬炼'}</button>
                    </div>
                  `;
                })
                .join('');
        rightContent = `
          <div class="alloc-header">
            <span>神赐灵晶：<strong class="safe">${crystals}</strong> · 魂币：<strong>${p.coins}</strong></span>
            <span class="bone-slot-desc">每次消耗 1 灵晶 + 120 币</span>
          </div>
          <div class="owned-bones-list" style="max-height:228px;">${ringRows}</div>
        `;
      } else {
        const eqDom = getDomainById(p.equippedDomainId);
        const domainRows = DOMAINS.map((d) => {
          const unlocked = p.unlockedDomains.includes(d.id);
          const equipped = p.equippedDomainId === d.id;
          return `
            <div class="owned-bone-row ${equipped ? 'domain-eq-row' : ''}">
              <div>
                <strong style="color:${unlocked ? d.accentColor : '#94a3b8'}">${d.name} <small style="color:#cbd5e1;font-weight:400;">· ${d.subtitle}</small></strong>
                <div class="bone-slot-desc">${unlocked ? d.description : d.unlockDesc}</div>
              </div>
              <button class="btn-equip-bone" data-equip-domain="${d.id}" ${!unlocked || equipped ? 'disabled' : ''}>${equipped ? '已装备' : unlocked ? '装备' : '未解锁'}</button>
            </div>
          `;
        }).join('');
        rightContent = `
          <div class="alloc-header">
            <span>当前装备：<strong style="color:${eqDom?.accentColor ?? '#94a3b8'}">${eqDom ? eqDom.name : '未装备'}</strong></span>
            <span class="bone-slot-desc">战斗中展开一次 · 持续 4 回合</span>
          </div>
          <div class="owned-bones-list" style="max-height:228px;">${domainRows}</div>
        `;
      }

      const avatarBtns = AVATAR_LIST.map(
        (a) =>
          `<button class="avatar-mini-btn ${a.id === p.avatarId ? 'active' : ''}" data-set-avatar="${a.id}">${a.name}</button>`
      ).join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card char-modal">
          <div class="shop-header">
            <span>👤 魂师档案 · 建模、加点与魂骨</span>
            <span class="coins-pill">${av.name}</span>
          </div>
          <div class="char-grid">
            <div class="char-left">
              <div class="preview-stage">
                <img class="char-portrait-badge" src="${getAvatarPortraitUrl(p.avatarId)}" alt="${av.name}" />
                <canvas id="char-preview-canvas" width="136" height="136"></canvas>
              </div>
              <div class="char-soul-line">武魂：<strong>${soul ? soul.name : '未觉醒'}</strong>${twin ? ` / <strong>${twin.name}</strong>` : ''}</div>
              ${
                twin
                  ? `<div class="twin-char-bar">
                      <span>主魂 ${p.rings.length}/9环 · 副魂 ${p.secondaryRings?.length ?? 0}/9环</span>
                      <button id="btn-char-switch-soul" class="twin-switch-btn">⇄ 切${p.activeSoulSlot === 2 ? '主' : '副'}魂</button>
                    </div>`
                  : ''
              }
              ${
                p.rings.length >= 9
                  ? `<div class="douluo-title-row">
                      <input id="douluo-title-input" type="text" maxlength="4" placeholder="封号" value="${this.escapeHtml(p.douluoTitle)}" />
                      <span>斗罗</span>
                      <button id="btn-save-douluo-title" class="btn-mini-gold">铭刻</button>
                    </div>`
                  : ''
              }
              <div class="avatar-switch-row">${avatarBtns}</div>
            </div>
            <div class="char-right">
              ${tabButtons}
              ${rightContent}
            </div>
          </div>
          <div class="modal-actions">
            <button id="btn-close-char" class="btn-secondary">关闭 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelector('#btn-evolve-soul')?.addEventListener('click', () => {
        this.engine.evolveSoulAction();
      });
      this.overlayEl.querySelectorAll('[data-ctab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.charTab = (btn as HTMLElement).dataset.ctab as 'stats' | 'bones' | 'domains' | 'rings';
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelectorAll('[data-refine-ring]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.refineRing(Number((btn as HTMLElement).dataset.refineRing));
        });
      });
      this.overlayEl.querySelectorAll('[data-equip-domain]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.equipDomain((btn as HTMLElement).dataset.equipDomain!);
        });
      });
      this.overlayEl.querySelectorAll('[data-set-avatar]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.setAvatar((btn as HTMLElement).dataset.setAvatar as AvatarId);
        });
      });
      this.overlayEl.querySelectorAll('.btn-alloc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = btn as HTMLElement;
          this.engine.allocateStat(
            el.dataset.stat as keyof AllocatedStats,
            Number(el.dataset.amt ?? '1')
          );
        });
      });
      this.overlayEl.querySelector('#btn-reset-stats')?.addEventListener('click', () => {
        this.engine.useFieldItem('stat_reset_scroll');
      });
      this.overlayEl.querySelectorAll('.btn-equip-bone').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.equipBone((btn as HTMLElement).dataset.bone!);
        });
      });
      this.overlayEl.querySelector('#btn-close-char')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      this.overlayEl.querySelector('#btn-char-switch-soul')?.addEventListener('click', () => {
        this.engine.switchActiveSoulSlot();
      });
      this.overlayEl.querySelector('#btn-save-douluo-title')?.addEventListener('click', () => {
        const inp = this.overlayEl.querySelector('#douluo-title-input') as HTMLInputElement | null;
        if (inp) this.engine.setDouluoTitle(inp.value);
      });
      this.updatePreviews(0);
      return;
    }

    if (mode === 'battle_prep' && this.engine.pendingBattlePrep) {
      this.overlayEl.classList.remove('battle-dock');
      const prep = this.engine.pendingBattlePrep;
      const p = this.engine.player;
      const presetIds = getConfiguredPartyIds(p);
      const presetComps = presetIds
        .map((id) => getCompanionById(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      const fusion = resolveActiveFusionSkill(p, presetIds);

      const squadChips = presetComps
        .map(
          (c) => `
          <div class="prep-comp-chip" style="border-color:${c.color}">
            <img class="party-roster-img" src="${getCompanionPortraitUrl(c.assetKind, c.assetId)}" alt="${c.name}" />
            <div>
              <div style="color:${c.color};font-weight:700;font-size:12px;">${c.name}</div>
              <div style="font-size:10px;color:#cbd5e1;">${c.soulType} · ${c.martialSoulName}</div>
            </div>
          </div>`
        )
        .join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card prep-modal">
          <div class="modal-eyebrow">战前抉择 · 首领 / 强敌挑战</div>
          <div class="prep-boss-box">
            <div class="prep-boss-title">${this.escapeHtml(prep.title)}</div>
            <div class="prep-boss-sub">${this.escapeHtml(prep.subtitle)}</div>
          </div>
          <div class="qb-section-title">是否召唤预设小队临时助战？（仅限本场战斗，结束后恢复单人独行）</div>
          <div class="prep-squad-row">${squadChips}</div>
          ${
            fusion
              ? `<div class="fusion-preview-box" style="border-color:${fusion.def.accentColor};margin-bottom:4px;">
                  <div class="fusion-preview-desc">可释放武魂融合技：<strong style="color:${fusion.def.accentColor}">★ ${fusion.def.name}</strong>（${fusion.def.subtitle}）</div>
                </div>`
              : ''
          }
          <div class="modal-actions">
            <button id="btn-prep-cancel" class="btn-secondary">暂不交手</button>
            <button id="btn-prep-solo" class="btn-secondary">⚔ 单人迎战</button>
            <button id="btn-prep-party" class="btn-primary">👥 召唤小队助战（仅本场）</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelector('#btn-prep-cancel')?.addEventListener('click', () => {
        this.engine.cancelBattlePrep();
      });
      this.overlayEl.querySelector('#btn-prep-solo')?.addEventListener('click', () => {
        this.engine.confirmBattlePrep(false);
      });
      this.overlayEl.querySelector('#btn-prep-party')?.addEventListener('click', () => {
        this.engine.confirmBattlePrep(true);
      });
      return;
    }

    if (mode === 'party') {
      this.overlayEl.classList.remove('battle-dock');
      const p = this.engine.player;
      const partyIds = p.partyCompanionIds ?? [];
      const activeFusion = resolveActiveFusionSkill(p);

      const slotsHtml = [
        `<div class="party-slot-card hero">
          <img class="party-slot-img" src="${getAvatarPortraitUrl(p.avatarId)}" alt="${this.escapeHtml(p.name)}" />
          <div class="party-slot-name">${this.escapeHtml(p.name)}</div>
          <div class="party-slot-tag">队长 · Lv.${p.level}</div>
        </div>`,
        ...[0, 1].map((slotIdx) => {
          const cid = partyIds[slotIdx];
          const comp = getCompanionById(cid);
          if (!comp) {
            return `<div class="party-slot-card empty">
              <div class="party-slot-plus">+</div>
              <div class="party-slot-name">空位 ${slotIdx + 1}</div>
              <div class="party-slot-tag">可编入伙伴</div>
            </div>`;
          }
          return `<div class="party-slot-card active" style="border-color:${comp.color}">
            <img class="party-slot-img" src="${getCompanionPortraitUrl(comp.assetKind, comp.assetId)}" alt="${comp.name}" />
            <div class="party-slot-name" style="color:${comp.color}">${comp.name}</div>
            <div class="party-slot-tag">${comp.soulType} · ${comp.title}</div>
          </div>`;
        }),
      ].join('');

      const fusionHtml = activeFusion
        ? `<div class="fusion-preview-box" style="border-color:${activeFusion.def.accentColor}">
            <div class="fusion-preview-title" style="color:${activeFusion.def.accentColor}">
              ★ 当前武魂融合技：${activeFusion.def.name}
              <span class="fusion-preview-sub">${activeFusion.def.subtitle}</span>
            </div>
            <div class="fusion-preview-desc">${activeFusion.def.description}（战斗中融合度蓄满 100% 释放）</div>
          </div>`
        : `<div class="fusion-preview-box empty">
            <div class="fusion-preview-desc">编入至少 1 名伙伴即可激活【武魂融合技】与三人协同作战！</div>
          </div>`;

      const filteredCompanions =
        this.partyRoleFilter === 'all'
          ? COMPANIONS
          : COMPANIONS.filter((c) => c.soulType === this.partyRoleFilter);
      const roleFilterHtml = `
        <div class="tab-bar party-filter-bar">
          <button class="tab-btn ${this.partyRoleFilter === 'all' ? 'active' : ''}" data-pfilter="all">全部(${COMPANIONS.length})</button>
          <button class="tab-btn ${this.partyRoleFilter === '强攻系' ? 'active' : ''}" data-pfilter="强攻系">强攻(${COMPANIONS.filter((c) => c.soulType === '强攻系').length})</button>
          <button class="tab-btn ${this.partyRoleFilter === '敏攻系' ? 'active' : ''}" data-pfilter="敏攻系">敏攻(${COMPANIONS.filter((c) => c.soulType === '敏攻系').length})</button>
          <button class="tab-btn ${this.partyRoleFilter === '控制系' ? 'active' : ''}" data-pfilter="控制系">控制(${COMPANIONS.filter((c) => c.soulType === '控制系').length})</button>
          <button class="tab-btn ${this.partyRoleFilter === '辅助系' ? 'active' : ''}" data-pfilter="辅助系">辅助(${COMPANIONS.filter((c) => c.soulType === '辅助系').length})</button>
        </div>
      `;
      const rosterHtml = filteredCompanions.map((c) => {
        const unlocked = (p.unlockedCompanions ?? []).includes(c.id);
        const deployed = partyIds.includes(c.id);
        const canBuy = !unlocked && c.earlyRecruitCost > 0 && p.coins >= c.earlyRecruitCost;
        const btnHtml = unlocked
          ? `<button class="btn-claim-bounty" data-party-toggle="${c.id}">${
              deployed ? '下阵' : partyIds.length >= 2 ? '替换2号位' : '上阵'
            }</button>`
          : c.earlyRecruitCost > 0
            ? `<button class="btn-buy" data-party-recruit="${c.id}" ${!canBuy ? 'disabled' : ''}>${c.earlyRecruitCost}币结交</button>`
            : `<span class="bounty-pending">觉醒后自动解锁</span>`;
        return `
          <div class="bounty-row ${deployed ? 'ready' : ''}">
            <img class="party-roster-img" src="${getCompanionPortraitUrl(c.assetKind, c.assetId)}" alt="${c.name}" />
            <div class="bounty-main">
              <div class="bounty-title">
                <span class="bounty-tag ${deployed ? 'mile' : 'rep'}">${c.soulType}</span>
                <span style="color:${c.color}">${c.name}</span>
                <span class="bounty-prog">${c.martialSoulName} · ${c.title}</span>
              </div>
              <div class="bounty-desc">技能【${c.skill.name}】· 被动：${c.passiveDesc}</div>
              <div class="bounty-reward">${unlocked ? (deployed ? '✓ 当前出战中' : '已解锁待命') : c.unlockDesc}</div>
            </div>
            <div class="bounty-act">${btnHtml}</div>
          </div>
        `;
      }).join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card quests-modal party-modal">
          <div class="shop-header">
            <span>👥 史莱克小队 · 预设编队与出行模式</span>
            <span class="coins-pill"><span class="coin-dot">币</span> ${p.coins} 魂币</span>
          </div>
          <div class="party-mode-bar ${p.partyEnabled ? 'on' : ''}">
            <span>${
              p.partyEnabled
                ? '👥 当前：常驻小队同行（大地图跟随 + 全程参战）'
                : '🚶 当前：单人独行（打 Boss / 强敌时可选召唤小队）'
            }</span>
            <button id="btn-toggle-party-mode" class="btn-claim-bounty">${
              p.partyEnabled ? '切换为单人独行' : '切换为常驻组队'
            }</button>
          </div>
          <div class="party-formation-row">${slotsHtml}</div>
          ${fusionHtml}
          <div class="qb-section-title">预设伙伴名录（${(p.unlockedCompanions ?? []).length}/${COMPANIONS.length} 已解锁，最多上阵 2 名）</div>
          ${roleFilterHtml}
          <div class="bounty-list party-roster-list">${rosterHtml}</div>
          <div class="modal-actions">
            <button id="btn-close-party" class="btn-secondary">关闭 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelector('#btn-toggle-party-mode')?.addEventListener('click', () => {
        this.engine.setPartyEnabled(!this.engine.player.partyEnabled);
      });

      this.overlayEl.querySelectorAll('[data-pfilter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.partyRoleFilter = (btn as HTMLElement).dataset.pfilter as 'all' | '强攻系' | '敏攻系' | '控制系' | '辅助系';
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelectorAll('[data-party-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.togglePartyCompanion((btn as HTMLElement).dataset.partyToggle!);
        });
      });
      this.overlayEl.querySelectorAll('[data-party-recruit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.recruitCompanionEarly((btn as HTMLElement).dataset.partyRecruit!);
        });
      });
      this.overlayEl.querySelector('#btn-close-party')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'pets_forge') {
      this.overlayEl.classList.remove('battle-dock');
      const p = this.engine.player;
      const tabBar = `
        <div class="tab-bar pf-tab-bar">
          <button class="tab-btn ${this.petsForgeTab === 'pets' ? 'active' : ''}" data-pftab="pets">🐾 魂灵(${p.pets.length})</button>
          <button class="tab-btn ${this.petsForgeTab === 'mounts' ? 'active' : ''}" data-pftab="mounts">🐎 坐骑(${p.ownedMounts?.length ?? 0})</button>
          <button class="tab-btn ${this.petsForgeTab === 'forge' ? 'active' : ''}" data-pftab="forge">⚒ 锻造(${p.ownedGear.length})</button>
          <button class="tab-btn ${this.petsForgeTab === 'weapons' ? 'active' : ''}" data-pftab="weapons">🎯 暗器</button>
          <button class="tab-btn ${this.petsForgeTab === 'dispatch' ? 'active' : ''}" data-pftab="dispatch">🏛 派遣(${p.dispatches?.length ?? 0}/3)</button>
        </div>
      `;

      let body = '';
      if (this.petsForgeTab === 'pets') {
        const pills = p.items['rebirth_pill'] ?? 0;
        const petRows =
          p.pets.length === 0
            ? `<div class="bone-empty">暂未契约魂灵！可在战斗中把野生魂兽打至 60% 血以下点击【🔮 收服魂灵】，或通关斗罗试炼塔第 8 / 18 层获赠极品/神兽魂灵！</div>`
            : p.pets
                .map((pet) => {
                  const active = p.activePetUid === pet.uid;
                  const def = getPetDefById(pet.defId);
                  return `
                    <div class="bounty-row ${active ? 'ready' : ''}">
                      <div class="bounty-main">
                        <div class="bounty-title">
                          <span class="bounty-tag mile">${pet.quality}</span>
                          <span style="color:${pet.color}">${pet.name}</span>
                          <span class="bounty-prog">Lv.${pet.level} · 悟性 ${pet.aptitude}</span>
                        </div>
                        <div class="bounty-desc">技能【${pet.skillName}】· 战力 ${pet.atk} · ${def.description}</div>
                      </div>
                      <div class="bounty-act row-btns">
                        <button class="btn-mini" data-pet-rebirth="${pet.uid}" title="消耗1颗还童丹重洗品质与悟性">洗炼</button>
                        <button class="btn-claim-bounty" data-pet-use="${pet.uid}" ${active ? 'disabled' : ''}>${active ? '出战中' : '出战'}</button>
                      </div>
                    </div>
                  `;
                })
                .join('');
        body = `
          <div class="alloc-header">
            <span>出战魂灵每回合自动协同作战</span>
            <span>还童丹：<strong class="safe">${pills}</strong> · 契约珠：<strong>${p.items['soul_seal'] ?? 0}</strong></span>
          </div>
          <div class="bounty-list" style="max-height: 210px;">${petRows}</div>
        `;
      } else if (this.petsForgeTab === 'mounts') {
        const owned = new Set(p.ownedMounts ?? []);
        const activeMount = getActiveMountDef(p);
        const rows = MOUNTS.map((m) => {
          const has = owned.has(m.id);
          const isCur = p.activeMountId === m.id && has;
          const imgUrl = getBeastSpriteUrl(m.spriteId) ?? '';
          const tags = [
            `移速+${Math.round(m.moveSpeedBonus * 100)}%`,
            ...(m.crossWater ? ['可踏水'] : []),
            ...(m.flying ? ['凌空'] : []),
          ].join(' · ');
          const btnHtml = has
            ? `<button class="btn-claim-bounty" data-mount-eq="${m.id}" ${isCur && p.ridingMount ? 'disabled' : ''}>${isCur && p.ridingMount ? '骑乘中' : isCur ? '上马' : '骑乘'}</button>`
            : m.price > 0
              ? `<button class="btn-buy" data-mount-buy="${m.id}" ${p.coins < m.price ? 'disabled' : ''}>${m.price}币驯服</button>`
              : `<span class="bounty-pending">剧情/成神</span>`;
          return `
            <div class="bounty-row mount-row ${isCur ? 'ready' : ''}">
              ${imgUrl ? `<img class="mount-thumb" src="${imgUrl}" alt="${m.name}" />` : ''}
              <div class="bounty-main">
                <div class="bounty-title">
                  <span class="bounty-tag mile" style="color:${m.accentColor}">${m.rarity}</span>
                  <span style="color:${m.accentColor}">${m.name}</span>
                  <span class="bounty-prog">${tags}</span>
                </div>
                <div class="bounty-desc">加成：HP+${m.bonusHp} 攻+${m.bonusAtk} 防+${m.bonusDef} 速+${m.bonusSpd} 暴+${Math.round(m.bonusCrit * 100)}%</div>
                <div class="bounty-reward">${has ? `✓ ${m.description}` : m.unlockDesc}</div>
              </div>
              <div class="bounty-act">${btnHtml}</div>
            </div>
          `;
        }).join('');
        body = `
          <div class="alloc-header">
            <span>当前坐骑：<strong>${activeMount ? `${activeMount.name}${p.ridingMount ? '（骑乘中）' : '（已收起）'}` : '未装备'}</strong> · 快捷键 <kbd>M</kbd> 随时上下马</span>
            ${activeMount ? `<button id="btn-toggle-mount-modal" class="btn-mini btn-save-primary">${p.ridingMount ? '下马' : '🐎 上马'}</button>` : ''}
          </div>
          <div class="bounty-list" style="max-height: 225px;">${rows}</div>
        `;
      } else if (this.petsForgeTab === 'forge') {
        const stones = p.items['enhance_stone'] ?? 0;
        const essence = p.craftEssence ?? 0;
        const setSummary = getActiveGearSetSummary(p);
        const setStrip =
          setSummary.badges.length > 0
            ? setSummary.badges
                .map(
                  (b) =>
                    `<span class="gear-set-pill active" style="border-color:${b.def.accentColor};color:${b.def.accentColor}">${b.def.name}(${b.count}/3) · ${b.tier === 3 ? b.def.threePieceDesc : b.def.twoPieceDesc}</span>`
                )
                .join('')
            : GEAR_SETS.map(
                (s) =>
                  `<span class="gear-set-pill" style="color:${s.accentColor}">${s.name}(${setSummary.counts[s.id]}/3)</span>`
              ).join('');
        const slots: GearSlot[] = ['weapon', 'armor', 'accessory'];
        const eqSummary = slots
          .map((sl) => {
            const g = p.ownedGear.find((x) => x.uid === p.equippedGear[sl]);
            return `<div class="gear-eq-pill">${getGearSlotLabel(sl)}：${g ? `${g.name}+${g.enhanceLevel}` : '空'}</div>`;
          })
          .join('');
        const ownedRows = p.ownedGear
          .map((g) => {
            const isEq = p.equippedGear[g.slot] === g.uid;
            const eff = getGearEffectiveStats(g);
            const rate = Math.round(getEnhanceRate(g.enhanceLevel) * 100);
            const cost = 30 + g.enhanceLevel * 20;
            const setDef = getGearSetDef(g.setId);
            const lockIdx = this.lockedAffixByGear[g.uid] ?? null;
            const affixHtml = g.affixes?.length
              ? `<div class="gear-affix-row">${g.affixes
                  .map(
                    (a, i) =>
                      `<button class="gear-affix-chip lockable ${lockIdx === i ? 'locked' : ''}" data-lock-gear="${g.uid}" data-lock-idx="${i}" title="点击锁定此词条再洗炼">${lockIdx === i ? '🔒 ' : ''}${a.label}</button>`
                  )
                  .join('')}</div>`
              : '';
            return `
              <div class="bounty-row ${isEq ? 'ready' : ''}">
                <div class="bounty-main">
                  <div class="bounty-title">
                    <span class="bounty-tag rep">${getGearSlotLabel(g.slot)}</span>
                    ${setDef ? `<span class="gear-set-tag" style="border-color:${setDef.accentColor};color:${setDef.accentColor}">${setDef.name.slice(0, 2)}</span>` : ''}
                    ${g.name} <strong class="bounty-prog">+${g.enhanceLevel}</strong>
                  </div>
                  <div class="bounty-desc">攻+${eff.atk} 防+${eff.def} HP+${eff.hp} 速+${eff.spd} MP+${eff.mp}</div>
                  ${affixHtml}
                </div>
                <div class="bounty-act row-btns gear-act-col">
                  <button class="btn-mini" data-gear-enh="${g.uid}" ${g.enhanceLevel >= 9 ? 'disabled' : ''}>强化(${rate}%·${cost})</button>
                  <button class="btn-mini" data-gear-reforge="${g.uid}" ${essence < 35 || p.coins < 120 ? 'disabled' : ''} title="消耗35精粹+120币重洗词条（可先点词条锁定1条）">洗词条</button>
                  ${
                    isEq
                      ? `<button class="btn-claim-bounty" disabled>已穿戴</button>`
                      : `<button class="btn-claim-bounty" data-gear-eq="${g.uid}">装备</button><button class="btn-mini danger" data-gear-salvage="${g.uid}">分解</button>`
                  }
                </div>
              </div>
            `;
          })
          .join('');
        const shopRows = GEAR_DEFS.map(
          (gd) => `
          <div class="bounty-row">
            <div class="bounty-main">
              <div class="bounty-title"><span class="bounty-tag mile">${gd.rarity}</span>${gd.name}</div>
              <div class="bounty-desc">${gd.description}（攻+${gd.baseAtk} 防+${gd.baseDef} HP+${gd.baseHp}）</div>
            </div>
            <button class="btn-buy" data-buy-gear="${gd.id}" ${p.coins < gd.price ? 'disabled' : ''}>${gd.price}币打造</button>
          </div>
        `
        ).join('');

        body = `
          <div class="alloc-header">
            <span>精粹：<strong style="color:#c084fc">${essence}</strong> · 强化石：<strong class="safe">${stones}</strong> · 魂币：<strong>${p.coins}</strong></span>
            <button id="btn-salvage-spare" class="btn-mini">♻ 分解闲置</button>
          </div>
          <div class="gear-eq-row" style="margin-bottom:4px;">${eqSummary}</div>
          <div class="gear-set-strip">${setStrip}</div>
          <div class="target-craft-row">
            <button id="btn-forge-random-gear" class="btn-forge-random compact" ${p.coins < 380 || stones < 2 ? 'disabled' : ''}>🎲 随机神装(380币+2石)</button>
            <select id="sel-target-set" class="compact-sel">
              ${GEAR_SETS.map((s) => `<option value="${s.id}" ${this.targetSetId === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
            <select id="sel-target-slot" class="compact-sel">
              <option value="weapon" ${this.targetSlot === 'weapon' ? 'selected' : ''}>兵器</option>
              <option value="armor" ${this.targetSlot === 'armor' ? 'selected' : ''}>护甲</option>
              <option value="accessory" ${this.targetSlot === 'accessory' ? 'selected' : ''}>饰品</option>
            </select>
            <button id="btn-craft-targeted-set" class="btn-mini btn-save-primary" ${essence < 90 || p.coins < 280 ? 'disabled' : ''}>定向(90精粹)</button>
          </div>
          <div class="bounty-list" style="max-height: 150px;">
            ${ownedRows ? `<div class="qb-section-title">已有魂导器（点词条可🔒锁定洗炼）</div>${ownedRows}` : ''}
            <div class="qb-section-title">铁匠锻造坊 · 打造基础魂导器</div>
            ${shopRows}
          </div>
        `;
      } else if (this.petsForgeTab === 'dispatch') {
        const active = p.dispatches ?? [];
        const busyIds = new Set(active.map((d) => `${d.unitKind}:${d.unitId}`));
        const idleUnits: Array<{ kind: 'companion' | 'pet'; id: string; name: string }> = [];
        for (const cid of p.unlockedCompanions ?? []) {
          const cDef = getCompanionById(cid);
          if (!cDef) continue;
          if (busyIds.has(`companion:${cid}`)) continue;
          idleUnits.push({ kind: 'companion', id: cid, name: `${cDef.name}(伙伴)` });
        }
        for (const pet of p.pets) {
          if (busyIds.has(`pet:${pet.uid}`)) continue;
          idleUnits.push({ kind: 'pet', id: pet.uid, name: `${pet.name}(魂灵)` });
        }
        const routeRows = DISPATCH_ROUTES.map((r) => {
          const activeIdx = active.findIndex((d) => d.routeId === r.id);
          const d = activeIdx >= 0 ? active[activeIdx] : null;
          if (d) {
            const done = d.progress >= d.required;
            return `
              <div class="bounty-row ${done ? 'ready' : ''}">
                <div class="bounty-main">
                  <div class="bounty-title">
                    <span class="bounty-tag ${done ? 'mile' : 'rep'}" style="color:${r.accentColor}">${r.icon} ${r.name}</span>
                    <strong>${this.escapeHtml(d.unitName)}</strong>
                  </div>
                  <div class="bounty-desc">进度：${d.progress}/${d.required} 场战斗（每完成 1 场战斗自动推进）</div>
                </div>
                <button class="btn-claim-bounty" data-dispatch-claim="${activeIdx}" ${done ? '' : 'disabled'}>${done ? '🎁 领取' : '探索中'}</button>
              </div>
            `;
          }
          const options = idleUnits
            .map(
              (u) =>
                `<option value="${u.kind}|${u.id}|${this.escapeHtml(u.name)}">${this.escapeHtml(u.name)}</option>`
            )
            .join('');
          return `
            <div class="bounty-row">
              <div class="bounty-main">
                <div class="bounty-title"><span class="bounty-tag rep" style="color:${r.accentColor}">${r.icon} ${r.name}</span>需 ${r.requiredBattles} 战</div>
                <div class="bounty-desc">${r.subtitle}（精粹+${r.baseEssence} · 灵晶${Math.round(r.crystalChance * 100)}%）</div>
              </div>
              <div class="bounty-act row-btns">
                ${
                  idleUnits.length > 0
                    ? `<select class="compact-sel" data-disp-sel="${r.id}">${options}</select><button class="btn-mini btn-save-primary" data-disp-go="${r.id}">派遣</button>`
                    : `<span class="muted-tiny">无闲置</span>`
                }
              </div>
            </div>
          `;
        }).join('');
        body = `
          <div class="alloc-header">
            <span>宗门据点：将闲置伙伴/魂灵派往各地探索（随战斗进度结算）</span>
            <span>精粹：<strong style="color:#c084fc">${p.craftEssence ?? 0}</strong></span>
          </div>
          <div class="bounty-list" style="max-height: 215px;">${routeRows}</div>
        `;
      } else {
        const stones = p.items['enhance_stone'] ?? 0;
        const hwRows = HIDDEN_WEAPONS.map((w) => {
          const owned = p.hiddenWeapons[w.id] ?? 0;
          const matText = w.materialCount ? ` + ${w.materialCount}强化石` : '';
          const canCraft =
            p.coins >= w.coinCost &&
            (!w.materialItemId ||
              !w.materialCount ||
              (p.items[w.materialItemId] ?? 0) >= w.materialCount);
          return `
            <div class="bounty-row ${owned > 0 ? 'ready' : ''}">
              <div class="bounty-main">
                <div class="bounty-title">
                  <span class="bounty-tag mile" style="color:${w.accentColor};border-color:${w.accentColor};">${w.rank}</span>
                  <span style="color:${w.accentColor}">${w.name}</span>
                  <span class="bounty-prog">持有 ×${owned}</span>
                </div>
                <div class="bounty-desc">${w.description}</div>
              </div>
              <button class="btn-buy" data-craft-hw="${w.id}" ${!canCraft ? 'disabled' : ''}>${w.coinCost}币${matText}</button>
            </div>
          `;
        }).join('');
        body = `
          <div class="alloc-header">
            <span>唐门机括暗器：战斗中 0 魂力瞬发破甲</span>
            <span>强化石：<strong class="safe">${stones}</strong> · 魂币：<strong>${p.coins}</strong></span>
          </div>
          <div class="bounty-list" style="max-height: 214px;">${hwRows}</div>
        `;
      }

      this.overlayEl.innerHTML = `
        <div class="modal-card quests-modal">
          <div class="shop-header">
            <span>🐾 契约魂灵与魂导器工坊</span>
            <span class="coins-pill"><span class="coin-dot">币</span> ${p.coins} 魂币</span>
          </div>
          ${tabBar}
          ${body}
          <div class="modal-actions">
            <button id="btn-close-pf" class="btn-secondary">关闭 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelectorAll('[data-pftab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.petsForgeTab = (btn as HTMLElement).dataset.pftab as 'pets' | 'mounts' | 'forge' | 'weapons' | 'dispatch';
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelector('#btn-toggle-mount-modal')?.addEventListener('click', () => {
        this.engine.toggleRideMount();
      });
      this.overlayEl.querySelectorAll('[data-mount-eq]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.equipMountAction((btn as HTMLElement).dataset.mountEq!));
      });
      this.overlayEl.querySelectorAll('[data-mount-buy]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.buyMountAction((btn as HTMLElement).dataset.mountBuy!));
      });
      this.overlayEl.querySelectorAll('[data-craft-hw]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.craftHiddenWeaponAction((btn as HTMLElement).dataset.craftHw!));
      });
      this.overlayEl.querySelectorAll('[data-pet-use]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.setActivePet((btn as HTMLElement).dataset.petUse!));
      });
      this.overlayEl.querySelectorAll('[data-pet-rebirth]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.rebirthPet((btn as HTMLElement).dataset.petRebirth!));
      });
      this.overlayEl.querySelectorAll('[data-gear-eq]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.equipGear((btn as HTMLElement).dataset.gearEq!));
      });
      this.overlayEl.querySelectorAll('[data-gear-enh]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.enhanceGear((btn as HTMLElement).dataset.gearEnh!));
      });
      this.overlayEl.querySelectorAll('[data-gear-salvage]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.salvageGearAction((btn as HTMLElement).dataset.gearSalvage!));
      });
      this.overlayEl.querySelector('#btn-salvage-spare')?.addEventListener('click', () => {
        this.engine.salvageSpareGearAction();
      });
      this.overlayEl.querySelectorAll('[data-lock-gear]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = btn as HTMLElement;
          const uid = el.dataset.lockGear!;
          const idx = Number(el.dataset.lockIdx);
          if (this.lockedAffixByGear[uid] === idx) delete this.lockedAffixByGear[uid];
          else this.lockedAffixByGear[uid] = idx;
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelectorAll('[data-gear-reforge]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const uid = (btn as HTMLElement).dataset.gearReforge!;
          const lockIdx = this.lockedAffixByGear[uid] ?? null;
          this.engine.reforgeGearAction(uid, lockIdx);
        });
      });
      this.overlayEl.querySelector('#sel-target-set')?.addEventListener('change', (e) => {
        this.targetSetId = (e.target as HTMLSelectElement).value as 'set_swift' | 'set_breaker' | 'set_venom';
      });
      this.overlayEl.querySelector('#sel-target-slot')?.addEventListener('change', (e) => {
        this.targetSlot = (e.target as HTMLSelectElement).value as GearSlot;
      });
      this.overlayEl.querySelector('#btn-craft-targeted-set')?.addEventListener('click', () => {
        this.engine.craftTargetedSetAction(this.targetSetId, this.targetSlot);
      });
      this.overlayEl.querySelectorAll('[data-disp-go]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const routeId = (btn as HTMLElement).dataset.dispGo!;
          const sel = this.overlayEl.querySelector(`[data-disp-sel="${routeId}"]`) as HTMLSelectElement | null;
          if (!sel?.value) return;
          const [kind, id, name] = sel.value.split('|');
          this.engine.startDispatchAction(routeId, kind as 'companion' | 'pet', id, name);
        });
      });
      this.overlayEl.querySelectorAll('[data-dispatch-claim]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.claimDispatchAction(Number((btn as HTMLElement).dataset.dispatchClaim));
        });
      });
      this.overlayEl.querySelector('#btn-forge-random-gear')?.addEventListener('click', () => {
        this.engine.forgeRandomAffixGearAction();
      });
      this.overlayEl.querySelectorAll('[data-buy-gear]').forEach((btn) => {
        btn.addEventListener('click', () => this.engine.buyGear((btn as HTMLElement).dataset.buyGear!));
      });
      this.overlayEl.querySelector('#btn-close-pf')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'rogue_room') {
      this.overlayEl.classList.remove('battle-dock');
      const run = this.engine.player.rogueRun;
      const phase = run?.roomPhase ?? 'choose_room';
      if (phase === 'camp') {
        this.overlayEl.innerHTML = `
          <div class="modal-card rogue-pick-modal">
            <div class="shop-header">
              <span>🏕 灵泉营地（第 ${run?.floor ?? 1} 层）</span>
              <span class="coins-pill">HP ${Math.round((run?.hpPct ?? 1) * 100)}% · MP ${Math.round((run?.mpPct ?? 1) * 100)}%</span>
            </div>
            <div class="rogue-card-grid two-col">
              <button class="rogue-card" id="btn-camp-heal" style="border-color:#4ade80">
                <div class="rogue-card-icon">💚</div>
                <div class="rogue-card-title" style="color:#4ade80">灵泉休整</div>
                <div class="rogue-card-short">恢复 60% HP / 65% MP</div>
                <div class="rogue-card-desc">在冰火灵泉边调息疗伤，稳健备战下一层。</div>
              </button>
              <button class="rogue-card" id="btn-camp-upgrade" style="border-color:#facc15">
                <div class="rogue-card-icon">★</div>
                <div class="rogue-card-title" style="color:#facc15">赐福升金</div>
                <div class="rogue-card-short">随机强化 1 项已有赐福 +40%</div>
                <div class="rogue-card-desc">将当前持有的 1 项普通赐福淬炼为金色强化版！</div>
              </button>
            </div>
          </div>
        `;
        this.overlayEl.querySelector('#btn-camp-heal')?.addEventListener('click', () => {
          this.engine.resolveRogueCamp('heal');
        });
        this.overlayEl.querySelector('#btn-camp-upgrade')?.addEventListener('click', () => {
          this.engine.resolveRogueCamp('upgrade');
        });
        return;
      }
      if (phase === 'altar') {
        this.overlayEl.innerHTML = `
          <div class="modal-card rogue-pick-modal">
            <div class="shop-header">
              <span>🎲 秘境祭坛与黑市（第 ${run?.floor ?? 1} 层）</span>
              <span class="coins-pill">HP ${Math.round((run?.hpPct ?? 1) * 100)}% · 魂币 ${this.engine.player.coins}</span>
            </div>
            <div class="rogue-card-grid">
              <button class="rogue-card" id="btn-altar-blood" style="border-color:#f43f5e">
                <div class="rogue-card-icon">🩸</div>
                <div class="rogue-card-title" style="color:#f43f5e">血祭奇物</div>
                <div class="rogue-card-short">扣 25% 血 → 必得奇物</div>
                <div class="rogue-card-desc">以精血启封远古祭坛，随机获得 1 件强力秘境奇物。</div>
              </button>
              <button class="rogue-card" id="btn-altar-buy" style="border-color:#c084fc" ${this.engine.player.coins < 260 ? 'disabled' : ''}>
                <div class="rogue-card-icon">💰</div>
                <div class="rogue-card-title" style="color:#c084fc">黑市淘金</div>
                <div class="rogue-card-short">260 魂币 → 必得奇物</div>
                <div class="rogue-card-desc">向秘境行商购买 1 件随机奇物，不损气血。</div>
              </button>
              <button class="rogue-card" id="btn-altar-leave" style="border-color:#94a3b8">
                <div class="rogue-card-icon">🚶</div>
                <div class="rogue-card-title" style="color:#cbd5e1">转身离开</div>
                <div class="rogue-card-short">无消耗继续下一层</div>
                <div class="rogue-card-desc">保存实力，直接选择下一层路线。</div>
              </button>
            </div>
          </div>
        `;
        this.overlayEl.querySelector('#btn-altar-blood')?.addEventListener('click', () => {
          this.engine.resolveRogueAltar('blood_relic');
        });
        this.overlayEl.querySelector('#btn-altar-buy')?.addEventListener('click', () => {
          this.engine.resolveRogueAltar('buy_relic');
        });
        this.overlayEl.querySelector('#btn-altar-leave')?.addEventListener('click', () => {
          this.engine.resolveRogueAltar('leave');
        });
        return;
      }
      const roomMeta: Record<string, { icon: string; name: string; color: string; short: string; desc: string }> = {
        combat: { icon: '⚔️', name: '常规秘境战', color: '#38bdf8', short: '3选1赐福 · 稳步推进', desc: '迎战双魂兽组合，通关回血回蓝并获得赐福。' },
        elite: { icon: '🔥', name: '精英奇物房', color: '#f97316', short: '必掉奇物 + 词条神装', desc: '高难强化精英魂兽带盾驻守，收益极其丰厚！' },
        camp: { icon: '🏕', name: '灵泉营地', color: '#4ade80', short: '回血60% 或 赐福升金', desc: '非战斗休整点，大幅恢复或强化现有赐福。' },
        altar: { icon: '🎲', name: '秘境祭坛/黑市', color: '#c084fc', short: '血祭或购入秘境奇物', desc: '以血量或魂币交易传说奇物。' },
      };
      const cards = (run?.pendingRooms ?? ['combat', 'elite', 'camp'])
        .map((rk) => {
          const m = roomMeta[rk] ?? roomMeta.combat;
          return `
            <button class="rogue-card" data-rogue-room="${rk}" style="border-color:${m.color}">
              <div class="rogue-card-icon">${m.icon}</div>
              <div class="rogue-card-title" style="color:${m.color}">${m.name}</div>
              <div class="rogue-card-short">${m.short}</div>
              <div class="rogue-card-desc">${m.desc}</div>
            </button>
          `;
        })
        .join('');
      this.overlayEl.innerHTML = `
        <div class="modal-card rogue-pick-modal">
          <div class="shop-header">
            <span>🌀 选择第 ${run?.floor ?? 2} 层分支路线</span>
            <span class="coins-pill">HP ${Math.round((run?.hpPct ?? 1) * 100)}% · 奇物 ${run?.relics?.length ?? 0}</span>
          </div>
          <div class="rogue-card-grid">${cards}</div>
          <div class="modal-actions">
            <button id="btn-rogue-room-leave" class="btn-secondary">暂离休整（保留进度）</button>
          </div>
        </div>
      `;
      this.overlayEl.querySelectorAll('[data-rogue-room]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.selectRogueRoom((btn as HTMLElement).dataset.rogueRoom as 'combat' | 'elite' | 'camp' | 'altar');
        });
      });
      this.overlayEl.querySelector('#btn-rogue-room-leave')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'rogue_pick') {
      this.overlayEl.classList.remove('battle-dock');
      const run = this.engine.player.rogueRun;
      const choices = (run?.pendingChoices ?? [])
        .map((id) => getRogueBlessingById(id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
      const cards = choices
        .map(
          (b) => `
            <button class="rogue-card" data-rogue-pick="${b.id}" style="border-color:${b.accentColor}">
              <div class="rogue-card-icon">${b.icon}</div>
              <div class="rogue-card-title" style="color:${b.accentColor}">${b.name}</div>
              <div class="rogue-card-rarity">${b.rarity}</div>
              <div class="rogue-card-short">${b.shortDesc}</div>
              <div class="rogue-card-desc">${b.description}</div>
            </button>
          `
        )
        .join('');
      this.overlayEl.innerHTML = `
        <div class="modal-card rogue-pick-modal">
          <div class="shop-header">
            <span>🌀 星斗秘境赐福 · 三选一（已通第 ${run?.floor ?? 1} 层）</span>
            <span class="coins-pill">持有 ${run?.blessings.length ?? 0} 项 · 最高 ${run?.bestFloor ?? 0} 层</span>
          </div>
          <div class="qb-section-title">血蓝继承：HP ${Math.round((run?.hpPct ?? 1) * 100)}% · MP ${Math.round((run?.mpPct ?? 1) * 100)}% — 选择一项赐福立刻踏入第 ${(run?.floor ?? 0) + 1} 层！</div>
          <div class="rogue-card-grid">${cards}</div>
          <div class="modal-actions">
            <button id="btn-rogue-leave" class="btn-secondary">暂离休整（保留进度）</button>
          </div>
        </div>
      `;
      this.overlayEl.querySelectorAll('[data-rogue-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.pickRogueBlessing((btn as HTMLElement).dataset.roguePick!);
        });
      });
      this.overlayEl.querySelector('#btn-rogue-leave')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'encounter' && this.engine.activeEncounter) {
      this.overlayEl.classList.remove('battle-dock');
      const enc = this.engine.activeEncounter;
      const choiceBtns = enc.choices
        .map((c) => {
          const disabledCoin = c.coinCost ? this.engine.player.coins < c.coinCost : false;
          const disabledItem = c.itemCost
            ? (this.engine.player.items[c.itemCost.id] ?? 0) < c.itemCost.count
            : false;
          const disabled = disabledCoin || disabledItem;
          return `
            <button class="encounter-choice-btn ${c.kind === 'battle' ? 'battle' : ''}" data-enc-choice="${c.id}" ${disabled ? 'disabled' : ''}>
              <span class="enc-choice-label">${this.escapeHtml(c.label)}</span>
              <span class="enc-choice-hint">${this.escapeHtml(c.hint)}${disabled ? '（资源不足）' : ''}</span>
            </button>
          `;
        })
        .join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card encounter-modal" style="border-color:${enc.accentColor};">
          <div class="shop-header">
            <span style="color:${enc.accentColor}">✦ ${this.escapeHtml(enc.title)}</span>
            <span class="coins-pill">${this.escapeHtml(enc.badge)}</span>
          </div>
          <p class="encounter-desc">${this.escapeHtml(enc.description)}</p>
          <div class="encounter-choices">${choiceBtns}</div>
          <div class="modal-actions">
            <span class="muted-tiny" style="margin-right:auto;">已历练奇遇：${this.engine.player.encountersCompleted ?? 0} 次 · 持有 ${this.engine.player.coins} 魂币</span>
            <button id="btn-close-enc" class="btn-secondary">暂缓 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelectorAll('[data-enc-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.resolveEncounterChoice((btn as HTMLElement).dataset.encChoice!);
        });
      });
      this.overlayEl.querySelector('#btn-close-enc')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'world_map') {
      this.overlayEl.classList.remove('battle-dock');
      const p = this.engine.player;
      const mapOrder: MapId[] = [
        'village',
        'forest_outer',
        'forest_deep',
        'notting_city',
        'soto_city',
        'star_dou_forest',
        'ice_fire_valley',
        'sea_god_island',
      ];
      const cards = mapOrder
        .map((id) => {
          const m = MAPS[id];
          const isHere = p.mapId === id;
          const canTravel = p.awakened || id === 'village';
          const quickSpots: Array<{ label: string; x: number; y: number }> = [];
          for (const npc of m.npcs.slice(0, 2)) {
            quickSpots.push({ label: npc.name.split(/[·（(]/)[0].trim().slice(0, 4), x: npc.x, y: npc.y });
          }
          if (m.beastSpawns.length > 0 && quickSpots.length < 3) {
            const sp = m.beastSpawns[Math.floor(m.beastSpawns.length / 2)];
            quickSpots.push({ label: '魂兽区', x: sp.x, y: sp.y });
          }
          const quickHtml =
            canTravel && quickSpots.length > 0
              ? `<div class="map-quick-row">${quickSpots
                  .map(
                    (qs) =>
                      `<button class="map-quick-pill" data-warp-map="${id}" data-warp-x="${qs.x}" data-warp-y="${qs.y}" data-warp-label="${this.escapeHtml(qs.label)}">⚡${this.escapeHtml(qs.label)}</button>`
                  )
                  .join('')}</div>`
              : '';
          return `
            <div class="bounty-row ${isHere ? 'ready' : ''}">
              <div class="bounty-main">
                <div class="bounty-title">
                  <span class="bounty-tag rep">${m.recommendedLevel}</span>
                  ${m.name} ${isHere ? '<span class="safe">(当前位置)</span>' : ''}
                </div>
                <div class="bounty-desc">${m.subtitle}（尺寸 ${m.width}×${m.height}）</div>
                ${quickHtml}
              </div>
              <button class="btn-claim-bounty" data-travel="${id}" ${isHere || !canTravel ? 'disabled' : ''}>
                ${isHere ? '所在' : !canTravel ? '需觉醒' : '传送'}
              </button>
            </div>
          `;
        })
        .join('');

      const anom = p.activeAnomaly;
      const anomBanner = anom
        ? `
          <div class="anomaly-banner-card">
            <div>
              <strong>🔥 大地图动态异象 · 【${MAPS[anom.mapId].name}】${anom.title}</strong>
              <div class="bounty-desc">Lv.${anom.level} · ${anom.years}年变异兽王（掉落精粹+${anom.rewardEssence} / 灵晶 / 套装神装）</div>
            </div>
            <button id="btn-go-anomaly" class="btn-claim-bounty">⚡ 直传围猎</button>
          </div>
        `
        : '';

      this.overlayEl.innerHTML = `
        <div class="modal-card quests-modal">
          <div class="shop-header">
            <span>🗺 斗罗大陆舆图（快速传送 & 地标直达）</span>
            <span class="coins-pill">当前：${MAPS[p.mapId].name}</span>
          </div>
          ${anomBanner}
          <div class="bounty-list" style="max-height: ${anom ? '210px' : '268px'};">${cards}</div>
          <div class="modal-actions">
            ${p.awakened ? `<button id="btn-roll-encounter" class="btn-mini btn-save-primary" style="margin-right:auto;">🎲 游历奇遇</button><button id="btn-roll-anomaly" class="btn-mini">🔥 探查异象</button>` : ''}
            <button id="btn-close-map" class="btn-secondary">关闭 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelector('#btn-go-anomaly')?.addEventListener('click', () => {
        this.engine.startWorldAnomalyBattle();
      });
      this.overlayEl.querySelector('#btn-roll-anomaly')?.addEventListener('click', () => {
        this.engine.triggerWorldAnomaly();
      });

      this.overlayEl.querySelectorAll('[data-travel]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.fastTravel((btn as HTMLElement).dataset.travel as MapId);
        });
      });
      this.overlayEl.querySelectorAll('[data-warp-map]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = btn as HTMLElement;
          this.engine.fastTravelToPoint(
            el.dataset.warpMap as MapId,
            Number(el.dataset.warpX),
            Number(el.dataset.warpY),
            el.dataset.warpLabel ?? '地标'
          );
        });
      });
      this.overlayEl.querySelector('#btn-roll-encounter')?.addEventListener('click', () => {
        this.engine.triggerRandomEncounter();
      });
      this.overlayEl.querySelector('#btn-close-map')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'tower') {
      this.overlayEl.classList.remove('battle-dock');
      const p = this.engine.player;
      const hellUnlocked = isHellRoadUnlocked(p);
      const hellCleared = p.hellRoadStage ?? 0;
      const godUnlocked = isGodTrialUnlocked(p);
      const activeGodPath: GodhoodPath = p.godhoodPath ?? this.godPath;
      const godStage = p.godhoodPath === activeGodPath ? (p.godTrialStage ?? 0) : 0;

      const clearedRaids = RAID_DUNGEONS.filter((r) => (p.raidClears?.[r.id] ?? 0) > 0).length;
      const rogueBest = p.rogueRun?.bestFloor ?? 0;
      const tTabs = `
        <div class="tab-bar tower-tab-bar">
          <button class="tab-btn ${this.towerTab === 'tower' ? 'active' : ''}" data-ttab="tower">🗼 试炼(${p.towerFloor})</button>
          <button class="tab-btn ${this.towerTab === 'raid' ? 'active' : ''}" data-ttab="raid">🔥 团本(${clearedRaids}/5)</button>
          <button class="tab-btn ${this.towerTab === 'rogue' ? 'active' : ''}" data-ttab="rogue">🌀 肉鸽(${rogueBest}层)</button>
          <button class="tab-btn ${this.towerTab === 'hell' ? 'active' : ''}" data-ttab="hell">🩸 地狱(${hellCleared}/3)</button>
          <button class="tab-btn ${this.towerTab === 'god' ? 'active' : ''}" data-ttab="god">👑 成神</button>
        </div>
      `;

      let tBody = '';
      let footerAction = '';
      if (this.towerTab === 'tower') {
        const nextFloorNum = Math.min(20, p.towerFloor + 1);
        const nextFloor = getTowerFloor(nextFloorNum)!;
        const enemy = getSoulBeastById(nextFloor.enemyId);
        const bonusLabel = nextFloor.bonusPetId
          ? `🎁 通关赠魂灵【${getPetDefById(nextFloor.bonusPetId).name}】`
          : nextFloor.bonusItem
            ? `🎁 ${getItemById(nextFloor.bonusItem.id)?.name ?? ''}×${nextFloor.bonusItem.count}`
            : '';

        const clearedBtns = Array.from({ length: p.towerFloor }, (_, i) => i + 1)
          .slice(-5)
          .map(
            (f) => `<button class="btn-mini" data-tower-floor="${f}">重刷${f}层</button>`
          )
          .join('');
        tBody = `
          <div class="quest-board-current">
            <div><strong>${
              p.towerFloor >= 20 ? '🏆 全20层制霸！可任意重刷第20层传说试炼！' : `下一挑战：第 ${nextFloorNum} 层 · ${nextFloor.title}`
            }</strong></div>
            <div class="qb-sub">守关强敌：${enemy.name}（Lv.${nextFloor.enemyLevel} · ${nextFloor.enemyYears}年）</div>
            <div class="bounty-reward" style="margin-top:4px;">首通奖励：+${nextFloor.rewardExp} 经验 · +${nextFloor.rewardCoins} 魂币 ${bonusLabel}</div>
          </div>
          <div class="qb-section-title">特色里程碑：第8层赠【翡翠天鹅】 · 第18层赠【三眼金猊】 · 第20层【十万年泰坦化身】</div>
          ${clearedBtns ? `<div class="tower-replay-row">${clearedBtns}</div>` : ''}
        `;
        footerAction = `<button id="btn-go-tower" class="btn-primary">${p.towerFloor > 0 && p.towerFloor < 20 ? `⚡ 继续挑战第 ${nextFloorNum} 层` : `⚔ 挑战第 ${nextFloorNum} 层`}</button>`;
      } else if (this.towerTab === 'raid') {
        const rows = RAID_DUNGEONS.map((r) => {
          const unlocked = isRaidUnlocked(p, r);
          const clears = p.raidClears?.[r.id] ?? 0;
          const tries = p.raidAttempts?.[r.id] ?? 0;
          const bestPct = p.raidBestHpPct?.[r.id];
          const recTxt =
            clears > 0
              ? `✓ 首通×${clears}`
              : tries > 0 && bestPct !== undefined
                ? `开荒${tries}次 · 最佳剩${bestPct}%`
                : '未开荒';
          const rewardParts = [`+${r.firstClear.coins}币`];
          for (const it of r.firstClear.items) {
            rewardParts.push(`${getItemById(it.id)?.name ?? it.id}×${it.count}`);
          }
          if (r.firstClear.boneId) {
            rewardParts.push(getSoulBoneById(r.firstClear.boneId)?.name ?? '极品魂骨');
          }
          if (r.firstClear.hiddenWeapon) {
            rewardParts.push(getHiddenWeaponById(r.firstClear.hiddenWeapon.id)?.name ?? '绝世暗器');
          }
          if (r.firstClear.permHp) rewardParts.push(`永久HP+${r.firstClear.permHp}`);
          if (r.firstClear.permAtk) rewardParts.push(`永久攻+${r.firstClear.permAtk}`);
          return `
            <div class="bounty-row ${clears > 0 ? 'ready' : ''}">
              <div class="bounty-main">
                <div class="bounty-title">
                  <span class="raid-diff-tag tier-${r.difficultyTier}">${r.difficultyLabel}</span>
                  <strong>${r.name} · ${r.bossTitle}</strong>
                  <span class="raid-record-pill ${clears > 0 ? 'cleared' : ''}">${recTxt}</span>
                </div>
                <div class="raid-mech-line">建议 Lv.${r.recommendedLevel}+ · ${r.mechanicsSummary.join(' · ')}</div>
                <div class="bounty-reward">${clears > 0 ? `重刷：+${Math.round(r.firstClear.coins * 0.45)}币 · 神赐灵晶×${r.repeatCrystalCount ?? 1}` : `首通：${rewardParts.join(' · ')}`}</div>
              </div>
              <button class="btn-claim-bounty" data-raid-id="${r.id}" ${!unlocked ? 'disabled' : ''}>
                ${!unlocked ? `需Lv${r.unlockLevel}` : clears > 0 ? '重刷' : '🔥 开荒'}
              </button>
            </div>
          `;
        }).join('');
        tBody = `
          <div class="qb-section-title" style="color:#fda4af;">高难秘境团本：多重机制（护卫减伤 / 逆鳞反伤盾 / 双王狂暴 / 三阶段 / 天劫限时），建议备足丹药暗器并召唤小队！</div>
          <div class="bounty-list" style="max-height: 245px;">${rows}</div>
        `;
      } else if (this.towerTab === 'rogue') {
        const run = p.rogueRun;
        const pacts = run?.pacts ?? [];
        const upSet = new Set(run?.upgradedBlessings ?? []);
        const ownedBlessings = (run?.blessings ?? [])
          .map((id) => getRogueBlessingById(id))
          .filter((x): x is NonNullable<typeof x> => Boolean(x));
        const activeSyns = getActiveRogueSynergies(run?.blessings ?? []);
        const ownedRelics = (run?.relics ?? [])
          .map((id) => getRogueRelicById(id))
          .filter((x): x is NonNullable<typeof x> => Boolean(x));
        const rewardMultPct = Math.round((getPactRewardMult(pacts) - 1) * 100);
        const pactHtml = ROGUE_PACTS.map((pt) => {
          const on = pacts.includes(pt.id);
          return `<button class="pact-pill ${on ? 'on' : ''}" data-toggle-pact="${pt.id}" style="border-color:${on ? pt.accentColor : 'rgba(100,116,139,0.45)'};color:${on ? pt.accentColor : '#94a3b8'}" ${run?.active ? 'disabled' : ''}>${pt.icon} ${pt.name}(${pt.shortDesc})</button>`;
        }).join('');
        const synHtml = activeSyns.length
          ? `<div class="rogue-syn-row">${activeSyns.map((s) => `<span class="rogue-syn-badge" style="border-color:${s.accentColor};color:${s.accentColor}">${s.icon} 羁绊·${s.name}</span>`).join('')}</div>`
          : '';
        const relicHtml = ownedRelics.length
          ? `<div class="rogue-owned-wrap">${ownedRelics.map((r) => `<span class="rogue-owned-chip relic" style="border-color:${r.accentColor};color:${r.accentColor}">${r.icon} ${r.name}</span>`).join('')}</div>`
          : '';
        const blessingHtml = ownedBlessings.length
          ? ownedBlessings
              .map(
                (b) =>
                  `<span class="rogue-owned-chip" style="border-color:${upSet.has(b.id) ? '#fde047' : b.accentColor};color:${upSet.has(b.id) ? '#fde047' : b.accentColor}">${upSet.has(b.id) ? '★' : b.icon} ${b.name}</span>`
              )
              .join('')
          : '<span class="qb-sub">尚无赐福，同流派凑齐 3 个自动觉醒终极羁绊！</span>';
        tBody = `
          <div class="quest-board-current">
            <div><strong>🌀 星斗无尽秘境 2.0 · 最高第 ${rogueBest} 层 ${rewardMultPct > 0 ? `<span class="safe">(赏金+${rewardMultPct}%)</span>` : ''}</strong></div>
            <div class="qb-sub">分支路线（精英奇物 / 灵泉升金 / 黑市祭坛）· 同系3赐福激活羁绊 · 每3层首领必掉奇物与套装神装！</div>
            <div class="bounty-reward" style="margin-top:3px;">${
              run?.active
                ? `当前：第 ${run.floor} 层 · HP ${Math.round(run.hpPct * 100)}% / MP ${Math.round(run.mpPct * 100)}% · 奇物 ${ownedRelics.length}`
                : '修罗契约（开局前勾选，叠加难度与神话掉率）：'
            }</div>
            ${!run?.active ? `<div class="pact-row">${pactHtml}</div>` : ''}
          </div>
          ${synHtml}
          ${relicHtml ? `<div class="qb-section-title">奇物（${ownedRelics.length}/8）：</div>${relicHtml}` : ''}
          <div class="qb-section-title">赐福（${ownedBlessings.length}/16）：</div>
          <div class="rogue-owned-wrap">${blessingHtml}</div>
          ${run?.active ? `<div style="margin-top:6px;"><button id="btn-rogue-abandon" class="btn-mini">放弃当前进度并重开</button></div>` : ''}
        `;
        footerAction = `<button id="btn-go-rogue" class="btn-primary">${
          run?.active
            ? run.pendingChoices.length > 0
              ? '✨ 选择本层赐福'
              : run.roomPhase
                ? '🚪 选择分支房间'
                : `🌀 继续第 ${run.floor} 层`
            : '🌀 开启秘境 2.0'
        }</button>`;
      } else if (this.towerTab === 'hell') {
        const rows = HELL_ROAD_STAGES.map((st) => {
          const cleared = hellCleared >= st.stage;
          const canGo = hellUnlocked && st.stage <= hellCleared + 1;
          const itemTxt = st.rewardItem
            ? ` · ${getItemById(st.rewardItem.id)?.name ?? st.rewardItem.id}×${st.rewardItem.count}`
            : '';
          return `
            <div class="bounty-row ${cleared ? 'ready' : ''}">
              <div class="bounty-main">
                <div class="bounty-title">
                  <span class="bounty-tag ${cleared ? 'mile' : 'rep'}">第${st.stage}关</span>
                  ${st.title}
                </div>
                <div class="bounty-desc">${st.subtitle}</div>
                <div class="bounty-reward">奖励：+${st.rewardExp}经验 · +${st.rewardCoins}魂币${itemTxt}${st.awakensDomain ? ' · ★杀神领域·修罗真域' : ''}</div>
              </div>
              <button class="btn-claim-bounty" data-hell-stage="${st.stage}" ${!canGo ? 'disabled' : ''}>
                ${!hellUnlocked ? '需Lv55/12层' : cleared ? '重刷' : canGo ? '🩸 挑战' : '未解锁'}
              </button>
            </div>
          `;
        }).join('');
        tBody = `
          <div class="qb-section-title" style="color:#fca5a5;">特殊规则：全程封禁普通魂环技！凭普攻、本命技、魂骨技、唐门暗器与领域通关！</div>
          <div class="bounty-list" style="max-height: 225px;">${rows}</div>
        `;
      } else {
        const stages = getGodTrialStagesByPath(activeGodPath);
        const pathSwitch = `
          <div class="god-path-bar">
            <button class="btn-mini ${activeGodPath === 'sea_god' ? 'btn-save-primary' : ''}" data-god-path="sea_god" ${p.godRingUnlocked && p.godhoodPath !== 'sea_god' ? 'disabled' : ''}>🔱 海神神考（控制/全体定身）</button>
            <button class="btn-mini ${activeGodPath === 'asura_god' ? 'btn-save-primary' : ''}" data-god-path="asura_god" ${p.godRingUnlocked && p.godhoodPath !== 'asura_god' ? 'disabled' : ''}>⚔ 修罗神考（爆发/双段灼烧）</button>
          </div>
        `;
        const rows = stages
          .map((st) => {
            const cleared = p.godhoodPath === activeGodPath && godStage >= st.stage;
            const canGo = godUnlocked && st.stage <= godStage + 1;
            const itemTxt = st.rewardItem
              ? ` · ${getItemById(st.rewardItem.id)?.name ?? st.rewardItem.id}×${st.rewardItem.count}`
              : '';
            return `
              <div class="bounty-row ${cleared ? 'ready' : ''}">
                <div class="bounty-main">
                  <div class="bounty-title">
                    <span class="bounty-tag ${cleared ? 'mile' : 'rep'}">${st.stage}考</span>
                    ${st.title}
                  </div>
                  <div class="bounty-desc">${st.subtitle}</div>
                  <div class="bounty-reward">奖励：+${st.rewardCoins}魂币${itemTxt}${st.ascendsToGod ? ' · 👑Lv.100 & 第10金红神环' : ''}</div>
                </div>
                <button class="btn-claim-bounty" data-god-stage="${st.stage}" ${!canGo ? 'disabled' : ''}>
                  ${!godUnlocked ? '需Lv90/20层' : cleared ? '重战' : canGo ? '👑 迎考' : '未解锁'}
                </button>
              </div>
            `;
          })
          .join('');
        tBody = `
          ${pathSwitch}
          <div class="bounty-list" style="max-height: 205px;">${rows}</div>
        `;
      }

      this.overlayEl.innerHTML = `
        <div class="modal-card quests-modal">
          <div class="shop-header">
            <span>🗼 终局试炼殿 · 试炼塔 / 地狱路 / 成神考</span>
            <span class="coins-pill">${p.godRingUnlocked ? '👑 百级神祇' : `Lv.${p.level} · ${p.towerFloor}/20层`}</span>
          </div>
          ${tTabs}
          ${tBody}
          <div class="modal-actions">
            <button id="btn-close-tower" class="btn-secondary">离开 [Esc]</button>
            ${footerAction}
          </div>
        </div>
      `;

      this.overlayEl.querySelectorAll('[data-ttab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.towerTab = (btn as HTMLElement).dataset.ttab as 'tower' | 'raid' | 'rogue' | 'hell' | 'god';
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelector('#btn-go-rogue')?.addEventListener('click', () => {
        this.engine.startOrContinueRogueRun();
      });
      this.overlayEl.querySelector('#btn-rogue-abandon')?.addEventListener('click', () => {
        this.engine.abandonRogueRun();
      });
      this.overlayEl.querySelectorAll('[data-toggle-pact]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.toggleRoguePact((btn as HTMLElement).dataset.togglePact as 'pact_swift' | 'pact_no_heal' | 'pact_double_shield' | 'pact_iron_foe');
        });
      });
      this.overlayEl.querySelectorAll('[data-raid-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.startRaidDungeon((btn as HTMLElement).dataset.raidId!);
        });
      });
      this.overlayEl.querySelectorAll('[data-god-path]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.godPath = (btn as HTMLElement).dataset.godPath as GodhoodPath;
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelector('#btn-go-tower')?.addEventListener('click', () => {
        this.engine.startTowerFloor(Math.min(20, p.towerFloor + 1));
      });
      this.overlayEl.querySelectorAll('[data-tower-floor]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.startTowerFloor(Number((btn as HTMLElement).dataset.towerFloor));
        });
      });
      this.overlayEl.querySelectorAll('[data-hell-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.startHellRoadStage(Number((btn as HTMLElement).dataset.hellStage));
        });
      });
      this.overlayEl.querySelectorAll('[data-god-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.startGodTrialStage(activeGodPath, Number((btn as HTMLElement).dataset.godStage));
        });
      });
      this.overlayEl.querySelector('#btn-close-tower')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'arena') {
      this.overlayEl.classList.remove('battle-dock');
      const p = this.engine.player;
      const latestTier = [...ARENA_TIERS]
        .reverse()
        .find((t) => p.arenaWins.includes(t.id));

      const rows = ARENA_TIERS.map((tier) => {
        const opp = getSoulBeastById(tier.opponentId);
        const cleared = p.arenaWins.includes(tier.id);
        const unlocked =
          !tier.requireTierId || p.arenaWins.includes(tier.requireTierId);
        const itemLabel = tier.firstClearItem
          ? ` · 首通赠 ${getItemById(tier.firstClearItem.id)?.name ?? ''}×${tier.firstClearItem.count}`
          : '';
        return `
          <div class="bounty-row ${cleared ? 'ready' : ''}">
            <div class="bounty-main">
              <div class="bounty-title">
                <span class="bounty-tag ${cleared ? 'mile' : 'rep'}">${tier.tierName}</span>
                ${opp.name}（Lv.${opp.levelRange[0]} · ${opp.martialSoulName ?? ''}）
              </div>
              <div class="bounty-desc">${opp.description}（建议 Lv.${tier.recommendedLevel}+）</div>
              <div class="bounty-reward">奖励：+${opp.expReward} 经验 · +${opp.coinReward} 魂币${cleared ? '（已首通）' : itemLabel}</div>
            </div>
            <div class="bounty-act">
              <button class="btn-claim-bounty" data-arena-tier="${tier.id}" ${!unlocked ? 'disabled' : ''}>
                ${!unlocked ? '未解锁' : cleared ? '再次挑战' : '⚔ 挑战'}
              </button>
            </div>
          </div>
        `;
      }).join('');

      const arenaTabs = `
        <div class="tab-bar">
          <button class="tab-btn ${this.arenaTab === 'ladder' ? 'active' : ''}" data-atab="ladder">⚔ 七阶斗魂擂台 (${p.arenaWins.length}/${ARENA_TIERS.length})</button>
          <button class="tab-btn ${this.arenaTab === 'tournament' ? 'active' : ''}" data-atab="tournament">🏆 全大陆精英赛 (${p.tournamentWins.length}/${TOURNAMENT_MATCHES.length})</button>
        </div>
      `;

      const tourRows = TOURNAMENT_MATCHES.map((m) => {
        const opp = getSoulBeastById(m.opponentId);
        const cleared = p.tournamentWins.includes(m.id);
        const unlocked =
          !m.requireMatchId || p.tournamentWins.includes(m.requireMatchId);
        const rewardParts = [`魂币+${m.firstClearCoins}`];
        for (const it of m.firstClearItems) {
          rewardParts.push(`${getItemById(it.id)?.name ?? it.id}×${it.count}`);
        }
        if (m.firstClearHiddenWeapon) {
          rewardParts.push(
            `${getHiddenWeaponById(m.firstClearHiddenWeapon.id)?.name ?? m.firstClearHiddenWeapon.id}×${m.firstClearHiddenWeapon.count}`
          );
        }
        return `
          <div class="bounty-row ${cleared ? 'ready' : ''}">
            <div class="bounty-main">
              <div class="bounty-title">
                <span class="bounty-tag ${cleared ? 'mile' : 'rep'}">${m.academyName}</span>
                ${m.roundName} · ${opp.name}（Lv.${opp.levelRange[0]}）
              </div>
              <div class="bounty-desc">词缀【${m.arenaModifierLabel}】：${m.arenaModifierDesc}（建议 Lv.${m.recommendedLevel}+）</div>
              <div class="bounty-reward">首通奖励：${rewardParts.join(' · ')}${cleared ? '（已夺胜）' : ''}</div>
            </div>
            <div class="bounty-act">
              <button class="btn-claim-bounty" data-tour-id="${m.id}" ${!unlocked ? 'disabled' : ''}>
                ${!unlocked ? '未解锁' : cleared ? '再次挑战' : '🏆 出战'}
              </button>
            </div>
          </div>
        `;
      }).join('');

      const bracketHtml = `
        <div class="tour-bracket">
          ${TOURNAMENT_MATCHES.map((m, idx) => {
            const cleared = p.tournamentWins.includes(m.id);
            const unlocked = !m.requireMatchId || p.tournamentWins.includes(m.requireMatchId);
            const shortName = m.academyName.replace('学院·冠军战', '').replace('学院', '');
            return `${idx > 0 ? '<span class="bracket-arrow">▸</span>' : ''}<div class="bracket-node ${cleared ? 'done' : unlocked ? 'cur' : 'lock'}">${cleared ? '✓' : idx + 1} ${shortName}</div>`;
          }).join('')}
          <span class="bracket-arrow">▸</span>
          ${
            p.tournamentWins.length >= 5 && !p.tournamentTrophyClaimed
              ? `<button id="btn-claim-trophy" class="bracket-node trophy ready">🏆 领奖杯</button>`
              : `<div class="bracket-node trophy ${p.tournamentTrophyClaimed ? 'done' : 'lock'}">${p.tournamentTrophyClaimed ? '👑 冠军' : '🏆 冠军'}</div>`
          }
        </div>
      `;

      this.overlayEl.innerHTML = `
        <div class="modal-card quests-modal">
          <div class="shop-header">
            <span>⚔ 斗罗斗魂擂台与全大陆精英赛</span>
            <span class="coins-pill">段位：${latestTier ? latestTier.tierName : '无段位'} · 精英 ${p.tournamentWins.length}/5</span>
          </div>
          ${arenaTabs}
          ${this.arenaTab === 'tournament' ? bracketHtml : ''}
          <div class="bounty-list" style="max-height: ${this.arenaTab === 'tournament' ? '205px' : '235px'};">${this.arenaTab === 'ladder' ? rows : tourRows}</div>
          <div class="modal-actions">
            <button id="btn-close-arena" class="btn-secondary">离开擂台 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelector('#btn-claim-trophy')?.addEventListener('click', () => {
        this.engine.claimTournamentTrophy();
      });

      this.overlayEl.querySelectorAll('[data-atab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.arenaTab = (btn as HTMLElement).dataset.atab as 'ladder' | 'tournament';
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelectorAll('[data-arena-tier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.startArenaChallenge((btn as HTMLElement).dataset.arenaTier!);
        });
      });
      this.overlayEl.querySelectorAll('[data-tour-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.startTournamentMatch((btn as HTMLElement).dataset.tourId!);
        });
      });
      this.overlayEl.querySelector('#btn-close-arena')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'quests') {
      this.overlayEl.classList.remove('battle-dock');
      const p = this.engine.player;
      const quest = getCurrentQuest(p);
      const questSummary = getQuestProgressSummary(p);
      const wildBeasts = SOUL_BEASTS.filter((b) => !b.isHuman);
      const discoveredCount = p.defeatedSpecies.length;
      const curIdx = Math.max(0, MAIN_QUEST_ORDER.indexOf(p.story.step));

      const qTabs = `
        <div class="tab-bar quest-tab-bar">
          <button class="tab-btn ${this.questTab === 'story' ? 'active' : ''}" data-qtab="story">📖 主线(${curIdx + 1}/${MAIN_QUEST_ORDER.length})</button>
          <button class="tab-btn ${this.questTab === 'faction' ? 'active' : ''}" data-qtab="faction">🎭 阵营剧情(${p.completedStoryChapters?.length ?? 0}/13)</button>
          <button class="tab-btn ${this.questTab === 'bounty' ? 'active' : ''}" data-qtab="bounty">📋 悬赏(${countClaimableBounties(p)})</button>
          <button class="tab-btn ${this.questTab === 'bestiary' ? 'active' : ''}" data-qtab="bestiary">🐉 图鉴(${discoveredCount})</button>
        </div>
      `;

      let qBody = '';
      if (this.questTab === 'story') {
        const volNames: Record<number, string> = {
          1: '卷一 · 圣魂启程与诺丁风云',
          2: '卷二 · 史莱克怪物与索托斗魂',
          3: '卷三 · 星斗森林与人面魔蛛',
          4: '卷四 · 毒斗罗与冰火两仪眼',
          5: '卷五 · 全大陆魂师学院精英赛',
          6: '卷六 · 星斗风云与森林之王',
          7: '卷七 · 海神九考与封号成神',
        };
        let lastVol = 0;
        const timelineHtml = MAIN_QUEST_ORDER.map((id, i) => {
          const def = MAIN_QUESTS[id];
          const done = i < curIdx || (id === 'q19_title_douluo_legend' && p.rings.length >= 9);
          const active = i === curIdx && !done;
          const volHeader =
            def.volume !== lastVol
              ? `<div class="story-vol-head">${volNames[def.volume] ?? `卷${def.volume}`}</div>`
              : '';
          lastVol = def.volume;
          return `${volHeader}
            <div class="story-row ${done ? 'done' : active ? 'active' : 'locked'}">
              <div class="story-row-top">
                <span class="story-badge">${done ? '✓' : active ? '★' : '🔒'} ${def.chapter}</span>
                <strong>${def.title}</strong>
              </div>
              ${
                active
                  ? `<div class="story-row-desc">${def.novelSummary}</div><div class="story-row-reward">目标：${def.objective}<br/>奖励：${def.rewardSummary}</div>`
                  : done
                    ? `<div class="story-row-desc">${def.novelSummary}</div>`
                    : ''
              }
            </div>
          `;
        }).join('');

        qBody = `
          <div class="quest-board-current">
            <div class="story-cur-head">
              <strong>★ ${quest.chapter} · ${quest.title}</strong>
              ${quest.targetMap ? `<button id="btn-quest-nav-modal" class="btn-mini-gold">🧭 寻路</button>` : ''}
            </div>
            <div class="qb-sub">${questSummary} · ${quest.objective}</div>
            <div class="story-novel-quote">${quest.novelSummary}</div>
          </div>
          <div class="story-timeline">${timelineHtml}</div>
        `;
      } else if (this.questTab === 'faction') {
        const doneSet = new Set(p.completedStoryChapters ?? []);
        const curFac = p.faction ?? this.selectedFactionView;
        const facCards = FACTIONS.map((f) => {
          const chs = getFactionChapters(f.id);
          const cnt = chs.filter((c) => doneSet.has(c.id)).length;
          const isPledged = p.faction === f.id;
          const isViewed = curFac === f.id;
          return `
            <button class="faction-card ${isViewed ? 'active' : ''} ${isPledged ? 'pledged' : ''}" data-fac-pick="${f.id}" style="border-color:${isViewed ? f.accentColor : 'rgba(100,116,139,0.4)'}">
              <div class="faction-card-name" style="color:${f.accentColor}">${f.name} ${isPledged ? '✓' : ''}</div>
              <div class="faction-card-bonus">${f.bonusDesc}</div>
              <div class="faction-card-prog">进度 ${cnt}/${chs.length}</div>
            </button>
          `;
        }).join('');
        const facChapters = getFactionChapters(curFac);
        const sideChapters = getSideChapters();
        const renderChapterRow = (ch: ReturnType<typeof getFactionChapters>[number]) => {
          const done = doneSet.has(ch.id);
          const open = isStoryChapterUnlocked(p, ch);
          const pUrl = getCompanionPortraitUrl(ch.speakerPortrait.kind, ch.speakerPortrait.id);
          return `
            <div class="bounty-row ${done ? 'ready' : ''}">
              <img class="party-roster-img" src="${pUrl}" alt="${ch.speakerName}" />
              <div class="bounty-main">
                <div class="bounty-title">
                  <span class="bounty-tag ${done ? 'mile' : 'rep'}" style="color:${ch.accentColor}">${ch.faction === 'side' ? '列传' : `第${ch.actNumber}幕`}</span>
                  <span style="color:${ch.accentColor}">${ch.title}</span>
                  ${done ? '<span class="bounty-prog">✓ 已通</span>' : `<span class="bounty-prog">Lv.${ch.minLevel}+</span>`}
                </div>
                <div class="bounty-desc">${ch.subtitle}</div>
              </div>
              <button class="btn-claim-bounty" data-open-chapter="${ch.id}" ${open ? '' : 'disabled'}>${done ? '重温' : open ? '▶ 演绎' : `Lv.${ch.minLevel}`}</button>
            </div>
          `;
        };
        qBody = `
          <div class="faction-card-grid">${facCards}</div>
          <div class="bounty-list" style="max-height: 205px;">
            <div class="story-vol-head">${FACTIONS.find((f) => f.id === curFac)?.name ?? '阵营'} · 专属三幕剧情</div>
            ${facChapters.map(renderChapterRow).join('')}
            <div class="story-vol-head">斗罗群英 · 人物独立列传（4 篇）</div>
            ${sideChapters.map(renderChapterRow).join('')}
          </div>
        `;
      } else if (this.questTab === 'bounty') {
        const bountyHtml = BOUNTY_QUESTS.map((b) => {
          const st = getBountyProgress(p, b);
          const itemText = b.itemReward
            ? ` · ${getItemById(b.itemReward.id)?.name ?? ''}×${b.itemReward.count}`
            : '';
          return `
            <div class="bounty-row ${st.claimable ? 'ready' : ''}">
              <div class="bounty-main">
                <div class="bounty-title">
                  <span class="bounty-tag ${b.repeatable ? 'rep' : 'mile'}">${b.repeatable ? '循环' : '里程碑'}</span>
                  ${b.title}
                  <span class="bounty-prog">(${st.current}/${st.target})</span>
                </div>
                <div class="bounty-desc">${b.description}</div>
                <div class="bounty-reward">奖励：+${b.expReward} 经验 · +${b.coinReward} 魂币${itemText}</div>
              </div>
              <div class="bounty-act">
                ${
                  st.completedOnce
                    ? '<span class="bounty-done">已领奖</span>'
                    : st.claimable
                      ? `<button class="btn-claim-bounty" data-bounty="${b.id}">领奖</button>`
                      : '<span class="bounty-pending">进行中</span>'
                }
              </div>
            </div>
          `;
        }).join('');
        qBody = `
          <div class="qb-section-title">悬赏委托（打怪 / 精英 / 切磋 / 爬塔得经验${isAtBottleneck(p) ? ' · 瓶颈期经验暂不累计' : ''}）</div>
          <div class="bounty-list" style="max-height: 248px;">${bountyHtml}</div>
        `;
      } else {
        const zones: Array<{ key: string; label: string }> = [
          { key: 'forest_outer', label: '猎魂森林·外围（10种）' },
          { key: 'forest_deep', label: '猎魂森林·深处（10种）' },
          { key: 'star_dou_forest', label: '星斗大森林（12种）' },
          { key: 'ice_fire_valley', label: '冰火两仪眼（5种）' },
          { key: 'sea_god_island', label: '海神岛（8种）' },
        ];
        qBody = `<div class="story-timeline" style="max-height: 270px;">${zones
          .map((z) => {
            const list = wildBeasts.filter((wb) => wb.zone === z.key);
            const chips = list
              .map((b) => {
                const killed = p.defeatedSpecies.includes(b.id);
                return `<span class="bestiary-chip ${killed ? 'killed' : ''} ${b.isBoss ? 'boss-chip' : ''}" title="${b.description} · ${b.yearRange[0]}~${b.yearRange[1]}年">${
                  killed ? '✓ ' : '? '
                }${b.isBoss ? '👑' : ''}${b.name}</span>`;
              })
              .join('');
            return `<div class="story-vol-head">${z.label}</div><div class="bestiary-grid" style="margin-bottom:6px;">${chips}</div>`;
          })
          .join('')}</div>`;
      }

      this.overlayEl.innerHTML = `
        <div class="modal-card quests-modal">
          <div class="shop-header">
            <span>📜 斗罗七卷史诗 · 悬赏与图鉴</span>
            <span class="coins-pill">主线 ${curIdx + 1}/37 · 图鉴 ${discoveredCount}/${wildBeasts.length}</span>
          </div>
          ${qTabs}
          ${qBody}
          <div class="modal-actions">
            <button id="btn-close-quests" class="btn-secondary">关闭 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelectorAll('[data-qtab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.questTab = (btn as HTMLElement).dataset.qtab as 'story' | 'faction' | 'bounty' | 'bestiary';
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelectorAll('[data-fac-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fid = (btn as HTMLElement).dataset.facPick as 'shrek' | 'spirit_hall' | 'haotian';
          this.selectedFactionView = fid;
          this.engine.pledgeFactionAction(fid);
        });
      });
      this.overlayEl.querySelectorAll('[data-open-chapter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.openStoryChapter((btn as HTMLElement).dataset.openChapter!);
        });
      });
      this.overlayEl.querySelector('#btn-quest-nav-modal')?.addEventListener('click', () => {
        this.engine.autoNavigateToQuest();
      });
      this.overlayEl.querySelectorAll('.btn-claim-bounty').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.claimBounty((btn as HTMLElement).dataset.bounty!);
        });
      });
      this.overlayEl.querySelector('#btn-close-quests')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'story_scene' && this.engine.activeStoryScene) {
      this.overlayEl.classList.remove('battle-dock');
      const sc = this.engine.activeStoryScene;
      const ch = getStoryChapterById(sc.chapterId);
      if (ch) {
        const speakerUrl = getCompanionPortraitUrl(ch.speakerPortrait.kind, ch.speakerPortrait.id);
        const heroUrl = getAvatarPortraitUrl(this.engine.player.avatarId);
        const selected = sc.selectedChoiceId
          ? ch.choices.find((c) => c.id === sc.selectedChoiceId)
          : undefined;
        const linesHtml = (selected ? selected.responseLines : ch.openingLines)
          .map((l) => `<p>${this.escapeHtml(l)}</p>`)
          .join('');
        const actionsHtml = selected
          ? `<button id="btn-story-proceed" class="btn-primary">${selected.battle ? `⚔ 迎战：${this.escapeHtml(selected.battle.label)}` : '✨ 领取结局收获'}</button>`
          : ch.choices
              .map(
                (c) => `
                <button class="story-choice-card" data-story-choice="${c.id}" style="border-color:${ch.accentColor}">
                  <strong>${this.escapeHtml(c.label)}</strong>
                  <span>${this.escapeHtml(c.hint)}</span>
                </button>
              `
              )
              .join('');

        this.overlayEl.innerHTML = `
          <div class="modal-card story-theater-modal" style="border-color:${ch.accentColor}">
            <div class="shop-header">
              <span style="color:${ch.accentColor}">🎭 ${this.escapeHtml(ch.title)}</span>
              <span class="coins-pill">${this.escapeHtml(ch.speakerName)}</span>
            </div>
            <div class="story-portraits-row">
              <div class="story-actor-box">
                <img class="story-portrait-img" src="${heroUrl}" alt="${this.escapeHtml(this.engine.player.name)}" />
                <span>${this.escapeHtml(this.engine.player.name)}</span>
              </div>
              <div class="story-vs-crest" style="color:${ch.accentColor}">✦</div>
              <div class="story-actor-box">
                <img class="story-portrait-img" src="${speakerUrl}" alt="${this.escapeHtml(ch.speakerName)}" />
                <span style="color:${ch.accentColor}">${this.escapeHtml(ch.speakerName)}</span>
              </div>
            </div>
            <div class="story-dialogue-box">${linesHtml}</div>
            <div class="${selected ? 'modal-actions' : 'story-choices-grid'}">
              ${actionsHtml}
              ${!selected ? '' : `<button id="btn-story-cancel" class="btn-secondary">暂缓 [Esc]</button>`}
            </div>
            ${!selected ? `<div class="modal-actions"><button id="btn-story-cancel" class="btn-secondary">离开 [Esc]</button></div>` : ''}
          </div>
        `;

        this.overlayEl.querySelectorAll('[data-story-choice]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.engine.chooseStoryBranch((btn as HTMLElement).dataset.storyChoice!);
          });
        });
        this.overlayEl.querySelector('#btn-story-proceed')?.addEventListener('click', () => {
          this.engine.proceedStoryScene();
        });
        this.overlayEl.querySelector('#btn-story-cancel')?.addEventListener('click', () => {
          this.engine.closeModalToExplore();
        });
        return;
      }
    }

    if (mode === 'dialogue' && this.engine.dialogue) {
      this.overlayEl.classList.remove('battle-dock');
      const d = this.engine.dialogue;
      const npcPortrait = getNpcPortraitUrl(d.portraitId);
      const portraitHtml = npcPortrait
        ? `<img class="dialogue-portrait-img" src="${npcPortrait}" alt="${this.escapeHtml(d.speaker)}" />`
        : d.portraitId
          ? `<canvas id="dialogue-npc-canvas" width="84" height="84"></canvas>`
          : `<div class="dialogue-crest">✦</div>`;

      this.overlayEl.innerHTML = `
        <div class="dialogue-box">
          <div class="dialogue-portrait-frame">${portraitHtml}</div>
          <div class="dialogue-main">
            <div class="dialogue-speaker">${this.escapeHtml(d.speaker)}</div>
            <div class="dialogue-lines">${d.lines.map((l) => `<p>${this.escapeHtml(l)}</p>`).join('')}</div>
            <div class="dialogue-footer">
              ${
                d.actionLabel
                  ? `<button id="btn-close-dialogue" class="btn-secondary">稍后再来</button>
                     <button id="btn-action-dialogue" class="btn-primary">${this.escapeHtml(d.actionLabel)}</button>`
                  : `<button id="btn-close-dialogue" class="btn-primary">继续 [空格/E]</button>`
              }
            </div>
          </div>
        </div>
      `;
      const npcCanvas = this.overlayEl.querySelector('#dialogue-npc-canvas') as HTMLCanvasElement | null;
      if (npcCanvas && d.portraitId) {
        const nctx = npcCanvas.getContext('2d');
        if (nctx) {
          nctx.imageSmoothingEnabled = true;
          nctx.imageSmoothingQuality = 'high';
          const sp = getBattleHumanOpponentCanvas(d.portraitId);
          nctx.drawImage(sp, 2, 4, 80, 80);
        }
      }
      this.overlayEl.querySelector('#btn-close-dialogue')?.addEventListener('click', () => {
        this.engine.closeDialogue();
      });
      this.overlayEl.querySelector('#btn-action-dialogue')?.addEventListener('click', () => {
        this.engine.triggerDialogueAction();
      });
      return;
    }

    if (mode === 'shop') {
      this.overlayEl.classList.remove('battle-dock');
      const qtyBar = ([1, 5, 10] as const)
        .map(
          (q) =>
            `<button class="btn-mini ${this.shopQty === q ? 'btn-save-primary' : ''}" data-shop-qty="${q}">×${q}</button>`
        )
        .join('');
      const rows = ITEMS.map((item) => {
        const owned = this.engine.player.items[item.id] ?? 0;
        const total = item.price * this.shopQty;
        const canBuy = this.engine.player.coins >= total;
        return `
          <div class="shop-row">
            <div class="shop-info">
              <div class="shop-name">${item.name} <span class="shop-owned">(已有 ${owned})</span></div>
              <div class="shop-desc">${item.description}</div>
            </div>
            <button class="btn-buy ${canBuy ? '' : 'disabled'}" data-buy="${item.id}" ${canBuy ? '' : 'disabled'}>
              ${this.shopQty > 1 ? `×${this.shopQty} · ` : ''}${total} 币
            </button>
          </div>
        `;
      }).join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card shop-card">
          <div class="shop-header">
            <span>百草灵药铺</span>
            <div class="shop-qty-bar">${qtyBar}<span class="coins-pill"><span class="coin-dot">币</span> ${this.engine.player.coins}</span></div>
          </div>
          <div class="shop-list">${rows}</div>
          <div class="modal-actions">
            <button id="btn-shop-rest" class="btn-mini btn-save-primary" style="margin-right:auto;">✨ 免费调息回满</button>
            <button id="btn-close-shop" class="btn-secondary">离开店铺</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelectorAll('[data-shop-qty]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.shopQty = Number((btn as HTMLElement).dataset.shopQty) as 1 | 5 | 10;
          this.renderOverlay();
        });
      });
      this.overlayEl.querySelectorAll('.btn-buy').forEach((btn) => {
        btn.addEventListener('click', () =>
          this.engine.buyItem((btn as HTMLElement).dataset.buy!, this.shopQty)
        );
      });
      this.overlayEl.querySelector('#btn-shop-rest')?.addEventListener('click', () => {
        this.engine.restAtShop();
      });
      this.overlayEl.querySelector('#btn-close-shop')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'absorb' && this.engine.pendingDrop) {
      this.overlayEl.classList.remove('battle-dock');
      const drop = this.engine.pendingDrop;
      const hex = getRingHexColor(drop.color);
      const heartCount = this.engine.player.items['heart_pill'] ?? 0;
      const mentalPillCount = this.engine.player.items['mental_pill'] ?? 0;
      const mInfo = getMentalBonuses(this.engine.player);
      const baseLimit = drop.baseSafeLimit ?? getRingLimit(drop.ringIndex);
      const mentalLimitBonus = Math.max(0, drop.safeLimit - baseLimit);
      const isOverLimit = drop.years > drop.safeLimit;
      const ratePct = Math.round(
        calcAbsorptionRate(
          drop.years,
          drop.ringIndex,
          this.useHeartPillChecked,
          drop.safeLimit,
          mInfo.mentalPower
        ) * 100
      );
      const targetSoulName = getMartialSoulById(
        drop.targetSoulSlot === 2 ? this.engine.player.secondarySoulId : this.engine.player.martialSoulId
      )?.name ?? '武魂';

      this.overlayEl.innerHTML = `
        <div class="modal-card absorb-card">
          <div class="modal-eyebrow">魂环凝结 · ${drop.targetSoulSlot === 2 ? '第二武魂' : '第一武魂'}【${targetSoulName}】第 ${drop.ringIndex} 魂环</div>
          ${
            drop.canToggleSlot
              ? `<div class="absorb-slot-bar">
                  <span>双生武魂可选吸收位：</span>
                  <button id="btn-toggle-absorb-slot" class="twin-switch-btn">⇄ 改由${drop.targetSoulSlot === 2 ? '第一武魂' : '第二武魂'}吸收</button>
                </div>`
              : ''
          }
          <div class="absorb-ring-preview">
            <div class="ring-orb large" style="border-color:${hex}; box-shadow:0 0 18px ${hex}"></div>
            <div>
              <div class="absorb-title" style="color:${hex}">${getRingColorLabel(drop.color)} · ${drop.years} 年</div>
              <div class="absorb-beast">出自：${drop.beastName}</div>
            </div>
          </div>
          <div class="absorb-stats">
            <div>基础上限 ${baseLimit} 年 + 精神扩限 <strong class="safe">+${mentalLimitBonus} 年</strong> = 安全极限 <strong>${drop.safeLimit} 年</strong> ${isOverLimit ? '<span class="warn">(已超限！)</span>' : '<span class="safe">(安全范围)</span>'}</div>
            <div>当前精神力：<strong style="color:${mInfo.realm.color}">${mInfo.mentalPower}【${mInfo.realm.name}】</strong>（越级稳魂 +${Math.round(mInfo.absorbBonus * 100)}%）</div>
            <div>预计吸收成功率：<strong class="${ratePct >= 80 ? 'safe' : ratePct >= 55 ? 'warn-amber' : 'warn'}">${ratePct}%</strong></div>
          </div>
          <div class="awaken-skill-box">
            <strong>第 ${drop.ringIndex} 魂技·${drop.skill.name}</strong>
            ${
              drop.linkageName
                ? `<span class="linkage-badge ${drop.linkageTier ?? 'fusion'}">${drop.linkageName}</span>`
                : drop.affinityMatched
                  ? '<span class="affinity-badge">系别契合 +15%威力</span>'
                  : ''
            }
            <div>${drop.skill.description}（耗蓝 ${drop.skill.mpCost}）</div>
            ${drop.linkageDesc ? `<div class="linkage-desc-line">联动增益：${drop.linkageDesc}</div>` : ''}
          </div>
          ${
            drop.bonusSkill
              ? `<div class="awaken-skill-box red-dual-box">
                  <strong>★ 十万年红环第二魂技·${drop.bonusSkill.name}</strong>
                  <span class="red-dual-tag">红环双技</span>
                  <div>${drop.bonusSkill.description}（耗蓝 ${drop.bonusSkill.mpCost}）</div>
                </div>`
              : ''
          }
          ${
            isOverLimit
              ? `
            <label class="heart-pill-check ${heartCount === 0 ? 'disabled' : ''}">
              <input id="chk-heart-pill" type="checkbox" ${this.useHeartPillChecked ? 'checked' : ''} ${heartCount === 0 ? 'disabled' : ''} />
              使用【护心丹】成功率 +28%（持有：${heartCount}）
            </label>
          `
              : ''
          }
          ${
            isOverLimit && mentalPillCount > 0
              ? `<button id="btn-absorb-mental-pill" class="btn-mental-pill">🧠 服用【紫极凝神丹】（精神力 +45 · 扩限提概率，持有：${mentalPillCount}）</button>`
              : ''
          }
          ${
            isOverLimit && ratePct < 75
              ? `<div class="absorb-tip">提示：在【角色】加点「精神」、蒲团冥想或服用【紫极凝神丹】可大幅提高年限上限与成功率！</div>`
              : ''
          }
          <div class="modal-actions">
            <button id="btn-discard-ring" class="btn-secondary">放弃此环</button>
            <button id="btn-absorb-ring" class="btn-primary">盘膝吸收魂环</button>
          </div>
        </div>
      `;

      const chk = this.overlayEl.querySelector('#chk-heart-pill') as HTMLInputElement | null;
      chk?.addEventListener('change', () => {
        this.useHeartPillChecked = chk.checked;
        this.renderOverlay();
      });
      this.overlayEl.querySelector('#btn-absorb-mental-pill')?.addEventListener('click', () => {
        this.engine.useMentalPillInAbsorb();
      });
      this.overlayEl.querySelector('#btn-absorb-ring')?.addEventListener('click', () => {
        this.engine.confirmAbsorbRing(this.useHeartPillChecked);
      });
      this.overlayEl.querySelector('#btn-discard-ring')?.addEventListener('click', () => {
        this.engine.discardRingDrop();
      });
      this.overlayEl.querySelector('#btn-toggle-absorb-slot')?.addEventListener('click', () => {
        this.engine.togglePendingDropSoulSlot();
      });
      return;
    }

    if (mode === 'battle' && this.engine.battle) {
      this.overlayEl.classList.add('battle-dock');
      const b = this.engine.battle;
      const isPlayerTurn = b.turn === 'player';
      const soul = getMartialSoulById(this.engine.player.martialSoulId);
      const telegraphing = isEnemyTelegraphingHeavy(b);
      const focused = getFocusedEnemy(b);
      const aliveEnemies = b.enemies.filter((e) => e.hp > 0);
      const canCapture =
        !focused.def.isHuman && !b.towerFloor && aliveEnemies.length <= 1;
      const isAuto = this.engine.player.autoBattle;
      const resReady = b.soulResonance >= 3 && this.engine.player.rings.length > 0;
      const fusionReady = canUseFusionSkill(b);
      const canSummonMidBattle =
        b.companions.length === 0 && (this.engine.player.unlockedCompanions?.length ?? 0) > 0;

      const railSpecialBtn = b.activeFusionDef
        ? `<button id="bat-fusion" class="mh-cmd-btn special ${fusionReady ? 'fusion-ready' : ''}" title="${this.escapeHtml(b.activeFusionDef.name)}" ${!isPlayerTurn || !fusionReady ? 'disabled' : ''}><span>🔥 融合</span><kbd>${fusionReady ? 'MAX' : `${b.fusionEnergy}%`}</kbd></button>`
        : canSummonMidBattle
          ? `<button id="bat-summon-party" class="mh-cmd-btn summon" ${!isPlayerTurn ? 'disabled' : ''}><span>📣 召援</span><kbd>助阵</kbd></button>`
          : '';

      const railTargetBtn =
        b.enemies.length > 1
          ? `<button id="bat-cycle-target" class="mh-cmd-btn target" title="当前集火：${this.escapeHtml(focused.def.name)}" ${!isPlayerTurn || aliveEnemies.length <= 1 ? 'disabled' : ''}><span>🎯 集火</span><kbd>Tab</kbd></button>`
          : '';

      let popupHtml = '';
      if (this.battleSubmenu === 'skills') {
        const skills = this.engine.getBattleSkills();
        const p = this.engine.player;
        const curSoulName = getMartialSoulById(getActiveMartialSoulId(p))?.name ?? '武魂';
        const othSoulName = getMartialSoulById(
          p.activeSoulSlot === 2 ? p.martialSoulId : p.secondarySoulId
        )?.name;
        const twinSwitchBtn = p.secondarySoulId
          ? `<button id="bat-switch-soul" class="bat-switch-soul-btn" ${!isPlayerTurn ? 'disabled' : ''}>⇄ 切换武魂：${curSoulName} → ${othSoulName ?? ''}（不耗回合）</button>`
          : '';
        const eqDom = getDomainById(p.equippedDomainId);
        const domainBtn =
          eqDom && !b.domainUsed
            ? `<button id="bat-domain" class="bat-domain-btn" style="border-color:${eqDom.accentColor};color:${eqDom.accentColor};" ${!isPlayerTurn ? 'disabled' : ''}>🌐 展开【${eqDom.name}】（0MP · 4回合 · 限1次）</button>`
            : '';
        popupHtml = `
          <div class="mh-pop-panel mh-hud-interactive">
            <div class="mh-pop-head">
              <span>✨ 法术 · 武魂技${resReady ? ' <em class="mh-burst-hint">★真身就绪</em>' : ''}</span>
              <button id="bat-back" class="mh-pop-close" title="关闭 (Esc)">✕</button>
            </div>
            <div class="battle-sub-list mh-sub-list">
              ${twinSwitchBtn}
              ${domainBtn}
              ${skills
                .map((entry, i) => {
                  const cost = entry.effectiveMpCost ?? entry.skill.mpCost;
                  const noMp = this.engine.player.mp < cost;
                  const isSealed = Boolean(entry.sealedReason);
                  const badgeColor = entry.ringColor ? getRingHexColor(entry.ringColor) : '#38bdf8';
                  const tierChip = isSealed
                    ? `<span class="sealed-skill-tag">地狱禁技</span>`
                    : entry.kind === 'god'
                      ? `<span class="god-skill-tag">百级神技</span>`
                      : entry.kind === 'bone'
                        ? `<span class="bone-skill-tag">魂骨技</span>`
                        : entry.isDualRedSkill
                          ? `<span class="red-dual-tag">红环双技</span>`
                          : entry.kind === 'ring' && entry.linkageBadge
                            ? `<span class="linkage-badge ${entry.linkageTier ?? 'fusion'}">${entry.linkageBadge}</span>`
                            : '';
                  const burstMark =
                    !isSealed && entry.kind === 'ring' && entry.isResonanceReady
                      ? '<span class="burst-tag">★真身</span>'
                      : '';
                  const aoeMark = entry.skill.isAoe
                    ? '<span class="aoe-tag">群体</span>'
                    : '';
                  const tacMarks = (entry.tacticalTags ?? [])
                    .slice(0, 2)
                    .map((t) => `<span class="tactical-tag ${t.kind}">${t.label}</span>`)
                    .join('');
                  const hasBreakTag = Boolean(entry.tacticalTags?.some((t) => t.kind === 'break'));
                  return `
                    <button class="bat-skill-btn ${!isSealed && entry.kind === 'ring' && entry.isResonanceReady ? 'resonance-ready' : ''} ${hasBreakTag ? 'tactical-break' : ''} ${isSealed ? 'sealed-skill' : ''}" data-skill-idx="${i}" title="${this.escapeHtml(isSealed ? entry.sealedReason! : entry.linkageSummary ?? entry.skill.description)}" ${!isPlayerTurn || noMp || isSealed ? 'disabled' : ''}>
                      <span class="skill-dot" style="background:${badgeColor}"></span>
                      <span class="skill-name">${entry.skill.name} ${aoeMark}${tierChip}${tacMarks}${burstMark}</span>
                      <span class="skill-cost">${isSealed ? '封' : `${cost} MP`}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;
      } else if (this.battleSubmenu === 'items') {
        const hpCount = this.engine.player.items['hp_potion'] ?? 0;
        const mpCount = this.engine.player.items['mp_potion'] ?? 0;
        const cleanseCount = this.engine.player.items['cleanse_pill'] ?? 0;
        const hasteCount = this.engine.player.items['haste_pill'] ?? 0;
        const resCount = this.engine.player.items['resonance_pill'] ?? 0;
        const hasDot = b.playerStatuses.some((s) => s.type === 'poison' || s.type === 'burn');
        const hwBtns = HIDDEN_WEAPONS.filter(
          (w) => (this.engine.player.hiddenWeapons[w.id] ?? 0) > 0
        )
          .map((w) => {
            const cnt = this.engine.player.hiddenWeapons[w.id] ?? 0;
            return `<button class="bat-item-btn bat-hw-btn" data-hw="${w.id}" style="border-color:${w.accentColor};color:${w.accentColor};" ${!isPlayerTurn ? 'disabled' : ''}>🎯 ${w.name}${w.isAoe ? ' [群体]' : ''}${telegraphing ? ' ⚡破招' : ''}${(focused.shield ?? 0) > 0 ? ' 🛡破盾' : ''}（0MP · 破甲${Math.round(w.armorPen * 100)}%） ×${cnt}</button>`;
          })
          .join('');
        popupHtml = `
          <div class="mh-pop-panel mh-hud-interactive">
            <div class="mh-pop-head">
              <span>💊 道具 · 丹药与唐门暗器</span>
              <button id="bat-back" class="mh-pop-close" title="关闭 (Esc)">✕</button>
            </div>
            <div class="battle-sub-list mh-sub-list">
              <button class="bat-item-btn" data-item="hp_potion" ${!isPlayerTurn || hpCount <= 0 ? 'disabled' : ''}>
                金疮药（+45%生命） ×${hpCount}
              </button>
              <button class="bat-item-btn" data-item="mp_potion" ${!isPlayerTurn || mpCount <= 0 ? 'disabled' : ''}>
                回魂丹（+50%魂力） ×${mpCount}
              </button>
              <button class="bat-item-btn ${hasDot && cleanseCount > 0 ? 'bat-item-urgent' : ''}" data-item="cleanse_pill" ${!isPlayerTurn || cleanseCount <= 0 ? 'disabled' : ''}>
                ${hasDot ? '⚠ ' : ''}清心解毒丹（驱毒灼+22%HP） ×${cleanseCount}
              </button>
              <button class="bat-item-btn" data-item="haste_pill" ${!isPlayerTurn || hasteCount <= 0 ? 'disabled' : ''}>
                疾风提速散（速+45%·抢先手） ×${hasteCount}
              </button>
              <button class="bat-item-btn" data-item="resonance_pill" ${!isPlayerTurn || resCount <= 0 ? 'disabled' : ''}>
                凝魂共鸣露（融合+35·+25%MP） ×${resCount}
              </button>
              ${hwBtns}
            </div>
          </div>
        `;
      }

      const raidDef = b.raidDungeonId ? getRaidDungeonById(b.raidDungeonId) : undefined;
      const escRedPct = Math.round(getRaidEscortReduction(b, focused) * 100);
      const raidHeadBadges = raidDef
        ? `<span class="raid-hud-pill">🔥 秘境${raidDef.mechanics.enrageTurn ? ` ${b.roundNumber}/${raidDef.mechanics.enrageTurn}回` : ''}</span>${
            isRaidSoloPressureActive(b)
              ? `<span class="raid-hud-pill danger-pulse">⚠ 独行神罚(-65%攻·召援破除)</span>`
              : ''
          }${
            escRedPct > 0 ? `<span class="raid-hud-pill warn">🛡护卫-${escRedPct}%</span>` : ''
          }${
            (focused.shield ?? 0) > 0 ? `<span class="raid-hud-pill shield">盾${focused.shield}</span>` : ''
          }`
        : '';
      const battleSpeed = this.engine.player.battleSpeed === 2 ? 2 : 1;
      this.overlayEl.innerHTML = `
        <div class="mh-cmd-rail mh-hud-interactive">
          <div class="mh-rail-title"><span>指令</span><button id="bat-speed" class="mh-speed-btn ${battleSpeed === 2 ? 'on' : ''}" title="切换战斗动画倍速 (1× / 2×)">${battleSpeed}×</button></div>
          <button id="bat-basic" class="mh-cmd-btn primary" title="${this.escapeHtml(soul?.basicAttackName ?? '攻击')} (+8MP · 共鸣+1)" ${!isPlayerTurn ? 'disabled' : ''}><span>⚔ 攻击</span><kbd>Q</kbd></button>
          <button id="bat-skills" class="mh-cmd-btn ${this.battleSubmenu === 'skills' ? 'active' : ''} ${resReady ? 'resonance-ready' : ''}" title="武魂技 / 领域 / 双生切换" ${!isPlayerTurn ? 'disabled' : ''}><span>✨ 法术</span><kbd>W</kbd></button>
          <button id="bat-items" class="mh-cmd-btn ${this.battleSubmenu === 'items' ? 'active' : ''}" title="丹药与唐门暗器" ${!isPlayerTurn ? 'disabled' : ''}><span>💊 道具</span><kbd>E</kbd></button>
          <button id="bat-guard" class="mh-cmd-btn ${telegraphing ? 'guard-pulse' : ''}" title="${telegraphing ? '完美格挡蓄力重击减伤62% (+22MP)' : '格挡减伤45% (+22MP)'}" ${!isPlayerTurn ? 'disabled' : ''}><span>🛡 防御</span><kbd>D</kbd></button>
          <button id="bat-capture" class="mh-cmd-btn" title="仅限单只残血野兽" ${!isPlayerTurn || !canCapture ? 'disabled' : ''}><span>🔮 捕捉</span><kbd>宠</kbd></button>
          ${railSpecialBtn}
          ${railTargetBtn}
          <button id="bat-auto" class="mh-cmd-btn auto ${isAuto ? 'on' : ''}"><span>🤖 ${isAuto ? '取消' : '自动'}</span><kbd>挂</kbd></button>
          <button id="bat-flee" class="mh-cmd-btn flee" ${!isPlayerTurn ? 'disabled' : ''}><span>💨 逃跑</span><kbd>退</kbd></button>
        </div>
        ${popupHtml}
        <div class="mh-log-box">
          <div class="mh-log-head">战况实录${raidHeadBadges}${b.enemies.length > 1 ? ` · 集火：${this.escapeHtml(focused.def.name.split('·')[0])}` : ''}</div>
          ${b.logs
            .slice(-3)
            .map((l) => {
              const cls = l.includes('破招')
                ? 'break'
                : l.includes('毒') || l.includes('灼')
                  ? 'poison'
                  : l.includes('恢复') || l.includes('回血') || l.includes('护盾')
                    ? 'heal'
                    : '';
              return `<div class="mh-log-line ${cls}">• ${this.escapeHtml(l)}</div>`;
            })
            .join('')}
        </div>
      `;

      this.overlayEl.querySelector('#bat-cycle-target')?.addEventListener('click', () => {
        this.engine.cycleBattleTargetAction();
      });
      this.overlayEl.querySelector('#bat-speed')?.addEventListener('click', () => {
        this.engine.toggleBattleSpeed();
      });
      this.overlayEl.querySelector('#bat-auto')?.addEventListener('click', () => {
        this.engine.toggleAutoBattle();
      });
      this.overlayEl.querySelector('#bat-fusion')?.addEventListener('click', () => {
        this.engine.battleActionFusion();
      });
      this.overlayEl.querySelector('#bat-summon-party')?.addEventListener('click', () => {
        this.engine.battleActionSummonParty();
      });
      this.overlayEl.querySelector('#bat-basic')?.addEventListener('click', () => {
        this.battleSubmenu = 'root';
        this.engine.battleActionBasic();
      });
      this.overlayEl.querySelector('#bat-guard')?.addEventListener('click', () => {
        this.battleSubmenu = 'root';
        this.engine.battleActionGuard();
      });
      this.overlayEl.querySelector('#bat-capture')?.addEventListener('click', () => {
        this.battleSubmenu = 'root';
        this.engine.battleActionCapture();
      });
      this.overlayEl.querySelector('#bat-skills')?.addEventListener('click', () => {
        this.toggleBattleSubmenu('skills');
      });
      this.overlayEl.querySelector('#bat-items')?.addEventListener('click', () => {
        this.toggleBattleSubmenu('items');
      });
      this.overlayEl.querySelector('#bat-flee')?.addEventListener('click', () => {
        this.battleSubmenu = 'root';
        this.engine.battleActionFlee();
      });
      this.overlayEl.querySelector('#bat-switch-soul')?.addEventListener('click', () => {
        this.engine.switchActiveSoulSlot();
      });
      this.overlayEl.querySelector('#bat-domain')?.addEventListener('click', () => {
        this.battleSubmenu = 'root';
        this.engine.battleActionDomain();
      });
      this.overlayEl.querySelector('#bat-back')?.addEventListener('click', () => {
        this.closeBattleSubmenu();
      });
      this.overlayEl.querySelectorAll('.bat-skill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number((btn as HTMLElement).dataset.skillIdx);
          const skills = this.engine.getBattleSkills();
          if (skills[idx]) {
            this.battleSubmenu = 'root';
            this.engine.battleActionSkill(skills[idx]);
          }
        });
      });
      this.overlayEl.querySelectorAll('.bat-item-btn[data-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.item as
            | 'hp_potion'
            | 'mp_potion'
            | 'cleanse_pill'
            | 'haste_pill'
            | 'resonance_pill';
          this.battleSubmenu = 'root';
          this.engine.battleActionItem(id);
        });
      });
      this.overlayEl.querySelectorAll('.bat-hw-btn[data-hw]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.hw!;
          this.battleSubmenu = 'root';
          this.engine.battleActionHiddenWeapon(id);
        });
      });
    }
  }

  public toggleBattleSubmenu(sub: 'skills' | 'items'): void {
    if (this.engine.mode !== 'battle') return;
    this.battleSubmenu = this.battleSubmenu === sub ? 'root' : sub;
    this.renderOverlay();
  }

  public closeBattleSubmenu(): void {
    if (this.engine.mode !== 'battle') return;
    if (this.battleSubmenu !== 'root') {
      this.battleSubmenu = 'root';
      this.renderOverlay();
    }
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
