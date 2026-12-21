import { MainQuestStepId, MapId } from '../types';

export interface MainQuestDef {
  id: MainQuestStepId;
  chapter: string;
  title: string;
  objective: string;
  hint: string;
  targetMap?: MapId;
  targetNpcId?: string;
}

export const MAIN_QUESTS: Record<MainQuestStepId, MainQuestDef> = {
  q1_awaken: {
    id: 'q1_awaken',
    chapter: '卷一·序章',
    title: '武魂觉醒',
    objective: '前往清风村北侧【武魂觉醒殿】，找素云涛完成武魂觉醒。',
    hint: '清风村北侧蓝顶大殿',
    targetMap: 'village',
    targetNpcId: 'suyuntao',
  },
  q2_elder_letter: {
    id: 'q2_elder_letter',
    chapter: '卷一·序章',
    title: '村长的嘱托',
    objective: '向清风村中央的【老村长】复命，领取诺丁学院工读生推荐信与盘缠。',
    hint: '清风村中央广场',
    targetMap: 'village',
    targetNpcId: 'elder',
  },
  q3_enroll_notting: {
    id: 'q3_enroll_notting',
    chapter: '卷一·初入学院',
    title: '拜师大师玉小刚',
    objective: '经清风村南门前往【诺丁城】，向学院导师【玉小刚（大师）】报到入学。',
    hint: '诺丁城北侧 · 诺丁学院',
    targetMap: 'notting_city',
    targetNpcId: 'yuxiaogang',
  },
  q4_first_ring: {
    id: 'q4_first_ring',
    chapter: '卷一·魂士试炼',
    title: '第一魂环突破',
    objective: '练至 10 级，前往【猎魂森林·外围】击杀魂兽并吸收第 1 枚魂环晋升魂师。',
    hint: '猎魂森林·外围（极限约423年）',
    targetMap: 'forest_outer',
  },
  q5_academy_duel: {
    id: 'q5_academy_duel',
    chapter: '卷二·诺丁锋芒',
    title: '学院实战考核',
    objective: '返回【诺丁城】演武场，击败高年级生【萧尘宇（Lv.11 狼武魂）】通过考核。',
    hint: '诺丁城演武场',
    targetMap: 'notting_city',
    targetNpcId: 'xiaochenyu',
  },
  q6_deep_crisis: {
    id: 'q6_deep_crisis',
    chapter: '卷二·深林异变',
    title: '千年鬼虎之乱',
    objective: '练至 20 级，深入【猎魂森林·深处】击败暴走的【千年鬼虎】并吸收第 2 枚魂环。',
    hint: '猎魂森林·深处（可备好护心丹）',
    targetMap: 'forest_deep',
  },
  q7_graduation: {
    id: 'q7_graduation',
    chapter: '卷二·毕业远行',
    title: '大魂师推荐函',
    objective: '返回【诺丁城】向【玉小刚（大师）】复命，领取索托城推荐函与毕业奖励。',
    hint: '诺丁城 · 诺丁学院',
    targetMap: 'notting_city',
    targetNpcId: 'yuxiaogang',
  },
  q8_arrive_soto: {
    id: 'q8_arrive_soto',
    chapter: '卷三·史莱克',
    title: '初临索托城',
    objective: '从诺丁城南门或【舆图传送】前往【索托城】，拜见【弗兰德（院长）】。',
    hint: '索托城西侧 · 史莱克驻地',
    targetMap: 'soto_city',
    targetNpcId: 'flender',
  },
  q9_zhao_trial: {
    id: 'q9_zhao_trial',
    chapter: '卷三·入学终试',
    title: '不动明王赵无极',
    objective: '挑战【索托城】史莱克驻地的【赵无极（Lv.24）】，接下不动明王的考验！',
    hint: '索托城 · 赵无极（建议 22 级+）',
    targetMap: 'soto_city',
    targetNpcId: 'zhaowuji',
  },
  q10_soto_arena: {
    id: 'q10_soto_arena',
    chapter: '卷三·大斗魂场',
    title: '斗魂初露峥嵘',
    objective: '前往【索托大斗魂场】与【戴沐白（邪眸白虎）】过招并获胜，打响名号！',
    hint: '索托城 · 索托大斗魂场',
    targetMap: 'soto_city',
    targetNpcId: 'daimubai',
  },
  q11_star_dou_ring3: {
    id: 'q11_star_dou_ring3',
    chapter: '卷三·星斗猎魂',
    title: '第三魂环·魂尊之境',
    objective: '练至 30 级，东出索托前往【星斗大森林】击杀魂兽并吸收第 3 枚紫色千年魂环！',
    hint: '星斗大森林（极限约1760年）',
    targetMap: 'star_dou_forest',
  },
  q12_ice_fire_dugu: {
    id: 'q12_ice_fire_dugu',
    chapter: '卷四·冰火仙草',
    title: '毒斗罗与两仪眼',
    objective: '西出索托城探访【冰火两仪眼】，向【独孤博】请教并在泉边炼化仙草！',
    hint: '冰火两仪眼（建议 33 级+）',
    targetMap: 'ice_fire_valley',
    targetNpcId: 'dugubo',
  },
  q13_ring4_black: {
    id: 'q13_ring4_black',
    chapter: '卷四·万年魂宗',
    title: '暗金恐爪与第四黑环',
    objective: '练至 40 级，在【星斗大森林】核心击败【万年暗金恐爪熊】并吸收第 4 枚万年黑环！',
    hint: '星斗大森林核心区（极限约5000~12000年）',
    targetMap: 'star_dou_forest',
  },
  q14_golden_gen: {
    id: 'q14_golden_gen',
    chapter: '卷四·精英大赛',
    title: '对决武魂殿黄金一代',
    objective: '返回【索托城】大斗魂舞台，击败武魂殿圣女【胡列娜（Lv.44）】震撼全场！',
    hint: '索托城 · 大斗魂舞台',
    targetMap: 'soto_city',
    targetNpcId: 'huliena',
  },
  q15_ring5_king: {
    id: 'q15_ring5_king',
    chapter: '卷四·魂王登顶',
    title: '第五魂环·十万年试炼',
    objective: '练至 50 级，前往【星斗大森林】吸收第 5 枚魂环（可挑战十万年泰坦化身！）晋升魂王。',
    hint: '星斗大森林 · 魂王突破',
    targetMap: 'star_dou_forest',
  },
  q16_epilogue_king: {
    id: 'q16_epilogue_king',
    chapter: '卷五·海神试炼',
    title: '渡海踏上封号之路',
    objective: '你已成为名震大陆的魂王！从星斗东南部或【舆图传送】赴【海神岛】拜见大供奉【波塞西】，开启封号斗罗征程！',
    hint: '海神岛 · 海神殿（60~99级）',
    targetMap: 'sea_god_island',
    targetNpcId: 'bosaixi',
  },
  q17_ring7_saint: {
    id: 'q17_ring7_saint',
    chapter: '卷五·武魂真身',
    title: '第七魂环·魂圣之境',
    objective: '练至 70 级并在【海神岛】猎取万年魂环，突破第 7 环解锁质变神技【武魂真身】！',
    hint: '海神岛（满 70 级可向波塞西请赐第二武魂）',
    targetMap: 'sea_god_island',
  },
  q18_ring9_douluo: {
    id: 'q18_ring9_douluo',
    chapter: '卷五·九环封号',
    title: '冲击封号斗罗',
    objective: '练至 90 级击败【深海魔鲸王】吸收第 9 枚十万年红色魂环，登临大陆之巅！',
    hint: '海神岛北端外海（十万年红环）',
    targetMap: 'sea_god_island',
  },
  q19_title_douluo_legend: {
    id: 'q19_title_douluo_legend',
    chapter: '终章·封号传说',
    title: '绝世斗罗 · 威震斗罗',
    objective: '恭喜晋升九环封号斗罗！请在【角色】面板铭刻专属封号，挑战 95 级波塞西与双生武魂全九环吧！',
    hint: '自由探索斗罗大陆八大区域',
  },
};

