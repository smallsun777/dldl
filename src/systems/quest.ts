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
    zhaoDefeated: false,
    sotoArenaWon: false,
    starDouBossDefeated: false,
    iceFireRefined: false,
    goldenGenDefeated: false,
    bosaixiDefeated: false,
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
      return `魂力 Lv.${Math.min(10, player.level)}/10 · 第1环 ${Math.min(1, player.rings.length)}/1`;
    case 'q5_academy_duel':
      return player.story.duelWon ? '已击败萧尘宇' : '待击败萧尘宇（Lv.11）';
    case 'q6_deep_crisis':
      return `魂力 Lv.${Math.min(20, player.level)}/20 · 千年鬼虎(${
        player.story.bossDefeated ? 1 : 0
      }/1) · 第2环(${Math.min(2, player.rings.length)}/2)`;
    case 'q7_graduation':
      return '待向玉小刚领取索托城推荐函';
    case 'q8_arrive_soto':
      return '待前往索托城拜见弗兰德';
    case 'q9_zhao_trial':
      return player.story.zhaoDefeated ? '已通过赵无极考核' : '待挑战不动明王赵无极（Lv.24）';
    case 'q10_soto_arena':
      return player.story.sotoArenaWon ? '已战胜戴沐白' : '待在索托大斗魂场击败戴沐白（Lv.28）';
    case 'q11_star_dou_ring3':
      return `魂力 Lv.${Math.min(30, player.level)}/30 · 第3环 ${Math.min(3, player.rings.length)}/3`;
    case 'q12_ice_fire_dugu':
      return `拜见独孤博(${player.story.iceFireRefined ? '已试炼/炼化' : '待完成'})`;
    case 'q13_ring4_black':
      return `魂力 Lv.${Math.min(40, player.level)}/40 · 暗金恐爪熊(${
        player.story.starDouBossDefeated ? 1 : 0
      }/1) · 第4环(${Math.min(4, player.rings.length)}/4)`;
    case 'q14_golden_gen':
      return player.story.goldenGenDefeated ? '已胜胡列娜' : '待击败胡列娜（Lv.44）';
    case 'q15_ring5_king':
      return `魂力 Lv.${Math.min(50, player.level)}/50 · 第5环 ${Math.min(5, player.rings.length)}/5`;
    case 'q16_epilogue_king':
      return `魂王征程 · 海神岛拜见波塞西`;
    case 'q17_ring7_saint':
      return `魂力 Lv.${Math.min(70, player.level)}/70 · 第7环 ${Math.min(7, player.rings.length)}/7`;
    case 'q18_ring9_douluo':
      return `魂力 Lv.${Math.min(90, player.level)}/90 · 第9环 ${Math.min(9, player.rings.length)}/9`;
    case 'q19_title_douluo_legend':
      return `封号斗罗 · 主魂${player.rings.length}/9环 · 副魂${player.secondaryRings?.length ?? 0}/9环`;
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

  if (player.story.step === 'q11_star_dou_ring3' && player.rings.length >= 3) {
    player.story.step = 'q12_ice_fire_dugu';
    advanced = true;
    message = '主线推进！晋升魂尊！西行前往【冰火两仪眼】拜见毒斗罗独孤博！';
  }

  if (
    player.story.step === 'q13_ring4_black' &&
    player.story.starDouBossDefeated &&
    player.rings.length >= 4
  ) {
    player.story.step = 'q14_golden_gen';
    advanced = true;
    message = '主线推进！力克暗金恐爪熊并晋升魂宗！回索托城迎战胡列娜！';
  }

  if (player.story.step === 'q15_ring5_king' && player.rings.length >= 5) {
    player.story.step = 'q16_epilogue_king';
    advanced = true;
    message = '🎉 震撼大陆！你已集齐五枚魂环晋升【魂王】，开启自由传奇篇章！';
  }

  if (player.story.step === 'q17_ring7_saint' && player.rings.length >= 7) {
    player.story.step = 'q18_ring9_douluo';
    advanced = true;
    message = '★ 魂圣降临！已解锁第七魂技【武魂真身】！继续冲击 90 级九环封号斗罗！';
  }

  if (player.story.step === 'q18_ring9_douluo' && player.rings.length >= 9) {
    player.story.step = 'q19_title_douluo_legend';
    advanced = true;
    message = '👑 举世震动！九环齐聚，你已登临【封号斗罗】之巅！快去【角色】面板铭刻专属封号！';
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
  let rawCount = prog.count;
  if (bounty.kind === 'unique_species') {
    rawCount = player.defeatedSpecies.length;
  } else if (bounty.kind === 'tower_clears') {
    rawCount = player.towerFloor;
  } else if (bounty.kind === 'pet_captures') {
    rawCount = player.pets.length;
  } else if (bounty.kind === 'ring_count') {
    rawCount = player.rings.length;
  }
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

    if (beastDef.zone === 'star_dou_forest' || beastDef.zone === 'ice_fire_valley') {
      const p = player.bounties['bounty_star_dou_hunt'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_star_dou_hunt'] = p;
    }

    if (beastDef.zone === 'sea_god_island') {
      const p = player.bounties['bounty_seagod_hunt'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_seagod_hunt'] = p;
    }

    if (years >= 100) {
      const p = player.bounties['bounty_century'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_century'] = p;
    }
  } else {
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
