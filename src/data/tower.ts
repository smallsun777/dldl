export interface TowerFloorDef {
  floor: number;
  title: string;
  enemyId: string;
  enemyLevel: number;
  enemyYears: number;
  rewardExp: number;
  rewardCoins: number;
  bonusItem?: { id: string; count: number };
  bonusPetId?: string;
}

const FLOOR_MONSTERS: Array<{
  id: string;
  title: string;
  lv: number;
  years: number;
  exp: number;
  coins: number;
  item?: { id: string; count: number };
  petId?: string;
}> = [
  { id: 'guzhu', title: '试炼竹林', lv: 4, years: 60, exp: 55, coins: 35, item: { id: 'hp_potion', count: 1 } },
  { id: 'youminglang', title: '幽狼前哨', lv: 6, years: 85, exp: 75, coins: 45, item: { id: 'enhance_stone', count: 1 } },
  { id: 'fengfeifei', title: '疾风石阶', lv: 8, years: 180, exp: 105, coins: 60, item: { id: 'mp_potion', count: 1 } },
  { id: 'tiejiagui', title: '玄甲重门', lv: 10, years: 280, exp: 135, coins: 75, item: { id: 'enhance_stone', count: 1 } },
  { id: 'duel_xiaochenyu', title: '守层人·萧尘宇', lv: 11, years: 200, exp: 170, coins: 110, item: { id: 'rebirth_pill', count: 1 } },
  { id: 'guiteng', title: '鬼藤囚笼', lv: 13, years: 380, exp: 195, coins: 115, item: { id: 'ring_crystal', count: 1 } },
  { id: 'mantuoluoshe', title: '毒蛇秘廊', lv: 15, years: 480, exp: 230, coins: 130, item: { id: 'exp_pill', count: 1 } },
  { id: 'huoyanmoshi', title: '炎狮守阁（赠翡翠天鹅）', lv: 18, years: 680, exp: 290, coins: 165, petId: 'pet_swan' },
  { id: 'youmingyingbao', title: '影豹幽廊', lv: 20, years: 750, exp: 340, coins: 190, item: { id: 'heart_pill', count: 1 } },
  { id: 'qiannian_guihu', title: '十层霸主·千年鬼虎', lv: 22, years: 1150, exp: 450, coins: 260, item: { id: 'enhance_stone', count: 2 } },
  { id: 'fengwei_she', title: '凤尾风道', lv: 25, years: 1500, exp: 520, coins: 280, item: { id: 'rebirth_pill', count: 1 } },
  { id: 'dadi_zhiwang', title: '熔岩殿堂', lv: 28, years: 3400, exp: 630, coins: 330, item: { id: 'enhance_stone', count: 2 } },
  { id: 'duel_daimubai', title: '守层人·戴沐白', lv: 30, years: 2800, exp: 740, coins: 390, item: { id: 'exp_pill', count: 2 } },
  { id: 'renmian_wang', title: '魔蛛蛛巢', lv: 33, years: 4600, exp: 860, coins: 430, item: { id: 'heart_pill', count: 1 } },
  { id: 'fenhong_niangniang', title: '迷雾幻境', lv: 36, years: 5200, exp: 960, coins: 480, item: { id: 'rebirth_pill', count: 2 } },
  { id: 'linjia_shou', title: '万年铁壁台', lv: 39, years: 12000, exp: 1180, coins: 560, item: { id: 'ring_crystal', count: 1 } },
  { id: 'binghuo_molong', title: '冰火双蛟窟', lv: 42, years: 15000, exp: 1380, coins: 650, item: { id: 'heart_pill', count: 2 } },
  { id: 'duel_huliena', title: '守层人·胡列娜（赠瑞兽三眼金猊）', lv: 45, years: 18000, exp: 1700, coins: 850, petId: 'pet_jini' },
  { id: 'anjin_xiong', title: '暗金凶兽殿', lv: 47, years: 24000, exp: 2050, coins: 980, item: { id: 'enhance_stone', count: 4 } },
  { id: 'titian_juyuan', title: '塔顶传说·泰坦巨猿化身', lv: 50, years: 100000, exp: 3200, coins: 1600, item: { id: 'ring_crystal', count: 2 } },
];

export const TOWER_FLOORS: TowerFloorDef[] = FLOOR_MONSTERS.map((m, idx) => ({
  floor: idx + 1,
  title: m.title,
  enemyId: m.id,
  enemyLevel: m.lv,
  enemyYears: m.years,
  rewardExp: m.exp,
  rewardCoins: m.coins,
  bonusItem: m.item,
  bonusPetId: m.petId,
}));

export function getTowerFloor(floor: number): TowerFloorDef | undefined {
  return TOWER_FLOORS.find((f) => f.floor === floor);
}
