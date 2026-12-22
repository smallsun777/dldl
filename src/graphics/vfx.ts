import { BattleCutIn, BattleVfxAnim } from '../systems/battle';

export interface VfxPoint {
  x: number;
  y: number;
}

const RING_CN_NUM = [
  '',
  '第一魂技',
  '第二魂技',
  '第三魂技',
  '第四魂技',
  '第五魂技',
  '第六魂技',
  '第七魂技',
  '第八魂技',
  '第九魂技',
];

export function getRingSkillPrefix(ringIndex?: number): string {
  if (!ringIndex || ringIndex < 1 || ringIndex > 9) return '魂环技';
  return RING_CN_NUM[ringIndex];
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

/**
 * Renders 9 bespoke Douluo-style animated skill VFX in 800x600 battle space.
 */
export function renderBattleVfxAnim(
  ctx: CanvasRenderingContext2D,
  anim: BattleVfxAnim,
  playerPos: VfxPoint,
  enemyPos: VfxPoint,
  aoeTargets?: VfxPoint[]
): void {
  const t = Math.max(0, Math.min(1, anim.elapsed / Math.max(0.01, anim.duration)));
  const fade = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
  const burstScale = anim.isBurst ? 1.32 : 1.0;

  const targetList: VfxPoint[] =
    anim.target === 'enemy' && anim.isAoe && aoeTargets && aoeTargets.length > 0
      ? aoeTargets
      : [anim.target === 'enemy' ? enemyPos : playerPos];

  // Subtle glowing caster energy ring when releasing offensive/burst skill
  if (anim.target === 'enemy' && t < 0.45) {
    const ct = t / 0.45;
    ctx.save();
    ctx.strokeStyle = anim.color;
    ctx.globalAlpha = (1 - ct) * 0.55;
    ctx.lineWidth = anim.isBurst ? 3.5 : 2.2;
    ctx.beginPath();
    ctx.ellipse(playerPos.x, playerPos.y + 40, 26 + ct * 56, 10 + ct * 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (let tgtIdx = 0; tgtIdx < targetList.length; tgtIdx++) {
    const pos = targetList[tgtIdx];
    const origin = anim.target === 'enemy' ? playerPos : enemyPos;
    const perScale = burstScale * (targetList.length > 1 ? 0.86 : 1.0);
    ctx.save();
    ctx.globalAlpha = fade;

    switch (anim.vfxType) {
      case 'slash': {
        // 5 layered crescent sword-arcs + central star flash + metallic sparks
        const slashes = [
          { ang: -0.62, delay: 0, ox: -16, oy: -26 },
          { ang: 0.48, delay: 0.1, ox: 12, oy: 6 },
          { ang: -0.18, delay: 0.2, ox: 0, oy: -10 },
          { ang: 0.92, delay: 0.28, ox: -8, oy: 12 },
          { ang: -1.02, delay: 0.34, ox: 8, oy: -14 },
        ];
        for (const s of slashes) {
          const lt = (t - s.delay) / 0.58;
          if (lt <= 0 || lt >= 1) continue;
          const p = easeOutCubic(lt);
          const span = (130 + p * 98) * perScale;
          const thick = (1 - lt * 0.65) * 14 * perScale;
          ctx.save();
          ctx.translate(pos.x + s.ox, pos.y + s.oy);
          ctx.rotate(s.ang);
          ctx.globalAlpha = (1 - lt) * fade;
          ctx.shadowColor = anim.isBurst ? '#f59e0b' : anim.color;
          ctx.shadowBlur = 18;
          ctx.fillStyle = anim.isBurst ? '#fde047' : anim.color;
          ctx.beginPath();
          ctx.moveTo(-span * 0.5, 0);
          ctx.quadraticCurveTo(0, -thick - 16 * p, span * 0.5, 8 * p);
          ctx.quadraticCurveTo(0, thick * 0.2 - 12 * p, -span * 0.5, 0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1.2, 2.6 * (1 - lt));
          ctx.beginPath();
          ctx.moveTo(-span * 0.45, 0);
          ctx.quadraticCurveTo(0, -thick * 0.6 - 14 * p, span * 0.45, 6 * p);
          ctx.stroke();
          ctx.restore();
        }
        // Central cross-star glint
        if (t > 0.1 && t < 0.58) {
          const sr = (18 + Math.sin(((t - 0.1) / 0.48) * Math.PI) * 32) * perScale;
          ctx.strokeStyle = '#ffffff';
          ctx.shadowColor = anim.color;
          ctx.shadowBlur = 14;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(pos.x - sr, pos.y);
          ctx.lineTo(pos.x + sr, pos.y);
          ctx.moveTo(pos.x, pos.y - sr);
          ctx.lineTo(pos.x, pos.y + sr);
          ctx.stroke();
        }
        // Expanding ground impact ring
        const rr = 20 + easeOutCubic(t) * 78 * perScale;
        ctx.strokeStyle = anim.color;
        ctx.globalAlpha = (1 - t) * fade * 0.7;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 62, rr, rr * 0.26, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'pierce': {
        // 5 diagonal streaking spirit lances + dual sonic impact rings
        const dx = pos.x - origin.x;
        const dy = pos.y - origin.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const px = -uy;
        const py = ux;
        const ang = Math.atan2(dy, dx);
        for (let i = 0; i < 5; i++) {
          const lt = Math.max(0, Math.min(1, (t - i * 0.05) / 0.68));
          if (lt <= 0) continue;
          const p = easeOutCubic(lt);
          const offset = (i - 2) * 14;
          const headX = origin.x + ux * (dist * p + 24) + px * offset;
          const headY = origin.y + uy * (dist * p + 24) + py * offset;
          const tailLen = (i === 2 ? 128 : 96) * perScale;
          ctx.save();
          ctx.strokeStyle = i === 2 ? '#ffffff' : anim.color;
          ctx.shadowColor = anim.color;
          ctx.shadowBlur = 14;
          ctx.lineWidth = (i === 2 ? 5.5 : 3.2) * perScale * (1 - lt * 0.45);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(headX - ux * tailLen, headY - uy * tailLen);
          ctx.lineTo(headX, headY);
          ctx.stroke();
          ctx.restore();
        }
        // Dual sonic rings at impact
        for (const delay of [0, 0.16]) {
          const rt = Math.max(0, (t - delay) / (1 - delay));
          if (rt <= 0) continue;
          const ringR = 18 + easeOutCubic(rt) * 76 * perScale;
          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate(ang);
          ctx.strokeStyle = delay === 0 ? '#e0f2fe' : anim.color;
          ctx.shadowColor = anim.color;
          ctx.shadowBlur = 12;
          ctx.lineWidth = 3.6 * (1 - rt);
          ctx.beginPath();
          ctx.ellipse(0, 0, ringR * 0.38, ringR, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'hammer': {
        // Giant warhammer + 4 crackling red-gold lightning bolts + double ground shockwave + fissures
        const impactT = Math.min(1, t / 0.4);
        const waveT = Math.max(0, (t - 0.3) / 0.7);
        const hammerY = pos.y - 185 * (1 - impactT * impactT) - 12;
        const hw = 46 * perScale;
        const hh = 28 * perScale;

        ctx.save();
        ctx.translate(pos.x, hammerY);
        ctx.rotate(-0.4 + impactT * 0.52);
        ctx.globalAlpha = fade * 0.9;
        ctx.shadowColor = anim.isBurst ? '#f59e0b' : '#ef4444';
        ctx.shadowBlur = 24;

        const shaftG = ctx.createLinearGradient(-5, 0, 5, 0);
        shaftG.addColorStop(0, '#78350f');
        shaftG.addColorStop(0.5, '#fde68a');
        shaftG.addColorStop(1, '#78350f');
        ctx.fillStyle = shaftG;
        ctx.fillRect(-4.5, -16, 9, 86);
        ctx.beginPath();
        ctx.arc(0, 74, 7, 0, Math.PI * 2);
        ctx.fill();

        const headG = ctx.createLinearGradient(-hw, -hh - 26, hw, hh - 26);
        if (anim.isBurst) {
          headG.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
          headG.addColorStop(0.45, 'rgba(245, 158, 11, 0.88)');
          headG.addColorStop(1, 'rgba(180, 83, 9, 0.92)');
        } else {
          headG.addColorStop(0, 'rgba(248, 113, 113, 0.92)');
          headG.addColorStop(0.5, 'rgba(185, 28, 28, 0.88)');
          headG.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
        }
        ctx.fillStyle = headG;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.82, -hh - 32);
        ctx.lineTo(hw * 0.82, -hh - 32);
        ctx.lineTo(hw, -hh * 0.45 - 32);
        ctx.lineTo(hw, hh * 0.45 - 32);
        ctx.lineTo(hw * 0.82, hh - 32);
        ctx.lineTo(-hw * 0.82, hh - 32);
        ctx.lineTo(-hw, hh * 0.45 - 32);
        ctx.lineTo(-hw, -hh * 0.45 - 32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.moveTo(0, -45);
        ctx.lineTo(11 * perScale, -32);
        ctx.lineTo(0, -19);
        ctx.lineTo(-11 * perScale, -32);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        if (waveT > 0) {
          for (const d of [0, 0.18]) {
            const wt = Math.max(0, (waveT - d) / (1 - d));
            if (wt <= 0) continue;
            const rx = (38 + easeOutCubic(wt) * 145) * perScale;
            const ry = (12 + easeOutCubic(wt) * 40) * perScale;
            ctx.save();
            ctx.strokeStyle = d === 0 ? '#fde047' : '#ef4444';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 16;
            ctx.lineWidth = 6 * (1 - wt);
            ctx.globalAlpha = (1 - wt) * fade;
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y + 68, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          // 4 crackling red-gold lightning arcs radiating from impact
          ctx.save();
          ctx.strokeStyle = '#fef08a';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2.2 * (1 - waveT * 0.6);
          for (let i = 0; i < 4; i++) {
            const ang = (Math.PI * 2 * i) / 4 + 0.4;
            const dist = 105 * perScale * easeOutCubic(waveT);
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y + 68);
            ctx.lineTo(
              pos.x + Math.cos(ang) * dist * 0.45 + Math.sin(t * 45 + i) * 12,
              pos.y + 68 + Math.sin(ang) * dist * 0.22 - 16
            );
            ctx.lineTo(
              pos.x + Math.cos(ang) * dist,
              pos.y + 68 + Math.sin(ang) * dist * 0.34
            );
            ctx.stroke();
          }
          ctx.restore();
        }
        break;
      }

      case 'vine': {
        // 5 glowing thorny blue-silver vines erupting + rotating golden snare seal
        const grow = easeOutCubic(Math.min(1, t / 0.56));
        ctx.save();
        ctx.translate(pos.x, pos.y + 66);
        ctx.rotate(t * 2.2);
        ctx.strokeStyle = '#fde047';
        ctx.globalAlpha = fade * 0.72;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 62 * perScale, 18 * perScale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 5; i++) {
          ctx.save();
          const phase = (i * Math.PI * 2) / 5;
          ctx.strokeStyle = i % 2 === 0 ? '#bae6fd' : anim.color;
          ctx.shadowColor = anim.color;
          ctx.shadowBlur = 14;
          ctx.lineWidth = (i % 2 === 0 ? 4.5 : 6.2) * perScale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          const steps = 20;
          const maxSteps = Math.max(2, Math.floor(steps * grow));
          for (let s = 0; s <= maxSteps; s++) {
            const u = s / steps;
            const vx = pos.x + Math.sin(u * Math.PI * 3.5 + phase) * (58 - u * 14) * perScale;
            const vy = pos.y + 72 - u * 164;
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'fire': {
        // Diagonal meteor streak + roaring crimson-gold vortex + ground scorch ring
        if (t < 0.36 && anim.target === 'enemy') {
          const mt = t / 0.36;
          const mx = origin.x + (pos.x - origin.x) * mt;
          const my = origin.y + (pos.y - origin.y) * mt;
          ctx.save();
          ctx.strokeStyle = '#fb923c';
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 18;
          ctx.lineWidth = 10 * (1 - mt * 0.3);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(origin.x, origin.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
          ctx.restore();
        }
        const w = (48 + Math.sin(t * Math.PI) * 52) * perScale;
        const h = 230 * easeOutCubic(Math.min(1, t / 0.45));
        const g = ctx.createLinearGradient(pos.x, pos.y + 74, pos.x, pos.y + 74 - h);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.96)');
        g.addColorStop(0.45, 'rgba(249, 115, 22, 0.85)');
        g.addColorStop(1, 'rgba(185, 28, 28, 0)');
        ctx.save();
        ctx.fillStyle = g;
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 66 - h * 0.45, w, h * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const yOff = (t * 210 + i * 48) % 180;
          ctx.beginPath();
          ctx.arc(pos.x + Math.sin(yOff * 0.08 + i) * 38, pos.y + 68 - yOff, 4.8, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Ground scorch shockwave
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 4 * (1 - t);
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 68, (30 + t * 92) * perScale, (10 + t * 24) * perScale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'poison': {
        // Swirling emerald-violet toxic vortex + arcane venom rune ring + bubbling droplets
        for (let i = 0; i < 3; i++) {
          const lt = Math.max(0, (t - i * 0.12) / 0.88);
          if (lt <= 0) continue;
          const r = (22 + easeOutCubic(lt) * 90) * perScale;
          ctx.save();
          const pg = ctx.createRadialGradient(pos.x, pos.y + 8, r * 0.15, pos.x, pos.y + 8, r);
          pg.addColorStop(0, 'rgba(167, 243, 208, 0.12)');
          pg.addColorStop(0.65, 'rgba(34, 197, 94, 0.48)');
          pg.addColorStop(1, 'rgba(88, 28, 135, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y + 8, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.translate(pos.x, pos.y + 62);
        ctx.rotate(-t * 3);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 56 * perScale, 16 * perScale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#86efac';
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 10;
        for (let i = 0; i < 10; i++) {
          const ang = (Math.PI * 2 * i) / 10 + t * 2.8;
          const dist = (22 + t * 66) * perScale;
          ctx.beginPath();
          ctx.arc(pos.x + Math.cos(ang) * dist, pos.y + Math.sin(ang) * dist * 0.58, 5 * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'shadow': {
        // Dark-violet void rift + 4 phantom claw slashes + swirling void feathers
        const r = (30 + easeOutCubic(t) * 78) * perScale;
        ctx.save();
        const vg = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, r);
        vg.addColorStop(0, 'rgba(15, 3, 28, 0.8)');
        vg.addColorStop(0.6, 'rgba(147, 51, 234, 0.42)');
        vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.shadowColor = '#9333ea';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3.6 * (1 - t);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.stroke();

        const drawClaw = (x1: number, y1: number, x2: number, y2: number, prog: number) => {
          ctx.strokeStyle = '#f3e8ff';
          ctx.lineWidth = 7.5 * (1 - prog * 0.55) * perScale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + (x2 - x1) * prog, y1 + (y2 - y1) * prog);
          ctx.stroke();
        };
        drawClaw(pos.x - 74, pos.y - 70, pos.x + 74, pos.y + 70, Math.min(1, t / 0.42));
        if (t > 0.12) drawClaw(pos.x + 74, pos.y - 70, pos.x - 74, pos.y + 70, Math.min(1, (t - 0.12) / 0.42));
        if (t > 0.24) drawClaw(pos.x - 82, pos.y, pos.x + 82, pos.y - 12, Math.min(1, (t - 0.24) / 0.42));
        if (t > 0.34) drawClaw(pos.x, pos.y - 78, pos.x, pos.y + 78, Math.min(1, (t - 0.34) / 0.42));
        ctx.restore();
        break;
      }

      case 'shield': {
        // Counter-rotating double hexagonal jade-gold rune domes
        const r = (56 + easeOutCubic(Math.min(1, t / 0.35)) * 28) * perScale;
        for (const [dir, col, mul] of [
          [1, '#fde047', 1.0],
          [-1.4, '#38bdf8', 0.78],
        ] as Array<[number, string, number]>) {
          ctx.save();
          ctx.translate(pos.x, pos.y + 8);
          ctx.rotate(t * dir * 0.9);
          ctx.strokeStyle = col;
          ctx.fillStyle = dir === 1 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(250, 204, 21, 0.08)';
          ctx.shadowColor = col;
          ctx.shadowBlur = 16;
          ctx.lineWidth = dir === 1 ? 3.2 : 2.2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
            const hx = Math.cos(ang) * r * mul;
            const hy = Math.sin(ang) * r * mul * 1.12;
            if (i === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'light': {
        // Twin golden heavenly pillars + rotating 8-point sacred star + ascending halo rings
        const bw = (42 + Math.sin(t * Math.PI) * 64) * perScale;
        const beamG = ctx.createLinearGradient(pos.x - bw, 0, pos.x + bw, 0);
        beamG.addColorStop(0, 'rgba(254, 240, 138, 0)');
        beamG.addColorStop(0.5, 'rgba(255, 251, 235, 0.92)');
        beamG.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.save();
        ctx.fillStyle = beamG;
        ctx.fillRect(pos.x - bw, 0, bw * 2, pos.y + 80);

        // Rotating 8-point sacred star behind target
        ctx.save();
        ctx.translate(pos.x, pos.y - 12);
        ctx.rotate(t * 2.4);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        const sr = 38 * perScale;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          const a = (i * Math.PI) / 4;
          ctx.moveTo(Math.cos(a) * -sr, Math.sin(a) * -sr);
          ctx.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
          ctx.stroke();
        }
        ctx.restore();

        ctx.strokeStyle = anim.isBurst ? '#fde047' : anim.color;
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 20;
        ctx.lineWidth = 4.6 * (1 - t);
        const rx = (32 + easeOutCubic(t) * 124) * perScale;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 66, rx, rx * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 18 - t * 32, rx * 0.72, rx * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        break;
      }
    }

    ctx.restore();
  }
}

/**
 * Renders the iconic Douluo Dalu diagonal "亮环喊招" cut-in banner.
 * Supports dual-portrait layout for Martial Soul Fusion skills (武魂融合技).
 */
export function renderBattleCutIn(
  ctx: CanvasRenderingContext2D,
  cutIn: BattleCutIn,
  portraitImg: HTMLImageElement | null,
  soulColor: string,
  viewportW: number,
  viewportH: number,
  secondaryPortraitImg: HTMLImageElement | null = null
): void {
  const t = Math.max(0, Math.min(1, cutIn.elapsed / Math.max(0.01, cutIn.duration)));
  const enter = easeOutCubic(Math.min(1, t / 0.18));
  const exit = t > 0.76 ? 1 - (t - 0.76) / 0.24 : 1;
  const alpha = Math.min(enter, exit);
  const isFusion = Boolean(cutIn.isFusion);
  const isDual = isFusion && Boolean(secondaryPortraitImg);

  ctx.save();

  // Cinematic dark spotlight scrim for Resonance Burst / Fusion / strong ring skills
  const scrimAlpha = (isFusion ? 0.62 : cutIn.isResonanceBurst ? 0.56 : 0.28) * alpha;
  ctx.fillStyle = `rgba(6, 8, 16, ${scrimAlpha})`;
  ctx.fillRect(0, 0, viewportW, viewportH);

  // Banner clears the compact MHXY top HUD (y=8..98)
  const bannerY = 122;
  const bannerH = isFusion ? 88 : cutIn.isResonanceBurst ? 84 : 74;
  const slideX = (1 - enter) * -280 + (1 - exit) * 120;

  ctx.translate(slideX, 0);
  ctx.globalAlpha = alpha;

  // Diagonal swept backdrop strip
  const bg = ctx.createLinearGradient(0, bannerY, viewportW * 0.9, bannerY + bannerH);
  if (isFusion) {
    bg.addColorStop(0, 'rgba(88, 22, 22, 0.95)');
    bg.addColorStop(0.55, 'rgba(120, 62, 12, 0.92)');
    bg.addColorStop(1, 'rgba(12, 14, 26, 0)');
  } else {
    bg.addColorStop(0, 'rgba(12, 14, 26, 0.96)');
    bg.addColorStop(0.58, cutIn.isResonanceBurst ? 'rgba(66, 36, 12, 0.94)' : 'rgba(20, 26, 48, 0.92)');
    bg.addColorStop(1, 'rgba(12, 14, 26, 0)');
  }

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, bannerY);
  ctx.lineTo(viewportW * 0.92, bannerY);
  ctx.lineTo(viewportW * 0.84, bannerY + bannerH);
  ctx.lineTo(0, bannerY + bannerH);
  ctx.closePath();
  ctx.fill();

  // Glowing top & bottom border accent lines
  const accent = isFusion || cutIn.isResonanceBurst ? '#fde047' : cutIn.accentColor || soulColor;
  ctx.strokeStyle = accent;
  ctx.shadowColor = isFusion ? '#f97316' : accent;
  ctx.shadowBlur = isFusion || cutIn.isResonanceBurst ? 20 : 10;
  ctx.lineWidth = isFusion || cutIn.isResonanceBurst ? 3.5 : 2.5;
  ctx.beginPath();
  ctx.moveTo(0, bannerY);
  ctx.lineTo(viewportW * 0.92, bannerY);
  ctx.moveTo(0, bannerY + bannerH);
  ctx.lineTo(viewportW * 0.84, bannerY + bannerH);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Portrait medallions clipped inside the banner left side
  let textX = 34;
  if (isDual && portraitImg && secondaryPortraitImg) {
    // Primary portrait (left)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(12, bannerY + 2);
    ctx.lineTo(124, bannerY + 2);
    ctx.lineTo(108, bannerY + bannerH - 2);
    ctx.lineTo(12, bannerY + bannerH - 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(portraitImg, 10, bannerY - 12, 122, 122);
    ctx.restore();

    // Secondary portrait (right)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(122, bannerY + 2);
    ctx.lineTo(222, bannerY + 2);
    ctx.lineTo(206, bannerY + bannerH - 2);
    ctx.lineTo(106, bannerY + bannerH - 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(secondaryPortraitImg, 106, bannerY - 12, 122, 122);
    ctx.restore();

    // Glowing diagonal lightning seam between dual portraits
    ctx.save();
    ctx.strokeStyle = '#fef08a';
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(123, bannerY + 2);
    ctx.lineTo(112, bannerY + bannerH * 0.42);
    ctx.lineTo(119, bannerY + bannerH * 0.56);
    ctx.lineTo(107, bannerY + bannerH - 2);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(222, bannerY + 2);
    ctx.lineTo(206, bannerY + bannerH - 2);
    ctx.stroke();
    ctx.restore();
    textX = 232;
  } else if (portraitImg) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(14, bannerY + 2);
    ctx.lineTo(132, bannerY + 2);
    ctx.lineTo(116, bannerY + bannerH - 2);
    ctx.lineTo(14, bannerY + bannerH - 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(portraitImg, 12, bannerY - 12, 124, 124);
    ctx.restore();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(132, bannerY + 2);
    ctx.lineTo(116, bannerY + bannerH - 2);
    ctx.stroke();
    textX = 148;
  }

  // Label ("第一魂技 · ★蓝银深度联动" or "★ 武魂融合技 · 戴沐白 × 朱竹清")
  ctx.fillStyle = accent;
  ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(cutIn.label, textX, bannerY + bannerH * 0.3);

  // Main dramatic calligraphy skill name
  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = 'rgba(10, 8, 18, 0.9)';
  ctx.lineWidth = 4;
  ctx.font = isFusion
    ? 'bold 36px "STKaiti", "KaiTi", "Songti SC", serif'
    : cutIn.isResonanceBurst
      ? 'bold 34px "STKaiti", "KaiTi", "Songti SC", serif'
      : 'bold 28px "STKaiti", "KaiTi", "Songti SC", serif';
  const titleText = `${cutIn.skillName}${isFusion || cutIn.isResonanceBurst ? '！' : ''}`;
  ctx.strokeText(titleText, textX, bannerY + bannerH * 0.7);
  ctx.fillText(titleText, textX, bannerY + bannerH * 0.7);

  ctx.restore();
}
