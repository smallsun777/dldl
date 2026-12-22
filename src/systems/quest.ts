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
    forgedOnce: false,
    exploredRearMountain: false,
    outerScoutKills: 0,
    hallRegistered: false,
    nottingArenaWon: false,
    petPactDone: false,
    stardouSnakeDefeated: false,
    duguTrialWon: false,
    iceFireBeastCleared: false,
    chiwangDefeated: false,
    seaSharkDefeated: false,
  };
}

export function getCurrentQuest(player: PlayerState): MainQuestDef {
  return MAIN_QUESTS[player.story.step] ?? MAIN_QUESTS.q1_awaken;
}

export function getQuestProgressSummary(player: PlayerState): string {
  const s = player.story;
  switch (s.step) {
    case 'q1_awaken':
      return player.awakened ? '已完成觉醒' : '待觉醒武魂';
    case 'q2_elder_letter':
      return '待向老村长复命';
    case 'q2b_village_forge':
      return s.forgedOnce ? '已拜访老铁匠' : '待拜访老铁匠 / 打造装备或暗器';
    case 'q2c_rear_treasure':
      return s.exploredRearMountain ? '已完成晨练探索' : '待修炼蒲团打坐或开后山宝箱';
    case 'q3_enroll_notting':
      return '待前往诺丁学院找玉小刚报到';
    case 'q3b_outer_scout':
      return `外围猎魂演练 ${Math.min(3, s.outerScoutKills ?? 0)}/3`;
    case 'q4_first_ring':
      return `魂力 Lv.${Math.min(10, player.level)}/10 · 第1环 ${Math.min(1, player.rings.length)}/1`;
    case 'q4b_hall_register':
      return s.hallRegistered ? '已登记册封' : '待找马修诺（武魂分殿）登记';
    case 'q5_academy_duel':
      return s.duelWon ? '已击败萧尘宇' : '待击败萧尘宇（Lv.11）';
    case 'q5b_notting_arena':
      return s.nottingArenaWon || player.arenaWins.includes('silver')
        ? '已胜柳龙'
        : '待在斗魂擂台击败柳龙（白银阶）';
    case 'q5c_pet_pact':
      return s.petPactDone || player.pets.length > 0
        ? '已完成魂灵/石碑'
        : '待收服1只魂灵或参悟深林石碑';
    case 'q6_deep_crisis':
      return `魂力 Lv.${Math.min(20, player.level)}/20 · 鬼虎(${s.bossDefeated ? 1 : 0}/1) · 第2环(${Math.min(2, player.rings.length)}/2)`;
    case 'q7_graduation':
      return '待向玉小刚领取索托城推荐函';
    case 'q8_arrive_soto':
      return '待前往索托城拜见弗兰德';
    case 'q9_zhao_trial':
      return s.zhaoDefeated ? '已通过赵无极考核' : '待挑战不动明王赵无极（Lv.24）';
    case 'q9b_tower_first':
      return `试炼塔进度 ${Math.min(3, player.towerFloor)}/3 层`;
    case 'q10_soto_arena':
      return s.sotoArenaWon ? '已战胜戴沐白' : '待在索托大斗魂场击败戴沐白（Lv.28）';
    case 'q10b_soto_weapons': {
      const totalHw = Object.values(player.hiddenWeapons ?? {}).reduce((a, b) => a + b, 0);
      return `唐门暗器持有 ${Math.min(4, totalHw)}/4`;
    }
    case 'q10c_stardou_snake':
      return s.stardouSnakeDefeated ? '已击败凤尾鸡冠蛇' : '待在星斗大森林击败凤尾鸡冠蛇';
    case 'q11_star_dou_ring3':
      return `魂力 Lv.${Math.min(30, player.level)}/30 · 第3环 ${Math.min(3, player.rings.length)}/3`;
    case 'q11b_stardou_lake':
      return '待探访星斗生命之湖宝藏或奇茸通天菊';
    case 'q11c_dugu_abduct':
      return s.duguTrialWon ? '已破独孤博迷阵' : '待击败独孤博（Lv.36 四环压制）';
    case 'q12_ice_fire_dugu':
      return `冰火淬体(${s.iceFireRefined ? '已完成' : '待在聚灵泉打坐'})`;
    case 'q12b_icefire_beasts':
      return s.iceFireBeastCleared ? '已扫荡异种魂兽' : '待在冰火两仪眼击败1只魂兽';
    case 'q12c_tour_elephant':
      return player.tournamentWins.includes('tour_r1_elephant')
        ? '已胜象甲学院'
        : '精英赛第1轮：击败呼延力';
    case 'q12d_tour_elements':
      return player.tournamentWins.includes('tour_r2_blazing')
        ? '已胜炽火学院'
        : '精英赛第2轮：击败火舞';
    case 'q13_ring4_black':
      return `魂力 Lv.${Math.min(40, player.level)}/40 · 暗金熊(${s.starDouBossDefeated ? 1 : 0}/1) · 第4环(${Math.min(4, player.rings.length)}/4)`;
    case 'q13b_tour_kamikaze':
      return player.tournamentWins.includes('tour_r4_kamikaze')
        ? '已胜神风学院'
        : '精英赛第4轮：击败风笑天';
    case 'q14_golden_gen':
      return s.goldenGenDefeated ? '已胜胡列娜' : '待击败胡列娜（Lv.44）';
    case 'q14b_stardou_crisis':
      return s.chiwangDefeated ? '已击败赤王' : '待在星斗核心击败赤王·三头赤魔獒';
    case 'q15_ring5_king':
      return `魂力 Lv.${Math.min(50, player.level)}/50 · 第5环 ${Math.min(5, player.rings.length)}/5`;
    case 'q15b_tower_deep':
      return `试炼塔 ${Math.min(10, player.towerFloor)}/10 层 · 领域${player.equippedDomainId ? '已装备' : '未装备'}`;
    case 'q16_epilogue_king':
      return '海神岛 · 拜见大供奉波塞西';
    case 'q16b_seagod_shark':
      return s.seaSharkDefeated ? '已通过海神鲨战' : '待击败魔魂大白鲨/邪魔虎鲸王';
    case 'q17_ring7_saint':
      return `魂力 Lv.${Math.min(70, player.level)}/70 · 第7环 ${Math.min(7, player.rings.length)}/7`;
    case 'q18_ring9_douluo':
      return `魂力 Lv.${Math.min(90, player.level)}/90 · 第9环 ${Math.min(9, player.rings.length)}/9`;
    case 'q19_title_douluo_legend':
      return `绝世传奇 · 主魂${player.rings.length}/9环 · 副魂${player.secondaryRings?.length ?? 0}/9环`;
  }
}

