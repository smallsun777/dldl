import { GameMapDef, MapId, TileType } from '../types';

class MapBuilder {
  public width: number;
  public height: number;
  public tiles: TileType[][];

  constructor(width: number, height: number, fillTile: TileType = 'grass') {
    this.width = width;
    this.height = height;
    this.tiles = Array.from({ length: height }, () =>
      Array.from({ length: width }, () => fillTile)
    );
  }

  set(x: number, y: number, tile: TileType): this {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
      this.tiles[y][x] = tile;
    }
    return this;
  }

  rect(x: number, y: number, w: number, h: number, tile: TileType): this {
    for (let ry = y; ry < y + h; ry++) {
      for (let rx = x; rx < x + w; rx++) {
        this.set(rx, ry, tile);
      }
    }
    return this;
  }

  border(tile: TileType = 'tree'): this {
    this.rect(0, 0, this.width, 1, tile);
    this.rect(0, this.height - 1, this.width, 1, tile);
    this.rect(0, 0, 1, this.height, tile);
    this.rect(this.width - 1, 0, 1, this.height, tile);
    return this;
  }

  roadH(y: number, x1: number, x2: number, thickness = 2, tile: TileType = 'path'): this {
    const start = Math.min(x1, x2);
    const end = Math.max(x1, x2);
    this.rect(start, y, end - start + 1, thickness, tile);
    return this;
  }

  roadV(x: number, y1: number, y2: number, thickness = 2, tile: TileType = 'path'): this {
    const start = Math.min(y1, y2);
    const end = Math.max(y1, y2);
    this.rect(x, start, thickness, end - start + 1, tile);
    return this;
  }

  build(): TileType[][] {
    return this.tiles;
  }
}

function buildVillageMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_village.jpg (36x26)
  const b = new MapBuilder(36, 26, 'grass').border('tree');
  // Central stone courtyard & main dirt crossroads
  b.rect(10, 7, 13, 9, 'stone');
  b.rect(14, 15, 22, 3, 'path'); // East dirt road toward forest_outer
  b.rect(17, 16, 6, 10, 'path'); // South dirt road toward notting_city
  b.rect(8, 8, 5, 4, 'path'); // Red apothecary porch access
  b.rect(7, 15, 8, 5, 'path'); // Golden forge anvil apron
  b.rect(24, 10, 8, 5, 'path'); // Path up to meditation terrace

  // Buildings & cliff/pond collision matching painted art
  b.rect(1, 0, 13, 3, 'tree'); // North-west cliffs
  b.rect(15, 1, 9, 5, 'roof_blue'); // Blue Awakening Hall roof
  b.rect(2, 5, 7, 3, 'roof_red'); // Red Apothecary
  b.rect(2, 12, 6, 4, 'roof_gold'); // Golden Forge
  b.rect(1, 20, 13, 6, 'water'); // Bottom-left Lotus Pond
  b.rect(16, 7, 3, 2, 'awakening_circle'); // In front of Awakening Hall stairs

  // Circular Meditation Terrace (top-right stone platform)
  b.rect(27, 5, 7, 5, 'stone');
  b.set(28, 7, 'mat').set(29, 7, 'mat').set(31, 7, 'mat').set(32, 7, 'mat');

  // Southeast walled garden clearing for hidden chest
  b.rect(24, 18, 8, 4, 'flower');
  b.set(29, 18, 'chest_closed');
  b.roadV(26, 16, 19, 2, 'path');

  // Interactive props on open ground
  b.set(16, 15, 'sign');
  b.set(20, 13, 'monolith');

  // Portals precisely on painted East & South dirt roads
  b.set(35, 14, 'portal').set(35, 15, 'portal');
  b.set(19, 25, 'portal').set(20, 25, 'portal');

  return {
    id: 'village',
    name: '清风村',
    subtitle: '独立魂师启程之地（1~10级）',
    recommendedLevel: '1~10 级',
    width: 36,
    height: 26,
    tiles: b.build(),
    portals: [
      { x: 35, y: 14, targetMap: 'forest_outer', targetX: 2, targetY: 15, requireAwakened: true, label: '前往猎魂森林·外围' },
      { x: 35, y: 15, targetMap: 'forest_outer', targetX: 2, targetY: 16, requireAwakened: true, label: '前往猎魂森林·外围' },
      { x: 19, y: 25, targetMap: 'notting_city', targetX: 20, targetY: 2, requireAwakened: true, label: '前往诺丁城' },
      { x: 20, y: 25, targetMap: 'notting_city', targetX: 21, targetY: 2, requireAwakened: true, label: '前往诺丁城' },
    ],
    npcs: [
      { id: 'suyuntao', name: '素云涛（执事）', spriteId: 'npc_suyuntao', x: 18, y: 7, role: 'awakening' },
      { id: 'apothecary', name: '药师阿婆', spriteId: 'npc_apothecary', x: 9, y: 9, role: 'shop' },
      { id: 'village_forge', name: '村匠·老铁', spriteId: 'npc_forge', x: 9, y: 17, role: 'forge_master' },
      { id: 'elder', name: '老村长', spriteId: 'npc_elder', x: 14, y: 12, role: 'elder' },
      { id: 'traveler', name: '游历魂师', spriteId: 'npc_traveler', x: 21, y: 15, role: 'traveler' },
    ],
    interactables: [
      { id: 'village_mat_1', x: 28, y: 7, kind: 'meditate', label: '修炼蒲团' },
      { id: 'village_mat_2', x: 29, y: 7, kind: 'meditate', label: '修炼蒲团' },
      { id: 'village_mat_3', x: 31, y: 7, kind: 'meditate', label: '修炼蒲团' },
      { id: 'village_mat_4', x: 32, y: 7, kind: 'meditate', label: '修炼蒲团' },
      {
        id: 'village_sign',
        x: 16,
        y: 15,
        kind: 'sign',
        label: '村口石碑',
        text: '【魂环吸收铁律】1~5 环安全极限约为 423 / 764 / 1760 / 5000 / 12000 年。点击地面或右上实景小地图可自动寻路！',
      },
      {
        id: 'village_monolith',
        x: 20,
        y: 13,
        kind: 'monolith',
        label: '武魂起源石碑',
        text: '【传世石碑】若魂力充盈却遇到 10/20/30/40/50 级瓶颈，必须击败魂兽吸收魂环才能继续晋阶！',
      },
      { id: 'village_chest_1', x: 29, y: 18, kind: 'chest', label: '后山百宝箱' },
    ],
    beastSpawns: [],
  };
}

function buildForestOuterMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_forest_outer.jpg (42x30)
  const b = new MapBuilder(42, 30, 'grass').border('tree');
  // Winding vertical stream matching painted brook
  b.rect(12, 1, 3, 6, 'water');
  b.rect(14, 7, 3, 7, 'water');
  b.rect(11, 14, 4, 15, 'water');
  // Painted wooden bridges crossing stream cleanly
  b.rect(12, 7, 7, 2, 'bridge'); // Upper wooden bridge
  b.rect(9, 14, 8, 4, 'bridge'); // Main wide lower bridge

  // Open dirt roads matching painted trails
  b.roadH(15, 0, 41, 2);
  b.roadV(20, 0, 29, 3);
  b.roadH(8, 5, 19, 2);
  b.rect(23, 9, 7, 5, 'stone'); // Campfire ring clearing
  b.set(26, 11, 'campfire');

  // Deep grass hunting glades
  b.rect(3, 4, 7, 8, 'deep_grass');
  b.rect(4, 19, 6, 7, 'deep_grass');
  b.rect(28, 4, 10, 7, 'deep_grass');
  b.rect(25, 18, 12, 8, 'deep_grass');

  // Exploration treasures
  b.set(7, 23, 'chest_closed');
  b.set(34, 8, 'herb_glow');
  b.set(30, 22, 'chest_closed');
  b.set(23, 16, 'sign');

  // Portals on painted west & north roads
  b.set(0, 15, 'portal').set(0, 16, 'portal');
  b.set(20, 0, 'portal').set(21, 0, 'portal');

  return {
    id: 'forest_outer',
    name: '猎魂森林·外围',
    subtitle: '十年至百年魂兽栖息地（适合 1~12 级）',
    recommendedLevel: '1~12 级',
    width: 42,
    height: 30,
    tiles: b.build(),
    portals: [
      { x: 0, y: 15, targetMap: 'village', targetX: 33, targetY: 14, label: '返回清风村' },
      { x: 0, y: 16, targetMap: 'village', targetX: 33, targetY: 15, label: '返回清风村' },
      { x: 20, y: 0, targetMap: 'forest_deep', targetX: 20, targetY: 27, label: '深入猎魂森林·深处' },
      { x: 21, y: 0, targetMap: 'forest_deep', targetX: 21, targetY: 27, label: '深入猎魂森林·深处' },
    ],
    npcs: [],
    interactables: [
      { id: 'outer_campfire', x: 26, y: 11, kind: 'campfire', label: '猎魂营火' },
      {
        id: 'outer_sign',
        x: 23,
        y: 16,
        kind: 'sign',
        label: '猎魂警示牌',
        text: '外围常有成群魂兽出没，群战时可点击敌方或按 [Tab] 切换集火目标，用控制技/暗器打断蓄力触发【⚡破招易伤】！',
      },
      { id: 'outer_chest_1', x: 7, y: 23, kind: 'chest', label: '猎魂补给箱' },
      { id: 'outer_chest_2', x: 30, y: 22, kind: 'chest', label: '林间猎人匣' },
      { id: 'outer_herb_1', x: 34, y: 8, kind: 'herb', label: '百年灵芝草' },
    ],
    beastSpawns: [
      { x: 6, y: 8, beastPool: ['guzhu', 'lanyin_yaoteng'] },
      { x: 9, y: 10, beastPool: ['youminglang', 'jifeng_molang'] },
      { x: 5, y: 12, beastPool: ['biyu_duwa', 'guzhu'] },
      { x: 6, y: 20, beastPool: ['fengfeifei', 'jifeng_molang'] },
      { x: 8, y: 24, beastPool: ['liehuo_canglang', 'youminglang'] },
      { x: 21, y: 5, beastPool: ['fengfeifei', 'tiejiagui'] },
      { x: 23, y: 8, beastPool: ['biyu_duwa', 'yanjia_chuanshanjia'] },
      { x: 29, y: 7, beastPool: ['tiejiagui', 'guiteng'] },
      { x: 33, y: 6, beastPool: ['guiteng', 'lanyin_yaoteng'] },
      { x: 36, y: 11, beastPool: ['liehuo_canglang', 'fengfeifei'] },
      { x: 26, y: 20, beastPool: ['guiteng', 'tiejiagui'] },
      { x: 31, y: 24, beastPool: ['yanjia_chuanshanjia', 'biyu_duwa'] },
      { x: 35, y: 21, beastPool: ['guzhu', 'jifeng_molang'] },
      { x: 33, y: 15, beastPool: ['youminglang', 'liehuo_canglang'] },
      { x: 28, y: 16, beastPool: ['lanyin_yaoteng', 'yanjia_chuanshanjia'] },
    ],
  };
}

function buildForestDeepMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_forest_deep.jpg (42x30)
  const b = new MapBuilder(42, 30, 'grass').border('tree');
  b.roadV(20, 9, 29, 3);
  b.roadH(16, 4, 38, 3);

  // Ancient North Ruin Altar for 千年鬼虎 Boss
  b.rect(16, 4, 10, 6, 'ruin_floor');
  b.rect(15, 2, 12, 2, 'ruin_pillar');

  // Corner forest border trees
  b.rect(1, 1, 8, 8, 'tree');
  b.rect(33, 1, 8, 8, 'tree');

  // Deep grass mossy clearings
  b.rect(5, 11, 9, 13, 'deep_grass');
  b.rect(28, 11, 9, 13, 'deep_grass');

  // Center campfire ring
  b.rect(19, 15, 5, 4, 'stone');
  b.set(21, 17, 'campfire');

  // Treasures & monolith
  b.set(7, 11, 'chest_closed');
  b.set(35, 19, 'herb_glow');
  b.set(11, 22, 'monolith');

  // South exit on painted mossy trail
  b.set(20, 29, 'portal').set(21, 29, 'portal');

  return {
    id: 'forest_deep',
    name: '猎魂森林·深处',
    subtitle: '高百年与千年魂兽禁区（适合 12~21 级）',
    recommendedLevel: '12~21 级',
    width: 42,
    height: 30,
    tiles: b.build(),
    portals: [
      { x: 20, y: 29, targetMap: 'forest_outer', targetX: 20, targetY: 2, label: '退回猎魂森林·外围' },
      { x: 21, y: 29, targetMap: 'forest_outer', targetX: 21, targetY: 2, label: '退回猎魂森林·外围' },
    ],
    npcs: [],
    interactables: [
      { id: 'deep_campfire', x: 21, y: 17, kind: 'campfire', label: '林间篝火' },
      { id: 'deep_chest_1', x: 7, y: 11, kind: 'chest', label: '古林遗迹宝箱' },
      { id: 'deep_herb_1', x: 35, y: 19, kind: 'herb', label: '炽阳朱果' },
      {
        id: 'deep_monolith',
        x: 11,
        y: 22,
        kind: 'monolith',
        label: '魂骨秘闻碑',
        text: '【千年遗刻】部分强力魂兽体内孕育着稀世魂骨：人面魔蛛有几率掉落外附魂骨「八蛛矛」，千年鬼虎首杀必掉「幽魂躯干骨」！',
      },
    ],
    beastSpawns: [
      { x: 8, y: 13, beastPool: ['mantuoluoshe', 'renmianmozhu'] },
      { x: 10, y: 16, beastPool: ['jingang_feifei', 'anying_momao'] },
      { x: 31, y: 12, beastPool: ['mantuoluoshe', 'huoyanmoshi'] },
      { x: 34, y: 15, beastPool: ['zidian_duxie', 'jiguang_jianchihu'] },
      { x: 8, y: 21, beastPool: ['renmianmozhu', 'youmingyingbao'] },
      { x: 13, y: 23, beastPool: ['anying_momao', 'zidian_duxie'] },
      { x: 29, y: 21, beastPool: ['huoyanmoshi', 'chiyan_baolieyuan'] },
      { x: 33, y: 23, beastPool: ['jiguang_jianchihu', 'youmingyingbao'] },
      { x: 12, y: 18, beastPool: ['mantuoluoshe', 'jingang_feifei'] },
      { x: 29, y: 16, beastPool: ['huoyanmoshi', 'renmianmozhu'] },
      { x: 16, y: 23, beastPool: ['zidian_duxie', 'anying_momao'] },
      { x: 25, y: 22, beastPool: ['chiyan_baolieyuan', 'jingang_feifei'] },
      { x: 16, y: 12, beastPool: ['jiguang_jianchihu', 'mantuoluoshe'] },
      { x: 21, y: 7, beastPool: ['qiannian_guihu'], fixedBoss: true },
    ],
  };
}

function buildNottingCityMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_notting_city.jpg (42x30)
  const b = new MapBuilder(42, 30, 'grass').border('tree');
  // Grand cross imperial avenues
  b.roadV(19, 0, 29, 4, 'stone');
  b.roadH(13, 1, 40, 4, 'stone');

  // Notting Academy courtyard (top-left)
  b.rect(3, 2, 10, 6, 'roof_blue');
  b.rect(9, 7, 7, 4, 'stone');
  b.roadH(10, 12, 19, 3, 'stone');

  // Spirit Hall & Forge pavilion (lower-left)
  b.rect(2, 15, 6, 5, 'roof_red');
  b.rect(9, 15, 6, 5, 'roof_gold');
  b.rect(4, 19, 12, 4, 'stone');

  // Octagonal Martial Arena (right)
  b.rect(27, 17, 11, 8, 'stone');
  b.roadH(17, 22, 28, 3, 'stone');

  // Top-right Meditation Garden Terrace
  b.rect(27, 4, 11, 7, 'stone');
  b.set(33, 6, 'mat').set(34, 6, 'mat').set(35, 6, 'mat');
  b.roadH(10, 22, 29, 3, 'stone');

  // Bottom-left ornamental lotus pond
  b.rect(1, 25, 14, 5, 'water');
  b.set(23, 26, 'sign');

  // Portals on painted north & south imperial avenues
  b.set(20, 0, 'portal').set(21, 0, 'portal');
  b.set(20, 29, 'portal').set(21, 29, 'portal');

  return {
    id: 'notting_city',
    name: '诺丁城',
    subtitle: '初级魂师学院与武魂分殿所在（10~20级）',
    recommendedLevel: '10~20 级',
    width: 42,
    height: 30,
    tiles: b.build(),
    portals: [
      { x: 20, y: 0, targetMap: 'village', targetX: 19, targetY: 23, label: '返回清风村' },
      { x: 21, y: 0, targetMap: 'village', targetX: 20, targetY: 23, label: '返回清风村' },
      { x: 20, y: 29, targetMap: 'soto_city', targetX: 21, targetY: 2, label: '南下前往索托城' },
      { x: 21, y: 29, targetMap: 'soto_city', targetX: 22, targetY: 2, label: '南下前往索托城' },
    ],
    npcs: [
      { id: 'yuxiaogang', name: '玉小刚（大师）', spriteId: 'npc_master_yu', x: 12, y: 9, role: 'master_yu' },
      { id: 'hall_deacon', name: '马修诺（执事）', spriteId: 'npc_deacon', x: 6, y: 21, role: 'hall_deacon' },
      { id: 'notting_forge', name: '诺丁魂导匠师', spriteId: 'npc_forge', x: 12, y: 20, role: 'forge_master' },
      { id: 'arena_host', name: '斗魂裁判', spriteId: 'npc_arena_host', x: 29, y: 20, role: 'arena_host' },
      { id: 'xiaochenyu', name: '萧尘宇（学长）', spriteId: 'npc_xiao', x: 33, y: 21, role: 'duel_xiao' },
    ],
    interactables: [
      { id: 'academy_mat_1', x: 33, y: 6, kind: 'meditate', label: '学院拟态修炼席' },
      { id: 'academy_mat_2', x: 34, y: 6, kind: 'meditate', label: '学院拟态修炼席' },
      { id: 'academy_mat_3', x: 35, y: 6, kind: 'meditate', label: '学院拟态修炼席' },
      {
        id: 'notting_south_sign',
        x: 23,
        y: 26,
        kind: 'sign',
        label: '诺丁城南门路碑',
        text: '【诺丁城南门 · 通往索托城】继续向南即可抵达巴拉克王国重镇【索托城】、史莱克驻地、斗罗试炼塔与星斗大森林！',
      },
    ],
    beastSpawns: [],
  };
}

function buildSotoCityMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_soto_city.jpg (44x32)
  const b = new MapBuilder(44, 32, 'grass').border('tree');
  b.roadV(20, 0, 31, 4, 'stone');
  b.roadH(14, 0, 43, 4, 'stone');

  // North-west: Shrek Academy manor (open pale courtyard)
  b.rect(4, 3, 12, 4, 'roof_gold');
  b.rect(6, 7, 12, 5, 'stone');
  b.roadV(12, 11, 15, 3, 'stone');

  // North-east: Soto Grand Soul Arena octagon
  b.rect(28, 6, 10, 6, 'stone');
  b.roadV(31, 11, 15, 3, 'stone');

  // South-west: Trial Tower + Apothecary + Forge
  b.rect(4, 18, 5, 4, 'roof_blue');
  b.rect(7, 21, 11, 6, 'stone');
  b.rect(13, 18, 5, 3, 'roof_red');
  b.roadV(17, 17, 27, 3, 'stone');

  // South-east: Jade Meditation Garden Plaza
  b.rect(29, 20, 9, 8, 'stone');
  b.set(33, 23, 'mat').set(35, 23, 'mat');
  b.roadH(22, 23, 30, 3, 'stone');
  b.set(36, 28, 'chest_closed');
  b.set(24, 17, 'sign');

  // Portals at north/east/west city gates
  b.set(21, 0, 'portal').set(22, 0, 'portal');
  b.set(43, 15, 'portal').set(43, 16, 'portal');
  b.set(0, 15, 'portal').set(0, 16, 'portal');

  return {
    id: 'soto_city',
    name: '索托城',
    subtitle: '史莱克驻地 · 大斗魂场 · 试炼塔中心（20~50级）',
    recommendedLevel: '20~50 级',
    width: 44,
    height: 32,
    tiles: b.build(),
    portals: [
      { x: 21, y: 0, targetMap: 'notting_city', targetX: 20, targetY: 27, label: '北上返回诺丁城' },
      { x: 22, y: 0, targetMap: 'notting_city', targetX: 21, targetY: 27, label: '北上返回诺丁城' },
      { x: 43, y: 15, targetMap: 'star_dou_forest', targetX: 2, targetY: 16, label: '东出前往星斗大森林' },
      { x: 43, y: 16, targetMap: 'star_dou_forest', targetX: 2, targetY: 16, label: '东出前往星斗大森林' },
      { x: 0, y: 15, targetMap: 'ice_fire_valley', targetX: 33, targetY: 13, label: '西行前往冰火两仪眼' },
      { x: 0, y: 16, targetMap: 'ice_fire_valley', targetX: 33, targetY: 14, label: '西行前往冰火两仪眼' },
    ],
    npcs: [
      { id: 'flender', name: '弗兰德（院长）', spriteId: 'npc_flender', x: 11, y: 7, role: 'flender' },
      { id: 'zhaowuji', name: '赵无极（不动明王）', spriteId: 'npc_zhao', x: 14, y: 9, role: 'zhao_wuji' },
      { id: 'daimubai', name: '戴沐白（邪眸白虎）', spriteId: 'npc_daimubai', x: 31, y: 8, role: 'soto_arena' },
      { id: 'huliena', name: '胡列娜（黄金一代）', spriteId: 'npc_huliena', x: 34, y: 8, role: 'golden_gen' },
      { id: 'soto_arena_host', name: '索托斗魂司仪', spriteId: 'npc_arena_host', x: 29, y: 10, role: 'arena_host' },
      { id: 'tower_keeper', name: '试炼塔守门人', spriteId: 'npc_tower', x: 8, y: 22, role: 'tower_keeper' },
      { id: 'soto_shop', name: '索托百草堂', spriteId: 'npc_apothecary', x: 15, y: 21, role: 'shop' },
      { id: 'soto_forge', name: '神匠魂导阁', spriteId: 'npc_forge', x: 16, y: 25, role: 'forge_master' },
    ],
    interactables: [
      { id: 'soto_mat_1', x: 33, y: 23, kind: 'meditate', label: '索托聚灵修炼阵' },
      { id: 'soto_mat_2', x: 35, y: 23, kind: 'meditate', label: '索托聚灵修炼阵' },
      {
        id: 'soto_sign',
        x: 24,
        y: 17,
        kind: 'sign',
        label: '索托城导览碑',
        text: '东门直通【星斗大森林】（22~50级魂兽与十万年试炼），西门可达毒斗罗领地【冰火两仪眼】，西南蓝塔为【斗罗试炼塔】！',
      },
      { id: 'soto_chest_1', x: 36, y: 28, kind: 'chest', label: '索托商会密箱' },
    ],
    beastSpawns: [],
  };
}

function buildStarDouMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_star_dou_forest.jpg (48x34)
  const b = new MapBuilder(48, 34, 'grass').border('tree');
  // Main trails crossing center campfire
  b.roadH(16, 0, 30, 3);
  b.roadV(23, 3, 30, 3);
  b.rect(22, 15, 5, 4, 'stone');
  b.set(24, 17, 'campfire');

  // Glowing Lake of Life (water) + NE Ancient Temple Ruins
  b.rect(28, 7, 10, 8, 'water');
  b.rect(36, 4, 8, 6, 'ruin_floor');
  b.roadV(40, 9, 19, 3, 'stone');
  b.roadH(18, 25, 42, 3, 'path');

  // SE coastal beach path to Sea God Island
  b.rect(32, 24, 16, 8, 'sand');
  b.roadH(28, 38, 47, 3, 'sand');

  // Deep grass hunting glades
  b.rect(6, 5, 14, 9, 'deep_grass');
  b.rect(6, 20, 14, 9, 'deep_grass');
  b.rect(25, 20, 12, 9, 'deep_grass');

  // Treasures & monolith
  b.set(11, 24, 'chest_closed');
  b.set(40, 8, 'chest_closed');
  b.set(13, 8, 'herb_glow');
  b.set(41, 16, 'monolith');

  // West portal to Soto City, SE coastal portal to Sea God Island
  b.set(0, 16, 'portal').set(0, 17, 'portal');
  b.set(47, 28, 'portal').set(47, 29, 'portal');

  return {
    id: 'star_dou_forest',
    name: '星斗大森林',
    subtitle: '千年至十万年霸主魂兽圣地（22~52级）',
    recommendedLevel: '22~52 级',
    width: 48,
    height: 34,
    tiles: b.build(),
    portals: [
      { x: 0, y: 16, targetMap: 'soto_city', targetX: 41, targetY: 15, label: '西返索托城' },
      { x: 0, y: 17, targetMap: 'soto_city', targetX: 41, targetY: 16, label: '西返索托城' },
      { x: 47, y: 28, targetMap: 'sea_god_island', targetX: 4, targetY: 18, label: '渡海赴海神岛' },
      { x: 47, y: 29, targetMap: 'sea_god_island', targetX: 4, targetY: 18, label: '渡海赴海神岛' },
    ],
    npcs: [],
    interactables: [
      { id: 'stardou_campfire', x: 24, y: 17, kind: 'campfire', label: '星斗营火' },
      { id: 'stardou_chest_1', x: 11, y: 24, kind: 'chest', label: '星斗秘宝匣' },
      { id: 'stardou_chest_2', x: 40, y: 8, kind: 'chest', label: '生命之湖宝藏' },
      { id: 'stardou_herb_1', x: 13, y: 8, kind: 'herb', label: '奇茸通天菊' },
      {
        id: 'stardou_monolith',
        x: 41,
        y: 16,
        kind: 'monolith',
        label: '核心凶兽警示碑',
        text: '【泰坦警示】生命之湖周围潜伏着赤王、暗金恐爪熊与十万年泰坦巨猿试炼化身！善用【破招打断】与群体暗器可事半功倍！',
      },
    ],
    beastSpawns: [
      { x: 10, y: 7, beastPool: ['fengwei_she', 'feicui_moniao'] },
      { x: 15, y: 9, beastPool: ['fengwei_she', 'fenhong_niangniang'] },
      { x: 12, y: 12, beastPool: ['jifeng_langwang', 'dadi_zhiwang'] },
      { x: 8, y: 22, beastPool: ['dadi_zhiwang', 'feicui_moniao'] },
      { x: 14, y: 26, beastPool: ['jifeng_langwang', 'fengwei_she'] },
      { x: 20, y: 24, beastPool: ['fenhong_niangniang', 'mozhu_nvhuang'] },
      { x: 27, y: 26, beastPool: ['mozhu_nvhuang', 'lanyin_guteng'] },
      { x: 16, y: 14, beastPool: ['renmian_wang'], fixedBoss: true },
      { x: 31, y: 21, beastPool: ['linjia_shou', 'lanyin_guteng'] },
      { x: 35, y: 24, beastPool: ['linjia_shou', 'mozhu_nvhuang'] },
      { x: 39, y: 26, beastPool: ['lanyin_guteng', 'feicui_moniao'] },
      { x: 21, y: 9, beastPool: ['feicui_moniao', 'jifeng_langwang'] },
      { x: 25, y: 11, beastPool: ['mozhu_nvhuang', 'fenhong_niangniang'] },
      { x: 39, y: 18, beastPool: ['chiwang_sanmao'], fixedBoss: true },
      { x: 38, y: 6, beastPool: ['anjin_xiong'], fixedBoss: true },
      { x: 42, y: 9, beastPool: ['titian_juyuan'], fixedBoss: true },
    ],
  };
}

function buildIceFireValleyMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_ice_fire_valley.jpg (36x28)
  const b = new MapBuilder(36, 28, 'grass').border('tree');
  // Center Yin-Yang Twin Springs
  b.rect(8, 10, 9, 9, 'ice_spring');
  b.rect(17, 10, 10, 9, 'fire_spring');
  // Wooden footbridge arching over northern rim of the twin springs
  b.rect(14, 9, 4, 4, 'bridge');

  // Northern stone pavilion terrace
  b.rect(13, 5, 10, 4, 'stone');
  b.set(18, 6, 'awakening_circle');
  // East cliff pass trail & west frost path
  b.roadH(12, 27, 35, 4, 'path');
  b.roadV(5, 8, 22, 3, 'path');
  b.roadV(29, 8, 22, 3, 'path');

  // South Immortal Herb Garden beds (connected cleanly)
  b.rect(7, 20, 22, 6, 'flower');
  b.set(11, 21, 'herb_glow');
  b.set(15, 21, 'herb_glow');
  b.set(21, 21, 'herb_glow');

  // East portal back to Soto City
  b.set(35, 13, 'portal').set(35, 14, 'portal');

  return {
    id: 'ice_fire_valley',
    name: '冰火两仪眼',
    subtitle: '仙草宝地与毒斗罗隐居秘谷（32~46级）',
    recommendedLevel: '32~46 级',
    width: 36,
    height: 28,
    tiles: b.build(),
    portals: [
      { x: 35, y: 13, targetMap: 'soto_city', targetX: 2, targetY: 15, label: '东返索托城' },
      { x: 35, y: 14, targetMap: 'soto_city', targetX: 2, targetY: 16, label: '东返索托城' },
    ],
    npcs: [
      { id: 'dugubo', name: '独孤博（毒斗罗）', spriteId: 'npc_dugubo', x: 17, y: 6, role: 'dugu_bo' },
    ],
    interactables: [
      { id: 'ice_fire_herb_1', x: 11, y: 21, kind: 'herb', label: '八角玄冰草' },
      { id: 'ice_fire_herb_2', x: 15, y: 21, kind: 'herb', label: '烈火杏娇疏' },
      { id: 'ice_fire_herb_3', x: 21, y: 21, kind: 'herb', label: '绮罗郁金香' },
      { id: 'ice_fire_altar', x: 18, y: 6, kind: 'ice_fire_spring', label: '冰火聚灵泉' },
    ],
    beastSpawns: [
      { x: 27, y: 8, beastPool: ['binghuo_molong', 'hanbing_xuemoyuan'] },
      { x: 31, y: 10, beastPool: ['bajiao_hanshuangzhu', 'hanbing_xuemoyuan'] },
      { x: 29, y: 17, beastPool: ['binghuo_molong', 'bajiao_hanshuangzhu'] },
      { x: 31, y: 21, beastPool: ['hanbing_xuemoyuan', 'binghuo_molong'] },
      { x: 5, y: 12, beastPool: ['hanbing_xuemoyuan', 'bajiao_hanshuangzhu'] },
      { x: 5, y: 18, beastPool: ['bajiao_hanshuangzhu'] },
      { x: 29, y: 11, beastPool: ['chiyan_huofenghuang'], fixedBoss: true },
      { x: 26, y: 22, beastPool: ['bingbi_xie'], fixedBoss: true },
    ],
  };
}

