import { TileType } from '../types';

export const TILE_PX = 40;
const tileCache = new Map<string, HTMLCanvasElement>();

function makeTile(draw: (ctx: CanvasRenderingContext2D, S: number) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = TILE_PX;
  c.height = TILE_PX;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  draw(ctx, TILE_PX);
  return c;
}

function drawRoofTile(
  ctx: CanvasRenderingContext2D,
  S: number,
  topCol: string,
  midCol: string,
  darkCol: string,
  eaveCol: string
): void {
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, darkCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, topCol);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Curved Chinese glazed tile ribs
  for (let x = 4; x < S; x += 8) {
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, S - 5);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x + 2, 1);
    ctx.lineTo(x + 2, S - 6);
    ctx.stroke();
  }

  // Horizontal tile tiers
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.2;
  for (const y of [11, 22, 33]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= S; x += 8) {
      ctx.quadraticCurveTo(x + 4, y + 2.5, x + 8, y);
    }
    ctx.stroke();
  }

  // Ornate eave trim at bottom edge
  const eg = ctx.createLinearGradient(0, S - 6, 0, S);
  eg.addColorStop(0, eaveCol);
  eg.addColorStop(1, darkCol);
  ctx.fillStyle = eg;
  ctx.fillRect(0, S - 6, S, 6);

  // Small decorative circular eaves caps (瓦当)
  ctx.fillStyle = '#fef3c7';
  for (let x = 4; x < S; x += 8) {
    ctx.beginPath();
    ctx.arc(x, S - 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function buildTiles(): void {
  if (tileCache.size > 0) return;

  // Lush jade Xianxia grass
  tileCache.set(
    'grass',
    makeTile((ctx, S) => {
      const g = ctx.createLinearGradient(0, 0, S, S);
      g.addColorStop(0, '#5a9e5c');
      g.addColorStop(0.5, '#4c8e51');
      g.addColorStop(1, '#3f7e46');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);

      // Soft painterly patches
      ctx.fillStyle = 'rgba(134, 214, 120, 0.22)';
      ctx.beginPath();
      ctx.ellipse(12, 13, 8, 5, 0.3, 0, Math.PI * 2);
      ctx.ellipse(30, 29, 7, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Delicate grass tufts
      ctx.strokeStyle = '#73be6d';
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      const tufts = [
        [9, 14],
        [27, 10],
        [17, 31],
        [33, 25],
      ];
      for (const [tx, ty] of tufts) {
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx - 2, ty - 4, tx - 3, ty - 5);
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + 2, ty - 4, tx + 3, ty - 5);
        ctx.stroke();
      }
    })
  );

  // Flower grass
  tileCache.set(
    'flower',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      const blossoms = [
        { x: 10, y: 12, pet: '#fbcfe8', cor: '#f59e0b' },
        { x: 28, y: 27, pet: '#fef08a', cor: '#f97316' },
        { x: 16, y: 29, pet: '#bae6fd', cor: '#facc15' },
        { x: 30, y: 11, pet: '#f9a8d4', cor: '#fde047' },
      ];
      for (const b of blossoms) {
        ctx.fillStyle = b.pet;
        for (let a = 0; a < 5; a++) {
          const ang = (Math.PI * 2 * a) / 5;
          ctx.beginPath();
          ctx.arc(b.x + Math.cos(ang) * 2.4, b.y + Math.sin(ang) * 2.4, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = b.cor;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );

  // Deep grass (forest encounter tall grass)
  tileCache.set(
    'deep_grass',
    makeTile((ctx, S) => {
      const g = ctx.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0, '#2e6a45');
      g.addColorStop(1, '#1e4e33');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);

      for (let row = 0; row < 3; row++) {
        const by = 12 + row * 12;
        for (let bx = 5 + (row % 2) * 4; bx < S - 2; bx += 9) {
          ctx.fillStyle = '#153a24';
          ctx.beginPath();
          ctx.moveTo(bx - 3, by + 3);
          ctx.quadraticCurveTo(bx - 1, by - 7, bx, by - 9);
          ctx.quadraticCurveTo(bx + 2, by - 5, bx + 4, by + 3);
          ctx.fill();

          ctx.fillStyle = '#44945f';
          ctx.beginPath();
          ctx.moveTo(bx - 1.5, by + 2);
          ctx.quadraticCurveTo(bx, by - 6, bx + 1.5, by - 8);
          ctx.quadraticCurveTo(bx + 3, by - 4, bx + 3, by + 2);
          ctx.fill();
        }
      }
    })
  );

  // Warm Xianxia dirt path
  tileCache.set(
    'path',
    makeTile((ctx, S) => {
      const g = ctx.createLinearGradient(0, 0, S, S);
      g.addColorStop(0, '#cfb082');
      g.addColorStop(0.5, '#c29f6d');
      g.addColorStop(1, '#b38d5b');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);

      ctx.fillStyle = 'rgba(255, 244, 214, 0.25)';
      ctx.beginPath();
      ctx.ellipse(14, 15, 9, 5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(29, 30, 8, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Smooth pebbles
      const pebbles = [
        [9, 10, 2.2],
        [28, 13, 1.8],
        [16, 28, 2.4],
        [32, 32, 1.6],
      ];
      for (const [px, py, r] of pebbles) {
        ctx.fillStyle = '#9c7849';
        ctx.beginPath();
        ctx.ellipse(px, py, r * 1.3, r * 0.9, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );

  // Carved courtyard stone plaza
  tileCache.set(
    'stone',
    makeTile((ctx, S) => {
      const g = ctx.createLinearGradient(0, 0, S, S);
      g.addColorStop(0, '#b5bfd0');
      g.addColorStop(1, '#8c99ad');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);

      const blocks = [
        [2, 2, 17, 17],
        [21, 2, 17, 17],
        [2, 21, 17, 17],
        [21, 21, 17, 17],
      ];
      for (const [bx, by, bw, bh] of blocks) {
        const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
        bg.addColorStop(0, '#cbd5e1');
        bg.addColorStop(1, '#94a3b8');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 3);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + 2, by + 1.5);
        ctx.lineTo(bx + bw - 2, by + 1.5);
        ctx.stroke();
      }
    })
  );

  // Ancient ruin floor
  tileCache.set(
    'ruin_floor',
    makeTile((ctx, S) => {
      const g = ctx.createLinearGradient(0, 0, S, S);
      g.addColorStop(0, '#4f5775');
      g.addColorStop(1, '#363c54');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);

      ctx.strokeStyle = '#25293b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(2, 2, 17, 17);
      ctx.strokeRect(21, 21, 17, 17);
      ctx.strokeRect(21, 2, 17, 17);
      ctx.strokeRect(2, 21, 17, 17);

      // Subtle spirit rune dot
      ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.beginPath();
      ctx.arc(10.5, 10.5, 2, 0, Math.PI * 2);
      ctx.arc(29.5, 29.5, 2, 0, Math.PI * 2);
      ctx.fill();
    })
  );

  // Ruin pillar
  tileCache.set(
    'ruin_pillar',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('ruin_floor')!, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(20, 35, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      const pg = ctx.createLinearGradient(10, 4, 30, 35);
      pg.addColorStop(0, '#94a3b8');
      pg.addColorStop(0.5, '#64748b');
      pg.addColorStop(1, '#334155');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(10, 5, 20, 30, 4);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Carved rune glow
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 12);
      ctx.lineTo(20, 26);
      ctx.moveTo(15, 19);
      ctx.lineTo(25, 19);
      ctx.stroke();
    })
  );

  // Classical whitewashed wall with dark mahogany beams
  tileCache.set(
    'wall',
    makeTile((ctx, S) => {
      const wg = ctx.createLinearGradient(0, 0, 0, S);
      wg.addColorStop(0, '#f3ebd8');
      wg.addColorStop(1, '#dfd2b5');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, S, S);

      // Timber frame
      ctx.fillStyle = '#6d442b';
      ctx.fillRect(0, 0, S, 4);
      ctx.fillRect(0, S - 4, S, 4);
      ctx.fillRect(0, 0, 4, S);
      ctx.fillRect(S - 4, 0, 4, S);

      // Lattice window motif
      ctx.strokeStyle = '#8b5a3c';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(10, 10, 20, 20);
      ctx.beginPath();
      ctx.moveTo(20, 10);
      ctx.lineTo(20, 30);
      ctx.moveTo(10, 20);
      ctx.lineTo(30, 20);
      ctx.stroke();
    })
  );

  tileCache.set(
    'roof_red',
    makeTile((ctx, S) => drawRoofTile(ctx, S, '#e04f3e', '#b83227', '#7f1d1d', '#f59e0b'))
  );

  tileCache.set(
    'roof_blue',
    makeTile((ctx, S) => drawRoofTile(ctx, S, '#3b73d8', '#1e4ea8', '#172554', '#facc15'))
  );

  tileCache.set(
    'roof_gold',
    makeTile((ctx, S) => drawRoofTile(ctx, S, '#fbbf24', '#d97706', '#78350f', '#fef08a'))
  );

  // Lush hand-painted Xianxia Tree
  tileCache.set(
    'tree',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      // Soft canopy ground shadow
      ctx.fillStyle = 'rgba(15, 38, 22, 0.34)';
      ctx.beginPath();
      ctx.ellipse(20, 34, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      const tg = ctx.createLinearGradient(15, 22, 25, 35);
      tg.addColorStop(0, '#8c5835');
      tg.addColorStop(1, '#4f2f1a');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(16, 35);
      ctx.quadraticCurveTo(17, 26, 17, 21);
      ctx.lineTo(23, 21);
      ctx.quadraticCurveTo(23, 26, 25, 35);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#331d0f';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Sculpted layered foliage puffs
      const puffs = [
        { x: 13, y: 18, r: 9.5, c1: '#3ea357', c2: '#1a5a32' },
        { x: 27, y: 18, r: 9.5, c1: '#3ea357', c2: '#1a5a32' },
        { x: 20, y: 13, r: 12, c1: '#65ca6e', c2: '#22723f' },
      ];
      for (const p of puffs) {
        const fg = ctx.createRadialGradient(p.x - 3, p.y - 4, 2, p.x, p.y, p.r);
        fg.addColorStop(0, p.c1);
        fg.addColorStop(1, p.c2);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#144426';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    })
  );

  // Shimmering Water (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `water_${f}`,
      makeTile((ctx, S) => {
        const wg = ctx.createLinearGradient(0, 0, S, S);
        wg.addColorStop(0, '#2e8bc0');
        wg.addColorStop(1, '#1d5e96');
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, S, S);

        ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        const ox = f * 4;
        ctx.beginPath();
        ctx.moveTo(4 + ox, 11);
        ctx.quadraticCurveTo(12 + ox, 8, 20 + ox, 11);
        ctx.moveTo(14 - ox, 27);
        ctx.quadraticCurveTo(22 - ox, 24, 31 - ox, 27);
        ctx.stroke();
      })
    );
  }

  // Meditation cushion (金色流苏蒲团)
  tileCache.set(
    'mat',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(20, 24, 15, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      const mg = ctx.createRadialGradient(18, 19, 2, 20, 21, 14);
      mg.addColorStop(0, '#fde68a');
      mg.addColorStop(0.6, '#d97706');
      mg.addColorStop(1, '#78350f');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(20, 21, 14, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(20, 21, 8, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    })
  );

  // Awakening circle (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `awakening_circle_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('stone')!, 0, 0);
        const aura = ctx.createRadialGradient(20, 20, 2, 20, 20, 18);
        aura.addColorStop(0, f === 0 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(125, 211, 252, 0.85)');
        aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 40, 40);

        ctx.strokeStyle = f === 0 ? '#facc15' : '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(20, 20, 15, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = f === 0 ? '#38bdf8' : '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(20, 6);
        ctx.lineTo(32, 27);
        ctx.lineTo(8, 27);
        ctx.closePath();
        ctx.stroke();
      })
    );
  }

  // Campfire (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `campfire_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('path')!, 0, 0);
        // Logs
        ctx.fillStyle = '#5c3a21';
        ctx.beginPath();
        ctx.roundRect(8, 27, 24, 6, 3);
        ctx.fill();
        ctx.fillStyle = '#7c4e2d';
        ctx.beginPath();
        ctx.roundRect(12, 24, 16, 6, 3);
        ctx.fill();

        // Warm glow & flame
        const fg = ctx.createRadialGradient(20, 22, 1, 20, 20, 14);
        fg.addColorStop(0, '#fef08a');
        fg.addColorStop(0.45, '#f97316');
        fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(4, 4, 32, 32);

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(13, 27);
        ctx.quadraticCurveTo(14, 12 - f * 2, 20, 9 - f * 2);
        ctx.quadraticCurveTo(26, 13 - f * 2, 27, 27);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(16, 26);
        ctx.quadraticCurveTo(18, 16 + f, 20, 14 - f);
        ctx.quadraticCurveTo(22, 17 + f, 24, 26);
        ctx.closePath();
        ctx.fill();
      })
    );
  }

  // Wooden Signpost
  tileCache.set(
    'sign',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('stone')!, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(20, 35, 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6b3e1b';
      ctx.fillRect(17, 21, 6, 14);
      const sg = ctx.createLinearGradient(7, 7, 33, 23);
      sg.addColorStop(0, '#d97706');
      sg.addColorStop(1, '#92400e');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.roundRect(7, 8, 26, 15, 4);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(12, 13);
      ctx.lineTo(28, 13);
      ctx.moveTo(12, 18);
      ctx.lineTo(23, 18);
      ctx.stroke();
    })
  );

  // Portal (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `portal_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('path')!, 0, 0);
        const pg = ctx.createRadialGradient(20, 20, 2, 20, 20, 17);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.35, f === 0 ? '#7dd3fc' : '#e879f9');
        pg.addColorStop(0.75, f === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(168, 85, 247, 0.55)');
        pg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = pg;
        ctx.fillRect(0, 0, 40, 40);

        ctx.strokeStyle = f === 0 ? '#fef08a' : '#bae6fd';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(20, 20, 13, 10, f * 0.5, 0, Math.PI * 2);
        ctx.stroke();
      })
    );
  }

  // Ornate Chest (Closed)
  tileCache.set(
    'chest_closed',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(20, 33, 13, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const cg = ctx.createLinearGradient(8, 12, 32, 32);
      cg.addColorStop(0, '#d97706');
      cg.addColorStop(1, '#78350f');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.roundRect(8, 12, 24, 20, 4);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Gold trim & clasp
      ctx.fillStyle = '#facc15';
      ctx.fillRect(8, 20, 24, 3);
      ctx.fillRect(12, 12, 3, 20);
      ctx.fillRect(25, 12, 3, 20);
      ctx.beginPath();
      ctx.roundRect(17, 18, 6, 7, 2);
      ctx.fill();
    })
  );

  // Chest Open
  tileCache.set(
    'chest_open',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('grass')!, 0, 0);
      ctx.fillStyle = '#5c2d0c';
      ctx.beginPath();
      ctx.roundRect(8, 8, 24, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(10, 17, 20, 6);
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.roundRect(8, 21, 24, 11, 3);
      ctx.fill();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(12, 8, 3, 24);
      ctx.fillRect(25, 8, 3, 24);
    })
  );

  // Glowing Spirit Herb (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `herb_glow_${f}`,
      makeTile((ctx) => {
        ctx.drawImage(tileCache.get('grass')!, 0, 0);
        const aura = ctx.createRadialGradient(20, 18, 2, 20, 18, 16);
        aura.addColorStop(0, f === 0 ? 'rgba(250, 204, 21, 0.7)' : 'rgba(251, 113, 133, 0.7)');
        aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(2, 2, 36, 36);

        // Jade leaves
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(14, 26, 6, 3, -0.4, 0, Math.PI * 2);
        ctx.ellipse(26, 26, 6, 3, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(18.5, 19, 3, 11);

        // Blossom crown
        ctx.fillStyle = f === 0 ? '#facc15' : '#fb7185';
        for (let a = 0; a < 6; a++) {
          const ang = (Math.PI * 2 * a) / 6 + f * 0.25;
          ctx.beginPath();
          ctx.arc(20 + Math.cos(ang) * 5, 16 + Math.sin(ang) * 4, 3.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(20, 16, 3.2, 0, Math.PI * 2);
        ctx.fill();
      })
    );
  }

  // Carved Red-Timber Bridge
  tileCache.set(
    'bridge',
    makeTile((ctx, S) => {
      ctx.drawImage(tileCache.get('water_0')!, 0, 0);
      const bg = ctx.createLinearGradient(0, 4, 0, S - 4);
      bg.addColorStop(0, '#9a582b');
      bg.addColorStop(0.5, '#b86f39');
      bg.addColorStop(1, '#7c4119');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 4, S, S - 8);

      ctx.strokeStyle = '#5c2d0c';
      ctx.lineWidth = 1.4;
      for (let x = 6; x < S; x += 7) {
        ctx.beginPath();
        ctx.moveTo(x, 5);
        ctx.lineTo(x, S - 5);
        ctx.stroke();
      }
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 3, S, 3);
      ctx.fillRect(0, S - 6, S, 3);
    })
  );

  // Warm Golden Sand
  tileCache.set(
    'sand',
    makeTile((ctx, S) => {
      const sg = ctx.createLinearGradient(0, 0, S, S);
      sg.addColorStop(0, '#f3d8a3');
      sg.addColorStop(1, '#dfb977');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = 'rgba(180, 130, 60, 0.25)';
      ctx.beginPath();
      ctx.arc(10, 13, 2, 0, Math.PI * 2);
      ctx.arc(29, 28, 2.2, 0, Math.PI * 2);
      ctx.fill();
    })
  );

  // Immortal Monolith
  tileCache.set(
    'monolith',
    makeTile((ctx) => {
      ctx.drawImage(tileCache.get('stone')!, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(20, 35, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      const mg = ctx.createLinearGradient(11, 4, 29, 34);
      mg.addColorStop(0, '#475569');
      mg.addColorStop(1, '#1e293b');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(12, 34);
      ctx.lineTo(13, 8);
      ctx.quadraticCurveTo(20, 3, 27, 8);
      ctx.lineTo(28, 34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 11);
      ctx.lineTo(20, 26);
      ctx.moveTo(16, 16);
      ctx.lineTo(24, 16);
      ctx.stroke();
    })
  );

  // Ice Spring & Fire Spring (2 frames)
  for (let f = 0; f < 2; f++) {
    tileCache.set(
      `ice_spring_${f}`,
      makeTile((ctx, S) => {
        const g = ctx.createRadialGradient(20, 20, 4, 20, 20, 28);
        g.addColorStop(0, '#7dd3fc');
        g.addColorStop(1, '#0369a1');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(20, 16 + f * 3, 11, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      })
    );
    tileCache.set(
      `fire_spring_${f}`,
      makeTile((ctx, S) => {
        const g = ctx.createRadialGradient(20, 20, 4, 20, 20, 28);
        g.addColorStop(0, '#fb923c');
        g.addColorStop(1, '#991b1b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(20, 20 - f * 3, 11, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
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
