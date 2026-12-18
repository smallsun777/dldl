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
    chapter: '序章',
    title: '武魂觉醒',
    objective: '前往清风村北侧【武魂觉醒殿】，找素云涛完成武魂觉醒。',
    hint: '清风村北侧蓝顶大殿',
    targetMap: 'village',
    targetNpcId: 'suyuntao',
  },
  q2_elder_letter: {
    id: 'q2_elder_letter',
    chapter: '序章',
    title: '村长的嘱托',
    objective: '向清风村中央的【老村长】复命，领取诺丁学院工读生推荐信与盘缠。',
    hint: '清风村中央广场',
    targetMap: 'village',
    targetNpcId: 'elder',
  },
  q3_enroll_notting: {
    id: 'q3_enroll_notting',
    chapter: '第一幕',
    title: '初入诺丁城',
    objective: '经清风村南门前往【诺丁城】，向学院导师【玉小刚（大师）】报到入学。',
    hint: '诺丁城北侧 · 诺丁学院',
    targetMap: 'notting_city',
    targetNpcId: 'yuxiaogang',
  },
  q4_first_ring: {
    id: 'q4_first_ring',
    chapter: '第一幕',
    title: '第一魂环试炼',
    objective: '修炼至 10 级，前往【猎魂森林·外围】击杀魂兽并吸收第 1 枚魂环晋升魂师。',
    hint: '学院蒲团修炼 / 清风村东门出林',
    targetMap: 'forest_outer',
  },
  q5_academy_duel: {
    id: 'q5_academy_duel',
    chapter: '第二幕',
    title: '学院魂师考核',
    objective: '返回【诺丁城】演武场，击败高年级生【萧尘宇（Lv.11 狼武魂）】通过考核。',
    hint: '诺丁城演武场（东侧）',
    targetMap: 'notting_city',
    targetNpcId: 'xiaochenyu',
  },
  q6_deep_crisis: {
    id: 'q6_deep_crisis',
    chapter: '第三幕',
    title: '猎魂深处异变',
    objective: '修炼至 20 级，深入【猎魂森林·深处】击败暴走的【千年鬼虎】并吸收第 2 枚魂环。',
    hint: '猎魂森林深处（可备好护心丹）',
    targetMap: 'forest_deep',
  },
  q7_graduation: {
    id: 'q7_graduation',
    chapter: '终幕',
    title: '启程索托城',
    objective: '返回【诺丁城】向【玉小刚（大师）】复命，领取大魂师毕业证明与索托推荐函。',
    hint: '诺丁城北侧 · 诺丁学院',
    targetMap: 'notting_city',
    targetNpcId: 'yuxiaogang',
  },
  q8_epilogue_free: {
    id: 'q8_epilogue_free',
    chapter: '第一章完结',
    title: '自由历练 · 剑指大赛',
    objective: '已获得前往索托大斗魂场的资格！可继续挑战千年魂兽、与萧尘宇切磋或刷取极品魂环。',
    hint: '后续章节（索托城 / 魂师大赛）敬请期待',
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
    | 'unique_species';
}

export const BOUNTY_QUESTS: BountyQuestDef[] = [
  {
    id: 'bounty_outer_clear',
    title: '外围巡林清剿',
    description: '在【猎魂森林·外围】击败任意 3 只魂兽，保障村镇商道安全。',
    targetCount: 3,
    repeatable: true,
    expReward: 110,
    coinReward: 55,
    itemReward: { id: 'hp_potion', count: 1 },
    kind: 'outer_kills',
  },
  {
    id: 'bounty_century',
    title: '百年魂兽试炼',
    description: '击败 2 只百年及以上（≥100年）魂兽，锤炼实战魂力。',
    targetCount: 2,
    repeatable: true,
    expReward: 170,
    coinReward: 85,
    itemReward: { id: 'mp_potion', count: 1 },
    kind: 'century_kills',
  },
  {
    id: 'bounty_duel_practice',
    title: '演武场实战磨砺',
    description: '在诺丁城演武场与【萧尘宇】切磋并获胜 1 次。',
    targetCount: 1,
    repeatable: true,
    expReward: 120,
    coinReward: 65,
    kind: 'duel_wins',
  },
  {
    id: 'bounty_deep_hunt',
    title: '深林危机清剿',
    description: '在【猎魂森林·深处】击败 3 只高阶魂兽，压制深林暴动。',
    targetCount: 3,
    repeatable: true,
    expReward: 280,
    coinReward: 140,
    itemReward: { id: 'exp_pill', count: 1 },
    kind: 'deep_kills',
  },
  {
    id: 'bounty_bestiary_5',
    title: '魂兽图鉴达人',
    description: '累计完成 5 种不同野生魂兽的首杀收录。',
    targetCount: 5,
    repeatable: false,
    expReward: 240,
    coinReward: 120,
    itemReward: { id: 'heart_pill', count: 1 },
    kind: 'unique_species',
  },
];