export interface BountyQuestDef {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  repeatable: boolean;
  expReward: number;
  coinReward: number;
  itemReward?: { id: string; count: number };
  kind:
    | 'outer_kills'
    | 'century_kills'
    | 'duel_wins'
    | 'deep_kills'
    | 'unique_species'
    | 'star_dou_kills'
    | 'tower_clears'
    | 'pet_captures'
    | 'sea_god_kills'
    | 'ring_count';
}

export const BOUNTY_QUESTS: BountyQuestDef[] = [
  {
    id: 'bounty_outer_clear',
    title: '外围巡林清剿',
    description: '在【猎魂森林·外围】击败任意 3 只魂兽，保障村镇商道安全。',
    targetCount: 3,
    repeatable: true,
    expReward: 120,
    coinReward: 60,
    itemReward: { id: 'hp_potion', count: 1 },
    kind: 'outer_kills',
  },
  {
    id: 'bounty_century',
    title: '百年魂兽试炼',
    description: '击败 2 只百年及以上（≥100年）魂兽，锤炼实战魂力。',
    targetCount: 2,
    repeatable: true,
    expReward: 185,
    coinReward: 90,
    itemReward: { id: 'mp_potion', count: 1 },
    kind: 'century_kills',
  },
  {
    id: 'bounty_duel_practice',
    title: '斗魂擂台磨砺',
    description: '在斗魂切磋或擂台战中击败人类魂师对手 1 次。',
    targetCount: 1,
    repeatable: true,
    expReward: 160,
    coinReward: 85,
    itemReward: { id: 'enhance_stone', count: 1 },
    kind: 'duel_wins',
  },
  {
    id: 'bounty_deep_hunt',
    title: '深林危机清剿',
    description: '在【猎魂森林·深处】击败 3 只高阶魂兽，压制深林暴动。',
    targetCount: 3,
    repeatable: true,
    expReward: 320,
    coinReward: 150,
    itemReward: { id: 'exp_pill', count: 1 },
    kind: 'deep_kills',
  },
  {
    id: 'bounty_star_dou_hunt',
    title: '星斗猎魂远征',
    description: '在【星斗大森林】或【冰火两仪眼】击败 3 只千年/万年魂兽。',
    targetCount: 3,
    repeatable: true,
    expReward: 820,
    coinReward: 320,
    itemReward: { id: 'enhance_stone', count: 2 },
    kind: 'star_dou_kills',
  },
  {
    id: 'bounty_tower_climb',
    title: '试炼塔攀登者',
    description: '在【斗罗试炼塔】累计通关 6 层以上。',
    targetCount: 6,
    repeatable: false,
    expReward: 650,
    coinReward: 300,
    itemReward: { id: 'rebirth_pill', count: 2 },
    kind: 'tower_clears',
  },
  {
    id: 'bounty_pet_tamer',
    title: '魂灵契约师',
    description: '成功收服并拥有至少 2 只契约魂灵伙伴。',
    targetCount: 2,
    repeatable: false,
    expReward: 420,
    coinReward: 200,
    itemReward: { id: 'soul_seal', count: 3 },
    kind: 'pet_captures',
  },
  {
    id: 'bounty_bestiary_8',
    title: '斗罗博物大师',
    description: '累计完成 8 种不同野生魂兽的首杀收录。',
    targetCount: 8,
    repeatable: false,
    expReward: 750,
    coinReward: 350,
    itemReward: { id: 'heart_pill', count: 2 },
    kind: 'unique_species',
  },
  {
    id: 'bounty_seagod_hunt',
    title: '海神岛外海猎魂',
    description: '在【海神岛】击败 3 只高阶海洋魂兽，助你冲刺封号斗罗。',
    targetCount: 3,
    repeatable: true,
    expReward: 3600,
    coinReward: 1200,
    itemReward: { id: 'god_exp_pill', count: 1 },
    kind: 'sea_god_kills',
  },
  {
    id: 'bounty_title_douluo',
    title: '封号斗罗荣耀',
    description: '第一武魂集齐 9 枚魂环，正式跻身大陆巅峰封号斗罗之列！',
    targetCount: 9,
    repeatable: false,
    expReward: 5000,
    coinReward: 3000,
    itemReward: { id: 'god_exp_pill', count: 3 },
    kind: 'ring_count',
  },
];
