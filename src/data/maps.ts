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

  building(
    x: number,
    y: number,
    w: number,
    h: number,
    roofTile: TileType,
    doorOffset = Math.floor(w / 2),
    floorTile: TileType = 'stone'
  ): this {
    this.rect(x, y, w, h, 'wall');
    this.rect(x, y, w, 1, roofTile);
    this.rect(x + 1, y + 1, w - 2, h - 2, floorTile);
    // Double door opening at south wall
    this.set(x + doorOffset, y + h - 1, floorTile);
    if (doorOffset + 1 < w - 1) {
      this.set(x + doorOffset + 1, y + h - 1, floorTile);
    }
    return this;
  }

  scatterFlowers(seed = 1): this {
    for (let y = 2; y < this.height - 2; y++) {
      for (let x = 2; x < this.width - 2; x++) {
        if (this.tiles[y][x] === 'grass' && ((x * 17 + y * 31 + seed) % 19 === 0)) {
          this.tiles[y][x] = 'flower';
        }
      }
    }
    return this;
  }

  build(): TileType[][] {
    return this.tiles;
  }
}

function buildVillageMap(): GameMapDef {
  const b = new MapBuilder(36, 26, 'grass').border('tree').scatterFlowers(3);
  // Central stone plaza & main crossroads
  b.rect(14, 10, 8, 6, 'stone');
  b.roadV(17, 7, 24, 2);
  b.roadH(12, 5, 34, 2);

  // North: Blue-roofed Martial Soul Awakening Hall
  b.building(12, 2, 12, 6, 'roof_blue', 5, 'stone');
  b.rect(16, 4, 4, 2, 'awakening_circle');

  // West: Apothecary & Forge Pavilion
  b.building(4, 7, 7, 5, 'roof_red', 3, 'stone');
  b.building(4, 16, 7, 5, 'roof_gold', 3, 'stone');
  b.roadV(7, 11, 16, 2);

  // East: Meditation Terrace
  b.rect(25, 4, 8, 6, 'stone');
  b.rect(27, 5, 4, 2, 'mat');
  b.roadV(28, 9, 12, 2);

  // South-west Pond + Sign
  b.rect(12, 18, 4, 4, 'water');
  b.set(16, 15, 'sign');
  b.set(22, 11, 'monolith');

  // Hidden rear-mountain chest behind flower grove
  b.rect(28, 17, 5, 5, 'flower');
  b.set(30, 19, 'chest_closed');
  b.roadH(19, 18, 28, 1);

  // Portals
  b.set(35, 12, 'portal').set(35, 13, 'portal');
  b.set(17, 25, 'portal').set(18, 25, 'portal');

  return {
    id: 'village',
    name: '清风村',
    subtitle: '独立魂师启程之地（1~10级）',
    recommendedLevel: '1~10 级',
    width: 36,
    height: 26,
    tiles: b.build(),
    portals: [
      { x: 35, y: 12, targetMap: 'forest_outer', targetX: 1, targetY: 14, requireAwakened: true, label: '前往猎魂森林·外围' },
      { x: 35, y: 13, targetMap: 'forest_outer', targetX: 1, targetY: 15, requireAwakened: true, label: '前往猎魂森林·外围' },
      { x: 17, y: 25, targetMap: 'notting_city', targetX: 20, targetY: 1, requireAwakened: true, label: '前往诺丁城' },
      { x: 18, y: 25, targetMap: 'notting_city', targetX: 21, targetY: 1, requireAwakened: true, label: '前往诺丁城' },
    ],
    npcs: [
      { id: 'suyuntao', name: '素云涛（执事）', spriteId: 'npc_suyuntao', x: 18, y: 6, role: 'awakening' },
      { id: 'apothecary', name: '药师阿婆', spriteId: 'npc_apothecary', x: 7, y: 9, role: 'shop' },
      { id: 'village_forge', name: '村匠·老铁', spriteId: 'npc_forge', x: 7, y: 18, role: 'forge_master' },
      { id: 'elder', name: '老村长', spriteId: 'npc_elder', x: 17, y: 11, role: 'elder' },
      { id: 'traveler', name: '游历魂师', spriteId: 'npc_traveler', x: 21, y: 13, role: 'traveler' },
    ],
    interactables: [
      { id: 'village_mat_1', x: 27, y: 5, kind: 'meditate', label: '修炼蒲团' },
      { id: 'village_mat_2', x: 28, y: 5, kind: 'meditate', label: '修炼蒲团' },
      { id: 'village_mat_3', x: 29, y: 5, kind: 'meditate', label: '修炼蒲团' },
      { id: 'village_mat_4', x: 30, y: 5, kind: 'meditate', label: '修炼蒲团' },
      {
        id: 'village_sign',
        x: 16,
        y: 15,
        kind: 'sign',
        label: '村口石碑',
        text: '【魂环吸收铁律】1~5 环安全极限约为 423 / 764 / 1760 / 5000 / 12000 年。点击地图可自动寻路，右侧主线点【🧭 寻路】可一键前往目标！',
      },
      {
        id: 'village_monolith',
        x: 22,
        y: 11,
        kind: 'monolith',
        label: '武魂起源石碑',
        text: '【传世石碑】若魂力充盈却遇到 10/20/30/40/50 级瓶颈，必须击败魂兽吸收魂环才能继续晋阶！',
      },
      { id: 'village_chest_1', x: 30, y: 19, kind: 'chest', label: '后山百宝箱' },
    ],
    beastSpawns: [],
  };
}

