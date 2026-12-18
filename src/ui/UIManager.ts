import { sfx } from '../audio/sfx';
import { ITEMS, getItemById } from '../data/items';
import { getMartialSoulById } from '../data/martialSouls';
import { BOUNTY_QUESTS } from '../data/quests';
import { SOUL_BEASTS } from '../data/soulBeasts';
import { GameEngine, VIEWPORT_H, VIEWPORT_W } from '../engine/GameEngine';
import {
  calcAbsorptionRate,
  getRingColorLabel,
  getRingHexColor,
  getTitleByLevel,
  isAtBottleneck,
} from '../systems/progression';
import {
  countClaimableBounties,
  getBountyProgress,
  getCurrentQuest,
  getQuestProgressSummary,
} from '../systems/quest';
import { exportSaveCode, importSaveCode, saveGame } from '../systems/save';

export class UIManager {
  private root: HTMLElement;
  private engine: GameEngine;
  public canvas!: HTMLCanvasElement;
  private overlayEl!: HTMLElement;
  private hudEl!: HTMLElement;
  private bannerEl!: HTMLElement;
  private battleSubmenu: 'root' | 'skills' | 'items' = 'root';
  private useHeartPillChecked = false;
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
              <span class="brand-badge">斗罗像素录</span>
              <span class="brand-sub">独立魂师 · 1~20级原型</span>
            </div>
            <div class="top-actions">
              <button id="btn-quests-top" class="btn-mini">📜 任务板</button>
              <button id="btn-mute" class="btn-mini">🔊 音效</button>
              <button id="btn-save-io" class="btn-mini">💾 存档码</button>
              <button id="btn-reset" class="btn-mini danger">↺ 重开</button>
            </div>
          </div>

          <div class="viewport-wrap">
            <canvas id="game-canvas" width="${VIEWPORT_W}" height="${VIEWPORT_H}"></canvas>
            <div id="toast-banner" class="toast-banner hidden"></div>
            <div id="modal-overlay" class="modal-overlay hidden"></div>
          </div>

          <div class="controls-bar">
            <div class="controls-hint">
              <span><kbd>WASD</kbd> / <kbd>方向键</kbd> 移动</span>
              <span><kbd>E</kbd> / <kbd>空格</kbd> 对话·修炼·觉醒</span>
              <span>触碰森林魂兽即进入战斗</span>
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
    const questsTopBtn = this.root.querySelector('#btn-quests-top') as HTMLButtonElement;
    questsTopBtn.addEventListener('click', () => {
      if (this.engine.mode === 'explore') {
        this.engine.openQuestBoard();
      } else if (this.engine.mode === 'quests') {
        this.engine.closeModalToExplore();
      }
    });

    const muteBtn = this.root.querySelector('#btn-mute') as HTMLButtonElement;
    muteBtn.addEventListener('click', () => {
      sfx.muted = !sfx.muted;
      muteBtn.textContent = sfx.muted ? '🔇 静音' : '🔊 音效';
    });

    const resetBtn = this.root.querySelector('#btn-reset') as HTMLButtonElement;
    resetBtn.addEventListener('click', () => {
      if (window.confirm('确定要清空当前进度并重新开始独立魂师之旅吗？')) {
        this.engine.startNewGame(this.engine.player.name);
        this.engine.mode = 'title';
        this.renderAll();
      }
    });

