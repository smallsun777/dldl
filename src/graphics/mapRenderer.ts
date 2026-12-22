import { GameMapDef, MapId, TileType } from '../types';

export const MAP_TILE_SIZE = 40;

interface BiomePalette {
  grassA: string;
  grassB: string;
  grassShadow: string;
  grassHighlight: string;
  deepGrassA: string;
  deepGrassB: string;
  pathA: string;
  pathB: string;
  pathEdge: string;
  stoneA: string;
  stoneB: string;
  stoneGrout: string;
  waterA: string;
  waterB: string;
  waterRim: string;
  ruinA: string;
  ruinB: string;
  treeKind: 'peach' | 'pine' | 'spirit' | 'icefire' | 'palm';
  cloudTint: string;
  vignetteAlpha: number;
}

const BIOME_PALETTES: Record<MapId, BiomePalette> = {
  village: {
    grassA: '#68a357',
    grassB: '#5c944c',
    grassShadow: '#46763a',
    grassHighlight: '#8bc36f',
    deepGrassA: '#3f7340',
    deepGrassB: '#315c34',
    pathA: '#d9b984',
    pathB: '#cba76e',
    pathEdge: '#9e7c4c',
    stoneA: '#d7cfc0',
    stoneB: '#c5bba8',
    stoneGrout: '#9c917e',
    waterA: '#398db5',
    waterB: '#2a6f96',
    waterRim: '#b5d9e2',
    ruinA: '#a5a29a',
    ruinB: '#8e8a81',
    treeKind: 'peach',
    cloudTint: 'rgba(20, 42, 32, 0.08)',
    vignetteAlpha: 0.2,
  },
  forest_outer: {
    grassA: '#4e8a4a',
    grassB: '#42783f',
    grassShadow: '#2f5c31',
    grassHighlight: '#6eaa5e',
    deepGrassA: '#2f6137',
    deepGrassB: '#234c2c',
    pathA: '#bf9c68',
    pathB: '#ad8855',
    pathEdge: '#7d6039',
    stoneA: '#b8b2a4',
    stoneB: '#a49d8f',
    stoneGrout: '#7c7669',
    waterA: '#2d7ea3',
    waterB: '#1f6180',
    waterRim: '#99c9d8',
    ruinA: '#8b8f84',
    ruinB: '#73786c',
    treeKind: 'pine',
    cloudTint: 'rgba(12, 34, 24, 0.11)',
    vignetteAlpha: 0.26,
  },
  forest_deep: {
    grassA: '#325f41',
    grassB: '#294f36',
    grassShadow: '#1b3826',
    grassHighlight: '#4b8259',
    deepGrassA: '#1d4030',
    deepGrassB: '#152f24',
    pathA: '#8b775b',
    pathB: '#77644b',
    pathEdge: '#524432',
    stoneA: '#8a8d86',
    stoneB: '#747871',
    stoneGrout: '#50544d',
    waterA: '#1f5a75',
    waterB: '#143f54',
    waterRim: '#6ca8bf',
    ruinA: '#6b7570',
    ruinB: '#56605b',
    treeKind: 'pine',
    cloudTint: 'rgba(6, 18, 22, 0.14)',
    vignetteAlpha: 0.34,
  },
  notting_city: {
    grassA: '#6da559',
    grassB: '#60964e',
    grassShadow: '#49773b',
    grassHighlight: '#8ec472',
    deepGrassA: '#437541',
    deepGrassB: '#356035',
    pathA: '#d4c3a3',
    pathB: '#c3b08e',
    pathEdge: '#958468',
    stoneA: '#ddd5c7',
    stoneB: '#ccc2b2',
    stoneGrout: '#9d9382',
    waterA: '#3a90ba',
    waterB: '#287299',
    waterRim: '#bde1eb',
    ruinA: '#b5afa2',
    ruinB: '#9e978a',
    treeKind: 'peach',
    cloudTint: 'rgba(24, 34, 48, 0.08)',
    vignetteAlpha: 0.19,
  },
  soto_city: {
    grassA: '#639b56',
    grassB: '#568c4a',
    grassShadow: '#406d38',
    grassHighlight: '#83bb6b',
    deepGrassA: '#3b6d3c',
    deepGrassB: '#2e5730',
    pathA: '#cfc2a9',
    pathB: '#beaf93',
    pathEdge: '#8e8169',
    stoneA: '#d9d3ca',
    stoneB: '#c6bfb4',
    stoneGrout: '#948d83',
    waterA: '#3584ad',
    waterB: '#25668a',
    waterRim: '#b3dae6',
    ruinA: '#aaa59e',
    ruinB: '#918b84',
    treeKind: 'peach',
    cloudTint: 'rgba(22, 30, 52, 0.09)',
    vignetteAlpha: 0.21,
  },
  star_dou_forest: {
    grassA: '#2f6d54',
    grassB: '#255a45',
    grassShadow: '#173f30',
    grassHighlight: '#4e9b79',
    deepGrassA: '#1b4a3d',
    deepGrassB: '#12362d',
    pathA: '#8b836a',
    pathB: '#766e58',
    pathEdge: '#4f4a3a',
    stoneA: '#8d9b95',
    stoneB: '#788781',
    stoneGrout: '#505e59',
    waterA: '#22a39e',
    waterB: '#157c7a',
    waterRim: '#8bf0e4',
    ruinA: '#6e837f',
    ruinB: '#596d6a',
    treeKind: 'spirit',
    cloudTint: 'rgba(8, 30, 32, 0.12)',
    vignetteAlpha: 0.29,
  },
  ice_fire_valley: {
    grassA: '#547364',
    grassB: '#466155',
    grassShadow: '#30453c',
    grassHighlight: '#7a9e8b',
    deepGrassA: '#39574c',
    deepGrassB: '#2c453c',
    pathA: '#b8a898',
    pathB: '#a39282',
    pathEdge: '#736458',
    stoneA: '#c8c4be',
    stoneB: '#b2ada6',
    stoneGrout: '#7f7a73',
    waterA: '#3ca3d4',
    waterB: '#2675a6',
    waterRim: '#b5eeff',
    ruinA: '#95918f',
    ruinB: '#7e7977',
    treeKind: 'icefire',
    cloudTint: 'rgba(20, 22, 42, 0.1)',
    vignetteAlpha: 0.27,
  },
  sea_god_island: {
    grassA: '#4ba36c',
    grassB: '#3e8e5c',
    grassShadow: '#2b6b45',
    grassHighlight: '#78c98a',
    deepGrassA: '#2d7751',
    deepGrassB: '#215f40',
    pathA: '#ead9b3',
    pathB: '#d9c59b',
    pathEdge: '#ae9669',
    stoneA: '#f2ece0',
    stoneB: '#e1d8c5',
    stoneGrout: '#b3a384',
    waterA: '#1382bd',
    waterB: '#0b5c91',
    waterRim: '#a8ecff',
    ruinA: '#d4ccb8',
    ruinB: '#bcb39d',
    treeKind: 'palm',
    cloudTint: 'rgba(10, 48, 78, 0.08)',
    vignetteAlpha: 0.2,
  },
};