function buildForestOuterMap(): GameMapDef {
  const b = new MapBuilder(42, 30, 'grass').border('tree').scatterFlowers(7);
  // Central winding crossroad + deep grass glades
  b.roadH(14, 0, 36, 2);
  b.roadV(20, 0, 26, 2);

  // Stream running vertically at x=13..14 with bridge at y=14..15
  b.rect(13, 2, 2, 26, 'water');
  b.rect(13, 14, 2, 2, 'bridge');
  b.rect(13, 6, 2, 2, 'bridge');

  // Deep grass hunting glades
  b.rect(4, 4, 7, 7, 'deep_grass');
  b.rect(4, 19, 7, 7, 'deep_grass');
  b.rect(17, 4, 10, 6, 'deep_grass');
  b.rect(25, 18, 12, 8, 'deep_grass');
  b.rect(31, 4, 7, 7, 'deep_grass');

  // Forest obstacle clusters (decor trees leaving open lanes)
  b.rect(16, 11, 2, 2, 'tree');
  b.rect(28, 11, 3, 2, 'tree');
  b.rect(17, 22, 4, 2, 'tree');

  // Campfire clearing
  b.rect(23, 12, 3, 3, 'stone');
  b.set(24, 13, 'campfire');

  // Exploration treasures & sign
  b.set(6, 24, 'chest_closed');
  b.set(35, 6, 'herb_glow');
  b.set(29, 25, 'chest_closed');
  b.set(19, 17, 'sign');

  // Portals
  b.set(0, 14, 'portal').set(0, 15, 'portal');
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
      { x: 0, y: 14, targetMap: 'village', targetX: 34, targetY: 12, label: '返回清风村' },
      { x: 0, y: 15, targetMap: 'village', targetX: 34, targetY: 13, label: '返回清风村' },
      { x: 20, y: 0, targetMap: 'forest_deep', targetX: 20, targetY: 28, label: '深入猎魂森林·深处' },
      { x: 21, y: 0, targetMap: 'forest_deep', targetX: 21, targetY: 28, label: '深入猎魂森林·深处' },
    ],
    npcs: [],
    interactables: [
      { id: 'outer_campfire', x: 24, y: 13, kind: 'campfire', label: '猎魂营火' },
      {
        id: 'outer_sign',
        x: 19,
        y: 17,
        kind: 'sign',
        label: '猎魂警示牌',
        text: '外围多为十年（白色）与百年（黄色）魂兽；向北直行可入深处。残血魂兽（≤60%血）可用【收服魂灵】变为随行战宠！',
      },
      { id: 'outer_chest_1', x: 6, y: 24, kind: 'chest', label: '猎魂补给箱' },
      { id: 'outer_chest_2', x: 29, y: 25, kind: 'chest', label: '林间猎人匣' },
      { id: 'outer_herb_1', x: 35, y: 6, kind: 'herb', label: '百年灵芝草' },
    ],
    beastSpawns: [
      { x: 6, y: 6, beastPool: ['guzhu', 'lanyin_yaoteng'] },
      { x: 9, y: 8, beastPool: ['youminglang', 'jifeng_molang'] },
      { x: 5, y: 9, beastPool: ['biyu_duwa', 'guzhu'] },
      { x: 6, y: 21, beastPool: ['fengfeifei', 'jifeng_molang'] },
      { x: 9, y: 23, beastPool: ['liehuo_canglang', 'youminglang'] },
      { x: 18, y: 6, beastPool: ['fengfeifei', 'tiejiagui'] },
      { x: 22, y: 5, beastPool: ['biyu_duwa', 'yanjia_chuanshanjia'] },
      { x: 25, y: 8, beastPool: ['tiejiagui', 'guiteng'] },
      { x: 32, y: 6, beastPool: ['guiteng', 'lanyin_yaoteng'] },
      { x: 36, y: 9, beastPool: ['liehuo_canglang', 'fengfeifei'] },
      { x: 27, y: 20, beastPool: ['guiteng', 'tiejiagui'] },
      { x: 31, y: 23, beastPool: ['yanjia_chuanshanjia', 'biyu_duwa'] },
      { x: 35, y: 21, beastPool: ['guzhu', 'jifeng_molang'] },
      { x: 32, y: 15, beastPool: ['youminglang', 'liehuo_canglang'] },
      { x: 26, y: 15, beastPool: ['lanyin_yaoteng', 'yanjia_chuanshanjia'] },
    ],
  };
}

