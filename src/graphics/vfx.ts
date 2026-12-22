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
  enemyPos: VfxPoint
): void {
  const t = Math.max(0, Math.min(1, anim.elapsed / Math.max(0.01, anim.duration)));
  const fade = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
  const pos = anim.target === 'enemy' ? enemyPos : playerPos;
  const burstScale = anim.isBurst ? 1.32 : 1.0;

  ctx.save();
  ctx.globalAlpha = fade;

  switch (anim.vfxType) {
    case 'slash': {
      // Three razor-tapered crescent blade arcs across target
      const slashes = [
        { ang: -0.58, delay: 0, ox: -16, oy: -28 },
        { ang: 0.48, delay: 0.14, ox: 12, oy: 6 },
        { ang: -0.18, delay: 0.26, ox: 0, oy: -10 },
      ];
      for (const s of slashes) {
        const lt = (t - s.delay) / 0.65;
        if (lt <= 0 || lt >= 1) continue;
        const p = easeOutCubic(lt);
        const span = (155 + p * 110) * burstScale;
        const thick = (1 - lt * 0.7) * 16 * burstScale;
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
        // Razor white inner core edge
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.2, 2.8 * (1 - lt));
        ctx.beginPath();
        ctx.moveTo(-span * 0.45, 0);
        ctx.quadraticCurveTo(0, -thick * 0.6 - 14 * p, span * 0.45, 6 * p);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'pierce': {
      // High-speed penetrating spirit lances along true diagonal origin -> target vector
      const origin = anim.target === 'enemy' ? playerPos : enemyPos;
      const dx = pos.x - origin.x;
      const dy = pos.y - origin.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const px = -uy;
      const py = ux;
      const ang = Math.atan2(dy, dx);
      for (let i = 0; i < 3; i++) {
        const lt = Math.max(0, Math.min(1, (t - i * 0.08) / 0.68));
        if (lt <= 0) continue;
        const p = easeOutCubic(lt);
        const offset = (i - 1) * 20;
        const headX = origin.x + ux * (dist * p + 22) + px * offset;
        const headY = origin.y + uy * (dist * p + 22) + py * offset;
        const tailLen = 115 * burstScale;
        ctx.save();
        ctx.strokeStyle = i === 1 ? '#ffffff' : anim.color;
        ctx.shadowColor = anim.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = (i === 1 ? 6 : 4) * burstScale * (1 - lt * 0.5);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(headX - ux * tailLen, headY - uy * tailLen);
        ctx.lineTo(headX, headY);
        ctx.stroke();
        ctx.restore();
      }
      // Expanding sonic ring at impact oriented perpendicular to lance vector
      const ringR = 22 + easeOutCubic(t) * 86 * burstScale;
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(ang);
      ctx.strokeStyle = '#e0f2fe';
      ctx.shadowColor = anim.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4 * (1 - t);
      ctx.beginPath();
      ctx.ellipse(0, 0, ringR * 0.42, ringR, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'hammer': {
      // Ornate descending Douluo spiritual warhammer + shockwave ring + rune core
      const impactT = Math.min(1, t / 0.42);
      const waveT = Math.max(0, (t - 0.32) / 0.68);
      const hammerY = pos.y - 210 * (1 - impactT * impactT) - 18;
      const hw = 52 * burstScale;
      const hh = 32 * burstScale;

      ctx.save();
      ctx.translate(pos.x, hammerY);
      ctx.rotate(-0.42 + impactT * 0.5);
      ctx.globalAlpha = fade * (anim.isBurst ? 0.88 : 0.84);
      ctx.shadowColor = anim.isBurst ? '#f59e0b' : '#ef4444';
      ctx.shadowBlur = 22;

      // Ornate metallic shaft + pommel
      const shaftG = ctx.createLinearGradient(-6, 0, 6, 0);
      shaftG.addColorStop(0, '#78350f');
      shaftG.addColorStop(0.5, '#fde68a');
      shaftG.addColorStop(1, '#78350f');
      ctx.fillStyle = shaftG;
      ctx.fillRect(-5, -18, 10, 96);
      ctx.beginPath();
      ctx.arc(0, 82, 8, 0, Math.PI * 2);
      ctx.fill();

      // Beveled octagonal hammer head (replaces plain rectangle)
      const headG = ctx.createLinearGradient(-hw, -hh - 28, hw, hh - 28);
      if (anim.isBurst) {
        headG.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
        headG.addColorStop(0.45, 'rgba(245, 158, 11, 0.85)');
        headG.addColorStop(1, 'rgba(180, 83, 9, 0.88)');
      } else {
        headG.addColorStop(0, 'rgba(248, 113, 113, 0.9)');
        headG.addColorStop(0.5, 'rgba(185, 28, 28, 0.85)');
        headG.addColorStop(1, 'rgba(127, 29, 29, 0.9)');
      }
      ctx.fillStyle = headG;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.82, -hh - 36);
      ctx.lineTo(hw * 0.82, -hh - 36);
      ctx.lineTo(hw, -hh * 0.45 - 36);
      ctx.lineTo(hw, hh * 0.45 - 36);
      ctx.lineTo(hw * 0.82, hh - 36);
      ctx.lineTo(-hw * 0.82, hh - 36);
      ctx.lineTo(-hw, hh * 0.45 - 36);
      ctx.lineTo(-hw, -hh * 0.45 - 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Engraved center bands & glowing diamond rune core
      ctx.strokeStyle = 'rgba(255, 251, 235, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.45, -hh - 35);
      ctx.lineTo(-hw * 0.45, hh - 37);
      ctx.moveTo(hw * 0.45, -hh - 35);
      ctx.lineTo(hw * 0.45, hh - 37);
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.lineTo(13 * burstScale, -36);
      ctx.lineTo(0, -20);
      ctx.lineTo(-13 * burstScale, -36);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (waveT > 0) {
        const rx = (45 + easeOutCubic(waveT) * 160) * burstScale;
        const ry = (14 + easeOutCubic(waveT) * 44) * burstScale;
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 7 * (1 - waveT);
        ctx.globalAlpha = (1 - waveT) * fade;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 92, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Ground fracture rays
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI * 2 * i) / 6 + 0.3;
          ctx.beginPath();
          ctx.moveTo(pos.x + Math.cos(ang) * 20, pos.y + 92 + Math.sin(ang) * 6);
          ctx.lineTo(
            pos.x + Math.cos(ang) * rx * 0.95,
            pos.y + 92 + Math.sin(ang) * ry * 0.95
          );
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case 'vine': {
      // Spiraling glowing blue-silver / demon vines erupting from ground
      const grow = easeOutCubic(Math.min(1, t / 0.6));
      for (let i = 0; i < 3; i++) {
        ctx.save();
        const phase = (i * Math.PI * 2) / 3;
        ctx.strokeStyle = i === 1 ? '#bae6fd' : anim.color;
        ctx.shadowColor = anim.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = (i === 1 ? 5 : 7) * burstScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = 22;
        const maxSteps = Math.max(2, Math.floor(steps * grow));
        for (let s = 0; s <= maxSteps; s++) {
          const u = s / steps;
          const vx = pos.x + Math.sin(u * Math.PI * 3.5 + phase) * (66 - u * 16) * burstScale;
          const vy = pos.y + 100 - u * 195;
          if (s === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'fire': {
      // Towering roaring crimson-gold flame pillar
      const w = (54 + Math.sin(t * Math.PI) * 58) * burstScale;
      const h = 290 * easeOutCubic(Math.min(1, t / 0.45));
      const g = ctx.createLinearGradient(pos.x, pos.y + 104, pos.x, pos.y + 104 - h);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      g.addColorStop(0.45, 'rgba(249, 115, 22, 0.85)');
      g.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.save();
      ctx.fillStyle = g;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 92 - h * 0.45, w, h * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      // Spiraling flame ribbons
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) {
        const yOff = ((t * 220 + i * 65) % 210);
        ctx.beginPath();
        ctx.arc(pos.x + Math.sin(yOff * 0.08 + i) * 34, pos.y + 95 - yOff, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'poison': {
      // Expanding emerald venom mist rings + rising toxic globules
      for (let i = 0; i < 3; i++) {
        const lt = Math.max(0, (t - i * 0.14) / 0.85);
        if (lt <= 0) continue;
        const r = (24 + easeOutCubic(lt) * 105) * burstScale;
        ctx.save();
        const pg = ctx.createRadialGradient(pos.x, pos.y + 10, r * 0.15, pos.x, pos.y + 10, r);
        pg.addColorStop(0, 'rgba(74, 222, 128, 0.05)');
        pg.addColorStop(0.7, 'rgba(34, 197, 94, 0.42)');
        pg.addColorStop(1, 'rgba(20, 83, 45, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y + 10, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#86efac';
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 10;
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8 + t * 2;
        const dist = (28 + t * 70) * burstScale;
        ctx.beginPath();
        ctx.arc(pos.x + Math.cos(ang) * dist, pos.y + Math.sin(ang) * dist * 0.6, 5.5 * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'shadow': {
      // Sharp crossed violet X-claw slashes with void ripple
      const r = (36 + easeOutCubic(t) * 90) * burstScale;
      ctx.save();
      ctx.strokeStyle = '#c084fc';
      ctx.shadowColor = '#9333ea';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4 * (1 - t);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.stroke();

      const drawClaw = (x1: number, y1: number, x2: number, y2: number, prog: number) => {
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 9 * (1 - prog * 0.6) * burstScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (x2 - x1) * prog, y1 + (y2 - y1) * prog);
        ctx.stroke();
      };
      const p1 = Math.min(1, t / 0.45);
      const p2 = Math.max(0, Math.min(1, (t - 0.16) / 0.45));
      drawClaw(pos.x - 86, pos.y - 82, pos.x + 86, pos.y + 82, p1);
      if (p2 > 0) drawClaw(pos.x + 86, pos.y - 82, pos.x - 86, pos.y + 82, p2);
      ctx.restore();
      break;
    }

    case 'shield': {
      // Hexagonal jade-gold sacred dome around target
      const r = (68 + easeOutCubic(Math.min(1, t / 0.35)) * 34) * burstScale;
      ctx.save();
      ctx.translate(pos.x, pos.y + 12);
      ctx.strokeStyle = '#fde047';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
        const hx = Math.cos(ang) * r;
        const hy = Math.sin(ang) * r * 1.15;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'light': {
      // Descending golden heavenly light beam + dual shockwave rings
      const bw = (48 + Math.sin(t * Math.PI) * 76) * burstScale;
      const beamG = ctx.createLinearGradient(pos.x - bw, 0, pos.x + bw, 0);
      beamG.addColorStop(0, 'rgba(254, 240, 138, 0)');
      beamG.addColorStop(0.5, 'rgba(255, 251, 235, 0.92)');
      beamG.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.save();
      ctx.fillStyle = beamG;
      ctx.fillRect(pos.x - bw, 0, bw * 2, pos.y + 115);

      ctx.strokeStyle = anim.isBurst ? '#fde047' : anim.color;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 20;
      ctx.lineWidth = 5 * (1 - t);
      const rx = (38 + easeOutCubic(t) * 145) * burstScale;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 92, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + 20, rx * 0.72, rx * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }
  }

  ctx.restore();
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