function buildSeaGodIslandMap(): GameMapDef {
  // Aligned precisely to public/assets/maps/map_sea_god_island.jpg (44x32)
  const b = new MapBuilder(44, 32, 'water');
  // Island landmass & sandy shores matching painted coastline
  b.rect(7, 8, 30, 17, 'sand');
  b.rect(9, 10, 26, 13, 'grass');
  b.rect(11, 23, 22, 4, 'sand');

  // West wooden pier extending squarely out into the turquoise sea!
  b.rect(2, 17, 15, 3, 'bridge');

  // Sea God Temple (top-center) & marble stairs down to Trident Plaza
  b.rect(16, 4, 12, 5, 'roof_gold');
  b.rect(18, 9, 8, 6, 'stone');
  b.rect(21, 9, 3, 2, 'awakening_circle');

  // Circular Trident Sanctuary Plaza
  b.rect(16, 15, 12, 7, 'stone');

  // South marble sanctuary terrace
  b.rect(19, 22, 6, 7, 'stone');
  b.set(21, 25, 'mat').set(23, 25, 'mat');
  b.set(22, 23, 'campfire');

  // Treasures & monolith on painted clearings/shrines
  b.set(11, 10, 'chest_closed');
  b.set(34, 13, 'chest_closed');
  b.set(11, 23, 'herb_glow');
  b.set(13, 13, 'monolith');

  // West portal squarely on the painted wooden pier!
  b.set(2, 18, 'portal').set(3, 18, 'portal');

  return {
    id: 'sea_god_island',
    name: '海神岛',
    subtitle: '波塞西镇守的封号斗罗圣地（60~99级）',
    recommendedLevel: '60~99 级',
    width: 44,
    height: 32,
    tiles: b.build(),
    portals: [
      { x: 2, y: 18, targetMap: 'star_dou_forest', targetX: 45, targetY: 28, label: '西返星斗大森林' },
      { x: 3, y: 18, targetMap: 'star_dou_forest', targetX: 45, targetY: 28, label: '西返星斗大森林' },
    ],
    npcs: [
      { id: 'bosaixi', name: '波塞西（海神斗罗）', spriteId: 'npc_bosaixi', x: 22, y: 9, role: 'sea_god_priest' },
      { id: 'haima', name: '海马斗罗（守护）', spriteId: 'npc_zhao', x: 20, y: 17, role: 'sea_god_guardian' },
    ],
    interactables: [
      { id: 'seagod_mat', x: 21, y: 25, kind: 'meditate', label: '海神圣阶蒲团（2.5倍冥想）' },
      { id: 'seagod_mat_2', x: 23, y: 25, kind: 'meditate', label: '海神圣阶蒲团（2.5倍冥想）' },
      { id: 'seagod_campfire', x: 22, y: 23, kind: 'campfire', label: '圣岛灵火' },
      { id: 'seagod_chest_1', x: 11, y: 10, kind: 'chest', label: '海神赐福箱' },
      { id: 'seagod_chest_2', x: 34, y: 13, kind: 'chest', label: '深海秘宝匣' },
      { id: 'seagod_herb_1', x: 11, y: 23, kind: 'herb', label: '海神仙露草' },
      {
        id: 'seagod_monolith',
        x: 13,
        y: 13,
        kind: 'monolith',
        label: '封号斗罗传承碑',
        text: '【海神铭文】晋升 70 级可向大供奉波塞西请赐第二武魂并解锁第七魂技·武魂真身；集齐 9 枚魂环可于【角色】面板铭刻专属封号！',
      },
    ],
    beastSpawns: [
      { x: 10, y: 12, beastPool: ['mohun_shayu', 'jiujie_yulong'] },
      { x: 13, y: 15, beastPool: ['jiujie_yulong', 'hailong_wang'] },
      { x: 10, y: 21, beastPool: ['haigui_wang', 'mohun_shayu'] },
      { x: 15, y: 23, beastPool: ['hailong_wang', 'haigui_wang'] },
      { x: 29, y: 21, beastPool: ['mohun_shayu', 'jiujie_yulong'] },
      { x: 33, y: 22, beastPool: ['haigui_wang', 'hailong_wang'] },
      { x: 34, y: 19, beastPool: ['jiujie_yulong', 'mohun_shayu'] },
      { x: 31, y: 10, beastPool: ['hailong_wang', 'haigui_wang'] },
      { x: 30, y: 15, beastPool: ['xiemo_hujing'], fixedBoss: true },
      { x: 34, y: 16, beastPool: ['anmo_xieshenhu'], fixedBoss: true },
      { x: 33, y: 11, beastPool: ['tianqing_niumang'], fixedBoss: true },
      { x: 36, y: 12, beastPool: ['shenhai_mojing'], fixedBoss: true },
    ],
  };
}

export const MAPS: Record<MapId, GameMapDef> = {
  village: buildVillageMap(),
  forest_outer: buildForestOuterMap(),
  forest_deep: buildForestDeepMap(),
  notting_city: buildNottingCityMap(),
  soto_city: buildSotoCityMap(),
  star_dou_forest: buildStarDouMap(),
  ice_fire_valley: buildIceFireValleyMap(),
  sea_god_island: buildSeaGodIslandMap(),
};

export function isTileWalkable(tile: TileType, allowWater = false): boolean {
  if (allowWater && tile === 'water') return true;
  return (
    tile === 'grass' ||
    tile === 'flower' ||
    tile === 'path' ||
    tile === 'stone' ||
    tile === 'bridge' ||
    tile === 'sand' ||
    tile === 'mat' ||
    tile === 'awakening_circle' ||
    tile === 'deep_grass' ||
    tile === 'ruin_floor' ||
    tile === 'portal'
  );
}