const baseCanvasCache = new Map<MapId, HTMLCanvasElement>();

function hash2d(x: number, y: number, seed = 1): number {
  let n = Math.imul(x + 37, 374761393) + Math.imul(y + 17, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function getTileSafe(map: GameMapDef, x: number, y: number): TileType {
  if (x < 0 || y < 0 || x >= map.width || y >= map.height) {
    return map.id === 'sea_god_island' ? 'water' : 'tree';
  }
  return map.tiles[y][x];
}

function isRoof(tile: TileType): boolean {
  return tile === 'roof_blue' || tile === 'roof_red' || tile === 'roof_gold';
}

function isGrassLike(tile: TileType): boolean {
  return tile === 'grass' || tile === 'flower' || tile === 'deep_grass' || tile === 'herb_glow';
}

function isWaterLike(tile: TileType): boolean {
  return tile === 'water' || tile === 'ice_spring' || tile === 'fire_spring';
}

function isSolidShadowCaster(tile: TileType): boolean {
  return (
    tile === 'tree' ||
    tile === 'wall' ||
    isRoof(tile) ||
    tile === 'ruin_pillar' ||
    tile === 'monolith'
  );
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawGroundTile(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  pal: BiomePalette,
  tx: number,
  ty: number,
  tile: TileType
): void {
  const S = MAP_TILE_SIZE;
  const px = tx * S;
  const py = ty * S;
  const h1 = hash2d(tx, ty, 11);
  const h2 = hash2d(tx, ty, 23);

  // Base meadow / deep grass (seamless continuous fill + soft organic mottling)
  if (
    tile === 'grass' ||
    tile === 'flower' ||
    tile === 'tree' ||
    tile === 'herb_glow' ||
    tile === 'sign' ||
    tile === 'monolith' ||
    tile === 'chest_closed' ||
    tile === 'chest_open'
  ) {
    ctx.fillStyle = pal.grassA;
    ctx.fillRect(px, py, S, S);
    // Soft feathered organic patch (never sharp tile square borders)
    const grad = ctx.createRadialGradient(
      px + S * (0.3 + h1 * 0.4),
      py + S * (0.3 + h2 * 0.4),
      2,
      px + S * 0.5,
      py + S * 0.5,
      S * 0.95
    );
    grad.addColorStop(0, h2 > 0.5 ? 'rgba(255,252,210,0.09)' : 'rgba(18,46,24,0.12)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(px - 8, py - 8, S + 16, S + 16);

    // Subtle hand-painted grass tufts
    for (let i = 0; i < 4; i++) {
      const gx = px + 5 + hash2d(tx * 5 + i, ty, 31) * (S - 10);
      const gy = py + 7 + hash2d(tx, ty * 7 + i, 37) * (S - 12);
      ctx.strokeStyle = i % 2 === 0 ? pal.grassHighlight : pal.grassShadow;
      ctx.globalAlpha = 0.44;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 2, gy - 4);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 2, gy - 5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Delicate wildflower clusters
    if (tile === 'flower') {
      const flowerColors =
        map.id === 'ice_fire_valley'
          ? ['#bae6fd', '#fb923c', '#fde68a', '#f472b6']
          : map.id === 'star_dou_forest'
            ? ['#5eead4', '#fde047', '#f0abfc', '#ffffff']
            : ['#fef08a', '#fbcfe8', '#ffffff', '#fdba74'];
      for (let i = 0; i < 5; i++) {
        const fx = px + 7 + hash2d(tx + i * 3, ty, 41) * (S - 14);
        const fy = py + 7 + hash2d(tx, ty + i * 5, 43) * (S - 14);
        ctx.fillStyle = '#365c32';
        ctx.beginPath();
        ctx.ellipse(fx, fy + 2, 3.5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flowerColors[Math.floor(hash2d(tx + i, ty + i, 47) * flowerColors.length)];
        ctx.beginPath();
        ctx.arc(fx, fy, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(fx, fy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  if (tile === 'deep_grass') {
    ctx.fillStyle = pal.deepGrassA;
    ctx.fillRect(px, py, S, S);
    const dg = ctx.createRadialGradient(px + S * 0.5, py + S * 0.5, 2, px + S * 0.5, py + S * 0.5, S * 0.9);
    dg.addColorStop(0, h1 > 0.5 ? 'rgba(10,32,20,0.18)' : 'rgba(110,185,120,0.08)');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = dg;
    ctx.fillRect(px - 6, py - 6, S + 12, S + 12);
    // Layered lush fern blades
    for (let i = 0; i < 7; i++) {
      const bx = px + 4 + hash2d(tx * 11 + i, ty, 53) * (S - 8);
      const by = py + 8 + hash2d(tx, ty * 13 + i, 59) * (S - 10);
      ctx.strokeStyle = i % 3 === 0 ? pal.grassHighlight : '#1f3e26';
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, by + 3);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx - 5 + (i % 2) * 10, by - 6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return;
  }

  if (tile === 'path' || tile === 'portal') {
    ctx.fillStyle = pal.pathA;
    ctx.fillRect(px, py, S, S);
    const pg = ctx.createRadialGradient(px + S * 0.5, py + S * 0.5, 2, px + S * 0.5, py + S * 0.5, S * 0.85);
    pg.addColorStop(0, h1 > 0.5 ? 'rgba(160,120,72,0.12)' : 'rgba(255,248,220,0.1)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pg;
    ctx.fillRect(px, py, S, S);
    // Warm earth grain & embedded pebbles
    for (let i = 0; i < 6; i++) {
      const sx = px + 4 + hash2d(tx + i * 7, ty, 61) * (S - 8);
      const sy = py + 4 + hash2d(tx, ty + i * 9, 67) * (S - 8);
      ctx.fillStyle = i % 2 === 0 ? pal.pathEdge : 'rgba(255,248,225,0.45)';
      ctx.globalAlpha = i % 2 === 0 ? 0.25 : 0.35;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 2.2 + (i % 2), 1.4, hash2d(i, tx, 71) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }

  if (tile === 'sand') {
    ctx.fillStyle = '#e8d4aa';
    ctx.fillRect(px, py, S, S);
    ctx.strokeStyle = 'rgba(180, 148, 92, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 3, py + 12 + h1 * 12);
    ctx.quadraticCurveTo(px + S * 0.5, py + 8 + h2 * 14, px + S - 3, py + 14 + h1 * 10);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(255,255,240,0.38)';
      ctx.fillRect(
        px + hash2d(tx + i, ty, 73) * (S - 4),
        py + hash2d(tx, ty + i, 79) * (S - 4),
        2,
        1.5
      );
    }
    return;
  }

  if (tile === 'stone' || tile === 'mat' || tile === 'awakening_circle' || tile === 'campfire') {
    ctx.fillStyle = pal.stoneGrout;
    ctx.fillRect(px, py, S, S);
    // Crisp bevelled 2x2 flagstones with subtle tone shift
    const half = S / 2;
    for (let ry = 0; ry < 2; ry++) {
      for (let rx = 0; rx < 2; rx++) {
        const subH = hash2d(tx * 2 + rx, ty * 2 + ry, 83);
        ctx.fillStyle = subH > 0.5 ? pal.stoneA : pal.stoneB;
        drawRoundedRect(ctx, px + rx * half + 1, py + ry * half + 1, half - 2, half - 2, 2.5);
        ctx.fill();
        // Top-left sunlit bevel
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + rx * half + 2, py + ry * half + half - 3);
        ctx.lineTo(px + rx * half + 2, py + ry * half + 2);
        ctx.lineTo(px + rx * half + half - 3, py + ry * half + 2);
        ctx.stroke();
      }
    }
    // Sea God marble gold inlay
    if (map.id === 'sea_god_island') {
      ctx.strokeStyle = 'rgba(217, 168, 56, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2, py + 2, S - 4, S - 4);
    }
    return;
  }

  if (tile === 'ruin_floor') {
    ctx.fillStyle = '#3f4642';
    ctx.fillRect(px, py, S, S);
    const half = S / 2;
    for (let ry = 0; ry < 2; ry++) {
      for (let rx = 0; rx < 2; rx++) {
        const subH = hash2d(tx * 2 + rx, ty * 2 + ry, 97);
        ctx.fillStyle = subH > 0.45 ? pal.ruinA : pal.ruinB;
        drawRoundedRect(ctx, px + rx * half + 1, py + ry * half + 1, half - 2, half - 2, 2);
        ctx.fill();
      }
    }
    // Subtle weathered crack / moss speck
    if (h1 > 0.65) {
      ctx.strokeStyle = 'rgba(30, 42, 34, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 6);
      ctx.lineTo(px + 18, py + 20);
      ctx.lineTo(px + 14, py + 31);
      ctx.stroke();
    }
    if (h2 > 0.72) {
      ctx.fillStyle = 'rgba(72, 132, 76, 0.35)';
      ctx.beginPath();
      ctx.arc(px + 10 + h1 * 18, py + 10 + h2 * 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (tile === 'water') {
    ctx.fillStyle = pal.waterA;
    ctx.fillRect(px, py, S, S);
    const wg = ctx.createLinearGradient(px, py, px, py + S);
    wg.addColorStop(0, 'rgba(255,255,255,0.06)');
    wg.addColorStop(1, 'rgba(0,24,48,0.10)');
    ctx.fillStyle = wg;
    ctx.fillRect(px, py, S, S);
    return;
  }

  if (tile === 'ice_spring') {
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(px, py, S, S);
    return;
  }

  if (tile === 'fire_spring') {
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(px, py, S, S);
    return;
  }

  if (tile === 'bridge') {
    // Water underneath bridge edges
    ctx.fillStyle = pal.waterB;
    ctx.fillRect(px, py, S, S);
    // Warm cedar planks
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(px, py + 2, S, S - 4);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#a46b38' : '#7b4d23';
      ctx.fillRect(px + i * 8 + 1, py + 3, 6, S - 6);
    }
    // Railings on top/bottom edges
    if (!isWaterLike(getTileSafe(map, tx, ty - 1)) || getTileSafe(map, tx, ty - 1) !== 'bridge') {
      ctx.fillStyle = '#5c381a';
      ctx.fillRect(px, py, S, 4);
      ctx.fillStyle = '#d4a359';
      ctx.fillRect(px + 3, py, 4, 4);
      ctx.fillRect(px + S - 7, py, 4, 4);
    }
    if (getTileSafe(map, tx, ty + 1) !== 'bridge') {
      ctx.fillStyle = '#5c381a';
      ctx.fillRect(px, py + S - 4, S, 4);
      ctx.fillStyle = '#d4a359';
      ctx.fillRect(px + 3, py + S - 4, 4, 4);
      ctx.fillRect(px + S - 7, py + S - 4, 4, 4);
    }
    return;
  }

  // Fallback beneath solid structures
  ctx.fillStyle = pal.stoneB;
  ctx.fillRect(px, py, S, S);
}

function drawAutoEdgeTransitions(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  pal: BiomePalette,
  tx: number,
  ty: number
): void {
  const S = MAP_TILE_SIZE;
  const px = tx * S;
  const py = ty * S;
  const tile = map.tiles[ty][tx];
  const n = getTileSafe(map, tx, ty - 1);
  const s = getTileSafe(map, tx, ty + 1);
  const w = getTileSafe(map, tx - 1, ty);
  const e = getTileSafe(map, tx + 1, ty);

  // Soft grass/moss lip over paths and flagstones
  if (tile === 'path' || tile === 'stone' || tile === 'ruin_floor') {
    const lipColor = tile === 'path' ? pal.grassB : pal.grassShadow;
    ctx.fillStyle = lipColor;
    if (isGrassLike(n)) {
      ctx.globalAlpha = 0.55;
      ctx.fillRect(px, py, S, 4);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(px + 5 + i * 10, py + 3, 4.2, 0, Math.PI);
        ctx.fill();
      }
    }
    if (isGrassLike(s)) {
      ctx.globalAlpha = 0.55;
      ctx.fillRect(px, py + S - 4, S, 4);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(px + 5 + i * 10, py + S - 3, 4.2, Math.PI, Math.PI * 2);
        ctx.fill();
      }
    }
    if (isGrassLike(w)) {
      ctx.globalAlpha = 0.5;
      ctx.fillRect(px, py, 4, S);
    }
    if (isGrassLike(e)) {
      ctx.globalAlpha = 0.5;
      ctx.fillRect(px + S - 4, py, 4, S);
    }
    ctx.globalAlpha = 1;
  }

  // Water shoreline & ice/fire spring crust rims
  if (isWaterLike(tile)) {
    const rimCol =
      tile === 'ice_spring'
        ? '#e0f2fe'
        : tile === 'fire_spring'
          ? '#fde047'
          : pal.waterRim;
    const bankCol =
      tile === 'fire_spring'
        ? '#7c2d12'
        : tile === 'ice_spring'
          ? '#1e3a5f'
          : '#5c4b34';
    if (!isWaterLike(n) && n !== 'bridge') {
      ctx.fillStyle = bankCol;
      ctx.fillRect(px, py, S, 3.5);
      ctx.fillStyle = rimCol;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(px, py + 3.5, S, 3);
      ctx.globalAlpha = 1;
    }
    if (!isWaterLike(s) && s !== 'bridge') {
      ctx.fillStyle = rimCol;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(px, py + S - 5, S, 3);
      ctx.globalAlpha = 1;
      ctx.fillStyle = bankCol;
      ctx.fillRect(px, py + S - 2.5, S, 2.5);
    }
    if (!isWaterLike(w) && w !== 'bridge') {
      ctx.fillStyle = bankCol;
      ctx.fillRect(px, py, 3, S);
      ctx.fillStyle = rimCol;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(px + 3, py, 2.5, S);
      ctx.globalAlpha = 1;
    }
    if (!isWaterLike(e) && e !== 'bridge') {
      ctx.fillStyle = rimCol;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(px + S - 5.5, py, 2.5, S);
      ctx.globalAlpha = 1;
      ctx.fillStyle = bankCol;
      ctx.fillRect(px + S - 3, py, 3, S);
    }
  }
}

function drawPlazaMedallions(ctx: CanvasRenderingContext2D, map: GameMapDef): void {
  const S = MAP_TILE_SIZE;
  ctx.save();
  if (map.id === 'village') {
    const cx = 18 * S;
    const cy = 13 * S;
    ctx.strokeStyle = 'rgba(217, 168, 56, 0.36)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
      ctx.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46);
      ctx.stroke();
    }
  } else if (map.id === 'notting_city') {
    const cx = 30 * S;
    const cy = 15 * S;
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
      const rx = cx + Math.cos(a) * 76;
      const ry = cy + Math.sin(a) * 58;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.stroke();
  } else if (map.id === 'soto_city') {
    const cx = 33 * S;
    const cy = 8 * S;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
      const rx = cx + Math.cos(a) * 86;
      const ry = cy + Math.sin(a) * 56;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
  } else if (map.id === 'sea_god_island') {
    // Sea God Trident Mosaic on marble sanctuary plaza
    const cx = 22 * S;
    const cy = 15.5 * S;
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(217, 168, 56, 0.5)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.stroke();
    // Stylized golden trident
    ctx.beginPath();
    ctx.moveTo(cx, cy + 36);
    ctx.lineTo(cx, cy - 30);
    ctx.moveTo(cx - 18, cy - 6);
    ctx.quadraticCurveTo(cx - 20, cy - 26, cx - 12, cy - 32);
    ctx.moveTo(cx + 18, cy - 6);
    ctx.quadraticCurveTo(cx + 20, cy - 26, cx + 12, cy - 32);
    ctx.moveTo(cx - 18, cy - 6);
    ctx.quadraticCurveTo(cx, cy + 6, cx + 18, cy - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCastShadows(ctx: CanvasRenderingContext2D, map: GameMapDef): void {
  const S = MAP_TILE_SIZE;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 20, 32, 0.28)';
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const tile = map.tiles[y][x];
      if (!isSolidShadowCaster(tile)) continue;
      if (tile === 'tree') {
        ctx.beginPath();
        ctx.ellipse(x * S + S * 0.58, y * S + S * 0.86, S * 0.46, S * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x * S + 7, y * S + 9, S, S - 4);
      }
    }
  }
  ctx.restore();
}

function drawRoofSpan(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  ty: number,
  roofType: 'roof_blue' | 'roof_red' | 'roof_gold'
): void {
  const S = MAP_TILE_SIZE;
  const px = x1 * S - 7;
  const py = ty * S - 10;
  const w = (x2 - x1 + 1) * S + 14;
  const h = S + 11;

  const palette =
    roofType === 'roof_blue'
      ? { top: '#1e3a5f', mid: '#2c5a8a', bot: '#172e4c', trim: '#cbd5e1', gold: '#fbbf24' }
      : roofType === 'roof_red'
        ? { top: '#7f1d1d', mid: '#b91c1c', bot: '#5c1414', trim: '#fde68a', gold: '#f59e0b' }
        : { top: '#78350f', mid: '#d97706', bot: '#5c2d0c', trim: '#fef08a', gold: '#fde047' };

  // Main ceramic tiled roof body with curved upturned flying eaves (飞檐翘角)
  const rg = ctx.createLinearGradient(0, py, 0, py + h);
  rg.addColorStop(0, palette.top);
  rg.addColorStop(0.55, palette.mid);
  rg.addColorStop(1, palette.bot);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(px - 10, py + h - 8);
  ctx.quadraticCurveTo(px + 6, py + h - 2, px + 14, py + 9);
  ctx.lineTo(px + w - 14, py + 9);
  ctx.quadraticCurveTo(px + w - 6, py + h - 2, px + w + 10, py + h - 8);
  ctx.quadraticCurveTo(px + w - 4, py + h + 2, px + w - 14, py + h);
  ctx.lineTo(px + 14, py + h);
  ctx.quadraticCurveTo(px + 4, py + h + 2, px - 10, py + h - 8);
  ctx.closePath();
  ctx.fill();

  // Subtle barrel tile ribs
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.4;
  for (let rx = px + 18; rx < px + w - 16; rx += 9) {
    ctx.beginPath();
    ctx.moveTo(rx, py + 11);
    ctx.lineTo(rx, py + h - 3);
    ctx.stroke();
  }

  // Painted eaves fascia
  ctx.fillStyle = palette.trim;
  ctx.fillRect(px + 12, py + h - 4, w - 24, 3);

  // Ornamental ridge beam + upturned dragon tails
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(px + 8, py + 4);
  ctx.quadraticCurveTo(px + 12, py + 11, px + 18, py + 10);
  ctx.lineTo(px + w - 18, py + 10);
  ctx.quadraticCurveTo(px + w - 12, py + 11, px + w - 8, py + 4);
  ctx.stroke();

  // Central golden ridge finial (宝顶)
  const cx = px + w / 2;
  ctx.fillStyle = palette.gold;
  ctx.beginPath();
  ctx.arc(cx, py + 7, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(cx - 1.5, py + 5.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawWallAndDoorLanterns(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  tx: number,
  ty: number
): void {
  const S = MAP_TILE_SIZE;
  const px = tx * S;
  const py = ty * S;
  const south = getTileSafe(map, tx, ty + 1);
  const west = getTileSafe(map, tx - 1, ty);
  const east = getTileSafe(map, tx + 1, ty);

  // Warm cream plaster wall framed with aged dark cedar beams
  ctx.fillStyle = '#e7dfd1';
  ctx.fillRect(px, py, S, S);
  ctx.fillStyle = '#cbbda7';
  ctx.fillRect(px, py + S - 8, S, 8);
  ctx.fillStyle = '#5c3c24';
  ctx.fillRect(px, py, S, 4);
  ctx.fillRect(px, py, 4, S);
  ctx.fillRect(px + S - 4, py, 4, S);

  // Carved Chinese lattice window on exterior-facing south walls
  if (south !== 'wall' && !isRoof(south)) {
    ctx.fillStyle = '#7c2d12';
    drawRoundedRect(ctx, px + 10, py + 10, S - 20, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.globalAlpha = 0.72;
    ctx.fillRect(px + 12, py + 12, S - 24, 12);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#5c3c24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px + S / 2, py + 12);
    ctx.lineTo(px + S / 2, py + 24);
    ctx.moveTo(px + 12, py + 18);
    ctx.lineTo(px + S - 12, py + 18);
    ctx.stroke();

    // Hanging crimson palace lantern flanking open doorways
    const isDoorFlank = west === 'stone' || east === 'stone' || west === 'ruin_floor' || east === 'ruin_floor';
    if (isDoorFlank) {
      const lx = west === 'stone' || west === 'ruin_floor' ? px + 7 : px + S - 7;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(lx, py + 16, 4.5, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(lx - 2.5, py + 10, 5, 2);
      ctx.fillRect(lx - 2.5, py + 21, 5, 2);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(lx, py + 16, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTreeTile(
  ctx: CanvasRenderingContext2D,
  pal: BiomePalette,
  tx: number,
  ty: number
): void {
  const S = MAP_TILE_SIZE;
  const cx = tx * S + S / 2;
  const cy = ty * S + S / 2;
  const h = hash2d(tx, ty, 127);

  // Trunk
  ctx.fillStyle = pal.treeKind === 'palm' ? '#8c6239' : '#5b3b24';
  ctx.fillRect(cx - 4, cy + 2, 8, 17);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(cx - 3, cy + 3, 2.5, 14);

  if (pal.treeKind === 'peach') {
    const isBlossom = h > 0.62;
    const outer = isBlossom ? '#d66d8d' : '#2e6b35';
    const mid = isBlossom ? '#f39cb5' : '#438f48';
    const top = isBlossom ? '#fde2ec' : '#73bf66';
    const blobs = [
      { ox: -10, oy: 0, r: 13 },
      { ox: 10, oy: 1, r: 12 },
      { ox: 0, oy: -9, r: 15 },
      { ox: 0, oy: 2, r: 13 },
    ];
    for (const b of blobs) {
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(cx + b.ox, cy + b.oy + 2, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const b of blobs) {
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.arc(cx + b.ox - 1, cy + b.oy - 1, b.r * 0.82, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 11, 7, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 5, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pal.treeKind === 'pine' || pal.treeKind === 'icefire') {
    const isFrost = pal.treeKind === 'icefire' && tx < 16;
    const isAutumn = pal.treeKind === 'icefire' && tx >= 16;
    const c1 = isFrost ? '#1e4e6e' : isAutumn ? '#9a3412' : '#1b4332';
    const c2 = isFrost ? '#38bdf8' : isAutumn ? '#ea580c' : '#2d6a4f';
    const c3 = isFrost ? '#bae6fd' : isAutumn ? '#fdba74' : '#52b788';
    for (let layer = 0; layer < 3; layer++) {
      const ly = cy + 6 - layer * 9;
      const lw = 21 - layer * 4;
      ctx.fillStyle = layer === 0 ? c1 : layer === 1 ? c2 : c3;
      ctx.beginPath();
      ctx.moveTo(cx, ly - 15);
      ctx.lineTo(cx - lw, ly + 4);
      ctx.lineTo(cx + lw, ly + 4);
      ctx.closePath();
      ctx.fill();
    }
  } else if (pal.treeKind === 'spirit') {
    // Glowing cyan-emerald ancient Star Dou spirit trees
    const blobs = [
      { ox: -10, oy: 0, r: 14 },
      { ox: 10, oy: 0, r: 13 },
      { ox: 0, oy: -10, r: 15 },
    ];
    for (const b of blobs) {
      ctx.fillStyle = '#0f3d36';
      ctx.beginPath();
      ctx.arc(cx + b.ox, cy + b.oy + 2, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#146b5c';
      ctx.beginPath();
      ctx.arc(cx + b.ox, cy + b.oy - 1, b.r * 0.84, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5eead4';
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 11, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    // Tropical sunlit island palms & cypress
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + h * 0.4;
      ctx.strokeStyle = i % 2 === 0 ? '#2f855a' : '#48bb78';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4);
      ctx.quadraticCurveTo(
        cx + Math.cos(a) * 11,
        cy - 10 + Math.sin(a) * 6,
        cx + Math.cos(a) * 20,
        cy + Math.sin(a) * 14
      );
      ctx.stroke();
    }
    ctx.fillStyle = '#9c6644';
    ctx.beginPath();
    ctx.arc(cx, cy - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStaticDecor(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  tile: TileType
): void {
  const S = MAP_TILE_SIZE;
  const px = tx * S;
  const py = ty * S;
  const cx = px + S / 2;
  const cy = py + S / 2;

  if (tile === 'ruin_pillar') {
    ctx.fillStyle = '#565c59';
    drawRoundedRect(ctx, px + 7, py + 4, S - 14, S - 6, 3);
    ctx.fill();
    ctx.fillStyle = '#8b928e';
    drawRoundedRect(ctx, px + 9, py + 2, S - 18, S - 10, 2.5);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 6, py + 1, S - 12, 5);
    // Faint glowing inscription line
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, py + 10);
    ctx.lineTo(cx, py + S - 10);
    ctx.stroke();
  } else if (tile === 'monolith') {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(cx - 11, py + S - 4);
    ctx.lineTo(cx - 9, py + 7);
    ctx.lineTo(cx, py + 2);
    ctx.lineTo(cx + 9, py + 7);
    ctx.lineTo(cx + 11, py + S - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(cx - 7, py + S - 6);
    ctx.lineTo(cx - 6, py + 9);
    ctx.lineTo(cx, py + 5);
    ctx.lineTo(cx + 5, py + 9);
    ctx.lineTo(cx + 6, py + S - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, py + 11);
    ctx.lineTo(cx, py + 26);
    ctx.moveTo(cx - 4, py + 16);
    ctx.lineTo(cx + 4, py + 16);
    ctx.stroke();
  } else if (tile === 'sign') {
    ctx.fillStyle = '#5c381a';
    ctx.fillRect(cx - 2.5, cy, 5, 16);
    ctx.fillStyle = '#b47c44';
    drawRoundedRect(ctx, px + 7, py + 8, S - 14, 16, 2.5);
    ctx.fill();
    ctx.strokeStyle = '#5c381a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(px + 12, py + 13, S - 24, 2);
    ctx.fillRect(px + 14, py + 18, S - 28, 2);
  } else if (tile === 'mat') {
    ctx.fillStyle = '#854d0e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 12, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function getMapBaseCanvas(map: GameMapDef): HTMLCanvasElement {
  const cached = baseCanvasCache.get(map.id);
  if (cached) return cached;

  const S = MAP_TILE_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = map.width * S;
  canvas.height = map.height * S;
  const ctx = canvas.getContext('2d')!;
  const pal = BIOME_PALETTES[map.id] ?? BIOME_PALETTES.village;

  // Pass 1: seamless textured ground
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      drawGroundTile(ctx, map, pal, x, y, map.tiles[y][x]);
    }
  }

  // Pass 2: 4-way auto edge blending
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      drawAutoEdgeTransitions(ctx, map, pal, x, y);
    }
  }

  // Focal plaza medallions & continuous twin pools for Ice-Fire Valley
  drawPlazaMedallions(ctx, map);
  if (map.id === 'ice_fire_valley') {
    ctx.save();
    // Continuous Ice Spring pool (tiles x=8..14, y=8..17)
    const iceX = 11.5 * S;
    const iceY = 13 * S;
    const ig = ctx.createRadialGradient(iceX, iceY, 18, iceX, iceY, 195);
    ig.addColorStop(0, '#e0f2fe');
    ig.addColorStop(0.32, '#7dd3fc');
    ig.addColorStop(0.7, '#0ea5e9');
    ig.addColorStop(1, '#0369a1');
    ctx.fillStyle = ig;
    ctx.fillRect(8 * S, 8 * S, 7 * S, 10 * S);
    // Delicate swirling ice rings
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.lineWidth = 2;
    for (const r of [36, 72, 108]) {
      ctx.beginPath();
      ctx.ellipse(iceX, iceY, r, r * 1.15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Continuous Fire Spring pool (tiles x=15..21, y=8..17)
    const fireX = 18.5 * S;
    const fireY = 13 * S;
    const fg = ctx.createRadialGradient(fireX, fireY, 18, fireX, fireY, 195);
    fg.addColorStop(0, '#fef9c3');
    fg.addColorStop(0.32, '#fbbf24');
    fg.addColorStop(0.68, '#ea580c');
    fg.addColorStop(1, '#991b1b');
    ctx.fillStyle = fg;
    ctx.fillRect(15 * S, 8 * S, 7 * S, 10 * S);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
    ctx.lineWidth = 2;
    for (const r of [36, 72, 108]) {
      ctx.beginPath();
      ctx.ellipse(fireX, fireY, r, r * 1.15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Luminous swirling mist seam down the center (x=15)
    const seamG = ctx.createLinearGradient(15 * S - 22, 0, 15 * S + 22, 0);
    seamG.addColorStop(0, 'rgba(56, 189, 248, 0)');
    seamG.addColorStop(0.5, 'rgba(255, 255, 255, 0.65)');
    seamG.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = seamG;
    ctx.fillRect(15 * S - 22, 8 * S, 44, 10 * S);
    ctx.restore();
  }

  // Pass 3: directional southeast drop shadows
  drawCastShadows(ctx, map);

  // Pass 4a: walls, lanterns, static props
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const tile = map.tiles[y][x];
      if (tile === 'wall') {
        drawWallAndDoorLanterns(ctx, map, x, y);
      } else {
        drawStaticDecor(ctx, x, y, tile);
      }
    }
  }

  // Pass 4b: multi-tile continuous Chinese roofs with upturned flying eaves
  for (let y = 0; y < map.height; y++) {
    let x = 0;
    while (x < map.width) {
      const tile = map.tiles[y][x];
      if (isRoof(tile)) {
        const start = x;
        while (x + 1 < map.width && map.tiles[y][x + 1] === tile) {
          x++;
        }
        drawRoofSpan(ctx, start, x, y, tile as 'roof_blue' | 'roof_red' | 'roof_gold');
      }
      x++;
    }
  }

  // Pass 5: overlapping biome trees (north-to-south painter order)
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      if (map.tiles[y][x] === 'tree') {
        drawTreeTile(ctx, pal, x, y);
      }
    }
  }

  baseCanvasCache.set(map.id, canvas);
  return canvas;
}

export function renderDynamicMapProps(
  ctx: CanvasRenderingContext2D,
  map: GameMapDef,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  time: number,
  openedChests: Set<string>,
  isPaintedBackdrop = false
): void {
  const S = MAP_TILE_SIZE;
  const startX = Math.max(0, Math.floor(camX / S) - 1);
  const startY = Math.max(0, Math.floor(camY / S) - 1);
  const endX = Math.min(map.width - 1, Math.ceil((camX + viewW) / S) + 1);
  const endY = Math.min(map.height - 1, Math.ceil((camY + viewH) / S) + 1);

  for (let y = startY; y <= endY; y++) {
    for (let x = startX; x <= endX; x++) {
      const tile = map.tiles[y][x];
      const px = x * S;
      const py = y * S;
      const cx = px + S / 2;
      const cy = py + S / 2;

      if (tile === 'water') {
        if (isPaintedBackdrop) continue;
        // Gentle drifting wave sheen
        const wave = Math.sin(time * 2.1 + x * 0.9 + y * 0.6);
        if (wave > 0.25) {
          ctx.strokeStyle = 'rgba(224, 247, 255, 0.34)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(px + 6 + wave * 3, cy + (x % 2 === 0 ? -4 : 5));
          ctx.lineTo(px + 22 + wave * 3, cy + (x % 2 === 0 ? -4 : 5));
          ctx.stroke();
        }
      } else if (tile === 'ice_spring' || tile === 'fire_spring') {
        // Sparse gentle floating wisps instead of per-tile dot grids
        if ((x * 5 + y * 7) % (isPaintedBackdrop ? 7 : 5) === 0) {
          const drift = Math.sin(time * 2.2 + x * 1.1 + y * 0.7) * 6;
          const pulse = (isPaintedBackdrop ? 0.16 : 0.22) + 0.14 * Math.sin(time * 2.6 + x + y);
          ctx.fillStyle =
            tile === 'ice_spring'
              ? `rgba(224, 242, 254, ${pulse})`
              : `rgba(254, 240, 138, ${pulse})`;
          ctx.beginPath();
          ctx.ellipse(cx + drift, cy - 3, 12, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (tile === 'awakening_circle') {
        const glow = 0.4 + 0.25 * Math.sin(time * 3.1);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * 0.7);
        ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
          ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.stroke();
        }
        ctx.restore();
      } else if (tile === 'campfire') {
        const flick = Math.sin(time * 11 + x) * 1.8;
        const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34 + flick * 2);
        glow.addColorStop(0, 'rgba(251, 146, 60, 0.42)');
        glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 36, 0, Math.PI * 2);
        ctx.fill();
        // Logs
        ctx.strokeStyle = '#5c381a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy + 7);
        ctx.lineTo(cx + 10, cy + 2);
        ctx.moveTo(cx + 10, cy + 7);
        ctx.lineTo(cx - 10, cy + 2);
        ctx.stroke();
        // Flame
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(cx - 7, cy + 4);
        ctx.quadraticCurveTo(cx, cy - 16 - flick, cx + 7, cy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(cx - 3.5, cy + 3);
        ctx.quadraticCurveTo(cx, cy - 9 - flick * 0.5, cx + 3.5, cy + 3);
        ctx.closePath();
        ctx.fill();
      } else if (tile === 'portal') {
        const pulse = 0.55 + 0.35 * Math.sin(time * 4);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-time * 1.2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 1.5);
        ctx.stroke();
        ctx.restore();
      } else if (tile === 'chest_closed' || tile === 'chest_open') {
        const match = map.interactables.find(
          (i) => i.x === x && i.y === y && (i.kind === 'chest' || i.kind === 'herb')
        );
        const isOpened = match ? openedChests.has(match.id) : tile === 'chest_open';
        ctx.fillStyle = isOpened ? '#78716c' : '#92400e';
        drawRoundedRect(ctx, px + 8, py + 12, 24, 18, 3);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
        if (!isOpened) {
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(cx - 3, py + 19, 6, 5);
          const sparkle = 0.5 + 0.5 * Math.sin(time * 5 + x * 2);
          ctx.globalAlpha = sparkle;
          ctx.beginPath();
          ctx.arc(px + 28, py + 10, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      } else if (tile === 'herb_glow') {
        const match = map.interactables.find(
          (i) => i.x === x && i.y === y && i.kind === 'herb'
        );
        if (!match || !openedChests.has(match.id)) {
          const bob = Math.sin(time * 3.5 + x) * 2.5;
          const aura = ctx.createRadialGradient(cx, cy + bob, 2, cx, cy + bob, 18);
          aura.addColorStop(0, 'rgba(74, 222, 128, 0.5)');
          aura.addColorStop(1, 'rgba(74, 222, 128, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(cx, cy + bob, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.ellipse(cx - 5, cy + 2 + bob, 6, 3, -0.5, 0, Math.PI * 2);
          ctx.ellipse(cx + 5, cy + 2 + bob, 6, 3, 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(cx, cy - 3 + bob, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (tile === 'wall') {
        if (isPaintedBackdrop) continue;
        const south = getTileSafe(map, x, y + 1);
        const west = getTileSafe(map, x - 1, y);
        const east = getTileSafe(map, x + 1, y);
        if (
          south !== 'wall' &&
          !isRoof(south) &&
          (west === 'stone' || east === 'stone' || west === 'ruin_floor' || east === 'ruin_floor')
        ) {
          const lx = west === 'stone' || west === 'ruin_floor' ? px + 7 : px + S - 7;
          const glow = 0.24 + 0.08 * Math.sin(time * 3.4 + x);
          const lg = ctx.createRadialGradient(lx, py + 16, 1, lx, py + 16, 22);
          lg.addColorStop(0, `rgba(251, 146, 60, ${glow})`);
          lg.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(lx, py + 16, 22, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // On painted 2.5D backdrops, draw subtle glowing marker halos on interactive mats/signs/monoliths
  if (isPaintedBackdrop) {
    ctx.save();
    for (const obj of map.interactables) {
      if (obj.kind !== 'meditate' && obj.kind !== 'monolith' && obj.kind !== 'sign' && obj.kind !== 'ice_fire_spring') {
        continue;
      }
      const ox = obj.x * S + S / 2;
      const oy = obj.y * S + S / 2;
      if (ox < camX - 40 || ox > camX + viewW + 40 || oy < camY - 40 || oy > camY + viewH + 40) continue;
      const pulse = 0.4 + 0.25 * Math.sin(time * 3 + obj.x);
      const col =
        obj.kind === 'meditate'
          ? `rgba(250, 204, 21, ${pulse})`
          : obj.kind === 'ice_fire_spring'
            ? `rgba(56, 189, 248, ${pulse})`
            : `rgba(167, 243, 208, ${pulse})`;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ox, oy + 6, 15, 7.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp floating destination signpills for portal clusters
  const labeledTargets = new Set<string>();
  ctx.save();
  ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  for (const p of map.portals) {
    if (labeledTargets.has(p.targetMap)) continue;
    labeledTargets.add(p.targetMap);
    const sx = p.x * S + S / 2;
    const sy = p.y * S + (p.y === 0 ? 48 : p.y >= map.height - 1 ? -14 : -14);
    const clampedX = Math.max(46, Math.min(map.width * S - 46, sx));
    const bob = Math.sin(time * 2.8 + p.x) * 2;
    const shortLabel = p.label.replace(/^前往|^深入|^退回|^返回|^西返|^东返|^南下前往|^北上返回|^西行前往|^东出前往|^渡海赴/, '→ ');
    const tw = ctx.measureText(shortLabel).width + 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    drawRoundedRect(ctx, clampedX - tw / 2, sy - 11 + bob, tw, 18, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(shortLabel, clampedX, sy + 2 + bob);
  }
  ctx.restore();
}

export function renderMapAtmosphereOverlay(
  ctx: CanvasRenderingContext2D,
  mapId: MapId,
  viewW: number,
  viewH: number,
  time: number
): void {
  const pal = BIOME_PALETTES[mapId] ?? BIOME_PALETTES.village;
  ctx.save();

  // Soft drifting cloud shadows sweeping diagonally across the world
  ctx.fillStyle = pal.cloudTint;
  for (let i = 0; i < 3; i++) {
    const cx = ((time * (14 + i * 5) + i * 320) % (viewW + 380)) - 190;
    const cy = 90 + i * 155 + Math.sin(time * 0.25 + i) * 24;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 175 + i * 24, 68 + i * 10, -0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle painterly edge vignette framing the scroll
  const vg = ctx.createRadialGradient(
    viewW / 2,
    viewH / 2,
    Math.min(viewW, viewH) * 0.36,
    viewW / 2,
    viewH / 2,
    Math.max(viewW, viewH) * 0.72
  );
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(10, 16, 26, ${pal.vignetteAlpha})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.restore();
}