function buildForestDeepMap(): GameMapDef {
  const b = new MapBuilder(42, 30, 'grass').border('tree').scatterFlowers(11);
  b.roadV(20, 9, 29, 2);
  b.roadH(18, 6, 36, 2);

  // Ancient North Ruin Altar for 千年鬼虎 Boss
  b.rect(14, 2, 14, 9, 'ruin_floor');
  b.rect(14, 2, 14, 1, 'ruin_pillar');
  b.set(14, 5, 'ruin_pillar').set(27, 5, 'ruin_pillar');
  b.rect(19, 5, 4, 2, 'stone');

  // Deep grass hunting arenas
  b.rect(4, 10, 8, 7, 'deep_grass');
  b.rect(30, 10, 8, 7, 'deep_grass');
  b.rect(5, 21, 9, 6, 'deep_grass');
  b.rect(28, 21, 9, 6, 'deep_grass');

  // Campfire rest spot
  b.rect(19, 17, 4, 3, 'stone');
  b.set(20, 18, 'campfire');

  // Treasures
  b.set(5, 4, 'chest_closed');
  b.roadH(5, 5, 14, 1);
  b.set(35, 23, 'herb_glow');
  b.set(8, 25, 'monolith');

  // South exit back to outer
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
      { x: 20, y: 29, targetMap: 'forest_outer', targetX: 20, targetY: 1, label: '退回猎魂森林·外围' },
      { x: 21, y: 29, targetMap: 'forest_outer', targetX: 21, targetY: 1, label: '退回猎魂森林·外围' },
    ],
    npcs: [],
    interactables: [
      { id: 'deep_campfire', x: 20, y: 18, kind: 'campfire', label: '林间篝火' },
      { id: 'deep_chest_1', x: 5, y: 4, kind: 'chest', label: '古林遗迹宝箱' },
      { id: 'deep_herb_1', x: 35, y: 23, kind: 'herb', label: '炽阳朱果' },
      {
        id: 'deep_monolith',
        x: 8,
        y: 25,
        kind: 'monolith',
        label: '魂骨秘闻碑',
        text: '【千年遗刻】部分强力魂兽体内孕育着稀世魂骨：人面魔蛛有几率掉落外附魂骨「八蛛矛」，千年鬼虎首杀必掉「幽魂躯干骨」！',
      },
    ],
    beastSpawns: [
      { x: 6, y: 12, beastPool: ['mantuoluoshe', 'renmianmozhu'] },
      { x: 9, y: 15, beastPool: ['jingang_feifei', 'anying_momao'] },
      { x: 32, y: 12, beastPool: ['mantuoluoshe', 'huoyanmoshi'] },
      { x: 35, y: 15, beastPool: ['zidian_duxie', 'jiguang_jianchihu'] },
      { x: 7, y: 22, beastPool: ['renmianmozhu', 'youmingyingbao'] },
      { x: 11, y: 25, beastPool: ['anying_momao', 'zidian_duxie'] },
      { x: 29, y: 22, beastPool: ['huoyanmoshi', 'chiyan_baolieyuan'] },
      { x: 33, y: 25, beastPool: ['jiguang_jianchihu', 'youmingyingbao'] },
      { x: 10, y: 17, beastPool: ['mantuoluoshe', 'jingang_feifei'] },
      { x: 30, y: 17, beastPool: ['huoyanmoshi', 'renmianmozhu'] },
      { x: 15, y: 22, beastPool: ['zidian_duxie', 'anying_momao'] },
      { x: 25, y: 22, beastPool: ['chiyan_baolieyuan', 'jingang_feifei'] },
      { x: 16, y: 12, beastPool: ['jiguang_jianchihu', 'mantuoluoshe'] },
      { x: 20, y: 5, beastPool: ['qiannian_guihu'], fixedBoss: true },
    ],
  };
}

