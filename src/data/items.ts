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
    description: '在非瓶颈期服用，直接凝聚大量魂力经验（+75 经验）。',
  },
  {
    id: 'heart_pill',
    name: '护心丹',
    price: 60,
    category: 'absorb',
    description: '越级吸收超限魂环时勾选使用，可护住心脉使吸收成功率 +20%！',
  },
];

export function getItemById(id: string): ItemDef | undefined {
  return ITEMS.find((item) => item.id === id);
}
