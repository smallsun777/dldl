import { ItemDef } from '../types';

export const ITEMS: ItemDef[] = [
  {
    id: 'hp_potion',
    name: '金疮药',
    price: 20,
    category: 'battle',
    description: '战斗或平时使用，立刻恢复 45% 最大生命值。',
  },
  {
    id: 'mp_potion',
    name: '回魂丹',
    price: 25,
    category: 'battle',
    description: '战斗中使用，立刻恢复 50% 最大魂力，确保魂技不断档。',
  },
  {
    id: 'exp_pill',
    name: '聚灵草',
    price: 45,
    category: 'field',
    description: '在非瓶颈期服用，直接凝聚大量魂力经验（+95 经验）。',
  },
  {
    id: 'god_exp_pill',
    name: '神赐仙露丹',
    price: 350,
    category: 'field',
    description: '服下立即获得 1800 点魂力经验，专供高阶魂王~封号斗罗修炼突破！',
  },
  {
    id: 'heart_pill',
    name: '护心丹',
    price: 60,
    category: 'absorb',
    description: '越级吸收超限魂环时勾选使用，可护住心脉使吸收成功率 +28%！',
  },
  {
    id: 'mental_pill',
    name: '紫极凝神丹',
    price: 90,
    category: 'field',
    description: '修炼紫极魔瞳！永久提升 +45 精神力，扩展魂环安全年限上限、提高吸环概率与魂技威力！',
  },
  {
    id: 'soul_seal',
    name: '魂灵契约珠',
    price: 40,
    category: 'battle',
    description: '战斗中对残血野生魂兽（≤60%血）使用，可大幅提升收服为战宠的概率！',
  },
  {
    id: 'enhance_stone',
    name: '魂导强化石',
    price: 50,
    category: 'forge',
    description: '在【魂灵/锻造】界面中强化魂导器装备（+0 → +9 升星）。',
  },
  {
    id: 'rebirth_pill',
    name: '魂灵还童丹',
    price: 70,
    category: 'forge',
    description: '在【魂灵/锻造】界面中洗炼契约魂灵的品质与悟性资质！',
  },
  {
    id: 'stat_reset_scroll',
    name: '洗髓丹',
    price: 120,
    category: 'field',
    description: '重塑经脉！重置所有已分配的自由属性点，方便调整流派。',
  },
  {
    id: 'ring_crystal',
    name: '神赐灵晶',
    price: 180,
    category: 'forge',
    description: '在【角色 → 魂环淬炼】中提升已有魂环年限（黄→紫→黑→十万年红环），晋升红环可觉醒第二魂技！',
  },
  {
    id: 'cleanse_pill',
    name: '清心解毒丹',
    price: 60,
    category: 'battle',
    description: '战斗中立即驱散自身中毒与灼烧，并恢复 22% 最大生命值，对付团本持续伤害必备！',
  },
  {
    id: 'haste_pill',
    name: '疾风提速散',
    price: 75,
    category: 'battle',
    description: '服下后速度临时 +45%，持续 3 回合，可直接改变回合出手顺序抢占先机！',
  },
  {
    id: 'resonance_pill',
    name: '凝魂共鸣露',
    price: 95,
    category: 'battle',
    description: '立刻 +35 武魂融合共鸣能量，并恢复 25% 最大魂力，加速释放合击绝技！',
  },
];

export function getItemById(id: string): ItemDef | undefined {
  return ITEMS.find((item) => item.id === id);
}