function buildNottingCityMap(): GameMapDef {
  const b = new MapBuilder(42, 30, 'grass').border('tree').scatterFlowers(19);
  b.roadV(20, 0, 29, 2);
  b.roadH(14, 5, 36, 2);

  // North-west: Grand Notting Academy (玉小刚)
  b.building(6, 3, 11, 7, 'roof_blue', 5, 'stone');
  b.roadV(11, 9, 14, 2);

  // West: Spirit Hall Branch + Apothecary/Forge
  b.building(4, 17, 7, 5, 'roof_red', 3, 'stone');
  b.building(13, 17, 6, 5, 'roof_gold', 2, 'stone');

  // East: Grand Arena Courtyard (萧尘宇 + 斗魂裁判)
  b.rect(25, 11, 10, 8, 'stone');
  // North-east: Academy Meditation Courtyard
  b.rect(26, 3, 10, 6, 'stone');
  b.rect(29, 4, 4, 2, 'mat');
  b.roadV(30, 8, 11, 2);

  // South-west ornamental pond & south signpost
  b.rect(5, 24, 6, 3, 'water');
  b.set(23, 25, 'sign');

  // Portals: North -> Village, South -> Soto City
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
      { x: 20, y: 0, targetMap: 'village', targetX: 17, targetY: 24, label: '返回清风村' },
      { x: 21, y: 0, targetMap: 'village', targetX: 18, targetY: 24, label: '返回清风村' },
      { x: 20, y: 29, targetMap: 'soto_city', targetX: 21, targetY: 1, label: '南下前往索托城' },
      { x: 21, y: 29, targetMap: 'soto_city', targetX: 22, targetY: 1, label: '南下前往索托城' },
    ],
    npcs: [
      { id: 'yuxiaogang', name: '玉小刚（大师）', spriteId: 'npc_master_yu', x: 11, y: 5, role: 'master_yu' },
      { id: 'hall_deacon', name: '马修诺（执事）', spriteId: 'npc_deacon', x: 7, y: 19, role: 'hall_deacon' },
      { id: 'notting_forge', name: '诺丁魂导匠师', spriteId: 'npc_forge', x: 16, y: 19, role: 'forge_master' },
      { id: 'arena_host', name: '斗魂裁判', spriteId: 'npc_arena_host', x: 27, y: 13, role: 'arena_host' },
      { id: 'xiaochenyu', name: '萧尘宇（学长）', spriteId: 'npc_xiao', x: 31, y: 14, role: 'duel_xiao' },
    ],
    interactables: [
      { id: 'academy_mat_1', x: 29, y: 4, kind: 'meditate', label: '学院拟态修炼席' },
      { id: 'academy_mat_2', x: 30, y: 4, kind: 'meditate', label: '学院拟态修炼席' },
      { id: 'academy_mat_3', x: 31, y: 4, kind: 'meditate', label: '学院拟态修炼席' },
      { id: 'academy_mat_4', x: 32, y: 4, kind: 'meditate', label: '学院拟态修炼席' },
      {
        id: 'notting_south_sign',
        x: 23,
        y: 25,
        kind: 'sign',
        label: '诺丁城南门路碑',
        text: '【诺丁城南门 · 通往索托城】继续向南即可抵达巴拉克王国重镇【索托城】、史莱克驻地、斗罗试炼塔与星斗大森林！',
      },
    ],
    beastSpawns: [],
  };
}

