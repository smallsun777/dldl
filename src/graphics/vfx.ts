import { BattleCutIn, BattleVfxAnim } from '../systems/battle';
import { RingColor } from '../types';
import { getMartialSoulImage } from './assets';
import { getGlowSprite } from './sprites';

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
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

function easeInQuad(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x;
}

function resolveRingHex(ringColor: RingColor | undefined, fallback: string): string {
  if (ringColor === 'white') return '#f8fafc';
  if (ringColor === 'yellow') return '#facc15';
  if (ringColor === 'purple') return '#c084fc';
  if (ringColor === 'black') return '#e2e8f0';
  if (ringColor === 'red') return '#ef4444';
  return fallback;
}

function drawJaggedBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segs: number,
  amp: number,
  seed: number,
  color: string,
  width: number
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;

  const pts: VfxPoint[] = [{ x: x1, y: y1 }];
  for (let i = 1; i < segs; i++) {
    const f = i / segs;
    const j = Math.sin(seed * 12.7 + i * 7.3) * amp;
    pts.push({ x: x1 + dx * f + px * j, y: y1 + dy * f + py * j });
  }
  pts.push({ x: x2, y: y2 });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width * 2.5;
  ctx.globalAlpha *= 0.42;
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, width * 0.72);
  ctx.globalAlpha = 1;
  ctx.stroke();
  ctx.restore();
}