function grantChapterReward(
  player: PlayerState,
  exp: number,
  coins = 0,
  items?: Record<string, number>
): void {
  if (coins > 0) player.coins += coins;
  if (items) {
    for (const [id, cnt] of Object.entries(items)) {
      player.items[id] = (player.items[id] ?? 0) + cnt;
    }
  }
  if (exp > 0 && !isAtBottleneck(player)) {
    gainExp(player, exp);
  }
}

export function syncAutoQuestProgress(player: PlayerState): {
  advanced: boolean;
  message?: string;
} {
  let advanced = false;
  let lastMessage: string | undefined;
  const s = player.story;

  const advance = (
    next: StoryState['step'],
    msg: string,
    exp = 0,
    coins = 0,
    items?: Record<string, number>
  ) => {
    s.step = next;
    advanced = true;
    lastMessage = msg;
    grantChapterReward(player, exp, coins, items);
  };

  // Run cascading checks so players who already achieved later milestones skip ahead fluidly
  for (let pass = 0; pass < 40; pass++) {
    const before = s.step;

    if (s.step === 'q1_awaken' && player.awakened) {
      advance('q2_elder_letter', '卷一·第2章：请向清风村中央的老村长复命！');
    } else if (
      s.step === 'q2b_village_forge' &&
      (s.forgedOnce || player.ownedGear.length > 0)
    ) {
      advance(
        'q2c_rear_treasure',
        '卷一·第4章：行装齐备！获赠强化石×2 与经验+45，去东侧修炼蒲团打坐或探后山宝箱！',
        45,
        0,
        { enhance_stone: 2 }
      );
    } else if (
      s.step === 'q2c_rear_treasure' &&
      (s.exploredRearMountain ||
        player.stats.meditateCount > 0 ||
        player.openedChests.includes('village_chest_1'))
    ) {
      advance(
        'q3_enroll_notting',
        '卷一·第5章：晨练完毕！获契约珠×1 与经验+55，南下前往【诺丁城】拜师玉小刚！',
        55,
        0,
        { soul_seal: 1 }
      );
    } else if (
      s.step === 'q3b_outer_scout' &&
      ((s.outerScoutKills ?? 0) >= 3 || player.rings.length >= 1)
    ) {
      advance(
        'q4_first_ring',
        '卷一·第7章：外围实战完成！获魂币+60 与经验+90，冲击 10 级吸收第 1 魂环！',
        90,
        60,
        { hp_potion: 1 }
      );
    } else if (s.step === 'q4_first_ring' && player.rings.length >= 1) {
      advance(
        'q4b_hall_register',
        '卷一·第8章：第一魂环凝聚！前往诺丁城武魂分殿找【马修诺】登记魂师册封！'
      );
    } else if (
      s.step === 'q4b_hall_register' &&
      (s.hallRegistered || s.claimedSubsidy)
    ) {
      advance(
        'q5_academy_duel',
        '卷一·第9章：册封完成！获经验+90，前往诺丁演武场击败萧尘宇！',
        90
      );
    } else if (s.step === 'q5_academy_duel' && s.duelWon) {
      advance(
        'q5b_notting_arena',
        '卷一·第10章：击败萧尘宇！前往【斗魂擂台】挑战白银阶柳龙！'
      );
    } else if (
      s.step === 'q5b_notting_arena' &&
      (s.nottingArenaWon || player.arenaWins.includes('silver'))
    ) {
      advance(
        'q5c_pet_pact',
        '卷一·第11章：白银斗魂告捷！获经验+120，尝试收服魂灵或参悟深林石碑！',
        120,
        100,
        { exp_pill: 1 }
      );
    } else if (
      s.step === 'q5c_pet_pact' &&
      (s.petPactDone ||
        player.pets.length > 0 ||
        player.openedChests.includes('deep_monolith') ||
        player.rings.length >= 2)
    ) {
      advance(
        'q6_deep_crisis',
        '卷一·第12章：获契约珠×2 与经验+140！练至 20 级讨伐【千年鬼虎】凝聚第 2 环！',
        140,
        0,
        { soul_seal: 2 }
      );
    } else if (
      s.step === 'q6_deep_crisis' &&
      s.bossDefeated &&
      player.rings.length >= 2
    ) {
      advance(
        'q7_graduation',
        '卷一·第13章：深林鬼虎已除！返回诺丁城向玉小刚领取索托城推荐函！'
      );
    } else if (s.step === 'q9_zhao_trial' && s.zhaoDefeated) {
      advance(
        'q9b_tower_first',
        '卷二·第16章：通过赵无极考核！前往索托城西南【斗罗试炼塔】闯过第 3 层！'
      );
    } else if (s.step === 'q9b_tower_first' && player.towerFloor >= 3) {
      advance(
        'q10_soto_arena',
        '卷二·第17章：试炼塔初登告捷！获还童丹×1 与经验+220，去大斗魂场挑战戴沐白！',
        220,
        150,
        { rebirth_pill: 1 }
      );
    } else if (s.step === 'q10_soto_arena' && s.sotoArenaWon) {
      advance(
        'q10b_soto_weapons',
        '卷二·第18章：击败戴沐白！前往【魂灵→唐门暗器】锻造备战机括暗器！'
      );
    } else if (
      s.step === 'q10b_soto_weapons' &&
      (Object.values(player.hiddenWeapons ?? {}).reduce((a, b) => a + b, 0) >= 4 ||
        (player.hiddenWeapons?.hw_zhuge_crossbow ?? 0) > 0 ||
        player.rings.length >= 3)
    ) {
      player.hiddenWeapons['hw_sleeve_arrow'] =
        (player.hiddenWeapons['hw_sleeve_arrow'] ?? 0) + 1;
      advance(
        'q10c_stardou_snake',
        '卷三·第19章：暗器整备完成！获经验+240 与强化石×2，东赴星斗击败凤尾鸡冠蛇！',
        240,
        0,
        { enhance_stone: 2 }
      );
    } else if (
      s.step === 'q10c_stardou_snake' &&
      (s.stardouSnakeDefeated ||
        player.defeatedSpecies.includes('fengwei_she') ||
        player.rings.length >= 3)
    ) {
      advance(
        'q11_star_dou_ring3',
        '卷三·第20章：击败凤尾鸡冠蛇！获护心丹×1 与经验+320，冲击 30 级吸收第 3 紫环！',
        320,
        0,
        { heart_pill: 1 }
      );
    } else if (s.step === 'q11_star_dou_ring3' && player.rings.length >= 3) {
      advance(
        'q11b_stardou_lake',
        '卷三·第21章：晋升魂尊！前往星斗东北探寻【生命之湖宝藏】或【奇茸通天菊】！'
      );
    } else if (
      s.step === 'q11b_stardou_lake' &&
      (player.openedChests.includes('stardou_chest_2') ||
        player.openedChests.includes('stardou_herb_1') ||
        s.iceFireRefined)
    ) {
      advance(
        'q11c_dugu_abduct',
        '卷四·第22章：生命之湖寻宝完成！获经验+380，西行冰火两仪眼迎战独孤博！',
        380
      );
    } else if (
      s.step === 'q11c_dugu_abduct' &&
      (s.duguTrialWon || s.iceFireRefined)
    ) {
      advance(
        'q12_ice_fire_dugu',
        '卷四·第23章：破开毒斗罗迷阵！获经验+450，在北侧【冰火聚灵泉】打坐淬体！',
        450
      );
    } else if (s.step === 'q12_ice_fire_dugu' && s.iceFireRefined) {
      advance(
        'q12b_icefire_beasts',
        '卷四·第24章：冰火淬体完成！在谷内击败任意 1 只极寒/烈焰异种魂兽！'
      );
    } else if (
      s.step === 'q12b_icefire_beasts' &&
      (s.iceFireBeastCleared ||
        player.defeatedSpecies.includes('binghuo_molong') ||
        player.defeatedSpecies.includes('hanbing_xuemoyuan') ||
        player.defeatedSpecies.includes('chiyan_huofenghuang') ||
        player.defeatedSpecies.includes('bajiao_hanshuangzhu') ||
        player.defeatedSpecies.includes('bingbi_xie'))
    ) {
      advance(
        'q12c_tour_elephant',
        '卷五·第25章：扫荡异种魂兽！获经验+520 与强化石×2，开启全大陆精英大赛！',
        520,
        0,
        { enhance_stone: 2 }
      );
    } else if (
      s.step === 'q12c_tour_elephant' &&
      player.tournamentWins.includes('tour_r1_elephant')
    ) {
      advance(
        'q12d_tour_elements',
        '卷五·第26章：首胜象甲学院！获经验+480，继续迎战第 2 轮【炽火学院·火舞】！',
        480
      );
    } else if (
      s.step === 'q12d_tour_elements' &&
      player.tournamentWins.includes('tour_r2_blazing')
    ) {
      advance(
        'q13_ring4_black',
        '卷五·第27章：击败火舞！获经验+600，冲击 40 级讨伐暗金恐爪熊凝聚第四黑环！',
        600
      );
    } else if (
      s.step === 'q13_ring4_black' &&
      s.starDouBossDefeated &&
      player.rings.length >= 4
    ) {
      advance(
        'q13b_tour_kamikaze',
        '卷五·第28章：万年黑环凝聚！返回精英赛挑战半决赛【神风学院·风笑天】！'
      );
    } else if (
      s.step === 'q13b_tour_kamikaze' &&
      player.tournamentWins.includes('tour_r4_kamikaze')
    ) {
      advance(
        'q14_golden_gen',
        '卷五·第29章：破开疾风三十六连斩！获经验+880，迎战武魂殿圣女胡列娜！',
        880
      );
    } else if (s.step === 'q14_golden_gen' && s.goldenGenDefeated) {
      advance(
        'q14b_stardou_crisis',
        '卷六·第30章：击败黄金一代胡列娜！赴星斗核心平定【赤王·三头赤魔獒】暴动！'
      );
    } else if (
      s.step === 'q14b_stardou_crisis' &&
      (s.chiwangDefeated || player.defeatedSpecies.includes('chiwang_sanmao'))
    ) {
      advance(
        'q15_ring5_king',
        '卷六·第31章：击溃赤王！获护心丹×2 与经验+950，冲击 50 级泰坦化身第 5 魂环！',
        950,
        0,
        { heart_pill: 2 }
      );
    } else if (s.step === 'q15_ring5_king' && player.rings.length >= 5) {
      advance(
        'q15b_tower_deep',
        '卷六·第32章：晋升魂王！前往【角色→武魂领域】装备领域或突破试炼塔第 10 层！'
      );
    } else if (
      s.step === 'q15b_tower_deep' &&
      (Boolean(player.equippedDomainId) || player.towerFloor >= 10)
    ) {
      advance(
        'q16_epilogue_king',
        '卷七·第33章：领域觉醒！获神赐仙露丹×1 与经验+1200，渡海赴【海神岛】拜见波塞西！',
        1200,
        0,
        { god_exp_pill: 1 }
      );
    } else if (
      s.step === 'q16b_seagod_shark' &&
      (s.seaSharkDefeated ||
        player.defeatedSpecies.includes('mohun_shayu') ||
        player.defeatedSpecies.includes('xiemo_hujing') ||
        player.rings.length >= 7)
    ) {
      advance(
        'q17_ring7_saint',
        '卷七·第35章：海洋猎魂成功！获神赐仙露丹×2 与经验+1800，冲击 70 级【武魂真身】！',
        1800,
        0,
        { god_exp_pill: 2 }
      );
    } else if (s.step === 'q17_ring7_saint' && player.rings.length >= 7) {
      advance(
        'q18_ring9_douluo',
        '卷七·第36章：★ 魂圣降临，解锁【第七魂技·武魂真身】！冲击 90 级决战深海魔鲸王！'
      );
    } else if (s.step === 'q18_ring9_douluo' && player.rings.length >= 9) {
      advance(
        'q19_title_douluo_legend',
        '终章·第37章：👑 九环齐聚登临【封号斗罗】之巅！快去【角色】铭刻专属封号！'
      );
    }

    if (s.step === before) break;
  }

  return { advanced, message: lastMessage };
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
  years: number,
  isElite = false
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

    if (isElite) {
      const p = player.bounties['bounty_elite_hunter'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_elite_hunter'] = p;
    }

    if (beastDef.zone === 'forest_outer') {
      const p = player.bounties['bounty_outer_clear'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_outer_clear'] = p;
      player.story.outerScoutKills = (player.story.outerScoutKills ?? 0) + 1;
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

    if (beastDef.zone === 'ice_fire_valley') {
      player.story.iceFireBeastCleared = true;
    }

    if (beastDef.zone === 'sea_god_island') {
      const p = player.bounties['bounty_seagod_hunt'] ?? { count: 0, claimedCount: 0 };
      p.count += 1;
      player.bounties['bounty_seagod_hunt'] = p;
    }

    if (beastDef.id === 'fengwei_she') {
      player.story.stardouSnakeDefeated = true;
    }
    if (beastDef.id === 'chiwang_sanmao') {
      player.story.chiwangDefeated = true;
    }
    if (beastDef.id === 'mohun_shayu' || beastDef.id === 'xiemo_hujing') {
      player.story.seaSharkDefeated = true;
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