function buildSotoCityMap(): GameMapDef {
  const b = new MapBuilder(44, 32, 'grass').border('tree').scatterFlowers(23);
  b.roadV(21, 0, 28, 2);
  b.roadH(15, 0, 43, 2);

  // North-west: Shrek Academy Outpost (弗兰德 + 赵无极)
  b.building(5, 4, 12, 7, 'roof_gold', 5, 'stone');
  b.roadV(10, 10, 15, 2);

  // North-east: Soto Grand Soul Arena (大斗魂场: 戴沐白 + 胡列娜 + 裁判)
  b.rect(27, 4, 12, 8, 'stone');
  b.rect(30, 6, 6, 4, 'ruin_floor');
  b.roadV(32, 11, 15, 2);

  // South-west: Douluo Trial Tower Entrance + Advanced Shop/Forge
  b.building(5, 19, 8, 7, 'roof_blue', 3, 'ruin_floor');
  b.building(15, 19, 5, 5, 'roof_red', 2, 'stone');
  b.building(25, 19, 6, 5, 'roof_gold', 2, 'stone');

  // South-east: High-tier Meditation Plaza
  b.rect(33, 19, 7, 6, 'stone');
  b.rect(35, 21, 3, 2, 'mat');
  b.roadH(21, 22, 33, 2);

  b.set(24, 17, 'sign');
  b.set(39, 27, 'chest_closed');

  // Portals: North -> Notting City, East -> Star Dou Forest, West -> Ice-Fire Valley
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
      { x: 21, y: 0, targetMap: 'notting_city', targetX: 20, targetY: 28, label: '北上返回诺丁城' },
      { x: 22, y: 0, targetMap: 'notting_city', targetX: 21, targetY: 28, label: '北上返回诺丁城' },
      { x: 43, y: 15, targetMap: 'star_dou_forest', targetX: 1, targetY: 16, label: '东出前往星斗大森林' },
      { x: 43, y: 16, targetMap: 'star_dou_forest', targetX: 1, targetY: 17, label: '东出前往星斗大森林' },
      { x: 0, y: 15, targetMap: 'ice_fire_valley', targetX: 34, targetY: 13, label: '西行前往冰火两仪眼' },
      { x: 0, y: 16, targetMap: 'ice_fire_valley', targetX: 34, targetY: 14, label: '西行前往冰火两仪眼' },
    ],
    npcs: [
      { id: 'flender', name: '弗兰德（院长）', spriteId: 'npc_flender', x: 9, y: 6, role: 'flender' },
      { id: 'zhaowuji', name: '赵无极（不动明王）', spriteId: 'npc_zhao', x: 13, y: 7, role: 'zhao_wuji' },
      { id: 'daimubai', name: '戴沐白（邪眸白虎）', spriteId: 'npc_daimubai', x: 31, y: 7, role: 'soto_arena' },
      { id: 'huliena', name: '胡列娜（黄金一代）', spriteId: 'npc_huliena', x: 35, y: 7, role: 'golden_gen' },
      { id: 'soto_arena_host', name: '索托斗魂司仪', spriteId: 'npc_arena_host', x: 29, y: 9, role: 'arena_host' },
      { id: 'tower_keeper', name: '试炼塔守门人', spriteId: 'npc_tower', x: 9, y: 22, role: 'tower_keeper' },
      { id: 'soto_shop', name: '索托百草堂', spriteId: 'npc_apothecary', x: 17, y: 21, role: 'shop' },
      { id: 'soto_forge', name: '神匠魂导阁', spriteId: 'npc_forge', x: 28, y: 21, role: 'forge_master' },
    ],
    interactables: [
      { id: 'soto_mat_1', x: 35, y: 21, kind: 'meditate', label: '索托聚灵修炼阵' },
      { id: 'soto_mat_2', x: 36, y: 21, kind: 'meditate', label: '索托聚灵修炼阵' },
      { id: 'soto_mat_3', x: 37, y: 21, kind: 'meditate', label: '索托聚灵修炼阵' },
      {
        id: 'soto_sign',
        x: 24,
        y: 17,
        kind: 'sign',
        label: '索托城导览碑',
        text: '东门直通【星斗大森林】（22~50级魂兽与十万年试炼），西门可达毒斗罗领地【冰火两仪眼】，西南蓝顶大殿为【斗罗试炼塔】！',
      },
      { id: 'soto_chest_1', x: 39, y: 27, kind: 'chest', label: '索托商会密箱' },
    ],
    beastSpawns: [],
  };
}