function drawImpactStarburst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
  rays = 8
): void {
  if (alpha <= 0.02 || radius <= 2) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha;
  const gR = radius * 0.95;
  ctx.drawImage(getGlowSprite(color), x - gR, y - gR, gR * 2, gR * 2);

  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i < rays; i++) {
    const a = (Math.PI * 2 * i) / rays;
    const len = i % 2 === 0 ? radius : radius * 0.62;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPerspectiveSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  rot: number,
  alpha: number
): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(cx, cy);
  ctx.scale(1, 0.34);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha * 0.35;
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Inner hexagram
  for (let tri = 0; tri < 2; tri++) {
    const offset = tri * (Math.PI / 3);
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = offset + (k * Math.PI * 2) / 3;
      const px = Math.cos(a) * radius * 0.72;
      const py = Math.sin(a) * radius * 0.72;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Phase 2: Bespoke Martial Soul signature animations for all 20 martial souls.
 */
function renderSoulSignatureVfx(
  ctx: CanvasRenderingContext2D,
  anim: BattleVfxAnim,
  origin: VfxPoint,
  targetList: VfxPoint[],
  t: number,
  fade: number,
  ringHex: string,
  perScale: number
): void {
  const soulId = anim.soulId;
  if (!soulId) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Ethereal hand-painted Martial Soul projection soaring during skill climax (non-sword/hammer souls)
  const isProjectileSoul = soulId === 'qishajian' || soulId === 'tiejian' || soulId === 'haotianchui';
  const soulImg = !isProjectileSoul ? getMartialSoulImage(soulId) : null;
  if (soulImg && t > 0.08 && t < 0.84) {
    const pt = (t - 0.08) / 0.76;
    const pAlpha = Math.sin(pt * Math.PI) * 0.72 * fade;
    const pCenter = anim.target === 'enemy' ? (targetList[0] ?? origin) : origin;
    const maxBox = (128 + easeOutCubic(Math.min(1, pt * 1.4)) * 78) * perScale;
    const iw = Math.max(1, soulImg.naturalWidth);
    const ih = Math.max(1, soulImg.naturalHeight);
    const fit = Math.min(maxBox / iw, maxBox / ih);
    const dw = iw * fit;
    const dh = ih * fit;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = pAlpha;
    const driftY = anim.target === 'enemy' ? -36 - pt * 24 : -58 - pt * 28;
    ctx.drawImage(soulImg, pCenter.x - dw / 2, pCenter.y + driftY - dh / 2, dw, dh);
    ctx.restore();
  }

  if (soulId === 'qishajian' || soulId === 'tiejian') {
    if (anim.target !== 'enemy') {
      ctx.restore();
      return;
    }
    // 万剑归宗剑阵: hand-painted flying swords materialize in fan arc above caster, then streak into targets
    const swordImg = getMartialSoulImage(soulId);
    const swordCount = soulId === 'qishajian' ? (anim.isBurst ? 9 : 7) : 5;
    for (let i = 0; i < swordCount; i++) {
      const tgt = targetList[i % targetList.length];
      const frac = swordCount > 1 ? i / (swordCount - 1) : 0.5;
      const fanAng = -2.35 + frac * 1.55;
      const spawnX = origin.x + Math.cos(fanAng) * 78;
      const spawnY = origin.y - 36 + Math.sin(fanAng) * 52;
      const launchDelay = 0.14 + (i % 4) * 0.045;
      const flyT = (t - launchDelay) / 0.42;

      const drawSwordBlade = (px: number, py: number, aim: number, scaleLen: number, alpha: number) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(aim + Math.PI * 0.5);
        ctx.globalAlpha = alpha;
        if (swordImg) {
          ctx.globalCompositeOperation = 'source-over';
          const dh = scaleLen;
          const dw = dh * (swordImg.naturalWidth / Math.max(1, swordImg.naturalHeight));
          ctx.drawImage(swordImg, -dw / 2, -dh / 2, dw, dh);
        } else {
          ctx.rotate(-Math.PI * 0.5);
          ctx.fillStyle = '#e0f2fe';
          ctx.strokeStyle = anim.isBurst ? '#fde047' : '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(scaleLen * 0.42, 0);
          ctx.lineTo(-scaleLen * 0.18, -5);
          ctx.lineTo(-scaleLen * 0.36, 0);
          ctx.lineTo(-scaleLen * 0.18, 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      };

      if (t < launchDelay) {
        const appear = easeOutCubic(t / Math.max(0.05, launchDelay));
        const aim = Math.atan2(tgt.y - spawnY, tgt.x - spawnX);
        drawSwordBlade(spawnX, spawnY, aim, 62 * appear * perScale, appear * fade * 0.92);
      } else if (flyT <= 1.18) {
        const p = easeOutCubic(Math.min(1, flyT));
        const curX = spawnX + (tgt.x - spawnX) * p;
        const curY = spawnY + (tgt.y - spawnY) * p;
        const aim = Math.atan2(tgt.y - spawnY, tgt.x - spawnX);
        const tailLen = 98 * perScale;
        const bAlpha = (1 - Math.max(0, flyT - 0.72) / 0.46) * fade;
        ctx.save();
        ctx.globalAlpha = bAlpha;
        ctx.strokeStyle = anim.isBurst ? '#fde047' : '#38bdf8';
        ctx.lineWidth = 6 * perScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(curX - Math.cos(aim) * tailLen, curY - Math.sin(aim) * tailLen);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4 * perScale;
        ctx.stroke();
        ctx.restore();
        drawSwordBlade(curX, curY, aim, 72 * perScale, bAlpha);
      }
    }
    if (t > 0.32 && t < 0.82) {
      const st = (t - 0.32) / 0.5;
      for (const tgt of targetList) {
        drawPerspectiveSeal(ctx, tgt.x, tgt.y + 66, 36 + easeOutCubic(st) * 78 * perScale, '#7dd3fc', t * 3.2, (1 - st) * fade * 0.85);
        // Intersecting X-slash flash
        ctx.save();
        ctx.translate(tgt.x, tgt.y);
        ctx.strokeStyle = '#fffbeb';
        ctx.globalAlpha = (1 - st) * fade;
        ctx.lineWidth = 4.2 * (1 - st * 0.5);
        ctx.beginPath();
        ctx.moveTo(-68 * st - 16, -68 * st - 16);
        ctx.lineTo(68 * st + 16, 68 * st + 16);
        ctx.moveTo(68 * st + 16, -68 * st - 16);
        ctx.lineTo(-68 * st - 16, 68 * st + 16);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (soulId === 'haotianchui' && anim.target === 'enemy') {
    // 乱披风·昊天镇岳: magma fissures + branching crimson-gold heavenly lightning
    for (const tgt of targetList) {
      if (t > 0.28) {
        const wt = (t - 0.28) / 0.72;
        ctx.save();
        ctx.globalAlpha = (1 - wt * 0.7) * fade;
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI * 2 * i) / 6 + 0.2;
          const dist = 128 * perScale * easeOutCubic(wt);
          drawJaggedBolt(
            ctx,
            tgt.x,
            tgt.y + 66,
            tgt.x + Math.cos(ang) * dist,
            tgt.y + 66 + Math.sin(ang) * dist * 0.34,
            5,
            8,
            t * 14 + i * 2.1,
            i % 2 === 0 ? '#ef4444' : '#facc15',
            3.2 * (1 - wt * 0.45)
          );
        }
        // Sky thunder strike
        if (wt < 0.52) {
          drawJaggedBolt(
            ctx,
            tgt.x + Math.sin(t * 20) * 26,
            0,
            tgt.x,
            tgt.y + 52,
            7,
            22,
            t * 32,
            '#ef4444',
            5.5 * (1 - wt)
          );
        }
        ctx.restore();
      }
    }
  } else if (soulId === 'lanyincao' && anim.target === 'enemy') {
    // 蓝银皇·霸王缠绕: azure-gold vines stream from caster to target + blooming Emperor lotus
    for (const tgt of targetList) {
      const linkP = easeOutCubic(Math.min(1, t / 0.42));
      for (let v = -1; v <= 1; v++) {
        ctx.save();
        ctx.strokeStyle = v === 0 ? '#fef08a' : '#38bdf8';
        ctx.lineWidth = v === 0 ? 3 : 5.2;
        ctx.globalAlpha = fade * (1 - Math.max(0, t - 0.68) / 0.32);
        ctx.beginPath();
        const steps = 16;
        for (let s = 0; s <= Math.floor(steps * linkP); s++) {
          const u = s / steps;
          const bx = origin.x + (tgt.x - origin.x) * u;
          const by = origin.y + (tgt.y - origin.y) * u + Math.sin(u * Math.PI * 3 + t * 8 + v) * 22 * (1 - Math.abs(u - 0.5));
          if (s === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.stroke();
        ctx.restore();
      }
      if (t > 0.25) {
        const bp = easeOutCubic((t - 0.25) / 0.55);
        ctx.save();
        ctx.translate(tgt.x, tgt.y + 58);
        ctx.scale(1, 0.36);
        ctx.rotate(t * 2.2);
        ctx.globalAlpha = fade * (1 - Math.max(0, t - 0.72) / 0.28);
        for (let p = 0; p < 8; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI * 2) / 8);
          ctx.fillStyle = p % 2 === 0 ? '#bae6fd' : '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(38 * bp * perScale, 0, 28 * bp * perScale, 12 * bp * perScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    }
  } else if (soulId === 'xiehuofenghuang' && anim.target === 'enemy') {
    // 凤凰啸天击: blazing winged Phoenix swoops from caster to target + inferno spiral
    for (const tgt of targetList) {
      if (t < 0.58) {
        const fp = easeOutCubic(t / 0.52);
        const fx = origin.x + (tgt.x - origin.x) * fp;
        const fy = origin.y + (tgt.y - origin.y) * fp - Math.sin(fp * Math.PI) * 58;
        const flap = Math.sin(t * 28) * 18;
        ctx.save();
        ctx.translate(fx, fy);
        const aim = Math.atan2(tgt.y - origin.y, tgt.x - origin.x);
        ctx.rotate(aim);
        ctx.globalAlpha = fade;
        const wg = ctx.createRadialGradient(0, 0, 4, 0, 0, 62 * perScale);
        wg.addColorStop(0, '#fffbeb');
        wg.addColorStop(0.45, '#f97316');
        wg.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(32 * perScale, 0);
        ctx.quadraticCurveTo(-8, -46 * perScale + flap, -48 * perScale, -22 * perScale);
        ctx.lineTo(-22, 0);
        ctx.lineTo(-48 * perScale, 22 * perScale);
        ctx.quadraticCurveTo(-8, 46 * perScale - flap, 32 * perScale, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (t > 0.34) {
        const st = (t - 0.34) / 0.66;
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4.5 * (1 - st * 0.5);
        ctx.globalAlpha = fade * (1 - st * 0.6);
        for (let r = 0; r < 3; r++) {
          ctx.beginPath();
          ctx.ellipse(
            tgt.x,
            tgt.y + 62 - st * 110 - r * 28,
            (30 + r * 24 + st * 48) * perScale,
            (10 + r * 6) * perScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } else if (soulId === 'landianbawanglong' && anim.target === 'enemy') {
    // 雷霆万钧·真龙降世: multiple jagged sky lightning strikes + coiling plasma dragon arc
    for (const tgt of targetList) {
      for (let b = 0; b < 3; b++) {
        const lt = (t - b * 0.08) / 0.56;
        if (lt <= 0 || lt >= 1) continue;
        drawJaggedBolt(
          ctx,
          tgt.x + (b - 1) * 52,
          0,
          tgt.x + (b - 1) * 14,
          tgt.y + 60,
          8,
          28,
          t * 36 + b * 4.3,
          b === 1 ? '#fde047' : '#38bdf8',
          (b === 1 ? 6 : 3.6) * (1 - lt * 0.5)
        );
      }
      drawPerspectiveSeal(ctx, tgt.x, tgt.y + 66, 42 + easeOutCubic(t) * 86 * perScale, '#38bdf8', -t * 3.5, (1 - t) * fade);
    }
  } else if (soulId === 'xiemoubaihu' && anim.target === 'enemy') {
    // 白虎破灭杀: fierce white-gold roar beam + 3 parallel sweeping claw slashes
    for (const tgt of targetList) {
      if (t < 0.55) {
        const bp = easeOutCubic(t / 0.45);
        const bg = ctx.createLinearGradient(origin.x, origin.y, tgt.x, tgt.y);
        bg.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
        bg.addColorStop(0.55, 'rgba(255, 251, 235, 0.92)');
        bg.addColorStop(1, 'rgba(250, 204, 21, 0.85)');
        ctx.save();
        ctx.strokeStyle = bg;
        ctx.lineWidth = (24 + Math.sin(t * 20) * 6) * perScale * (1 - t * 0.5);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(origin.x + (tgt.x - origin.x) * bp, origin.y + (tgt.y - origin.y) * bp);
        ctx.stroke();
        ctx.restore();
      }
      for (let c = -1; c <= 1; c++) {
        const ct = Math.max(0, Math.min(1, (t - 0.14 - (c + 1) * 0.05) / 0.4));
        if (ct <= 0) continue;
        ctx.save();
        ctx.translate(tgt.x, tgt.y + c * 22);
        ctx.rotate(-0.55);
        ctx.strokeStyle = c === 0 ? '#fde047' : '#e0f2fe';
        ctx.lineWidth = 8.5 * (1 - ct * 0.5) * perScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-78 * perScale, 0);
        ctx.lineTo(-78 * perScale + 156 * perScale * easeOutCubic(ct), 0);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (soulId === 'youminglingmao' && anim.target === 'enemy') {
    // 幽冥百爪影袭: criss-crossing violet phantom dash streaks + 5-claw laceration burst
    for (const tgt of targetList) {
      const streaks = [
        [-110, -78, 110, 72],
        [108, -74, -108, 76],
        [-120, 12, 120, -18],
        [0, -96, 12, 92],
        [-90, 68, 96, -72],
      ];
      streaks.forEach(([x1, y1, x2, y2], idx) => {
        const st = (t - idx * 0.065) / 0.38;
        if (st <= 0 || st >= 1.1) return;
        const p = easeOutCubic(Math.min(1, st));
        ctx.save();
        ctx.strokeStyle = idx % 2 === 0 ? '#c084fc' : '#f5d0fe';
        ctx.lineWidth = 8 * (1 - st * 0.65) * perScale;
        ctx.lineCap = 'round';
        ctx.globalAlpha = (1 - Math.max(0, st - 0.6) / 0.5) * fade;
        ctx.beginPath();
        ctx.moveTo(tgt.x + x1 * perScale, tgt.y + y1 * perScale);
        ctx.lineTo(
          tgt.x + (x1 + (x2 - x1) * p) * perScale,
          tgt.y + (y1 + (y2 - y1) * p) * perScale
        );
        ctx.stroke();
        ctx.restore();
      });
    }
  } else if (soulId === 'yaomeihu' && anim.target === 'enemy') {
    // 九尾焚心魅惑: 9 fanning crimson-rose luminous tails behind target + converging foxfire orbs
    for (const tgt of targetList) {
      const bloom = easeOutCubic(Math.min(1, t / 0.45));
      ctx.save();
      ctx.translate(tgt.x, tgt.y + 20);
      ctx.globalAlpha = fade * (1 - Math.max(0, t - 0.72) / 0.28);
      for (let i = -4; i <= 4; i++) {
        ctx.save();
        ctx.rotate(i * 0.22 * bloom + Math.sin(t * 10 + i) * 0.08);
        ctx.strokeStyle = i % 2 === 0 ? '#fb7185' : '#fde047';
        ctx.lineWidth = 5.2 * (1 - Math.abs(i) * 0.06) * perScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(i * 12, -55 * bloom, i * 4, -108 * bloom * perScale);
        ctx.stroke();
        ctx.restore();
      }
      for (let f = 0; f < 6; f++) {
        const fa = (Math.PI * 2 * f) / 6 + t * 5.2;
        const fr = (1 - t) * 98 * perScale;
        ctx.fillStyle = f % 2 === 0 ? '#fde047' : '#fb7185';
        ctx.beginPath();
        ctx.arc(Math.cos(fa) * fr, -24 + Math.sin(fa) * fr * 0.55, 7 * perScale * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (soulId === 'liuyizhitian' && anim.target === 'enemy') {
    // 天使圣剑审判: towering golden solar greatsword plunging vertically into 8-point sacred star
    for (const tgt of targetList) {
      const dropP = easeInQuad(Math.min(1, t / 0.42));
      const sy = tgt.y - 240 * (1 - dropP);
      ctx.save();
      ctx.translate(tgt.x, sy);
      ctx.globalAlpha = fade;
      const sg = ctx.createLinearGradient(0, -140, 0, 48);
      sg.addColorStop(0, 'rgba(254, 240, 138, 0.2)');
      sg.addColorStop(0.6, '#fde047');
      sg.addColorStop(1, '#ffffff');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(0, 42 * perScale);
      ctx.lineTo(14 * perScale, -10 * perScale);
      ctx.lineTo(10 * perScale, -125 * perScale);
      ctx.lineTo(-10 * perScale, -125 * perScale);
      ctx.lineTo(-14 * perScale, -10 * perScale);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-38 * perScale, -102 * perScale, 76 * perScale, 11 * perScale);
      ctx.restore();
      if (t > 0.36) {
        drawPerspectiveSeal(ctx, tgt.x, tgt.y + 66, 48 + easeOutCubic((t - 0.36) / 0.64) * 98 * perScale, '#fde047', t * 2.2, (1 - (t - 0.36) / 0.64) * fade);
      }
    }
  } else if (soulId === 'bilinshehuang' && anim.target === 'enemy') {
    // 碧磷毒龙噬: twin spiraling emerald-violet serpent beams coiling around target
    for (const tgt of targetList) {
      const grow = easeOutCubic(Math.min(1, t / 0.6));
      for (const phase of [0, Math.PI]) {
        ctx.save();
        ctx.strokeStyle = phase === 0 ? '#4ade80' : '#a855f7';
        ctx.lineWidth = 7 * perScale * (1 - t * 0.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = 26;
        for (let s = 0; s <= Math.floor(steps * grow); s++) {
          const u = s / steps;
          const sx = tgt.x + Math.sin(u * Math.PI * 4.5 + t * 9 + phase) * 58 * perScale * (1 - u * 0.35);
          const sy = tgt.y + 72 - u * 182 * perScale;
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (soulId === 'pojunqiang' && anim.target === 'enemy') {
    // 破魂穿云刺: blazing spiral-vortex azure spear piercing with 3 Mach shock-cones
    for (const tgt of targetList) {
      const dx = tgt.x - origin.x;
      const dy = tgt.y - origin.y;
      const ang = Math.atan2(dy, dx);
      const p = easeOutCubic(Math.min(1, t / 0.52));
      const hx = origin.x + dx * p;
      const hy = origin.y + dy * p;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 10 * perScale * (1 - t * 0.45);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * perScale * (1 - t * 0.45);
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.restore();
      for (let m = 0; m < 3; m++) {
        const u = Math.max(0, p - m * 0.2);
        const mx = origin.x + dx * u;
        const my = origin.y + dy * u;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(ang);
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 3 * (1 - t * 0.6);
        ctx.beginPath();
        ctx.ellipse(0, 0, 12 * perScale, (28 + m * 10) * perScale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (soulId === 'panlonggun' && anim.target === 'enemy') {
    // 盘龙震天击: coiling golden dragon ribbon + seismic gold dust ring
    for (const tgt of targetList) {
      const gp = easeOutCubic(Math.min(1, t / 0.5));
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 7.5 * perScale * (1 - t * 0.4);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let s = 0; s <= 20; s++) {
        const u = (s / 20) * gp;
        const px = origin.x + (tgt.x - origin.x) * u;
        const py = origin.y + (tgt.y - origin.y) * u + Math.sin(u * Math.PI * 5 - t * 10) * 28;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      drawPerspectiveSeal(ctx, tgt.x, tgt.y + 66, 36 + easeOutCubic(t) * 96 * perScale, '#facc15', t * 3, (1 - t) * fade);
    }
  } else if (soulId === 'xuanshuangren' && anim.target === 'enemy') {
    // 玄霜极冰葬: erupting glacial frost-spire crystal cage + spinning hexagonal snowflakes
    for (const tgt of targetList) {
      const grow = easeOutCubic(Math.min(1, t / 0.46));
      for (let s = -2; s <= 2; s++) {
        const h = (118 - Math.abs(s) * 20) * grow * perScale;
        ctx.save();
        ctx.translate(tgt.x + s * 22 * perScale, tgt.y + 68);
        ctx.rotate(s * 0.14);
        ctx.fillStyle = s % 2 === 0 ? '#e0f2fe' : '#22d3ee';
        ctx.globalAlpha = fade * 0.85;
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.lineTo(13 * perScale, -h * 0.25);
        ctx.lineTo(9 * perScale, 0);
        ctx.lineTo(-9 * perScale, 0);
        ctx.lineTo(-13 * perScale, -h * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (soulId === 'xingchenluopan' && anim.target === 'enemy') {
    // 星河陨落阵: celestial astrolabe above target + 5 converging star-meteors
    for (const tgt of targetList) {
      drawPerspectiveSeal(ctx, tgt.x, tgt.y - 118, 92 * perScale, '#fde047', t * 3.8, fade * (1 - t * 0.5));
      for (let m = 0; m < 5; m++) {
        const mt = (t - m * 0.08) / 0.46;
        if (mt <= 0 || mt >= 1) continue;
        const p = easeInQuad(mt);
        const mx = tgt.x + (m - 2) * 38 * (1 - p);
        const my = tgt.y - 150 + p * 185;
        ctx.save();
        ctx.strokeStyle = '#c7d2fe';
        ctx.lineWidth = 6 * (1 - mt * 0.5);
        ctx.beginPath();
        ctx.moveTo(mx + (m - 2) * 14, my - 58);
        ctx.lineTo(mx, my);
        ctx.stroke();
        drawImpactStarburst(ctx, mx, my, 24 * (1 - mt * 0.3), '#fde047', (1 - mt) * fade, 6);
        ctx.restore();
      }
    }
  } else if (soulId === 'xuanwugui' && anim.target === 'enemy') {
    // 玄武镇海印: colossal glowing hexagonal jade-gold Runic Tortoise Seal stamping down
    for (const tgt of targetList) {
      const sp = easeOutCubic(Math.min(1, t / 0.48));
      ctx.save();
      ctx.translate(tgt.x, tgt.y + 8 - (1 - sp) * 84);
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 5;
      ctx.globalAlpha = fade * (1 - Math.max(0, t - 0.7) / 0.3);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        const hx = Math.cos(a) * 68 * perScale;
        const hy = Math.sin(a) * 62 * perScale;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      drawPerspectiveSeal(ctx, tgt.x, tgt.y + 68, 40 + sp * 90 * perScale, '#2dd4bf', t * 2, (1 - t) * fade);
    }
  } else if (soulId === 'rougutu' && anim.target === 'enemy') {
    // 柔骨瞬移连踢: high-speed pink-white zigzag afterimage dashes + blossom petals
    for (const tgt of targetList) {
      ctx.save();
      ctx.strokeStyle = '#f9a8d4';
      ctx.lineWidth = 5.5 * (1 - t * 0.5);
      ctx.globalAlpha = fade * (1 - t * 0.35);
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(tgt.x - 58, tgt.y + 24);
      ctx.lineTo(tgt.x + 62, tgt.y - 36);
      ctx.lineTo(tgt.x - 42, tgt.y - 54);
      ctx.lineTo(tgt.x, tgt.y);
      ctx.stroke();
      for (let p = 0; p < 8; p++) {
        const pa = (Math.PI * 2 * p) / 8 + t * 4.5;
        const pr = 22 + t * 88 * perScale;
        ctx.fillStyle = p % 2 === 0 ? '#fce7f3' : '#f472b6';
        ctx.beginPath();
        ctx.ellipse(tgt.x + Math.cos(pa) * pr, tgt.y + Math.sin(pa) * pr * 0.65, 6, 3, pa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (soulId === 'qibaoliulita' || soulId === 'haitang' || soulId === 'xiangchang') {
    // Support souls: ascending prismatic pagoda / 9-petal mandala / golden blessing halo
    const pt = targetList[0] ?? origin;
    const cols =
      soulId === 'qibaoliulita'
        ? ['#f59e0b', '#38bdf8', '#facc15', '#34d399', '#c084fc', '#fb7185', '#fef08a']
        : soulId === 'haitang'
          ? ['#f9a8d4', '#86efac', '#fde047', '#fbcfe8']
          : ['#fde047', '#fb923c', '#fffbeb'];
    for (let i = 0; i < cols.length; i++) {
      const ang = t * 4 + (i * Math.PI * 2) / cols.length;
      const rx = (28 + Math.sin(t * Math.PI) * 58) * perScale;
      ctx.save();
      ctx.strokeStyle = cols[i];
      ctx.lineWidth = 3.6;
      ctx.globalAlpha = fade * 0.78;
      ctx.beginPath();
      ctx.moveTo(pt.x + Math.cos(ang) * rx, pt.y + 62);
      ctx.lineTo(pt.x + Math.cos(ang + 0.6) * rx * 0.6, pt.y - 120 * easeOutCubic(t));
      ctx.stroke();
      ctx.restore();
    }
    drawPerspectiveSeal(ctx, pt.x, pt.y + 64, 42 + easeOutCubic(t) * 68 * perScale, ringHex, t * 2.5, (1 - t * 0.5) * fade);
  }

  ctx.restore();
}

/**
 * Renders 3-phase cinematic Douluo-style skill VFX in 800x600 battle space:
 * Phase 1: Cast ignition ring seal + radial anime speedlines on bursts/black/red rings
 * Phase 2: Bespoke Martial Soul signature animation (all 20 souls!)
 * Phase 3: Upgraded additive-layered core 9 vfxType impacts across all targetList targets
 */
export function renderBattleVfxAnim(
  ctx: CanvasRenderingContext2D,
  anim: BattleVfxAnim,
  playerPos: VfxPoint,
  enemyPos: VfxPoint,
  aoeTargets?: VfxPoint[],
  viewportW = 800,
  viewportH = 600
): void {
  const t = Math.max(0, Math.min(1, anim.elapsed / Math.max(0.01, anim.duration)));
  const fade = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
  const burstScale = anim.isBurst ? 1.34 : 1.0;
  const ringHex = resolveRingHex(anim.ringColor, anim.color);

  const targetList: VfxPoint[] =
    anim.target === 'enemy' && anim.isAoe && aoeTargets && aoeTargets.length > 0
      ? aoeTargets
      : [anim.target === 'enemy' ? enemyPos : playerPos];
  const origin = anim.target === 'enemy' ? playerPos : enemyPos;
  const perScale = burstScale * (targetList.length > 1 ? 0.88 : 1.0);

  // Phase 1A: Subtle radial anime speedlines on bursts / black / red ring skills
  if ((anim.isBurst || anim.ringColor === 'black' || anim.ringColor === 'red') && t < 0.48) {
    const slAlpha = Math.sin((t / 0.48) * Math.PI) * 0.34;
    const cx = viewportW * 0.46;
    const cy = viewportH * 0.5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = anim.ringColor === 'red' ? '#fca5a5' : '#fef08a';
    ctx.globalAlpha = slAlpha;
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 * i) / 20 + t * 0.35;
      const rIn = 180 + Math.sin(i * 5 + t * 12) * 32;
      const rOut = Math.max(viewportW, viewportH) * 0.78;
      ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 1B: Caster 3D perspective arcane summoning seal + rising shards
  if (anim.target === 'enemy' && t < 0.44) {
    const ct = t / 0.44;
    drawPerspectiveSeal(
      ctx,
      playerPos.x,
      playerPos.y + 84,
      36 + easeOutCubic(ct) * 74,
      ringHex,
      t * 3.8,
      (1 - ct) * 0.88
    );
  }

  // Phase 2: Bespoke Martial Soul signature VFX layer
  renderSoulSignatureVfx(ctx, anim, origin, targetList, t, fade, ringHex, perScale);

  // Phase 3: Upgraded additive-core 9 vfxType impact layers across all targets
  for (let tgtIdx = 0; tgtIdx < targetList.length; tgtIdx++) {
    const pos = targetList[tgtIdx];
    ctx.save();
    ctx.globalAlpha = fade;

    switch (anim.vfxType) {
      case 'slash': {
        const slashes = [
          { ang: -0.62, delay: 0, ox: -16, oy: -26 },
          { ang: 0.48, delay: 0.09, ox: 12, oy: 6 },
          { ang: -0.18, delay: 0.18, ox: 0, oy: -10 },
          { ang: 0.92, delay: 0.25, ox: -8, oy: 12 },
          { ang: -1.02, delay: 0.31, ox: 8, oy: -14 },
        ];
        for (const s of slashes) {
          const lt = (t - s.delay) / 0.56;
          if (lt <= 0 || lt >= 1) continue;
          const p = easeOutCubic(lt);
          const span = (138 + p * 108) * perScale;
          const thick = (1 - lt * 0.65) * 16 * perScale;
          ctx.save();
          ctx.translate(pos.x + s.ox, pos.y + s.oy);
          ctx.rotate(s.ang);
          ctx.globalAlpha = (1 - lt) * fade;
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = anim.isBurst ? '#fde047' : anim.color;
          ctx.beginPath();
          ctx.moveTo(-span * 0.5, 0);
          ctx.quadraticCurveTo(0, -thick - 18 * p, span * 0.5, 8 * p);
          ctx.quadraticCurveTo(0, thick * 0.2 - 12 * p, -span * 0.5, 0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fffbeb';
          ctx.lineWidth = Math.max(1.5, 3.2 * (1 - lt));
          ctx.beginPath();
          ctx.moveTo(-span * 0.46, 0);
          ctx.quadraticCurveTo(0, -thick * 0.6 - 15 * p, span * 0.46, 6 * p);
          ctx.stroke();
          ctx.restore();
        }
        if (t > 0.16 && t < 0.56) {
          const st = (t - 0.16) / 0.4;
          drawImpactStarburst(ctx, pos.x, pos.y, (32 + Math.sin(st * Math.PI) * 58) * perScale, anim.color, (1 - st) * fade, 8);
        }
        drawPerspectiveSeal(ctx, pos.x, pos.y + 66, 22 + easeOutCubic(t) * 86 * perScale, anim.color, t * 2.2, (1 - t) * fade * 0.72);
        break;
      }

      case 'pierce': {
        const dx = pos.x - origin.x;
        const dy = pos.y - origin.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const px = -uy;
        const py = ux;
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const lt = Math.max(0, Math.min(1, (t - i * 0.045) / 0.62));
          if (lt <= 0) continue;
          const p = easeOutCubic(lt);
          const offset = (i - 2) * 14;
          const headX = origin.x + ux * (dist * p + 26) + px * offset;
          const headY = origin.y + uy * (dist * p + 26) + py * offset;
          const tailLen = (i === 2 ? 142 : 104) * perScale;
          ctx.strokeStyle = i === 2 ? '#ffffff' : anim.color;
          ctx.lineWidth = (i === 2 ? 6.5 : 3.6) * perScale * (1 - lt * 0.42);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(headX - ux * tailLen, headY - uy * tailLen);
          ctx.lineTo(headX, headY);
          ctx.stroke();
        }
        for (const delay of [0.12, 0.28]) {
          const rt = Math.max(0, (t - delay) / (1 - delay));
          if (rt <= 0) continue;
          const ringR = 18 + easeOutCubic(rt) * 82 * perScale;
          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate(ang);
          ctx.strokeStyle = delay === 0.12 ? '#e0f2fe' : anim.color;
          ctx.lineWidth = 4 * (1 - rt);
          ctx.beginPath();
          ctx.ellipse(0, 0, ringR * 0.36, ringR, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        if (t > 0.24 && t < 0.62) {
          drawImpactStarburst(ctx, pos.x, pos.y, 46 * perScale, anim.color, (1 - (t - 0.24) / 0.38) * fade, 6);
        }
        break;
      }

      case 'hammer': {
        const impactT = Math.min(1, t / 0.38);
        const waveT = Math.max(0, (t - 0.28) / 0.72);
        const hammerY = pos.y - 210 * (1 - easeInQuad(impactT)) - 12;
        const hw = 54 * perScale;
        const hh = 32 * perScale;
        const hammerImg = getMartialSoulImage('haotianchui');

        ctx.save();
        ctx.translate(pos.x, hammerY);
        ctx.rotate(-0.46 + impactT * 0.58);
        ctx.globalAlpha = fade * 0.96;

        if (hammerImg) {
          // Hand-painted Haotian Hammer fast path (1 GPU drawImage + crimson-gold glow sprite!)
          const glowR = 88 * perScale;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade * 0.45;
          ctx.drawImage(getGlowSprite(anim.isBurst ? '#facc15' : '#ef4444'), -glowR, -glowR, glowR * 2, glowR * 2);
          ctx.restore();
          const dh = 186 * perScale;
          const dw = dh * (hammerImg.naturalWidth / Math.max(1, hammerImg.naturalHeight));
          ctx.drawImage(hammerImg, -dw * 0.5, -dh * 0.58, dw, dh);
          drawJaggedBolt(ctx, -hw + 8, -hh - 16, hw - 8, hh - 38, 5, 7, t * 22, '#fde047', 2.4);
          ctx.restore();
        } else {
          // Vector fallback when image isn't ready
          const shaftG = ctx.createLinearGradient(-5.5, 0, 5.5, 0);
          shaftG.addColorStop(0, '#1c1917');
          shaftG.addColorStop(0.42, '#92400e');
          shaftG.addColorStop(0.58, '#fde68a');
          shaftG.addColorStop(1, '#1c1917');
          ctx.fillStyle = shaftG;
          ctx.fillRect(-5.5, -16, 11, 92);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.6;
          for (let ry = 4; ry <= 62; ry += 12) {
            ctx.beginPath();
            ctx.moveTo(-5.5, ry);
            ctx.lineTo(5.5, ry + 5);
            ctx.stroke();
          }
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 79, 8, 0, Math.PI * 2);
          ctx.stroke();

          const headG = ctx.createLinearGradient(-hw, -hh - 30, hw, hh - 30);
          headG.addColorStop(0, '#475569');
          headG.addColorStop(0.35, '#1e293b');
          headG.addColorStop(0.7, '#0f172a');
          headG.addColorStop(1, anim.isBurst ? '#f59e0b' : '#334155');
          ctx.fillStyle = headG;
          ctx.strokeStyle = anim.isBurst ? '#fde047' : '#f87171';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(-hw * 0.82, -hh - 34);
          ctx.lineTo(hw * 0.82, -hh - 34);
          ctx.lineTo(hw, -hh * 0.45 - 34);
          ctx.lineTo(hw, hh * 0.45 - 34);
          ctx.lineTo(hw * 0.82, hh - 34);
          ctx.lineTo(-hw * 0.82, hh - 34);
          ctx.lineTo(-hw, hh * 0.45 - 34);
          ctx.lineTo(-hw, -hh * 0.45 - 34);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(-12, -hh - 34);
          ctx.lineTo(0, -hh - 50);
          ctx.lineTo(12, -hh - 34);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(-hw + 3, -hh * 0.65 - 34, 9, hh * 1.3);
          ctx.fillRect(hw - 12, -hh * 0.65 - 34, 9, hh * 1.3);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-hw * 0.56, -hh - 33);
          ctx.lineTo(-hw * 0.56, hh - 35);
          ctx.moveTo(hw * 0.56, -hh - 33);
          ctx.lineTo(hw * 0.56, hh - 35);
          ctx.stroke();

          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(0, -34, 13 * perScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fffbeb';
          ctx.beginPath();
          ctx.moveTo(0, -47);
          ctx.lineTo(11 * perScale, -34);
          ctx.lineTo(0, -21);
          ctx.lineTo(-11 * perScale, -34);
          ctx.closePath();
          ctx.fill();
          drawJaggedBolt(ctx, -hw + 8, -hh - 22, hw - 8, hh - 46, 5, 7, t * 22, '#fde047', 2.2);
          ctx.restore();
        }

        if (waveT > 0) {
          drawImpactStarburst(ctx, pos.x, pos.y + 42, 74 * perScale * (1 - waveT * 0.35), '#f97316', (1 - waveT) * fade, 10);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (const d of [0, 0.16]) {
            const wt = Math.max(0, (waveT - d) / (1 - d));
            if (wt <= 0) continue;
            const rx = (42 + easeOutCubic(wt) * 165) * perScale;
            const ry = (14 + easeOutCubic(wt) * 44) * perScale;
            ctx.strokeStyle = d === 0 ? '#fde047' : '#ef4444';
            ctx.lineWidth = 7 * (1 - wt);
            ctx.globalAlpha = (1 - wt) * fade;
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y + 68, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
        break;
      }

      case 'vine': {
        const grow = easeOutCubic(Math.min(1, t / 0.52));
        drawPerspectiveSeal(ctx, pos.x, pos.y + 66, 66 * perScale, '#fde047', t * 2.4, fade * 0.78);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          const phase = (i * Math.PI * 2) / 6;
          ctx.strokeStyle = i % 2 === 0 ? '#e0f2fe' : anim.color;
          ctx.lineWidth = (i % 2 === 0 ? 4.5 : 6.6) * perScale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          const steps = 20;
          const maxSteps = Math.max(2, Math.floor(steps * grow));
          for (let s = 0; s <= maxSteps; s++) {
            const u = s / steps;
            const vx = pos.x + Math.sin(u * Math.PI * 3.5 + phase) * (62 - u * 16) * perScale;
            const vy = pos.y + 72 - u * 174;
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.stroke();
        }
        ctx.restore();
        break;
      }

      case 'fire': {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (t < 0.36 && anim.target === 'enemy') {
          const mt = t / 0.36;
          const mx = origin.x + (pos.x - origin.x) * mt;
          const my = origin.y + (pos.y - origin.y) * mt;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 12 * (1 - mt * 0.25);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(origin.x, origin.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
        const w = (54 + Math.sin(t * Math.PI) * 58) * perScale;
        const h = 250 * easeOutCubic(Math.min(1, t / 0.44));
        const g = ctx.createLinearGradient(pos.x, pos.y + 74, pos.x, pos.y + 74 - h);
        g.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
        g.addColorStop(0.42, 'rgba(249, 115, 22, 0.88)');
        g.addColorStop(1, 'rgba(185, 28, 28, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 66 - h * 0.45, w, h * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        drawPerspectiveSeal(ctx, pos.x, pos.y + 68, (34 + t * 104) * perScale, '#fb923c', t * 3.1, (1 - t * 0.7) * fade);
        ctx.restore();
        break;
      }

      case 'poison': {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) {
          const lt = Math.max(0, (t - i * 0.1) / 0.9);
          if (lt <= 0) continue;
          const r = (26 + easeOutCubic(lt) * 98) * perScale;
          const pg = ctx.createRadialGradient(pos.x, pos.y + 8, r * 0.15, pos.x, pos.y + 8, r);
          pg.addColorStop(0, 'rgba(167, 243, 208, 0.25)');
          pg.addColorStop(0.65, 'rgba(34, 197, 94, 0.55)');
          pg.addColorStop(1, 'rgba(88, 28, 135, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y + 8, r, 0, Math.PI * 2);
          ctx.fill();
        }
        drawPerspectiveSeal(ctx, pos.x, pos.y + 64, 64 * perScale, '#a855f7', -t * 3.2, fade * 0.85);
        for (let i = 0; i < 12; i++) {
          const ang = (Math.PI * 2 * i) / 12 + t * 3.2;
          const dist = (22 + t * 72) * perScale;
          ctx.fillStyle = i % 2 === 0 ? '#86efac' : '#e879f9';
          ctx.beginPath();
          ctx.arc(pos.x + Math.cos(ang) * dist, pos.y + Math.sin(ang) * dist * 0.58, 5.5 * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }

      case 'shadow': {
        const r = (34 + easeOutCubic(t) * 84) * perScale;
        ctx.save();
        const vg = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, r);
        vg.addColorStop(0, 'rgba(15, 3, 28, 0.86)');
        vg.addColorStop(0.58, 'rgba(147, 51, 234, 0.52)');
        vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 4 * (1 - t);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.stroke();

        const drawClaw = (x1: number, y1: number, x2: number, y2: number, prog: number) => {
          ctx.strokeStyle = '#f5d0fe';
          ctx.lineWidth = 8.5 * (1 - prog * 0.52) * perScale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + (x2 - x1) * prog, y1 + (y2 - y1) * prog);
          ctx.stroke();
        };
        drawClaw(pos.x - 82, pos.y - 76, pos.x + 82, pos.y + 76, Math.min(1, t / 0.4));
        if (t > 0.1) drawClaw(pos.x + 82, pos.y - 76, pos.x - 82, pos.y + 76, Math.min(1, (t - 0.1) / 0.4));
        if (t > 0.2) drawClaw(pos.x - 88, pos.y, pos.x + 88, pos.y - 12, Math.min(1, (t - 0.2) / 0.4));
        if (t > 0.3) drawClaw(pos.x, pos.y - 84, pos.x, pos.y + 84, Math.min(1, (t - 0.3) / 0.4));
        ctx.restore();
        break;
      }

      case 'shield': {
        const r = (60 + easeOutCubic(Math.min(1, t / 0.35)) * 32) * perScale;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const [dir, col, mul] of [
          [1, '#fde047', 1.0],
          [-1.5, '#38bdf8', 0.78],
        ] as Array<[number, string, number]>) {
          ctx.save();
          ctx.translate(pos.x, pos.y + 8);
          ctx.rotate(t * dir * 1.1);
          ctx.strokeStyle = col;
          ctx.fillStyle = dir === 1 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(250, 204, 21, 0.1)';
          ctx.lineWidth = dir === 1 ? 3.8 : 2.6;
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
        ctx.restore();
        break;
      }

      case 'light': {
        const bw = (38 + Math.sin(t * Math.PI) * 52) * perScale;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const beamG = ctx.createLinearGradient(pos.x - bw, 0, pos.x + bw, 0);
        beamG.addColorStop(0, 'rgba(254, 240, 138, 0)');
        beamG.addColorStop(0.5, 'rgba(255, 251, 235, 0.36)');
        beamG.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beamG;
        ctx.fillRect(pos.x - bw, 0, bw * 2, pos.y + 84);

        drawImpactStarburst(ctx, pos.x, pos.y - 8, 52 * perScale, anim.isBurst ? '#fde047' : anim.color, fade * 0.62, 8);
        drawPerspectiveSeal(ctx, pos.x, pos.y + 66, (34 + easeOutCubic(t) * 124) * perScale, anim.isBurst ? '#fde047' : anim.color, t * 2.4, (1 - t * 0.45) * fade * 0.85);
        ctx.restore();
        break;
      }
    }

    ctx.restore();
  }
}

/**
 * Renders the iconic Douluo Dalu diagonal "亮环喊招" cut-in banner.
 * Supports dual-portrait layout for Martial Soul Fusion skills (武魂融合技),
 * animated sweeping light streaks, and right-side ring emblem crest.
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
  const scrimAlpha = (isFusion ? 0.62 : cutIn.isResonanceBurst ? 0.54 : 0.28) * alpha;
  ctx.fillStyle = `rgba(6, 8, 16, ${scrimAlpha})`;
  ctx.fillRect(0, 0, viewportW, viewportH);

  // Banner clears the compact MHXY top HUD (y=8..98)
  const bannerY = 114;
  const bannerH = isFusion ? 86 : cutIn.isResonanceBurst ? 82 : 72;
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

  const accent = isFusion || cutIn.isResonanceBurst ? '#fde047' : cutIn.accentColor || soulColor;

  // Animated diagonal light speed-streaks sweeping inside banner strip
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, bannerY);
  ctx.lineTo(viewportW * 0.92, bannerY);
  ctx.lineTo(viewportW * 0.84, bannerY + bannerH);
  ctx.lineTo(0, bannerY + bannerH);
  ctx.closePath();
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  const sweepX = -120 + t * (viewportW * 1.15);
  const sweepG = ctx.createLinearGradient(sweepX - 70, 0, sweepX + 70, 0);
  sweepG.addColorStop(0, 'rgba(255,255,255,0)');
  sweepG.addColorStop(0.5, 'rgba(255,251,235,0.28)');
  sweepG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sweepG;
  ctx.fillRect(sweepX - 80, bannerY, 160, bannerH);
  for (let i = 0; i < 4; i++) {
    const lx = ((cutIn.elapsed * 640 + i * 210) % (viewportW * 0.95));
    ctx.strokeStyle = i % 2 === 0 ? accent : '#fffbeb';
    ctx.globalAlpha = 0.25 * alpha;
    ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(lx, bannerY + 12 + i * 16);
    ctx.lineTo(lx + 96, bannerY + 12 + i * 16);
    ctx.stroke();
  }
  ctx.restore();

  // Glowing top & bottom border accent lines (2-pass unblurred glow!)
  ctx.beginPath();
  ctx.moveTo(0, bannerY);
  ctx.lineTo(viewportW * 0.92, bannerY);
  ctx.moveTo(0, bannerY + bannerH);
  ctx.lineTo(viewportW * 0.84, bannerY + bannerH);
  ctx.strokeStyle = isFusion ? '#f97316' : accent;
  ctx.globalAlpha = alpha * 0.35;
  ctx.lineWidth = isFusion || cutIn.isResonanceBurst ? 8 : 6;
  ctx.stroke();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = accent;
  ctx.lineWidth = isFusion || cutIn.isResonanceBurst ? 3.2 : 2.2;
  ctx.stroke();

  // Portrait medallions clipped inside the banner left side
  let textX = 34;
  if (isDual && portraitImg && secondaryPortraitImg) {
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

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(123, bannerY + 2);
    ctx.lineTo(112, bannerY + bannerH * 0.42);
    ctx.lineTo(119, bannerY + bannerH * 0.56);
    ctx.lineTo(107, bannerY + bannerH - 2);
    ctx.strokeStyle = '#f97316';
    ctx.globalAlpha = alpha * 0.45;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.6;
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

  // Right-side luminous ring emblem crest when cutIn.ringIndex is present
  if (cutIn.ringIndex && cutIn.ringIndex >= 1 && cutIn.ringIndex <= 9) {
    const cx = viewportW * 0.72;
    const cy = bannerY + bannerH * 0.5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = accent;
    ctx.globalAlpha = alpha * 0.35;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, t * 2, t * 2 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fffbeb';
    ctx.font = 'bold 16px "STKaiti", "KaiTi", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`第${cutIn.ringIndex}环`, cx, cy);
    ctx.restore();
  }

  ctx.fillStyle = accent;
  ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(cutIn.label, textX, bannerY + bannerH * 0.3);

  ctx.fillStyle = '#fffbeb';
  ctx.strokeStyle = 'rgba(10, 8, 18, 0.9)';
  ctx.lineWidth = 4;
  ctx.font = isFusion
    ? 'bold 35px "STKaiti", "KaiTi", "Songti SC", serif'
    : cutIn.isResonanceBurst
      ? 'bold 33px "STKaiti", "KaiTi", "Songti SC", serif'
      : 'bold 27px "STKaiti", "KaiTi", "Songti SC", serif';
  const titleText = `${cutIn.skillName}${isFusion || cutIn.isResonanceBurst ? '！' : ''}`;
  ctx.strokeText(titleText, textX, bannerY + bannerH * 0.7);
  ctx.fillText(titleText, textX, bannerY + bannerH * 0.7);

  ctx.restore();
}