    const saveIoBtn = this.root.querySelector('#btn-save-io') as HTMLButtonElement;
    saveIoBtn.addEventListener('click', () => {
      const code = exportSaveCode(this.engine.player);
      const input = window.prompt(
        '【存档码分享/备份】下方为当前存档码（复制保存），或粘贴朋友的存档码点击确定导入：',
        code
      );
      if (input && input.trim() !== code) {
        const imported = importSaveCode(input);
        if (imported) {
          this.engine.player = imported;
          saveGame(imported);
          this.engine.mode = 'explore';
          this.engine.showBanner('存档导入成功！');
          this.renderAll();
        } else {
          window.alert('存档码无效，请检查是否完整复制。');
        }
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

    const interactBtn = this.root.querySelector('#btn-interact') as HTMLButtonElement;
    interactBtn.addEventListener('click', () => {
      this.engine.handleActionKey();
    });
  }

  public updateToast(): void {
    if (this.engine.bannerTimer > 0 && this.engine.bannerText) {
      this.bannerEl.textContent = this.engine.bannerText;
      this.bannerEl.classList.remove('hidden');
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
    const soul = getMartialSoulById(p.martialSoulId);
    const title = p.awakened ? getTitleByLevel(p.level, p.rings.length) : '未觉醒';
    const bottleneck = isAtBottleneck(p);
    const hpPct = Math.round((p.hp / Math.max(1, p.maxHp)) * 100);
    const mpPct = Math.round((p.mp / Math.max(1, p.maxMp)) * 100);
    const expPct = bottleneck
      ? 100
      : Math.min(100, Math.round((p.exp / Math.max(1, p.expToNext)) * 100));

    const ringSlotsHtml = [0, 1]
      .map((idx) => {
        const ring = p.rings[idx];
        if (!ring) {
          return `
            <div class="ring-slot empty">
              <div class="ring-orb empty"></div>
              <div class="ring-info">
                <div class="ring-title">第 ${idx + 1} 魂环（未获取）</div>
                <div class="ring-sub">${idx === 0 ? '10级瓶颈需猎取（上限约423年）' : '20级瓶颈需猎取（上限约764年）'}</div>
              </div>
            </div>
          `;
        }
        const hex = getRingHexColor(ring.color);
        return `
          <div class="ring-slot filled">
            <div class="ring-orb" style="border-color:${hex}; box-shadow:0 0 8px ${hex}"></div>
            <div class="ring-info">
              <div class="ring-title">${ring.skill.name} <span class="ring-year" style="color:${hex}">(${ring.years}年)</span></div>
              <div class="ring-sub">${ring.beastName} · 耗蓝 ${ring.skill.mpCost}${ring.affinityMatched ? ' · 契合+15%' : ''}</div>
            </div>
          </div>
        `;
      })
      .join('');

    const bagHtml = ITEMS.map((item) => {
      const count = p.items[item.id] ?? 0;
      const canUseInExplore =
        this.engine.mode === 'explore' &&
        count > 0 &&
        (item.id === 'hp_potion' || item.id === 'exp_pill');
      return `
        <div class="bag-row">
          <div>
            <span class="bag-name">${item.name}</span>
            <span class="bag-count">×${count}</span>
          </div>
          ${
            canUseInExplore
              ? `<button class="btn-use-item" data-item="${item.id}">使用</button>`
              : `<span class="bag-tag">${item.category === 'absorb' ? '吸环' : item.category === 'field' ? '修炼' : '战斗'}</span>`
          }
        </div>
      `;
    }).join('');

    const quest = getCurrentQuest(p);
    const questSummary = getQuestProgressSummary(p);
    const claimableCount = countClaimableBounties(p);

    const questsTopBtn = this.root.querySelector('#btn-quests-top') as HTMLButtonElement | null;
    if (questsTopBtn) {
      questsTopBtn.innerHTML =
        claimableCount > 0
          ? `📜 任务板 <span class="badge-dot">${claimableCount}</span>`
          : '📜 任务板';
    }

    this.hudEl.innerHTML = `
      <div class="hud-card quest-card">
        <div class="quest-head">
          <span class="quest-chapter">${quest.chapter}</span>
          <span class="quest-title">📜 ${quest.title}</span>
          <button id="btn-open-quests" class="btn-quest-open">
            悬赏/图鉴${claimableCount > 0 ? `<span class="badge-dot">${claimableCount}</span>` : ''}
          </button>
        </div>
        <div class="quest-obj">${quest.objective}</div>
        <div class="quest-meta">
          <span class="quest-progress">${questSummary}</span>
          <span class="quest-hint">📍 ${quest.hint}</span>
        </div>
      </div>

      <div class="hud-card">
        <div class="hud-header">
          <div>
            <div class="player-name">${this.escapeHtml(p.name)}</div>
            <div class="player-rank">${title} · Lv.${p.level}</div>
          </div>
          <div class="coins-pill">🪙 ${p.coins} 魂币</div>
        </div>

        ${
          bottleneck
            ? `<div class="bottleneck-alert">⚠ 已达 ${p.level} 级瓶颈！前往猎魂森林击杀魂兽获取魂环即可突破！</div>`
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

        <div class="stats-grid">
          <div>攻 ${p.baseAtk}</div>
          <div>防 ${p.baseDef}</div>
          <div>速 ${p.baseSpd}</div>
          <div>暴击 ${Math.round(p.critRate * 100)}%</div>
        </div>
      </div>

      <div class="hud-card">
        <div class="card-title">武魂面板</div>
        ${
          soul
            ? `
          <div class="soul-badge-row">
            <span class="soul-dot" style="background:${soul.color}"></span>
            <strong>${soul.name}</strong>
            <span class="tag">${soul.category}</span>
            <span class="tag accent">${soul.soulType}</span>
          </div>
          <div class="soul-meta">品质：${soul.rarity} ｜ 先天魂力：${p.innateLevel} 级</div>
          <div class="soul-innate">自带魂技：${soul.innateSkill.name}（耗蓝 ${soul.innateSkill.mpCost}）</div>
        `
            : `<div class="soul-empty">尚未觉醒！请走入北面蓝色【武魂觉醒殿】寻找素云涛执事。</div>`
        }
      </div>

      <div class="hud-card">
        <div class="card-title">魂环配置（1~20级）</div>
        <div class="ring-list">${ringSlotsHtml}</div>
      </div>

      <div class="hud-card">
        <div class="card-title">随身行囊</div>
        <div class="bag-list">${bagHtml}</div>
      </div>
    `;

    this.hudEl.querySelector('#btn-open-quests')?.addEventListener('click', () => {
      if (this.engine.mode === 'explore') {
        this.engine.openQuestBoard();
      } else if (this.engine.mode === 'quests') {
        this.engine.closeModalToExplore();
      }
    });

    this.hudEl.querySelectorAll('.btn-use-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset.item!;
        this.engine.useFieldItem(id);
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
      this.overlayEl.innerHTML = `
        <div class="modal-card title-card">
          <div class="title-emblem">✦ 斗罗像素录 ✦</div>
          <p class="title-desc">独立魂师开局 · 纯随机武魂觉醒 · 猎杀魂兽吸收魂环</p>
          <div class="field-row">
            <label for="hero-name">你的魂师名号：</label>
            <input id="hero-name" type="text" maxlength="10" value="${this.escapeHtml(this.engine.player.name)}" />
          </div>
          <div class="modal-actions">
            ${
              hasSave
                ? `<button id="btn-continue" class="btn-primary">继续上次旅程</button>`
                : ''
            }
            <button id="btn-start-new" class="${hasSave ? 'btn-secondary' : 'btn-primary'}">开启新魂师之路</button>
          </div>
        </div>
      `;

      const nameInput = this.overlayEl.querySelector('#hero-name') as HTMLInputElement;
      this.overlayEl.querySelector('#btn-start-new')?.addEventListener('click', () => {
        this.engine.startNewGame(nameInput.value);
      });
      this.overlayEl.querySelector('#btn-continue')?.addEventListener('click', () => {
        this.engine.continueSavedGame();
      });
      return;
    }

    if (mode === 'awakening' && this.engine.pendingAwakening) {
      this.overlayEl.classList.remove('battle-dock');
      const res = this.engine.pendingAwakening;
      const s = res.soul;
      this.overlayEl.innerHTML = `
        <div class="modal-card awakening-card">
          <div class="modal-eyebrow">武魂觉醒仪式 · 觉醒石共鸣</div>
          <div class="awaken-soul-name" style="color:${s.color}">【${s.name}】</div>
          <div class="awaken-tags">
            <span class="tag">${s.category}</span>
            <span class="tag accent">${s.soulType}</span>
            <span class="tag rarity-${s.rarity}">${s.rarity}</span>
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

    if (mode === 'dialogue' && this.engine.dialogue) {
      this.overlayEl.classList.remove('battle-dock');
      const d = this.engine.dialogue;
      this.overlayEl.innerHTML = `
        <div class="dialogue-box">
          <div class="dialogue-speaker">${this.escapeHtml(d.speaker)}</div>
          <div class="dialogue-lines">
            ${d.lines.map((l) => `<p>${this.escapeHtml(l)}</p>`).join('')}
          </div>
          <div class="dialogue-footer">
            ${
              d.actionLabel
                ? `<button id="btn-close-dialogue" class="btn-secondary">稍后再来</button>
                   <button id="btn-action-dialogue" class="btn-primary">${this.escapeHtml(d.actionLabel)}</button>`
                : `<button id="btn-close-dialogue" class="btn-primary">继续 [空格/E]</button>`
            }
          </div>
        </div>
      `;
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
      const rows = ITEMS.map((item) => {
        const owned = this.engine.player.items[item.id] ?? 0;
        const canBuy = this.engine.player.coins >= item.price;
        return `
          <div class="shop-row">
            <div class="shop-info">
              <div class="shop-name">${item.name} <span class="shop-owned">(已有 ${owned})</span></div>
              <div class="shop-desc">${item.description}</div>
            </div>
            <button class="btn-buy ${canBuy ? '' : 'disabled'}" data-buy="${item.id}" ${canBuy ? '' : 'disabled'}>
              ${item.price} 币
            </button>
          </div>
        `;
      }).join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card shop-card">
          <div class="shop-header">
            <span>药师阿婆的灵药铺</span>
            <span class="coins-pill">🪙 ${this.engine.player.coins} 魂币</span>
          </div>
          <div class="shop-list">${rows}</div>
          <div class="modal-actions">
            <button id="btn-close-shop" class="btn-secondary">离开店铺</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelectorAll('.btn-buy').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.buy!;
          this.engine.buyItem(id);
        });
      });
      this.overlayEl.querySelector('#btn-close-shop')?.addEventListener('click', () => {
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

      const bestiaryHtml = wildBeasts
        .map((b) => {
          const killed = p.defeatedSpecies.includes(b.id);
          return `<span class="bestiary-chip ${killed ? 'killed' : ''}" title="${b.description}">${
            killed ? `✓ ${b.name}` : `? ${b.name}`
          }</span>`;
        })
        .join('');

      this.overlayEl.innerHTML = `
        <div class="modal-card quests-modal">
          <div class="shop-header">
            <span>📜 魂师悬赏板 & 首杀图鉴</span>
            <span class="coins-pill">图鉴 ${discoveredCount}/${wildBeasts.length}</span>
          </div>

          <div class="quest-board-current">
            <div><strong>当前主线（${quest.chapter}）：${quest.title}</strong></div>
            <div class="qb-sub">${questSummary}</div>
          </div>

          <div class="qb-section-title">悬赏委托（打怪 / 切磋快速得经验${isAtBottleneck(p) ? ' · 当前瓶颈期经验暂不累计' : ''}）</div>
          <div class="bounty-list">${bountyHtml}</div>

          <div class="qb-section-title">魂兽首杀图鉴（每种魂兽首次击杀额外 +50% 经验）</div>
          <div class="bestiary-grid">${bestiaryHtml}</div>

          <div class="modal-actions">
            <button id="btn-close-quests" class="btn-secondary">关闭 [Esc]</button>
          </div>
        </div>
      `;

      this.overlayEl.querySelectorAll('.btn-claim-bounty').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.bounty!;
          this.engine.claimBounty(id);
        });
      });
      this.overlayEl.querySelector('#btn-close-quests')?.addEventListener('click', () => {
        this.engine.closeModalToExplore();
      });
      return;
    }

    if (mode === 'absorb' && this.engine.pendingDrop) {
      this.overlayEl.classList.remove('battle-dock');
      const drop = this.engine.pendingDrop;
      const hex = getRingHexColor(drop.color);
      const heartCount = this.engine.player.items['heart_pill'] ?? 0;
      const isOverLimit = drop.years > drop.safeLimit;
      const ratePct = Math.round(
        calcAbsorptionRate(drop.years, drop.ringIndex, this.useHeartPillChecked) * 100
      );

      this.overlayEl.innerHTML = `
        <div class="modal-card absorb-card">
          <div class="modal-eyebrow">魂环凝结 · 第 ${drop.ringIndex} 魂环抉择</div>
          <div class="absorb-ring-preview">
            <div class="ring-orb large" style="border-color:${hex}; box-shadow:0 0 18px ${hex}"></div>
            <div>
              <div class="absorb-title" style="color:${hex}">${getRingColorLabel(drop.color)} · ${drop.years} 年</div>
              <div class="absorb-beast">出自：${drop.beastName}</div>
            </div>
          </div>
          <div class="absorb-stats">
            <div>安全承载极限：<strong>${drop.safeLimit} 年</strong> ${isOverLimit ? '<span class="warn">(已超限！)</span>' : '<span class="safe">(安全范围)</span>'}</div>
            <div>预计吸收成功率：<strong class="${ratePct >= 80 ? 'safe' : 'warn'}">${ratePct}%</strong></div>
          </div>
          <div class="awaken-skill-box">
            <strong>可获得第 ${drop.ringIndex} 魂技·${drop.skill.name}</strong>
            ${drop.affinityMatched ? '<span class="affinity-badge">系别契合 +15%威力</span>' : ''}
            <div>${drop.skill.description}（耗蓝 ${drop.skill.mpCost}）</div>
          </div>
          ${
            isOverLimit
              ? `
            <label class="heart-pill-check ${heartCount === 0 ? 'disabled' : ''}">
              <input id="chk-heart-pill" type="checkbox" ${this.useHeartPillChecked ? 'checked' : ''} ${heartCount === 0 ? 'disabled' : ''} />
              使用【护心丹】成功率 +20%（持有：${heartCount}）
            </label>
          `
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

      this.overlayEl.querySelector('#btn-absorb-ring')?.addEventListener('click', () => {
        this.engine.confirmAbsorbRing(this.useHeartPillChecked);
      });
      this.overlayEl.querySelector('#btn-discard-ring')?.addEventListener('click', () => {
        this.engine.discardRingDrop();
      });
      return;
    }

    if (mode === 'battle' && this.engine.battle) {
      this.overlayEl.classList.add('battle-dock');
      const b = this.engine.battle;
      const isPlayerTurn = b.turn === 'player';
      const soul = getMartialSoulById(this.engine.player.martialSoulId);

      let rightPanelHtml = '';
      if (this.battleSubmenu === 'root') {
        rightPanelHtml = `
          <div class="battle-btn-grid">
            <button id="bat-basic" class="bat-btn primary" ${!isPlayerTurn ? 'disabled' : ''}>⚔ ${soul?.basicAttackName ?? '普攻'} <small>+8魂力</small></button>
            <button id="bat-skills" class="bat-btn" ${!isPlayerTurn ? 'disabled' : ''}>✨ 武魂技</button>
            <button id="bat-items" class="bat-btn" ${!isPlayerTurn ? 'disabled' : ''}>💊 丹药</button>
            <button id="bat-flee" class="bat-btn" ${!isPlayerTurn ? 'disabled' : ''}>💨 撤退</button>
          </div>
        `;
      } else if (this.battleSubmenu === 'skills') {
        const skills = this.engine.getBattleSkills();
        rightPanelHtml = `
          <div class="battle-sub-list">
            ${skills
              .map((entry, i) => {
                const noMp = this.engine.player.mp < entry.skill.mpCost;
                const badgeColor = entry.ringColor ? getRingHexColor(entry.ringColor) : '#38bdf8';
                return `
                  <button class="bat-skill-btn" data-skill-idx="${i}" ${!isPlayerTurn || noMp ? 'disabled' : ''}>
                    <span class="skill-dot" style="background:${badgeColor}"></span>
                    <span class="skill-name">${entry.skill.name}</span>
                    <span class="skill-cost">${entry.skill.mpCost} MP</span>
                  </button>
                `;
              })
              .join('')}
            <button id="bat-back" class="bat-btn back">← 返回</button>
          </div>
        `;
      } else if (this.battleSubmenu === 'items') {
        const hpCount = this.engine.player.items['hp_potion'] ?? 0;
        const mpCount = this.engine.player.items['mp_potion'] ?? 0;
        rightPanelHtml = `
          <div class="battle-sub-list">
            <button class="bat-item-btn" data-item="hp_potion" ${!isPlayerTurn || hpCount <= 0 ? 'disabled' : ''}>
              金疮药（+45%生命） ×${hpCount}
            </button>
            <button class="bat-item-btn" data-item="mp_potion" ${!isPlayerTurn || mpCount <= 0 ? 'disabled' : ''}>
              回魂丹（+50%魂力） ×${mpCount}
            </button>
            <button id="bat-back" class="bat-btn back">← 返回</button>
          </div>
        `;
      }

      this.overlayEl.innerHTML = `
        <div class="battle-panel">
          <div class="battle-log">
            ${b.logs.slice(-3).map((l) => `<div>• ${this.escapeHtml(l)}</div>`).join('')}
          </div>
          <div class="battle-actions">${rightPanelHtml}</div>
        </div>
      `;

      this.overlayEl.querySelector('#bat-basic')?.addEventListener('click', () => {
        this.engine.battleActionBasic();
      });
      this.overlayEl.querySelector('#bat-skills')?.addEventListener('click', () => {
        this.battleSubmenu = 'skills';
        this.renderOverlay();
      });
      this.overlayEl.querySelector('#bat-items')?.addEventListener('click', () => {
        this.battleSubmenu = 'items';
        this.renderOverlay();
      });
      this.overlayEl.querySelector('#bat-flee')?.addEventListener('click', () => {
        this.engine.battleActionFlee();
      });
      this.overlayEl.querySelector('#bat-back')?.addEventListener('click', () => {
        this.battleSubmenu = 'root';
        this.renderOverlay();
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
      this.overlayEl.querySelectorAll('.bat-item-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.item as 'hp_potion' | 'mp_potion';
          this.battleSubmenu = 'root';
          this.engine.battleActionItem(id);
        });
      });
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