function buildStarDouMap(): GameMapDef {
  const b = new MapBuilder(48, 34, 'grass').border('tree').scatterFlowers(29);
  b.roadH(16, 0, 38, 2);
  b.roadV(24, 5, 29, 2);

  // Mixed Zone Hunting Glades (west/mid)
  b.rect(5, 4, 11, 8, 'deep_grass');
  b.rect(5, 21, 11, 8, 'deep_grass');
  b.rect(19, 22, 11, 8, 'deep_grass');

  // Oasis Campfire
  b.rect(22, 14, 4, 4, 'stone');
  b.set(24, 16, 'campfire');

  // Core Zone Lake of Life & Boss Ruins (east)
  b.rect(31, 4, 13, 10, 'ruin_floor');
  b.rect(31, 4, 13, 1, 'ruin_pillar');
  b.rect(35, 7, 5, 4, 'water'); // Star Dou Life Lake
  b.rect(30, 19, 13, 10, 'deep_grass');
  b.roadV(36, 13, 19, 2);

  // Treasures & Herbs
  b.set(8, 27, 'chest_closed');
  b.set(42, 7, 'chest_closed');
  b.set(26, 4, 'herb_glow');
  b.set(42, 27, 'monolith');

  // West Portal back to Soto City
  b.set(0, 16, 'portal').set(0, 17, 'portal');
  // East-south Portal to Sea God Island (60~99 endgame)
  b.roadH(26, 36, 47, 2);
  b.set(47, 26, 'portal').set(47, 27, 'portal');

  return {
    id: 'star_dou_forest',
    name: '星斗大森林',
    subtitle: '千年至十万年霸主魂兽圣地（22~52级）',
    recommendedLevel: '22~52 级',
    width: 48,
    height: 34,
    tiles: b.build(),
    portals: [
      { x: 0, y: 16, targetMap: 'soto_city', targetX: 42, targetY: 15, label: '西返索托城' },
      { x: 0, y: 17, targetMap: 'soto_city', targetX: 42, targetY: 16, label: '西返索托城' },
      { x: 47, y: 26, targetMap: 'sea_god_island', targetX: 2, targetY: 16, label: '渡海赴海神岛' },
      { x: 47, y: 27, targetMap: 'sea_god_island', targetX: 2, targetY: 17, label: '渡海赴海神岛' },
    ],
    npcs: [],
    interactables: [
      { id: 'stardou_campfire', x: 24, y: 16, kind: 'campfire', label: '星斗营火' },
      { id: 'stardou_chest_1', x: 8, y: 27, kind: 'chest', label: '星斗秘宝匣' },
      { id: 'stardou_chest_2', x: 42, y: 7, kind: 'chest', label: '生命之湖宝藏' },
      { id: 'stardou_herb_1', x: 26, y: 4, kind: 'herb', label: '奇茸通天菊' },
      {
        id: 'stardou_monolith',
        x: 42,
        y: 27,
        kind: 'monolith',
        label: '核心凶兽警示碑',
        text: '【泰坦警示】湖畔潜伏着万年暗金恐爪熊与十万年泰坦巨猿试炼化身！建议强化魂导器并备齐护心丹后再冲击红环！',
      },
    ],
    beastSpawns: [
      { x: 7, y: 6, beastPool: ['fengwei_she', 'feicui_moniao'] },
      { x: 12, y: 9, beastPool: ['fengwei_she', 'fenhong_niangniang'] },
      { x: 10, y: 11, beastPool: ['jifeng_langwang', 'dadi_zhiwang'] },
      { x: 7, y: 23, beastPool: ['dadi_zhiwang', 'feicui_moniao'] },
      { x: 13, y: 25, beastPool: ['jifeng_langwang', 'fengwei_she'] },
      { x: 21, y: 24, beastPool: ['fenhong_niangniang', 'mozhu_nvhuang'] },
      { x: 27, y: 27, beastPool: ['mozhu_nvhuang', 'lanyin_guteng'] },
      { x: 15, y: 13, beastPool: ['renmian_wang'], fixedBoss: true },
      { x: 32, y: 21, beastPool: ['linjia_shou', 'lanyin_guteng'] },
      { x: 36, y: 23, beastPool: ['linjia_shou', 'mozhu_nvhuang'] },
      { x: 40, y: 25, beastPool: ['lanyin_guteng', 'feicui_moniao'] },
      { x: 20, y: 8, beastPool: ['feicui_moniao', 'jifeng_langwang'] },
      { x: 26, y: 10, beastPool: ['mozhu_nvhuang', 'fenhong_niangniang'] },
      { x: 34, y: 12, beastPool: ['chiwang_sanmao'], fixedBoss: true },
      { x: 33, y: 6, beastPool: ['anjin_xiong'], fixedBoss: true },
      { x: 42, y: 11, beastPool: ['titian_juyuan'], fixedBoss: true },
    ],
  };
}

