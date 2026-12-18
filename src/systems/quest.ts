import { getItemById } from '../data/items';
import {
  BOUNTY_QUESTS,
  BountyQuestDef,
  MAIN_QUESTS,
  MainQuestDef,
} from '../data/quests';
import { PlayerState, SoulBeastDef, StoryState } from '../types';
import { gainExp, isAtBottleneck } from './progression';

export function createInitialStory(): StoryState {
  return {
    step: 'q1_awaken',
    duelWon: false,
    bossDefeated: false,
    claimedSubsidy: false,
    graduated: false,
  };
}

export function getCurrentQuest(player: PlayerState): MainQuestDef {
  return MAIN_QUESTS[player.story.step] ?? MAIN_QUESTS.q1_awaken;
}

export function getQuestProgressSummary(player: PlayerState): string {
  switch (player.story.step) {
    case 'q1_awaken':
      return player.awakened ? '已完成觉醒' : '待觉醒武魂';
    case 'q2_elder_letter':
      return '待向老村长复命';
    case 'q3_enroll_notting':
      return '待前往诺丁学院找玉小刚报到';
    case 'q4_first_ring':
      return `魂力 Lv.${Math.min(10, player.level)}/10 · 第一魂环 ${Math.min(1, player.rings.length)}/1`;
    case 'q5_academy_duel':
      return player.story.duelWon ? '已击败萧尘宇' : '待击败萧尘宇（Lv.11 狼武魂）';
    case 'q6_deep_crisis': {
      const bossCount = player.story.bossDefeated ? 1 : 0;
      const ringCount = Math.min(2, player.rings.length);
      return `魂力 Lv.${Math.min(20, player.level)}/20 · 击败千年鬼虎(${bossCount}/1) · 魂环(${ringCount}/2)`;
    }
    case 'q7_graduation':
      return '待向玉小刚领取大魂师毕业证明';
    case 'q8_epilogue_free':
      return `已获索托城资格 · 击败魂兽 ${player.stats.beastsDefeated} 只`;
  }
}

export function syncAutoQuestProgress(player: PlayerState): {
  advanced: boolean;
  message?: string;
} {
  let advanced = false;
  let message: string | undefined;

  if (player.story.step === 'q1_awaken' && player.awakened) {
    player.story.step = 'q2_elder_letter';
    advanced = true;
    message = '主线推进：请向清风村中央的老村长复命！';
  }

  if (player.story.step === 'q4_first_ring' && player.rings.length >= 1) {
    player.story.step = 'q5_academy_duel';
    advanced = true;
    message = '主线推进！已晋升魂师，请返回诺丁城挑战萧尘宇完成考核！';
  }

  if (
    player.story.step === 'q6_deep_crisis' &&
    player.story.bossDefeated &&
    player.rings.length >= 2
  ) {
    player.story.step = 'q7_graduation';
    advanced = true;
    message = '深林异变已平息且晋升大魂师！请返回诺丁城向玉小刚复命！';
  }

  return { advanced, message };
}

export function isNpcQuestTarget(player: PlayerState, npcId: string): boolean {
  const q = getCurrentQuest(player);
  if (q.targetMap && q.targetMap !== player.mapId) return false;
  return q.targetNpcId === npcId;
}

export interface BountyStatusView {
  current: number;
  target: number;
  claimable: boolean;
  completedOnce: boolean;
}

export function getBountyProgress(
  player: PlayerState,
  bounty: BountyQuestDef
): BountyStatusView {
  const prog = player.bounties[bounty.id] ?? { count: 0, claimedCount: 0 };
  const rawCount =
    bounty.kind === 'unique_species'
      ? player.defeatedSpecies.length
      : prog.count;
  const completedOnce = !bounty.repeatable && prog.claimedCount > 0;
  const current = completedOnce
    ? bounty.targetCount
    : Math.min(bounty.targetCount, rawCount);
  const claimable = !completedOnce && current >= bounty.targetCount;
  return {
    current,
    target: bounty.targetCount,
    claimable,
    completedOnce,
  };
}

export function countClaimableBounties(player: PlayerState): number {
  return BOUNTY_QUESTS.filter((b) => getBountyProgress(player, b).claimable).length;
}

export function recordBattleVictoryForBounties(
  player: PlayerState,
  beastDef: SoulBeastDef,
  years: number
): { isFirstKill: boolean; newlyClaimable: string[] } {
  const beforeClaimable = new Set(
    BOUNTY_QUESTS.filter((b) => getBountyProgress(player, b).claimable).map((b) => b.id)
  );

  let isFirstKill = false;

  if (!beastDef.isHuman) {
    if (!player.defeatedSpecies.includes(beastDef.id)) {
      player.defeatedSpecies.push(beastDef.id);
      isFirstKill = true;
    }

    if (beastDef.zone === 'forest_outer') {
      const p = player.bounties['bounty_outer_clear'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_outer_clear'] = p;
    }

    if (beastDef.zone === 'forest_deep') {
      const p = player.bounties['bounty_deep_hunt'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_deep_hunt'] = p;
    }

    if (years >= 100) {
      const p = player.bounties['bounty_century'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_century'] = p;
    }
  } else if (beastDef.id === 'duel_xiaochenyu') {
    const p = player.bounties['bounty_duel_practice'] ?? { count: 0, claimedCount: 0 };
    p.count += 1;
    player.bounties['bounty_duel_practice'] = p;
  }

  const newlyClaimable = BOUNTY_QUESTS.filter(
    (b) => getBountyProgress(player, b).claimable && !beforeClaimable.has(b.id)
  ).map((b) => b.title);

  return { isFirstKill, newlyClaimable };
}

export interface ClaimBountyResult {
  ok: boolean;
  message: string;
  levelsGained: number;
  hitBottleneck: boolean;
}

export function claimBountyReward(
  player: PlayerState,
  bountyId: string
): ClaimBountyResult {
  const bounty = BOUNTY_QUESTS.find((b) => b.id === bountyId);
  if (!bounty) {
    return { ok: false, message: '未找到该悬赏委托。', levelsGained: 0, hitBottleneck: false };
  }

  const status = getBountyProgress(player, bounty);
  if (!status.claimable) {
    return { ok: false, message: '尚未达到领奖条件。', levelsGained: 0, hitBottleneck: false };
  }

  const prev = player.bounties[bounty.id] ?? { count: 0, claimedCount: 0 };
  player.bounties[bounty.id] = {
    count: bounty.repeatable ? 0 : bounty.targetCount,
    claimedCount: prev.claimedCount + 1,
  };

  player.coins += bounty.coinReward;
  let itemNote = '';
  if (bounty.itemReward) {
    const { id, count } = bounty.itemReward;
    player.items[id] = (player.items[id] ?? 0) + count;
    const itemName = getItemById(id)?.name ?? id;
    itemNote = `，${itemName} ×${count}`;
  }

  const wasBottleneck = isAtBottleneck(player);
  const expRes = gainExp(player, bounty.expReward);
  const expNote = wasBottleneck
    ? '（处于瓶颈期，经验未计入）'
    : `，经验 +${bounty.expReward}${
        expRes.levelsGained > 0 ? `（升至 ${player.level} 级！）` : ''
      }`;

  return {
    ok: true,
    message: `交付悬赏【${bounty.title}】！魂币 +${bounty.coinReward}${itemNote}${expNote}`,
    levelsGained: expRes.levelsGained,
    hitBottleneck: expRes.hitBottleneck,
  };
}
