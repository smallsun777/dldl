import { TileType } from '../types';
import { createOffscreenCanvas } from './pixelArt';

const tileCache = new Map<string, HTMLCanvasElement>();

function makeTile(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = createOffscreenCanvas(16, 16);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  return c;
}

function buildTiles(): void {
  if (tileCache.size > 0) return;

  // Grass
  tileCache.set(
    'grass',
    makeTile((ctx) => {
      ctx.fillStyle = '#387544';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#438850';
      ctx.fillRect(2, 3, 2, 1);
      ctx.fillRect(10, 6, 2, 1);
      ctx.fillRect(5, 12, 2, 1);
      ctx.fillStyle = '#2d6238';
      ctx.fillRect(12, 2, 1, 2);
      ctx.fillRect(4, 8, 1, 2);
      ctx.fillRect(13, 13, 2, 1);
    })
  );

  // Flower grass
  tileCache.set(
    'flower',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      // Small yellow & pink blossoms
      ctx.fillStyle = '#facc15';
      ctx.fillRect(3, 4, 2, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(3, 4, 1, 1);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(11, 10, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(11, 10, 1, 1);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(6, 12, 2, 1);
    })
  );

  // Deep grass (forest encounter zone)
  tileCache.set(
    'deep_grass',
    makeTile((ctx) => {
      ctx.fillStyle = '#245232';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#1b4027';
      for (let x = 1; x < 15; x += 3) {
        ctx.fillRect(x, 3, 2, 4);
        ctx.fillRect(x + 1, 10, 2, 4);
      }
      ctx.fillStyle = '#2f6b41';
      for (let x = 2; x < 15; x += 4) {
        ctx.fillRect(x, 2, 1, 3);
        ctx.fillRect(x - 1, 9, 1, 3);
      }
    })
  );

  // Dirt path
  tileCache.set(
    'path',
    makeTile((ctx) => {
      ctx.fillStyle = '#a88459';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#bd9769';
      ctx.fillRect(1, 2, 4, 2);
      ctx.fillRect(9, 10, 4, 2);
      ctx.fillStyle = '#8b6a44';
      ctx.fillRect(5, 7, 2, 1);
      ctx.fillRect(12, 4, 2, 1);
      ctx.fillRect(3, 13, 2, 1);
    })
  );

  // Stone plaza floor
  tileCache.set(
    'stone',
    makeTile((ctx) => {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#78889e';
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillRect(9, 1, 6, 6);
      ctx.fillRect(1, 9, 6, 6);
      ctx.fillRect(9, 9, 6, 6);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(7, 0, 1, 16);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(15, 0, 1, 16);
    })
  );

  // Ruin floor
  tileCache.set(
    'ruin_floor',
    makeTile((ctx) => {
      ctx.fillStyle = '#3b3f54';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#4c526d';
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillRect(9, 9, 6, 6);
      ctx.fillStyle = '#2d3142';
      ctx.fillRect(0, 8, 16, 1);
      ctx.fillRect(8, 0, 1, 16);
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(3, 3, 1, 1);
      ctx.fillRect(11, 11, 1, 1);
    })
  );

  // Ruin pillar
  tileCache.set(
    'ruin_pillar',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('ruin_floor')!, 0, 0);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(3, 1, 10, 14);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(4, 2, 8, 12);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(4, 2, 8, 2);
      ctx.fillRect(5, 4, 2, 9);
      ctx.fillStyle = '#818cf8';
      ctx.fillRect(7, 6, 2, 4);
    })
  );

  // Wall
  tileCache.set(
    'wall',
    makeTile((ctx) => {
      ctx.fillStyle = '#d6c7b2';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#7c5338';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      ctx.fillStyle = '#bfa98d';
      ctx.fillRect(3, 5, 10, 1);
      ctx.fillRect(3, 10, 10, 1);
    })
  );

  // Roof red
  tileCache.set(
    'roof_red',
    makeTile((ctx) => {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 2, 16, 3);
      ctx.fillRect(0, 8, 16, 3);
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(0, 14, 16, 2);
      for (let x = 2; x < 16; x += 4) {
        ctx.fillRect(x, 0, 1, 16);
      }
    })
  );

  // Roof blue (Wuhun Hall)
  tileCache.set(
    'roof_blue',
    makeTile((ctx) => {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(0, 2, 16, 3);
      ctx.fillRect(0, 8, 16, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, 14, 16, 2);
      for (let x = 2; x < 16; x += 4) {
        ctx.fillStyle = '#172554';
        ctx.fillRect(x, 0, 1, 14);
      }
    })
  );

  // Tree
  tileCache.set(
    'tree',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      // Trunk
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(6, 10, 4, 6);
      ctx.fillStyle = '#7c4e2d';
      ctx.fillRect(7, 10, 1, 6);
      // Canopy
      ctx.fillStyle = '#14532d';
      ctx.fillRect(2, 2, 12, 9);
      ctx.fillRect(4, 1, 8, 11);
      ctx.fillStyle = '#166534';
      ctx.fillRect(3, 3, 10, 7);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(4, 3, 5, 3);
      ctx.fillRect(8, 5, 3, 2);
    })
  );

  // Water (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `water_${f}`,
      makeTile((ctx) => {
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(f * 2 + 1, 3, 5, 2);
        ctx.fillRect((1 - f) * 2 + 7, 10, 6, 2);
        ctx.fillStyle = '#93c5fd';
        ctx.fillRect(f * 2 + 2, 3, 2, 1);
        ctx.fillRect((1 - f) * 2 + 9, 10, 2, 1);
      })
    );
  }

  // Meditation mat
  tileCache.set(
    'mat',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(2, 3, 12, 10);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(3, 4, 10, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(5, 6, 6, 4);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  // Awakening circle (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `awakening_circle_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('stone')!, 0, 0);
        ctx.fillStyle = f === 0 ? '#facc15' : '#fef08a';
        ctx.fillRect(4, 1, 8, 1);
        ctx.fillRect(4, 14, 8, 1);
        ctx.fillRect(1, 4, 1, 8);
        ctx.fillRect(14, 4, 1, 8);
        ctx.fillRect(3, 3, 10, 1);
        ctx.fillRect(3, 12, 10, 1);
        ctx.fillStyle = f === 0 ? '#38bdf8' : '#7dd3fc';
        ctx.fillRect(6, 6, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(7, 7, 2, 2);
      })
    );
  }

  // Campfire (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `campfire_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('path')!, 0, 0);
        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(3, 11, 10, 2);
        ctx.fillRect(5, 10, 6, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(5, 6 + f, 6, 5);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(6, 4 + f, 4, 6);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(7, 6 - f, 2, 4);
      })
    );
  }

  // Signpost
  tileCache.set(
    'sign',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('stone')!, 0, 0);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(7, 9, 2, 6);
      ctx.fillRect(3, 3, 10, 7);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(4, 4, 8, 5);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(5, 5, 6, 1);
      ctx.fillRect(5, 7, 4, 1);
    })
  );

  // Portal (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `portal_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('path')!, 0, 0);
        ctx.fillStyle = f === 0 ? '#a855f7' : '#38bdf8';
        ctx.fillRect(3, 3, 10, 10);
        ctx.fillStyle = f === 0 ? '#fde047' : '#e0f2fe';
        ctx.fillRect(5, 5, 6, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(7, 7, 2, 2);
      })
    );
  }

  // Treasure chest (closed)
  tileCache.set(
    'chest_closed',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(2, 4, 12, 10);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(3, 5, 10, 8);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(3, 5, 10, 3);
      // Gold trim & clasp
      ctx.fillStyle = '#facc15';
      ctx.fillRect(2, 8, 12, 1);
      ctx.fillRect(4, 4, 1, 10);
      ctx.fillRect(11, 4, 1, 10);
      ctx.fillRect(7, 7, 2, 3);
    })
  );

  // Treasure chest (open)
  tileCache.set(
    'chest_open',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(2, 2, 12, 4);
      ctx.fillRect(2, 7, 12, 7);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(3, 3, 10, 2);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(3, 7, 10, 3);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(3, 10, 10, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(4, 2, 1, 12);
      ctx.fillRect(11, 2, 1, 12);
    })
  );

  // Glowing spirit herb (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `herb_glow_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('grass')!, 0, 0);
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(7, 9, 2, 5);
        ctx.fillRect(4, 10, 3, 2);
        ctx.fillRect(9, 10, 3, 2);
        ctx.fillStyle = f === 0 ? '#facc15' : '#fb7185';
        ctx.fillRect(5, 5, 6, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(6, 4, 4, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(f === 0 ? 3 : 11, 3, 2, 2);
      })
    );
  }

  // Wooden bridge
  tileCache.set(
    'bridge',
    makeTile((ctx) => {
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 1, 16, 14);
      ctx.fillStyle = '#b45309';
      for (let x = 1; x < 16; x += 3) {
        ctx.fillRect(x, 2, 2, 12);
      }
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0, 1, 16, 1);
      ctx.fillRect(0, 14, 16, 1);
    })
  );

  // Sand
  tileCache.set(
    'sand',
    makeTile((ctx) => {
      ctx.fillStyle = '#e7c98f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#d4b170';
      ctx.fillRect(3, 4, 2, 1);
      ctx.fillRect(10, 11, 2, 1);
    })
  );

  // Gold roof (Shrek / Forge / Palace)
  tileCache.set(
    'roof_gold',
    makeTile((ctx) => {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 2, 16, 3);
      ctx.fillRect(0, 8, 16, 3);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0, 14, 16, 2);
      for (let x = 2; x < 16; x += 4) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x, 0, 1, 14);
      }
    })
  );

  // Monolith
  tileCache.set(
    'monolith',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('stone')!, 0, 0);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(4, 1, 8, 14);
      ctx.fillStyle = '#334155';
      ctx.fillRect(5, 2, 6, 12);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(7, 4, 2, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(6, 11, 4, 2);
    })
  );

  // Ice Spring (2 frames) & Fire Spring (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `ice_spring_${f}`,
      makeTile((ctx) => {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(f * 2 + 2, 4, 6, 2);
        ctx.fillRect((1 - f) * 2 + 6, 11, 6, 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(f * 3 + 4, 4, 2, 1);
      })
    );
    tileCache.set(
      `fire_spring_${f}`,
      makeTile((ctx) => {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(f * 2 + 2, 4, 6, 2);
        ctx.fillRect((1 - f) * 2 + 6, 11, 6, 2);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(f * 3 + 4, 4, 2, 1);
      })
    );
  }
}

export function getTileCanvas(tile: TileType, frame: number): HTMLCanvasElement {
  buildTiles();
  const f = Math.abs(Math.floor(frame)) % 2;
  if (tile === 'water') return tileCache.get(`water_${f}`) ?? tileCache.get('grass')!;
  if (tile === 'awakening_circle') return tileCache.get(`awakening_circle_${f}`) ?? tileCache.get('stone')!;
  if (tile === 'campfire') return tileCache.get(`campfire_${f}`) ?? tileCache.get('path')!;
  if (tile === 'portal') return tileCache.get(`portal_${f}`) ?? tileCache.get('path')!;
  if (tile === 'herb_glow') return tileCache.get(`herb_glow_${f}`) ?? tileCache.get('grass')!;
  if (tile === 'ice_spring') return tileCache.get(`ice_spring_${f}`) ?? tileCache.get('water_0')!;
  if (tile === 'fire_spring') return tileCache.get(`fire_spring_${f}`) ?? tileCache.get('water_0')!;
  return tileCache.get(tile) ?? tileCache.get('grass')!;
}