function buildIceFireValleyMap(): GameMapDef {
  const b = new MapBuilder(36, 28, 'grass').border('tree').scatterFlowers(37);
  b.roadH(13, 18, 35, 2);

  // Center Twin Springs: Blue Ice Spring (west) & Red Fire Spring (east)
  b.rect(8, 8, 7, 10, 'ice_spring');
  b.rect(15, 8, 7, 10, 'fire_spring');
  b.rect(14, 18, 2, 4, 'bridge');
  b.rect(6, 5, 18, 3, 'stone');
  b.roadV(23, 7, 14, 2);

  // Dugu Bo pavilion
  b.rect(13, 5, 4, 2, 'ruin_floor');
  b.set(15, 6, 'awakening_circle');

  // Immortal Herb Garden (south)
  b.rect(5, 20, 22, 5, 'flower');
  b.set(8, 22, 'herb_glow');
  b.set(15, 22, 'herb_glow');
  b.set(22, 22, 'herb_glow');

  // Hunting corner
  b.rect(25, 4, 8, 7, 'deep_grass');
  b.rect(26, 18, 7, 7, 'deep_grass');

  // East Portal back to Soto City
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
      { x: 35, y: 13, targetMap: 'soto_city', targetX: 1, targetY: 15, label: '东返索托城' },
      { x: 35, y: 14, targetMap: 'soto_city', targetX: 1, targetY: 16, label: '东返索托城' },
    ],
    npcs: [
      { id: 'dugubo', name: '独孤博（毒斗罗）', spriteId: 'npc_dugubo', x: 14, y: 6, role: 'dugu_bo' },
    ],
    interactables: [
      { id: 'ice_fire_herb_1', x: 8, y: 22, kind: 'herb', label: '八角玄冰草' },
      { id: 'ice_fire_herb_2', x: 15, y: 22, kind: 'herb', label: '烈火杏娇疏' },
      { id: 'ice_fire_herb_3', x: 22, y: 22, kind: 'herb', label: '绮罗郁金香' },
      { id: 'ice_fire_altar', x: 15, y: 6, kind: 'ice_fire_spring', label: '冰火聚灵泉' },
    ],
    beastSpawns: [
      { x: 27, y: 6, beastPool: ['binghuo_molong', 'hanbing_xuemoyuan'] },
      { x: 31, y: 9, beastPool: ['bajiao_hanshuangzhu', 'hanbing_xuemoyuan'] },
      { x: 28, y: 19, beastPool: ['binghuo_molong', 'bajiao_hanshuangzhu'] },
      { x: 31, y: 23, beastPool: ['hanbing_xuemoyuan', 'binghuo_molong'] },
      { x: 5, y: 10, beastPool: ['hanbing_xuemoyuan', 'bajiao_hanshuangzhu'] },
      { x: 5, y: 16, beastPool: ['bajiao_hanshuangzhu'] },
      { x: 29, y: 10, beastPool: ['chiyan_huofenghuang'], fixedBoss: true },
      { x: 27, y: 22, beastPool: ['bingbi_xie'], fixedBoss: true },
    ],
  };
}

function buildSeaGodIslandMap(): GameMapDef {
  const b = new MapBuilder(44, 32, 'water');
  // Outer sandy beach ring & central lush sanctuary island
  b.rect(2, 4, 40, 24, 'sand');
  b.rect(4, 6, 36, 20, 'grass').scatterFlowers(53);

  // Main marble walkways & Sea God Sanctuary plaza
  b.roadH(16, 0, 39, 2, 'stone');
  b.roadV(21, 9, 25, 2, 'stone');
  b.rect(14, 11, 16, 9, 'stone');

  // North: Golden-roofed Sea God Temple (海神殿)
  b.building(16, 4, 12, 6, 'roof_gold', 5, 'stone');
  b.rect(20, 6, 4, 2, 'awakening_circle');

  // East & North-East Deep-Sea Trial Zones
  b.rect(30, 6, 9, 8, 'deep_grass');
  b.rect(30, 19, 9, 7, 'deep_grass');
  b.rect(6, 7, 7, 7, 'deep_grass');
  b.rect(6, 19, 7, 7, 'deep_grass');

  // Sanctuary meditation terrace & campfire
  b.rect(15, 21, 4, 2, 'mat');
  b.set(26, 21, 'campfire');

  // Treasures & Sea God Immortal Herb
  b.set(8, 23, 'chest_closed');
  b.set(37, 23, 'chest_closed');
  b.set(9, 8, 'herb_glow');
  b.set(17, 13, 'monolith');

  // West portal back to Star Dou Forest
  b.set(0, 16, 'portal').set(0, 17, 'portal');

  return {
    id: 'sea_god_island',
    name: '海神岛',
    subtitle: '波塞西镇守的封号斗罗圣地（60~99级）',
    recommendedLevel: '60~99 级',
    width: 44,
    height: 32,
    tiles: b.build(),
    portals: [
      { x: 0, y: 16, targetMap: 'star_dou_forest', targetX: 46, targetY: 26, label: '西返星斗大森林' },
      { x: 0, y: 17, targetMap: 'star_dou_forest', targetX: 46, targetY: 27, label: '西返星斗大森林' },
    ],
    npcs: [
      { id: 'bosaixi', name: '波塞西（海神斗罗）', spriteId: 'npc_bosaixi', x: 22, y: 7, role: 'sea_god_priest' },
      { id: 'haima', name: '海马斗罗（守护）', spriteId: 'npc_zhao', x: 18, y: 11, role: 'sea_god_guardian' },
    ],
    interactables: [
      { id: 'seagod_mat', x: 16, y: 21, kind: 'meditate', label: '海神圣阶蒲团（2.5倍冥想）' },
      { id: 'seagod_campfire', x: 26, y: 21, kind: 'campfire', label: '圣岛灵火' },
      { id: 'seagod_chest_1', x: 8, y: 23, kind: 'chest', label: '海神赐福箱' },
      { id: 'seagod_chest_2', x: 37, y: 23, kind: 'chest', label: '深海秘宝匣' },
      { id: 'seagod_herb_1', x: 9, y: 8, kind: 'herb', label: '海神仙露草' },
      {
        id: 'seagod_monolith',
        x: 17,
        y: 13,
        kind: 'monolith',
        label: '封号斗罗传承碑',
        text: '【海神铭文】晋升 70 级可向大供奉波塞西请赐第二武魂并解锁第七魂技·武魂真身；集齐 9 枚魂环可于【角色】面板铭刻专属封号！',
      },
    ],
    beastSpawns: [
      { x: 8, y: 10, beastPool: ['mohun_shayu', 'jiujie_yulong'] },
      { x: 11, y: 13, beastPool: ['jiujie_yulong', 'hailong_wang'] },
      { x: 7, y: 20, beastPool: ['haigui_wang', 'mohun_shayu'] },
      { x: 11, y: 23, beastPool: ['hailong_wang', 'haigui_wang'] },
      { x: 31, y: 20, beastPool: ['mohun_shayu', 'jiujie_yulong'] },
      { x: 35, y: 22, beastPool: ['haigui_wang', 'hailong_wang'] },
      { x: 37, y: 20, beastPool: ['jiujie_yulong', 'mohun_shayu'] },
      { x: 32, y: 7, beastPool: ['hailong_wang', 'haigui_wang'] },
      { x: 31, y: 12, beastPool: ['xiemo_hujing'], fixedBoss: true },
      { x: 35, y: 12, beastPool: ['anmo_xieshenhu'], fixedBoss: true },
      { x: 34, y: 9, beastPool: ['tianqing_niumang'], fixedBoss: true },
      { x: 38, y: 7, beastPool: ['shenhai_mojing'], fixedBoss: true },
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

export function isTileWalkable(tile: TileType): boolean {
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
