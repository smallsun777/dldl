import { AvatarId, Direction, SoulRing } from '../types';
import { getRingHexColor } from '../systems/progression';
import { getBeastSpriteImage, getHeroSpriteImage, getMartialSoulImage } from './assets';

const spriteCache = new Map<string, HTMLCanvasElement>();
const battleHumanCache = new Map<string, HTMLCanvasElement>();
const glowSpriteCache = new Map<string, HTMLCanvasElement>();

/**
 * Returns a cached 64x64 radial glow sprite for a given CSS color (zero shadowBlur cost!).
 */
export function getGlowSprite(color: string): HTMLCanvasElement {
  const cached = glowSpriteCache.get(color);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext('2d')!;
  const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, '#fffbeb');
  grad.addColorStop(0.28, color);
  grad.addColorStop(0.68, `${color}44`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 64, 64);
  glowSpriteCache.set(color, c);
  return c;
}

export interface AvatarDef {
  id: AvatarId;
  name: string;
  tag: string;
  description: string;
  hairMain: string;
  hairLight: string;
  robeMain: string;
  robeDark: string;
  accent: string;
  capeColor: string;
  pantsColor: string;
  isFemale?: boolean;
  hasHeadband?: boolean;
}

export const AVATAR_LIST: AvatarDef[] = [
  {
    id: 'swordsman',
    name: '玄衣唐风',
    tag: '蓝银剑影',
    description: '玄青鎏金长战袍配墨发银冠，沉稳凌厉的斗罗动画青年魂师风范。',
    hairMain: '#131b2e',
    hairLight: '#475f8a',
    robeMain: '#234a9e',
    robeDark: '#122044',
    accent: '#e8c164',
    capeColor: '#0e1629',
    pantsColor: '#1a2234',
  },
  {
    id: 'flame_boy',
    name: '金发战尊',
    tag: '邪眸霸气',
    description: '金发白金皇室战袍配赤红披风，英挺威猛、霸气四溢。',
    hairMain: '#d97706',
    hairLight: '#fde047',
    robeMain: '#e2e8f0',
    robeDark: '#334155',
    accent: '#f6cb52',
    capeColor: '#7f1d1d',
    pantsColor: '#1e293b',
  },
  {
    id: 'jade_girl',
    name: '柔骨灵姝',
    tag: '粉裙长辫',
    description: '超长蝎子辫配粉白渐层刺绣长裙与丝带短靴，灵秀动人。',
    hairMain: '#3e2318',
    hairLight: '#6b4230',
    robeMain: '#f472b6',
    robeDark: '#9d174d',
    accent: '#f3d27a',
    capeColor: '#be185d',
    pantsColor: '#831843',
    isFemale: true,
  },
  {
    id: 'silver_girl',
    name: '星冠冷姝',
    tag: '幽冥仙姿',
    description: '银紫长发配玄紫鎏金修身礼服长袍，清贵孤傲、自带威仪。',
    hairMain: '#cbd5e1',
    hairLight: '#ffffff',
    robeMain: '#6330b8',
    robeDark: '#261254',
    accent: '#7dd3fc',
    capeColor: '#1c1644',
    pantsColor: '#2b2459',
    isFemale: true,
  },
];

export function getAvatarDef(avatarId: AvatarId | string): AvatarDef {
  return AVATAR_LIST.find((a) => a.id === avatarId) ?? AVATAR_LIST[0];
}

interface HumanoidStyle {
  hairMain: string;
  hairLight: string;
  robeMain: string;
  robeDark: string;
  accent: string;
  pantsColor: string;
  capeColor?: string;
  isFemale?: boolean;
  hasHeadband?: boolean;
}

const INK = '#2b1e1a';

function makeSmoothCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [c, ctx];
}

/**
 * Slender ~6-head heroic Donghua overworld character (40x54).
 */
function renderOverworldHumanoid(
  style: HumanoidStyle,
  dir: Direction,
  frame: number
): HTMLCanvasElement {
  const [c, ctx] = makeSmoothCanvas(40, 54);
  const stride = frame === 1 ? 2.6 : -2.6;
  const bob = frame === 1 ? -1 : 0;

  ctx.save();
  if (dir === 'left') {
    ctx.translate(40, 0);
    ctx.scale(-1, 1);
  }
  const isSide = dir === 'left' || dir === 'right';
  const isBack = dir === 'up';

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Slender legs & boots
  ctx.fillStyle = style.pantsColor;
  ctx.beginPath();
  ctx.roundRect(isSide ? 16 + stride * 0.6 : 15.5, 34 + bob, 3.6, 15, 1.8);
  ctx.roundRect(isSide ? 20 - stride * 0.6 : 21, 34 + bob, 3.6, 15, 1.8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#291c15';
  ctx.beginPath();
  ctx.roundRect(isSide ? 15 + stride * 0.6 : 14.8, 45 + bob, 4.6, 4.8, 1.8);
  ctx.roundRect(isSide ? 19.5 - stride * 0.6 : 20.6, 45 + bob, 4.6, 4.8, 1.8);
  ctx.fill();
  ctx.stroke();

  // Flowing cloak
  if (isBack || isSide) {
    const cg = ctx.createLinearGradient(12, 18 + bob, 26, 46 + bob);
    cg.addColorStop(0, style.capeColor ?? style.robeDark);
    cg.addColorStop(1, '#101320');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(isSide ? 14 : 12, 18 + bob);
    ctx.quadraticCurveTo(isSide ? 7 : 20, 34 + bob, isSide ? 11 : 28, 46 + bob);
    ctx.lineTo(isSide ? 22 : 12, 46 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Long Xuanhuan robe
  const rg = ctx.createLinearGradient(12, 18 + bob, 28, 44 + bob);
  rg.addColorStop(0, style.robeMain);
  rg.addColorStop(1, style.robeDark);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(isSide ? 15 : 13.5, 18 + bob);
  ctx.lineTo(isSide ? 25 : 26.5, 18 + bob);
  ctx.lineTo(isSide ? 27 : 28.5, 41 + bob);
  ctx.quadraticCurveTo(20, 44 + bob, isSide ? 13 : 11.5, 41 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sash
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.roundRect(isSide ? 15 : 13.5, 26 + bob, isSide ? 10 : 13, 2.5, 1);
  ctx.fill();

  // Sleeves
  ctx.fillStyle = style.robeMain;
  ctx.beginPath();
  ctx.roundRect(isSide ? 21 : 10.5, 19 + bob, 3.6, 11, 1.8);
  if (!isSide) ctx.roundRect(26, 19 + bob, 3.6, 11, 1.8);
  ctx.fill();
  ctx.stroke();

  // Back hair
  if (style.isFemale) {
    ctx.fillStyle = style.hairMain;
    ctx.beginPath();
    ctx.moveTo(14.5, 10 + bob);
    ctx.quadraticCurveTo(12, 22 + bob, 14, 30 + bob);
    ctx.lineTo(26, 30 + bob);
    ctx.quadraticCurveTo(28, 22 + bob, 25.5, 10 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Neck + sculpted face
  ctx.fillStyle = '#e8bca0';
  ctx.fillRect(18.5, 14 + bob, 3, 4);

  const hg = ctx.createRadialGradient(19.5, 9.5 + bob, 1.5, 20, 10 + bob, 6.5);
  hg.addColorStop(0, '#ffecdf');
  hg.addColorStop(1, '#e8b496');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(15.3, 7 + bob);
  ctx.lineTo(15.5, 11.5 + bob);
  ctx.quadraticCurveTo(17.5, 15.2 + bob, 20, 16.2 + bob);
  ctx.quadraticCurveTo(22.5, 15.2 + bob, 24.5, 11.5 + bob);
  ctx.lineTo(24.7, 7 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hair & crown
  const hairG = ctx.createLinearGradient(14, 2 + bob, 26, 12 + bob);
  hairG.addColorStop(0, style.hairLight);
  hairG.addColorStop(1, style.hairMain);
  ctx.fillStyle = hairG;
  if (isBack) {
    ctx.beginPath();
    ctx.ellipse(20, 9.5 + bob, 5.6, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(14.3, 9.5 + bob);
    ctx.quadraticCurveTo(14.2, 4 + bob, 20, 3.5 + bob);
    ctx.quadraticCurveTo(25.8, 4 + bob, 25.7, 9.5 + bob);
    ctx.quadraticCurveTo(22.5, 7.5 + bob, 20, 9 + bob);
    ctx.quadraticCurveTo(17.5, 7.5 + bob, 14.3, 9.5 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(18.2, 0.8 + bob, 3.6, 3.3, 1.4);
    ctx.fill();
    ctx.stroke();

    if (style.hasHeadband) {
      ctx.fillStyle = style.accent;
      ctx.fillRect(14.8, 6.8 + bob, 10.4, 1.8);
    }

    ctx.fillStyle = '#141724';
    if (isSide) {
      ctx.fillRect(21.2, 10.2 + bob, 2, 1.2);
    } else {
      ctx.fillRect(17, 10.2 + bob, 1.8, 1.2);
      ctx.fillRect(21.2, 10.2 + bob, 1.8, 1.2);
    }
  }

  ctx.restore();
  return c;
}

function buildHumanoid(key: string, style: HumanoidStyle): void {
  const dirs: Direction[] = ['down', 'up', 'left', 'right'];
  for (const dir of dirs) {
    for (let f = 0; f < 2; f++) {
      spriteCache.set(`${key}_${dir}_${f}`, renderOverworldHumanoid(style, dir, f));
    }
  }
}

/**
 * Painterly ~6.5-head Donghua Xuanhuan battle cultivator (160x200).
 */
function renderDetailedBattleHumanoid(
  style: HumanoidStyle,
  facingRight: boolean
): HTMLCanvasElement {
  const [c, ctx] = makeSmoothCanvas(160, 200);

  ctx.save();
  if (!facingRight) {
    ctx.translate(160, 0);
    ctx.scale(-1, 1);
  }

  ctx.strokeStyle = 'rgba(28, 20, 18, 0.88)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Flowing silk spirit ribbon behind cultivator
  const ribG = ctx.createLinearGradient(14, 70, 82, 170);
  ribG.addColorStop(0, style.accent);
  ribG.addColorStop(0.5, style.robeMain);
  ribG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.strokeStyle = ribG;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(68, 72);
  ctx.bezierCurveTo(28, 64, 16, 118, 28, 152);
  ctx.moveTo(86, 98);
  ctx.bezierCurveTo(38, 112, 18, 146, 36, 176);
  ctx.stroke();
  ctx.restore();

  // Layered wind-blown cloak
  const cg = ctx.createLinearGradient(16, 56, 76, 176);
  cg.addColorStop(0, style.capeColor ?? style.robeDark);
  cg.addColorStop(0.6, style.robeDark);
  cg.addColorStop(1, '#090d16');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(68, 58);
  ctx.bezierCurveTo(34, 78, 16, 128, 14, 168);
  ctx.quadraticCurveTo(38, 178, 62, 162);
  ctx.quadraticCurveTo(72, 124, 78, 64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back & braced athletic legs
  const legG = ctx.createLinearGradient(50, 116, 108, 188);
  legG.addColorStop(0, style.pantsColor);
  legG.addColorStop(1, '#0b101b');
  ctx.fillStyle = legG;
  ctx.beginPath();
  ctx.moveTo(62, 118);
  ctx.lineTo(75, 118);
  ctx.lineTo(64, 182);
  ctx.lineTo(50, 182);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(79, 118);
  ctx.lineTo(96, 118);
  ctx.lineTo(110, 182);
  ctx.lineTo(94, 182);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ornate martial boots with gold rim
  ctx.fillStyle = '#241812';
  ctx.beginPath();
  ctx.moveTo(47, 172);
  ctx.lineTo(66, 172);
  ctx.lineTo(69, 191);
  ctx.lineTo(44, 191);
  ctx.closePath();
  ctx.moveTo(92, 172);
  ctx.lineTo(112, 172);
  ctx.lineTo(122, 191);
  ctx.lineTo(92, 191);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = style.accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(47, 174);
  ctx.lineTo(66, 174);
  ctx.moveTo(92, 174);
  ctx.lineTo(112, 174);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(28, 20, 18, 0.88)';

  // Flowing split Xuanhuan robe lower hem with embroidered border
  const rg = ctx.createLinearGradient(54, 56, 108, 168);
  rg.addColorStop(0, style.robeMain);
  rg.addColorStop(0.55, style.robeDark);
  rg.addColorStop(1, '#0c101c');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(60, 100);
  ctx.lineTo(96, 100);
  ctx.quadraticCurveTo(114, 138, 105, 168);
  ctx.lineTo(88, 152);
  ctx.lineTo(74, 170);
  ctx.quadraticCurveTo(50, 146, 60, 100);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Embroidered gold hem trim
  ctx.strokeStyle = style.accent;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(57, 152);
  ctx.lineTo(73, 167);
  ctx.lineTo(88, 149);
  ctx.lineTo(104, 165);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(28, 20, 18, 0.88)';
  ctx.lineWidth = 1.6;

  // Tailored Xuanhuan chest coat & crossed lapels
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(59, 59);
  ctx.lineTo(99, 59);
  ctx.lineTo(95, 104);
  ctx.lineTo(63, 104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // High standing collar & diagonal lapel trim
  ctx.strokeStyle = style.accent;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(69, 57);
  ctx.lineTo(83, 88);
  ctx.lineTo(92, 57);
  ctx.stroke();

  // Jade belt clasp
  ctx.strokeStyle = 'rgba(28, 20, 18, 0.88)';
  ctx.lineWidth = 1.5;
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.roundRect(61, 97, 36, 7, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(82, 100.5, 3, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted shoulder armor & flowing sleeve
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.moveTo(52, 65);
  ctx.quadraticCurveTo(60, 54, 70, 62);
  ctx.lineTo(64, 70);
  ctx.closePath();
  ctx.moveTo(88, 62);
  ctx.quadraticCurveTo(98, 54, 108, 66);
  ctx.lineTo(94, 70);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Forward sword-gesture arm & flowing cuff
  ctx.fillStyle = style.robeMain;
  ctx.beginPath();
  ctx.moveTo(93, 66);
  ctx.lineTo(124, 75);
  ctx.quadraticCurveTo(122, 92, 106, 94);
  ctx.lineTo(89, 80);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bracer & extended martial hand
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.roundRect(114, 73, 10, 9, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f2c6a9';
  ctx.beginPath();
  ctx.ellipse(129, 78, 6, 3.8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Slender neck
  ctx.fillStyle = '#e4b293';
  ctx.fillRect(73, 47, 12, 13);

  // Flowing dark hair locks in back
  const hBg = ctx.createLinearGradient(40, 24, 74, 114);
  hBg.addColorStop(0, style.hairMain);
  hBg.addColorStop(1, '#090b12');
  ctx.fillStyle = hBg;
  ctx.beginPath();
  if (style.isFemale) {
    ctx.moveTo(64, 24);
    ctx.bezierCurveTo(36, 56, 30, 96, 44, 126);
    ctx.quadraticCurveTo(58, 104, 74, 88);
    ctx.closePath();
  } else {
    ctx.moveTo(64, 24);
    ctx.bezierCurveTo(44, 42, 42, 68, 52, 82);
    ctx.quadraticCurveTo(62, 64, 72, 56);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // Refined heroic Donghua face (three-quarter view)
  const faceG = ctx.createRadialGradient(80, 32, 4, 81, 36, 17);
  faceG.addColorStop(0, '#fff0e5');
  faceG.addColorStop(0.75, '#f0c0a2');
  faceG.addColorStop(1, '#da9e7c');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.moveTo(67, 22);
  ctx.lineTo(68, 37);
  ctx.quadraticCurveTo(75, 48, 86, 51);
  ctx.quadraticCurveTo(94, 44, 95, 33);
  ctx.lineTo(94, 21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered swept front bangs & hair crown
  const hg = ctx.createLinearGradient(62, 8, 98, 34);
  hg.addColorStop(0, style.hairLight);
  hg.addColorStop(0.6, style.hairMain);
  hg.addColorStop(1, '#0a0c14');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(63, 33);
  ctx.quadraticCurveTo(65, 13, 83, 13);
  ctx.quadraticCurveTo(98, 15, 96, 27);
  ctx.lineTo(91, 21);
  ctx.lineTo(86, 29);
  ctx.lineTo(79, 20);
  ctx.lineTo(72, 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crown bun + ornamental hairpin
  ctx.beginPath();
  ctx.roundRect(72, 6, 11, 9, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = style.accent;
  ctx.fillRect(71, 13, 13, 3);

  if (style.hasHeadband) {
    ctx.fillStyle = style.accent;
    ctx.beginPath();
    ctx.roundRect(65, 20.5, 30, 4, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sharp sword-brows & refined eyes
  ctx.strokeStyle = style.hairMain;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(77, 29.5);
  ctx.lineTo(85, 28);
  ctx.moveTo(88.5, 28);
  ctx.lineTo(94.5, 29);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(81.5, 32.2, 3.2, 1.5, 0, 0, Math.PI * 2);
  ctx.ellipse(91, 32.2, 2.5, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#141926';
  ctx.beginPath();
  ctx.arc(82, 32.2, 1.6, 0, Math.PI * 2);
  ctx.arc(91.2, 32.2, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Subtle nose & composed lip line
  ctx.strokeStyle = 'rgba(130, 72, 48, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(88.5, 34);
  ctx.lineTo(89.5, 39);
  ctx.moveTo(83, 43.5);
  ctx.lineTo(88, 43);
  ctx.stroke();

  ctx.restore();
  return c;
}

const NPC_STYLES: Record<string, HumanoidStyle> = {
  npc_suyuntao: {
    hairMain: '#0f172a',
    hairLight: '#3b4f70',
    robeMain: '#cbd5e1',
    robeDark: '#475569',
    accent: '#38bdf8',
    pantsColor: '#334155',
    capeColor: '#1e3a8a',
  },
  npc_apothecary: {
    hairMain: '#cbd5e1',
    hairLight: '#f8fafc',
    robeMain: '#7e22ce',
    robeDark: '#4c1d95',
    accent: '#fde047',
    pantsColor: '#3b0764',
    isFemale: true,
  },
  npc_elder: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#92400e',
    robeDark: '#451a03',
    accent: '#fbbf24',
    pantsColor: '#291c15',
  },
  npc_traveler: {
    hairMain: '#7c2d12',
    hairLight: '#b45309',
    robeMain: '#15803d',
    robeDark: '#052e16',
    accent: '#facc15',
    pantsColor: '#1e293b',
  },
  npc_master_yu: {
    hairMain: '#334155',
    hairLight: '#64748b',
    robeMain: '#57534e',
    robeDark: '#292524',
    accent: '#facc15',
    pantsColor: '#1c1917',
    capeColor: '#44403c',
  },
  npc_xiao: {
    hairMain: '#0f172a',
    hairLight: '#334155',
    robeMain: '#b91c1c',
    robeDark: '#450a0a',
    accent: '#cbd5e1',
    pantsColor: '#1e293b',
    capeColor: '#450a0a',
    hasHeadband: true,
  },
  npc_deacon: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#94a3b8',
    robeDark: '#475569',
    accent: '#eab308',
    pantsColor: '#334155',
    capeColor: '#ca8a04',
  },
  npc_arena_host: {
    hairMain: '#1e293b',
    hairLight: '#475569',
    robeMain: '#d97706',
    robeDark: '#78350f',
    accent: '#fef08a',
    pantsColor: '#451a03',
    capeColor: '#78350f',
  },
  npc_liulong: {
    hairMain: '#7f1d1d',
    hairLight: '#ef4444',
    robeMain: '#ea580c',
    robeDark: '#7c2d12',
    accent: '#fde047',
    pantsColor: '#27272a',
    capeColor: '#7c2d12',
  },
  npc_lingfeng: {
    hairMain: '#115e59',
    hairLight: '#2dd4bf',
    robeMain: '#0f766e',
    robeDark: '#042f2e',
    accent: '#a7f3d0',
    pantsColor: '#1e293b',
    capeColor: '#042f2e',
  },
  npc_tangsan: {
    hairMain: '#0f172a',
    hairLight: '#3b82f6',
    robeMain: '#1d4ed8',
    robeDark: '#172554',
    accent: '#38bdf8',
    pantsColor: '#0f172a',
    capeColor: '#172554',
  },
  npc_forge: {
    hairMain: '#57534e',
    hairLight: '#a8a29e',
    robeMain: '#b45309',
    robeDark: '#451a03',
    accent: '#f97316',
    pantsColor: '#292524',
    hasHeadband: true,
  },
  npc_flender: {
    hairMain: '#78350f',
    hairLight: '#d97706',
    robeMain: '#4d7c0f',
    robeDark: '#1a2e05',
    accent: '#facc15',
    pantsColor: '#1c1917',
    capeColor: '#365314',
  },
  npc_zhao: {
    hairMain: '#451a03',
    hairLight: '#92400e',
    robeMain: '#9a3412',
    robeDark: '#431407',
    accent: '#fde047',
    pantsColor: '#292524',
    capeColor: '#431407',
  },
  npc_dugubo: {
    hairMain: '#15803d',
    hairLight: '#4ade80',
    robeMain: '#166534',
    robeDark: '#052e16',
    accent: '#86efac',
    pantsColor: '#052e16',
    capeColor: '#064e3b',
  },
  npc_daimubai: {
    hairMain: '#eab308',
    hairLight: '#fef08a',
    robeMain: '#cbd5e1',
    robeDark: '#475569',
    accent: '#0ea5e9',
    pantsColor: '#1e293b',
    capeColor: '#0f172a',
  },
  npc_huliena: {
    hairMain: '#f472b6',
    hairLight: '#fbcfe8',
    robeMain: '#be185d',
    robeDark: '#500724',
    accent: '#fde047',
    pantsColor: '#500724',
    isFemale: true,
  },
  npc_tower: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#4338ca',
    robeDark: '#1e1b4b',
    accent: '#38bdf8',
    pantsColor: '#1e1b4b',
    capeColor: '#1e1b4b',
  },
};

function makeBeast(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const [c, ctx] = makeSmoothCanvas(160, 150);
  ctx.strokeStyle = 'rgba(26, 20, 18, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw(ctx);
  return c;
}

function drawFierceBeastEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  glowColor: string,
  angle = -0.2
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(getGlowSprite(glowColor), -11, -11, 22, 22);
  ctx.fillStyle = glowColor;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.quadraticCurveTo(0, -4, 7, -1);
  ctx.quadraticCurveTo(0, 3.5, -7, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.ellipse(0, 0, 1.2, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function buildBeasts(): void {
  // 1. 孤竹 — Painterly emerald spirit bamboo swords
  spriteCache.set(
    'beast_guzhu',
    makeBeast((ctx) => {
      const aura = ctx.createRadialGradient(80, 78, 12, 80, 78, 66);
      aura.addColorStop(0, 'rgba(74, 222, 128, 0.4)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 160, 150);

      for (const [ox, rot, h] of [
        [-22, -0.14, 98],
        [24, 0.16, 94],
        [0, 0, 124],
      ] as Array<[number, number, number]>) {
        ctx.save();
        ctx.translate(80 + ox, 134);
        ctx.rotate(rot);
        const bg = ctx.createLinearGradient(-10, -h, 10, 0);
        bg.addColorStop(0, '#bbf7d0');
        bg.addColorStop(0.55, '#16a34a');
        bg.addColorStop(1, '#052e16');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(-7.5, -h + 18);
        ctx.lineTo(0, -h);
        ctx.lineTo(7.5, -h + 18);
        ctx.lineTo(9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#4ade80';
      for (const [lx, ly, ang] of [
        [44, 48, -0.6],
        [116, 52, 0.6],
        [36, 78, -0.4],
        [124, 82, 0.4],
      ]) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.quadraticCurveTo(0, -6.5, 22, 0);
        ctx.quadraticCurveTo(0, 6.5, -22, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      drawFierceBeastEye(ctx, 72, 56, '#fde047', 0.25);
      drawFierceBeastEye(ctx, 88, 56, '#fde047', -0.25);
    })
  );

  // 2. 幽冥狼 — Sleek painterly dark-mist wolf
  spriteCache.set(
    'beast_wolf',
    makeBeast((ctx) => {
      const mist = ctx.createRadialGradient(78, 86, 12, 80, 86, 68);
      mist.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
      mist.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, 160, 150);

      // Wispy spectral tail
      const tg = ctx.createLinearGradient(96, 62, 152, 34);
      tg.addColorStop(0, '#64748b');
      tg.addColorStop(0.6, '#334155');
      tg.addColorStop(1, 'rgba(15, 23, 42, 0.15)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(96, 76);
      ctx.bezierCurveTo(128, 54, 146, 36, 152, 48);
      ctx.bezierCurveTo(138, 68, 120, 88, 98, 90);
      ctx.closePath();
      ctx.fill();

      // Sleek muscular body
      const bg = ctx.createLinearGradient(34, 48, 122, 130);
      bg.addColorStop(0, '#94a3b8');
      bg.addColorStop(0.45, '#475569');
      bg.addColorStop(1, '#111827');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(38, 72);
      ctx.bezierCurveTo(64, 54, 96, 56, 114, 74);
      ctx.bezierCurveTo(124, 94, 128, 114, 126, 128);
      ctx.lineTo(112, 128);
      ctx.quadraticCurveTo(106, 102, 98, 94);
      ctx.quadraticCurveTo(78, 98, 62, 92);
      ctx.quadraticCurveTo(56, 114, 52, 132);
      ctx.lineTo(38, 132);
      ctx.quadraticCurveTo(40, 104, 44, 88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Layered neck fur ruff & wolf head
      const hg = ctx.createLinearGradient(16, 26, 74, 82);
      hg.addColorStop(0, '#cbd5e1');
      hg.addColorStop(0.5, '#475569');
      hg.addColorStop(1, '#1e293b');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(34, 48);
      ctx.lineTo(27, 22);
      ctx.lineTo(43, 39);
      ctx.lineTo(54, 21);
      ctx.lineTo(60, 44);
      ctx.quadraticCurveTo(74, 58, 70, 76);
      ctx.lineTo(56, 86);
      ctx.lineTo(48, 76);
      ctx.lineTo(38, 82);
      ctx.quadraticCurveTo(22, 76, 14, 62);
      ctx.quadraticCurveTo(20, 52, 34, 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing fur streaks on flank
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 68);
      ctx.quadraticCurveTo(86, 66, 102, 76);
      ctx.stroke();

      // Fangs
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(20, 66);
      ctx.lineTo(23, 73);
      ctx.lineTo(26, 67);
      ctx.fill();

      drawFierceBeastEye(ctx, 35, 55, '#ef4444', 0.25);
    })
  );

  // 3. 风狒狒 — Fierce Gale Demon Ape
  spriteCache.set(
    'beast_baboon',
    makeBeast((ctx) => {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(80, 74, 56, 0.5, 4.8);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(26, 20, 18, 0.85)';
      ctx.lineWidth = 1.6;

      const bg = ctx.createLinearGradient(42, 56, 124, 126);
      bg.addColorStop(0, '#92400e');
      bg.addColorStop(1, '#451a03');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(42, 56);
      ctx.lineTo(118, 56);
      ctx.lineTo(132, 120);
      ctx.lineTo(108, 126);
      ctx.lineTo(100, 96);
      ctx.lineTo(60, 96);
      ctx.lineTo(52, 126);
      ctx.lineTo(28, 120);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const mg = ctx.createLinearGradient(44, 16, 116, 54);
      mg.addColorStop(0, '#86efac');
      mg.addColorStop(1, '#15803d');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(52, 52);
      ctx.lineTo(44, 24);
      ctx.lineTo(66, 34);
      ctx.lineTo(80, 16);
      ctx.lineTo(94, 34);
      ctx.lineTo(116, 24);
      ctx.lineTo(108, 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(80, 48, 20, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawFierceBeastEye(ctx, 70, 44, '#ef4444', 0.25);
      drawFierceBeastEye(ctx, 90, 44, '#ef4444', -0.25);
    })
  );

  // 4. 铁甲龟 — Armored Spiked Xuanwu Beast
  spriteCache.set(
    'beast_turtle',
    makeBeast((ctx) => {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(22, 84);
      ctx.lineTo(52, 76);
      ctx.lineTo(56, 102);
      ctx.lineTo(20, 100);
      ctx.lineTo(12, 88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(46, 106, 20, 26, 4);
      ctx.roundRect(102, 106, 22, 26, 4);
      ctx.fill();
      ctx.stroke();

      const sg = ctx.createRadialGradient(88, 66, 8, 90, 78, 54);
      sg.addColorStop(0, '#cbd5e1');
      sg.addColorStop(0.55, '#475569');
      sg.addColorStop(1, '#0f172a');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(42, 108);
      ctx.lineTo(54, 58);
      ctx.lineTo(74, 34);
      ctx.lineTo(92, 46);
      ctx.lineTo(114, 32);
      ctx.lineTo(132, 62);
      ctx.lineTo(140, 108);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(76, 68);
      ctx.lineTo(106, 68);
      ctx.lineTo(91, 92);
      ctx.closePath();
      ctx.stroke();

      drawFierceBeastEye(ctx, 27, 87, '#facc15', 0.25);
    })
  );

  // 5. 鬼藤 — Razor Thorny Demon Vine
  spriteCache.set(
    'beast_vine',
    makeBeast((ctx) => {
      const vg = ctx.createLinearGradient(30, 20, 130, 134);
      vg.addColorStop(0, '#a855f7');
      vg.addColorStop(0.6, '#581c87');
      vg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = vg;

      for (const [tx, ty, cx1] of [
        [24, 34, 44],
        [136, 32, 114],
        [36, 126, 24],
        [128, 126, 140],
      ]) {
        ctx.beginPath();
        ctx.moveTo(80, 78);
        ctx.quadraticCurveTo(cx1, 56, tx, ty);
        ctx.quadraticCurveTo(cx1 + 14, 72, 80, 92);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(80, 32);
      ctx.lineTo(106, 64);
      ctx.lineTo(96, 108);
      ctx.lineTo(64, 108);
      ctx.lineTo(54, 64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawFierceBeastEye(ctx, 70, 68, '#ef4444', 0.28);
      drawFierceBeastEye(ctx, 90, 68, '#ef4444', -0.28);
    })
  );

  // 6. 曼陀罗蛇 — Coiled Venomous Mandara Serpent
  spriteCache.set(
    'beast_snake',
    makeBeast((ctx) => {
      const sg = ctx.createLinearGradient(28, 22, 132, 136);
      sg.addColorStop(0, '#4ade80');
      sg.addColorStop(0.5, '#15803d');
      sg.addColorStop(1, '#052e16');
      ctx.fillStyle = sg;

      ctx.beginPath();
      ctx.ellipse(84, 118, 48, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(84, 96, 36, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(68, 92);
      ctx.quadraticCurveTo(46, 56, 66, 26);
      ctx.lineTo(92, 26);
      ctx.quadraticCurveTo(114, 56, 94, 92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.moveTo(52, 42);
      ctx.lineTo(74, 20);
      ctx.lineTo(96, 36);
      ctx.lineTo(78, 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawFierceBeastEye(ctx, 68, 36, '#facc15', 0.28);

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(54, 42);
      ctx.lineTo(38, 50);
      ctx.lineTo(32, 46);
      ctx.moveTo(38, 50);
      ctx.lineTo(34, 56);
      ctx.stroke();
    })
  );

  // 7. 人面魔蛛 — Razor Scythe-Legged Demon Spider
  spriteCache.set(
    'beast_spider',
    makeBeast((ctx) => {
      ctx.strokeStyle = '#3b0764';
      ctx.lineWidth = 4.5;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const sx = 80 + side * 14;
          const sy = 64 + i * 7;
          const mx = 80 + side * (50 + (i % 2) * 14);
          const my = 32 + i * 18;
          const ex = 80 + side * (62 - i * 4);
          const ey = 126 - i * 6;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(mx, my);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = 'rgba(26, 20, 18, 0.85)';
      ctx.lineWidth = 1.6;
      const ag = ctx.createRadialGradient(80, 66, 6, 80, 74, 34);
      ag.addColorStop(0, '#9333ea');
      ag.addColorStop(0.6, '#3b0764');
      ag.addColorStop(1, '#090d16');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(80, 38);
      ctx.lineTo(106, 66);
      ctx.lineTo(94, 108);
      ctx.lineTo(66, 108);
      ctx.lineTo(54, 66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawFierceBeastEye(ctx, 70, 68, '#ef4444', 0.28);
      drawFierceBeastEye(ctx, 90, 68, '#ef4444', -0.28);
    })
  );

  // 8. 火焰魔狮 — Roaring Inferno Lion
  spriteCache.set(
    'beast_lion',
    makeBeast((ctx) => {
      const fg = ctx.createRadialGradient(58, 56, 8, 60, 60, 44);
      fg.addColorStop(0, '#fde047');
      fg.addColorStop(0.55, '#f97316');
      fg.addColorStop(1, '#991b1b');
      ctx.fillStyle = fg;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        const rad = i % 2 === 0 ? 42 : 28;
        const px = 58 + Math.cos(a) * rad;
        const py = 58 + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(64, 68);
      ctx.quadraticCurveTo(108, 62, 132, 86);
      ctx.lineTo(136, 128);
      ctx.lineTo(116, 128);
      ctx.lineTo(108, 98);
      ctx.lineTo(66, 98);
      ctx.lineTo(54, 130);
      ctx.lineTo(36, 130);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(34, 48);
      ctx.lineTo(60, 36);
      ctx.lineTo(78, 52);
      ctx.lineTo(66, 76);
      ctx.lineTo(32, 70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawFierceBeastEye(ctx, 48, 52, '#fef08a', 0.25);
    })
  );

  // 9. 幽冥影豹 — Agile Shadow Leopard
  spriteCache.set(
    'beast_leopard',
    makeBeast((ctx) => {
      const lg = ctx.createLinearGradient(28, 34, 138, 126);
      lg.addColorStop(0, '#6366f1');
      lg.addColorStop(0.5, '#312e81');
      lg.addColorStop(1, '#090d16');
      ctx.fillStyle = lg;

      ctx.beginPath();
      ctx.moveTo(112, 78);
      ctx.quadraticCurveTo(148, 42, 146, 26);
      ctx.quadraticCurveTo(132, 48, 106, 86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(32, 70);
      ctx.quadraticCurveTo(78, 48, 118, 72);
      ctx.lineTo(128, 128);
      ctx.lineTo(110, 128);
      ctx.lineTo(100, 92);
      ctx.lineTo(60, 92);
      ctx.lineTo(48, 128);
      ctx.lineTo(30, 128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(22, 54);
      ctx.lineTo(40, 32);
      ctx.lineTo(60, 44);
      ctx.lineTo(54, 70);
      ctx.lineTo(20, 66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawFierceBeastEye(ctx, 36, 52, '#c084fc', 0.25);
    })
  );

  // 10. 千年鬼虎 (Boss) — Towering Spectral Tiger King
  spriteCache.set(
    'beast_ghost_tiger',
    makeBeast((ctx) => {
      const aura = ctx.createRadialGradient(80, 74, 16, 80, 74, 70);
      aura.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, 160, 150);

      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.moveTo(56, 56);
      ctx.lineTo(18, 22);
      ctx.lineTo(42, 68);
      ctx.moveTo(104, 56);
      ctx.lineTo(142, 22);
      ctx.lineTo(118, 68);
      ctx.fill();
      ctx.stroke();

      const tg = ctx.createRadialGradient(80, 64, 10, 80, 72, 52);
      tg.addColorStop(0, '#c084fc');
      tg.addColorStop(0.55, '#581c87');
      tg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = tg;

      ctx.beginPath();
      ctx.moveTo(46, 54);
      ctx.lineTo(114, 54);
      ctx.lineTo(128, 128);
      ctx.lineTo(104, 130);
      ctx.lineTo(96, 98);
      ctx.lineTo(64, 98);
      ctx.lineTo(56, 130);
      ctx.lineTo(32, 128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(50, 34);
      ctx.lineTo(44, 14);
      ctx.lineTo(64, 24);
      ctx.lineTo(96, 24);
      ctx.lineTo(116, 14);
      ctx.lineTo(110, 34);
      ctx.lineTo(104, 68);
      ctx.lineTo(80, 78);
      ctx.lineTo(56, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(72, 30);
      ctx.lineTo(88, 30);
      ctx.moveTo(74, 37);
      ctx.lineTo(86, 37);
      ctx.moveTo(80, 30);
      ctx.lineTo(80, 44);
      ctx.stroke();

      drawFierceBeastEye(ctx, 68, 46, '#facc15', 0.28);
      drawFierceBeastEye(ctx, 92, 46, '#facc15', -0.28);
    })
  );
}

let initialized = false;
function initSprites(): void {
  if (initialized) return;
  initialized = true;

  for (const av of AVATAR_LIST) {
    buildHumanoid(`player_${av.id}`, av);
    battleHumanCache.set(
      `avatar_${av.id}`,
      renderDetailedBattleHumanoid(av, true)
    );
  }

  for (const [id, st] of Object.entries(NPC_STYLES)) {
    buildHumanoid(id, st);
    battleHumanCache.set(id, renderDetailedBattleHumanoid(st, false));
  }

  buildBeasts();
}

export function getCharacterSprite(
  spriteId: string,
  dir: Direction,
  frame: number,
  avatarId: AvatarId = 'swordsman'
): HTMLCanvasElement {
  initSprites();
  const f = Math.abs(Math.floor(frame)) % 2;
  const resolvedId = spriteId === 'player' ? `player_${avatarId}` : spriteId;
  return (
    spriteCache.get(`${resolvedId}_${dir}_${f}`) ??
    spriteCache.get(`${resolvedId}_down_0`) ??
    spriteCache.get('player_swordsman_down_0')!
  );
}

export function getBeastSprite(spriteId: string): HTMLCanvasElement {
  initSprites();
  return spriteCache.get(spriteId) ?? spriteCache.get('beast_guzhu')!;
}

export function getBattleCharacterCanvas(avatarId: AvatarId): HTMLCanvasElement {
  initSprites();
  return (
    battleHumanCache.get(`avatar_${avatarId}`) ??
    battleHumanCache.get('avatar_swordsman')!
  );
}

export function getBattleHumanOpponentCanvas(spriteId: string): HTMLCanvasElement {
  initSprites();
  return (
    battleHumanCache.get(spriteId) ?? battleHumanCache.get('npc_xiao')!
  );
}

export function getBattleOpponentSprite(
  spriteId: string,
  isHuman?: boolean
): HTMLCanvasElement {
  if (isHuman) {
    return getBattleHumanOpponentCanvas(spriteId);
  }
  return getBeastSprite(spriteId);
}

/**
 * Draws a sharp luminous Martial Soul manifestation behind the cultivator.
 */
export function drawMartialSoulManifest(
  ctx: CanvasRenderingContext2D,
  soulId: string | null,
  cx: number,
  cy: number,
  time: number,
  isPossessed: boolean,
  scale = 1,
  surge = 0
): void {
  if (!soulId) return;
  const clampedSurge = Math.max(0, Math.min(1, surge));
  const bob = Math.sin(time * 2.8) * 3.2 * scale;
  const effScale = scale * (1 + clampedSurge * 0.34);
  const pulse = 0.86 + Math.sin(time * 4.4) * 0.12;

  const soulColorMap: Record<string, string> = {
    haotianchui: '#ef4444',
    lanyincao: '#38bdf8',
    tiejian: '#cbd5e1',
    qishajian: '#7dd3fc',
    qibaoliulita: '#facc15',
    xiehuofenghuang: '#f97316',
    liuyizhitian: '#fde047',
    xiemoubaihu: '#e2e8f0',
    youminglingmao: '#a855f7',
    yaomeihu: '#f43f5e',
    rougutu: '#f472b6',
    landianbawanglong: '#38bdf8',
    bilinshehuang: '#22c55e',
    haitang: '#f9a8d4',
    panlonggun: '#eab308',
    pojunqiang: '#38bdf8',
    xiangchang: '#fb923c',
    xingchenluopan: '#818cf8',
    xuanshuangren: '#67e8f9',
    xuanwugui: '#2dd4bf',
  };
  const auraCol = soulColorMap[soulId] ?? '#fde047';

  const drawLightningArc = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    col: string,
    seed: number
  ) => {
    const segs = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const jitter = Math.sin(time * 28 + seed * 7.3 + i * 11.1) * 4.5;
      ctx.lineTo(x1 + (x2 - x1) * f + jitter, y1 + (y2 - y1) * f + Math.cos(time * 24 + i * 5) * 3);
    }
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.strokeStyle = '#fffbeb';
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };

  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(effScale, effScale);
  ctx.globalAlpha = isPossessed || clampedSurge > 0.2 ? 0.98 : pulse;

  // Universal animated backdrop (kept within r<=28 so Character Modal preview never clips):
  // 1) Subtle dark contrast halo so luminous souls pop over bright arenas (cached sprite, zero shadowBlur!)
  const glowImg = getGlowSprite(auraCol);
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 22, 0.38)';
  ctx.beginPath();
  ctx.arc(0, -2, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2) Single batched additive pass: cached radial aura + rune ring + wisps + orbital comets
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glowR = Math.min(28, 22 + clampedSurge * 5 + Math.sin(time * 4) * 1.4);
  ctx.globalAlpha = isPossessed ? 0.72 : 0.48;
  ctx.drawImage(glowImg, -glowR, -2 - glowR, glowR * 2, glowR * 2);

  // 4 rising spirit-flame wisps behind soul
  for (let i = 0; i < 4; i++) {
    const phase = (time * 0.9 + i * 0.25) % 1;
    const baseX = (i - 1.5) * 8 + Math.sin(time * 3.1 + i * 1.4) * 2.5;
    const wy0 = 15 - phase * 18;
    const wy1 = wy0 - 11 - phase * 6;
    ctx.strokeStyle = i % 2 === 0 ? auraCol : '#fef08a';
    ctx.globalAlpha = Math.sin(phase * Math.PI) * (isPossessed ? 0.55 : 0.32);
    ctx.lineWidth = 2.0 * (1 - phase * 0.55);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, wy0);
    ctx.quadraticCurveTo(baseX + Math.sin(time * 5 + i) * 4.5, (wy0 + wy1) * 0.5, baseX * 0.72, wy1);
    ctx.stroke();
  }

  // Surge burst rays & expanding shockwave halo
  if (clampedSurge > 0.15) {
    ctx.strokeStyle = '#fef08a';
    ctx.globalAlpha = clampedSurge * 0.78;
    ctx.lineWidth = 1.6;
    const beamR = Math.min(28, 19 + clampedSurge * 9);
    for (let i = 0; i < 10; i++) {
      const ba = time * 1.9 + (i * Math.PI) / 5;
      const innerR = i % 2 === 0 ? 11 : 14;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ba) * innerR, -2 + Math.sin(ba) * innerR);
      ctx.lineTo(Math.cos(ba) * beamR, -2 + Math.sin(ba) * beamR);
      ctx.stroke();
    }
    ctx.strokeStyle = auraCol;
    ctx.lineWidth = 2.1 * clampedSurge;
    ctx.beginPath();
    ctx.arc(0, -2, Math.min(27.5, 19 + clampedSurge * 8.5), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer segmented arcane ring
  ctx.save();
  ctx.translate(0, -2);
  ctx.rotate(time * 0.85);
  ctx.strokeStyle = auraCol;
  ctx.globalAlpha = isPossessed ? 0.8 : 0.48;
  ctx.lineWidth = 1.25;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 21.5 + Math.sin(time * 3) * 1.0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fffbeb';
  ctx.globalAlpha = isPossessed ? 0.82 : 0.52;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const gx = Math.cos(a) * 21.5;
    const gy = Math.sin(a) * 21.5;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 2.2);
    ctx.lineTo(gx + 1.8, gy);
    ctx.lineTo(gx, gy + 2.2);
    ctx.lineTo(gx - 1.8, gy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Inner counter-rotating Douluo octagonal rune seal
  ctx.save();
  ctx.translate(0, -2);
  ctx.rotate(-time * 1.25);
  ctx.strokeStyle = '#fef08a';
  ctx.globalAlpha = isPossessed ? 0.55 : 0.28;
  ctx.lineWidth = 0.85;
  for (let sq = 0; sq < 2; sq++) {
    const rot = (sq * Math.PI) / 4;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = rot + (k * Math.PI) / 2;
      const px = Math.cos(a) * 16.5;
      const py = Math.sin(a) * 16.5;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  // 4 orbital comet motes with tapered arc tails
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const a = time * dir * 2.5 + (i * Math.PI) / 2;
    const rx = i % 2 === 0 ? 20 : 15;
    const ry = i % 2 === 0 ? 12.5 : 10;
    ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : auraCol;
    ctx.globalAlpha = isPossessed ? 0.78 : 0.5;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -2, rx, a - dir * 0.36, a, dir < 0);
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * rx, -2 + Math.sin(a) * ry, 1.5 + clampedSurge * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Hand-painted Xuanhuan PNG fast path (1 GPU drawImage call instead of 80+ vector paths!)
  const soulImg = getMartialSoulImage(soulId);
  if (soulImg) {
    const maxBox = 48;
    const iw = Math.max(1, soulImg.naturalWidth);
    const ih = Math.max(1, soulImg.naturalHeight);
    const fit = Math.min(maxBox / iw, maxBox / ih);
    const dw = iw * fit;
    const dh = ih * fit;
    ctx.save();
    ctx.rotate(Math.sin(time * 2.1) * 0.045 - clampedSurge * 0.14);
    ctx.globalAlpha = 1;
    ctx.drawImage(soulImg, -dw / 2, -2 - dh / 2, dw, dh);
    if (clampedSurge > 0.25) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clampedSurge * 0.34;
      ctx.drawImage(glowImg, -22, -24, 44, 44);
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (soulId === 'haotianchui') {
    // 昊天锤: dynamic forged 3D beveled obsidian-steel warhammer + crimson thunder core + crackling arcs
    ctx.save();
    ctx.rotate(-0.22 + Math.sin(time * 2.5) * 0.08 - clampedSurge * 0.45);
    ctx.shadowColor = '#ef4444';

    // Swaying crimson tassel from pommel
    const sway = Math.sin(time * 5.2) * 5;
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.quadraticCurveTo(sway * 0.5, 28, sway, 33);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(sway, 33, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Dragon-wrapped obsidian-gold handle
    const shaftG = ctx.createLinearGradient(-2.8, -6, 2.8, 22);
    shaftG.addColorStop(0, '#451a03');
    shaftG.addColorStop(0.5, '#92400e');
    shaftG.addColorStop(1, '#1c1917');
    ctx.fillStyle = shaftG;
    ctx.beginPath();
    ctx.roundRect(-2.6, -6, 5.2, 27, 1.5);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    for (let ry = 1; ry <= 16; ry += 5) {
      ctx.beginPath();
      ctx.moveTo(-2.6, ry);
      ctx.lineTo(2.6, ry + 2.2);
      ctx.stroke();
    }
    // Pommel ring
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 21.5, 3, 0, Math.PI * 2);
    ctx.stroke();

    // Forged 3D beveled octagonal obsidian-steel hammerhead
    const headG = ctx.createLinearGradient(-17, -21, 17, -3);
    headG.addColorStop(0, '#475569');
    headG.addColorStop(0.32, '#1e293b');
    headG.addColorStop(0.68, '#0f172a');
    headG.addColorStop(1, '#334155');
    ctx.fillStyle = headG;
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-13.5, -20.5);
    ctx.lineTo(13.5, -20.5);
    ctx.lineTo(17.5, -16);
    ctx.lineTo(17.5, -8.5);
    ctx.lineTo(13.5, -4);
    ctx.lineTo(-13.5, -4);
    ctx.lineTo(-17.5, -8.5);
    ctx.lineTo(-17.5, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top crown ridge spike + endcap flanges
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-4, -20.5);
    ctx.lineTo(0, -26);
    ctx.lineTo(4, -20.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-16.5, -16.5, 2.8, 8.5);
    ctx.fillRect(13.7, -16.5, 2.8, 8.5);

    // Engraved crimson-gold trim bands & pulsing scarlet thunder-core rune
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-9.5, -20);
    ctx.lineTo(-9.5, -4.5);
    ctx.moveTo(9.5, -20);
    ctx.lineTo(9.5, -4.5);
    ctx.stroke();

    const corePulse = 1 + Math.sin(time * 8) * 0.18 + clampedSurge * 0.35;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -12.2, 4.4 * corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(0, -15.5);
    ctx.lineTo(3.2, -12.2);
    ctx.lineTo(0, -8.9);
    ctx.lineTo(-3.2, -12.2);
    ctx.closePath();
    ctx.fill();

    // Smoldering dark-crimson additive aura flames licking off the hammerhead
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let f = -2; f <= 2; f++) {
      const fh = 8 + Math.sin(time * 9 + f * 1.7) * 3.2;
      const fx = f * 5.2;
      const fg = ctx.createLinearGradient(fx, -18, fx, -18 - fh);
      fg.addColorStop(0, 'rgba(239, 68, 68, 0.72)');
      fg.addColorStop(0.55, 'rgba(249, 115, 22, 0.48)');
      fg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(fx - 3.5, -18);
      ctx.quadraticCurveTo(fx + Math.sin(time * 11 + f) * 2.5, -18 - fh * 0.6, fx, -18 - fh);
      ctx.quadraticCurveTo(fx - Math.sin(time * 10 + f) * 2.5, -18 - fh * 0.6, fx + 3.5, -18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3 live branching crackling red-gold lightning arcs across the hammerhead!
    drawLightningArc(-17, -18, 17, -7, '#fde047', 1);
    drawLightningArc(-16, -6, 16, -19, '#f87171', 2.7);
    drawLightningArc(-8, -22, 10, -3, '#fffbeb', 4.3);
    // Orbiting ember sparks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const ea = time * 4 + (i * Math.PI) / 2;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
      ctx.beginPath();
      ctx.arc(Math.cos(ea) * 18, -12 + Math.sin(ea) * 8, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  } else if (soulId === 'lanyincao') {
    // 蓝银草: 5 swaying sinuous vines + golden veins + leaves + Emperor crown flower
    ctx.shadowColor = '#38bdf8';
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(time * 3.1 + i * 1.1) * 4.5;
      const baseX = i * 4.2;
      const tipX = baseX * 1.9 + sway;
      const tipY = -20 + Math.abs(i) * 3.5;
      ctx.strokeStyle = i === 0 ? '#7dd3fc' : '#0ea5e9';
      ctx.lineWidth = i === 0 ? 2.6 : 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(baseX, 16);
      ctx.bezierCurveTo(baseX - sway * 0.6, 5, tipX * 0.5, -8, tipX, tipY);
      ctx.stroke();
      // Golden inner vein highlight
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    // Unfurling azure leaves
    ctx.fillStyle = '#38bdf8';
    for (const [lx, ly, ang] of [
      [-9, 2, -0.7],
      [9, 1, 0.7],
      [-6, -7, -0.5],
      [7, -8, 0.5],
    ]) {
      ctx.save();
      ctx.translate(lx + Math.sin(time * 3 + lx) * 1.5, ly);
      ctx.rotate(ang + Math.sin(time * 2.6) * 0.14);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Glowing Blue Silver Emperor Crown blossom (8-petal additive halo)
    const fx = Math.sin(time * 3.1) * 4.5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bHalo = ctx.createRadialGradient(fx, -19, 1, fx, -19, 11);
    bHalo.addColorStop(0, 'rgba(255, 251, 235, 0.85)');
    bHalo.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
    bHalo.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = bHalo;
    ctx.beginPath();
    ctx.arc(fx, -19, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (let p = 0; p < 8; p++) {
      const a = time * 1.15 + (p * Math.PI * 2) / 8;
      ctx.fillStyle = p % 2 === 0 ? '#bae6fd' : '#7dd3fc';
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 4.4, -19 + Math.sin(a) * 3.8, 3.6, 1.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(fx, -19, 2.7, 0, Math.PI * 2);
    ctx.fill();
    // Drifting golden pollen motes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let m = 0; m < 4; m++) {
      const py = 12 - ((time * 16 + m * 9) % 34);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(Math.sin(time * 3 + m * 1.9) * 14, py, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (soulId === 'tiejian' || soulId === 'qishajian') {
    // 七杀剑 / 铁剑: diamond-faceted blade + additive sword-qi halo + glowing central spine + 4 orbiting flying swords
    const isQisha = soulId === 'qishajian';
    if (isQisha) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const a = time * 2.8 + (i * Math.PI * 2) / 4;
        const ox = Math.cos(a) * 18.5;
        const oy = -4 + Math.sin(a) * 7.2;
        const tailA = a - 0.55;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(tailA) * 18.5, -4 + Math.sin(tailA) * 7.2);
        ctx.lineTo(ox, oy);
        ctx.stroke();

        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(Math.cos(a) * 0.28);
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(0, -10.5);
        ctx.lineTo(1.8, -3.5);
        ctx.lineTo(0, 6.5);
        ctx.lineTo(-1.8, -3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.rotate(Math.sin(time * 2.2) * 0.055 - clampedSurge * 0.34);
    // Additive sword-qi aura sheathing blade
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const sqG = ctx.createRadialGradient(0, -9, 1, 0, -9, 15);
    sqG.addColorStop(0, isQisha ? 'rgba(224, 242, 254, 0.72)' : 'rgba(226, 232, 240, 0.45)');
    sqG.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = sqG;
    ctx.beginPath();
    ctx.ellipse(0, -9, 7.5, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const blG = ctx.createLinearGradient(-4.5, -28, 4.5, 8);
    blG.addColorStop(0, '#ffffff');
    blG.addColorStop(0.45, isQisha ? '#7dd3fc' : '#cbd5e1');
    blG.addColorStop(1, isQisha ? '#0c4a6e' : '#334155');
    ctx.fillStyle = blG;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(4.4, -17);
    ctx.lineTo(3.4, 6);
    ctx.lineTo(-3.4, 6);
    ctx.lineTo(-4.4, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central luminous spine ridge
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, -26.5);
    ctx.lineTo(0, 5);
    ctx.stroke();

    // Sweeping light glint along blade
    const glintY = -26 + ((time * 38) % 34);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fillRect(-2.8, glintY, 5.6, 2.2);
    ctx.restore();

    // Winged golden crossguard + glowing gem core
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-12, 1.5);
    ctx.lineTo(-4.2, 4.8);
    ctx.lineTo(4.2, 4.8);
    ctx.lineTo(12, 1.5);
    ctx.lineTo(8.5, 8.2);
    ctx.lineTo(-8.5, 8.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isQisha ? '#e0f2fe' : '#fde047';
    ctx.beginPath();
    ctx.moveTo(0, 3.8);
    ctx.lineTo(2.4, 6.4);
    ctx.lineTo(0, 9);
    ctx.lineTo(-2.4, 6.4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-1.9, 8.4, 3.8, 11);
    ctx.fillStyle = isQisha ? '#38bdf8' : '#facc15';
    ctx.beginPath();
    ctx.arc(0, 20.8, 2.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (soulId === 'qibaoliulita') {
    // 七宝琉璃塔: 7-tier upturned-eave crystalline pagoda with stained-glass core & 7 spiraling rainbow ribbons
    const colors = ['#f59e0b', '#38bdf8', '#facc15', '#34d399', '#c084fc', '#fb7185', '#fef08a'];
    for (let tier = 0; tier < 7; tier++) {
      const w = 22.5 - tier * 2.5;
      const y = 14.5 - tier * 4.6;
      const wave = 0.72 + 0.28 * Math.sin(time * 4.2 - tier * 0.85);
      ctx.save();
      ctx.globalAlpha = wave;
      ctx.fillStyle = colors[tier];
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.75)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-w * 0.58, y);
      ctx.lineTo(-w * 0.36, y - 3.8);
      ctx.lineTo(w * 0.36, y - 3.8);
      ctx.lineTo(w * 0.58, y);
      ctx.lineTo(w * 0.42, y + 1.3);
      ctx.lineTo(-w * 0.42, y + 1.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(-1.3, y - 2.6, 2.6, 1.9);
      ctx.restore();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-1.8, -18);
    ctx.lineTo(0, -26);
    ctx.lineTo(1.8, -18);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const a = time * 2.4 + (i * Math.PI * 2) / 7;
      ctx.strokeStyle = colors[i];
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -2, 16, a - 0.38, a);
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16, -2 + Math.sin(a) * 16, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (soulId === 'xiehuofenghuang') {
    // 邪火凤凰: multi-tiered flapping crimson-gold-white wings + flame crest + twin tail plumes
    const flap = Math.sin(time * 6.5) * 0.28;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(-0.14 + flap);
      const wg = ctx.createLinearGradient(0, 0, 24, -18);
      wg.addColorStop(0, '#991b1b');
      wg.addColorStop(0.45, '#f97316');
      wg.addColorStop(0.85, '#fde047');
      wg.addColorStop(1, '#fffbeb');
      ctx.fillStyle = wg;
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.quadraticCurveTo(14, -19, 25, -10);
      ctx.lineTo(19, -3);
      ctx.lineTo(23, 2);
      ctx.lineTo(12, 6);
      ctx.lineTo(4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner additive white-hot flame plumage
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(11, -11, 17, -6);
      ctx.lineTo(10, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let t = -1; t <= 1; t++) {
      const ts = Math.sin(time * 5 + t) * 4.5;
      ctx.beginPath();
      ctx.moveTo(t * 2, 4);
      ctx.quadraticCurveTo(t * 6.5 + ts, 14, t * 8.5 - ts * 0.6, 23);
      ctx.stroke();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -3, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-3.2, -7);
    ctx.lineTo(0, -16);
    ctx.lineTo(3.2, -7);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const ey = 14 - ((time * 28 + i * 7) % 38);
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
      ctx.beginPath();
      ctx.arc(Math.sin(time * 4.5 + i * 1.8) * 13, ey, 1.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (soulId === 'liuyizhitian') {
    // 六翼天使: 3 pairs of layered seraph wings + additive sunbeam rays + sacred halo + blazing greatsword
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -15, 7.8 + Math.sin(time * 4) * 0.9, 0, Math.PI * 2);
    ctx.stroke();
    for (let r = 0; r < 6; r++) {
      const ra = time * 0.9 + (r * Math.PI) / 3;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ra) * 9, -15 + Math.sin(ra) * 9);
      ctx.lineTo(Math.cos(ra) * 14, -15 + Math.sin(ra) * 14);
      ctx.stroke();
    }
    ctx.restore();

    const wingSpecs: Array<[number, number, number]> = [
      [-10, 23, 0.22],
      [-2, 26, 0.14],
      [6, 19, 0.18],
    ];
    wingSpecs.forEach(([dy, len, amp], idx) => {
      const beat = Math.sin(time * 4.2 + idx * 0.55) * amp;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.translate(2, dy);
        ctx.rotate(beat);
        const wg = ctx.createLinearGradient(0, 0, len, -8);
        wg.addColorStop(0, '#fde047');
        wg.addColorStop(0.55, '#ffffff');
        wg.addColorStop(1, '#f59e0b');
        ctx.fillStyle = wg;
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.65, -10, len, -6);
        ctx.lineTo(len - 6, 4);
        ctx.lineTo(len * 0.35, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    });
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(3, -15);
    ctx.lineTo(2.4, 8);
    ctx.lineTo(-2.4, 8);
    ctx.lineTo(-3, -15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-8.5, 6, 17, 2.8);
    ctx.fillRect(-1.6, 8.8, 3.2, 9.2);
  } else if (soulId === 'xiemoubaihu') {
    // 邪眸白虎: sculpted fierce white-gold tiger phantom + additive sonic shock rings + 王 rune + dual-pupil eyes
    const roarR = 14 + ((time * 18) % 13);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#7dd3fc';
    ctx.globalAlpha = Math.max(0, 0.65 - (roarR - 14) / 22);
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, -2, roarR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const hg = ctx.createRadialGradient(0, -4, 3, 0, -2, 16);
    hg.addColorStop(0, '#ffffff');
    hg.addColorStop(0.75, '#e2e8f0');
    hg.addColorStop(1, '#64748b');
    ctx.fillStyle = hg;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(8, -19);
    ctx.lineTo(13, -8);
    ctx.lineTo(16, -2);
    ctx.lineTo(11, 8);
    ctx.lineTo(0, 14);
    ctx.lineTo(-11, 8);
    ctx.lineTo(-16, -2);
    ctx.lineTo(-13, -8);
    ctx.lineTo(-8, -19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Golden 王 rune
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4.2, -10);
    ctx.lineTo(4.2, -10);
    ctx.moveTo(-3.6, -7);
    ctx.lineTo(3.6, -7);
    ctx.moveTo(0, -10);
    ctx.lineTo(0, -3.5);
    ctx.stroke();
    // Glowing dual-pupil sky-blue eyes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#0ea5e9';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 5.2, -1, 3.4, 1.8, side * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(side * 4.3, -1.8, 1.1, 1.7);
      ctx.fillRect(side * 6.0, -1.8, 1.1, 1.7);
      ctx.fillStyle = '#0ea5e9';
    }
    ctx.restore();
  } else if (soulId === 'youminglingmao') {
    // 幽冥灵猫: sleek violet-obsidian feline crest + additive mist tails + twin claw flash
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const s = Math.sin(time * 4.5 + side) * 4;
      ctx.beginPath();
      ctx.moveTo(side * 5, 8);
      ctx.bezierCurveTo(side * 16, 6 + s, side * 19, -8, side * 12, -14 + s * 0.6);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#2e1065';
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(9.5, -18.5);
    ctx.lineTo(11.5, 2);
    ctx.lineTo(0, 12.5);
    ctx.lineTo(-11.5, 2);
    ctx.lineTo(-9.5, -18.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5d0fe';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 4.5, -1, 3.1, 1.5, side * -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    const slashPhase = (time * 1.45) % 1;
    if (slashPhase < 0.28) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 1 - slashPhase / 0.28;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, -11);
      ctx.lineTo(13, 11);
      ctx.moveTo(-10, -14);
      ctx.lineTo(15, 7);
      ctx.stroke();
      ctx.restore();
    }
  } else if (soulId === 'yaomeihu') {
    // 九尾妖狐: fanning 9 gradient pink-crimson tails + additive foxfire orbs + fox crest
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.26 + Math.sin(time * 3.4 + i * 0.6) * 0.08;
      ctx.save();
      ctx.rotate(ang);
      const tg = ctx.createLinearGradient(0, 4, 0, -22);
      tg.addColorStop(0, '#be123c');
      tg.addColorStop(0.6, '#fb7185');
      tg.addColorStop(1, '#fff1f2');
      ctx.strokeStyle = tg;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(Math.sin(time * 4 + i) * 3, -10, 0, -21 + Math.abs(i) * 1.4);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#fff1f2';
    ctx.strokeStyle = '#be123c';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(8, -16);
    ctx.lineTo(10, 1);
    ctx.lineTo(0, 10);
    ctx.lineTo(-10, 1);
    ctx.lineTo(-8, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(-3.8, -1, 2.5, 1.3, 0.3, 0, Math.PI * 2);
    ctx.ellipse(3.8, -1, 2.5, 1.3, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = time * 3.6 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb7185';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 15, -4 + Math.sin(a) * 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (soulId === 'landianbawanglong') {
    // 蓝电霸王龙: fierce horned azure dragon head + live cyan lightning arcs
    const dg = ctx.createLinearGradient(-14, -18, 14, 14);
    dg.addColorStop(0, '#7dd3fc');
    dg.addColorStop(0.55, '#1d4ed8');
    dg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = dg;
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(-11, -22);
    ctx.lineTo(-4, -14);
    ctx.lineTo(0, -18);
    ctx.lineTo(4, -14);
    ctx.lineTo(11, -22);
    ctx.lineTo(14, -10);
    ctx.lineTo(10, 6);
    ctx.lineTo(0, 14);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(-4.8, -3, 2.8, 1.6, 0.28, 0, Math.PI * 2);
    ctx.ellipse(4.8, -3, 2.8, 1.6, -0.28, 0, Math.PI * 2);
    ctx.fill();
    drawLightningArc(-16, -15, 16, 4, '#38bdf8', 3.1);
    drawLightningArc(-14, 8, 14, -16, '#fef08a', 5.2);
    drawLightningArc(-6, -20, 6, 13, '#e0f2fe', 7.4);
  } else if (soulId === 'bilinshehuang') {
    // 碧磷蛇皇: hooded emerald king-cobra + ruby crown + venom mist halo + flickering tongue
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const vg = ctx.createRadialGradient(0, 0, 2, 0, 0, 21);
    vg.addColorStop(0, 'rgba(74, 222, 128, 0.35)');
    vg.addColorStop(1, 'rgba(88, 28, 135, 0)');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#14532d';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.bezierCurveTo(15, -14, 17, 4, 5, 14);
    ctx.lineTo(-5, 14);
    ctx.bezierCurveTo(-17, 4, -15, -14, 0, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Ruby crown crest
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(3, -15);
    ctx.lineTo(0, -11);
    ctx.lineTo(-3, -15);
    ctx.closePath();
    ctx.fill();
    // Amber eyes
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(-4.5, -5, 2.6, 1.4, 0.35, 0, Math.PI * 2);
    ctx.ellipse(4.5, -5, 2.6, 1.4, -0.35, 0, Math.PI * 2);
    ctx.fill();
    if (Math.sin(time * 9) > 0.1) {
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 16);
      ctx.lineTo(-2.5, 19);
      ctx.moveTo(0, 16);
      ctx.lineTo(2.5, 19);
      ctx.stroke();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const by = 11 - ((time * 20 + i * 9) % 30);
      ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#c084fc';
      ctx.beginPath();
      ctx.arc(-11 + i * 7.5, by, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (soulId === 'rougutu') {
    // 柔骨兔: luminous pink-white rabbit + swaying ears + additive crescent petals
    const eSway = Math.sin(time * 4.2) * 0.14;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let p = 0; p < 5; p++) {
      const a = time * 2.1 + (p * Math.PI * 2) / 5;
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 15, -2 + Math.sin(a) * 11, 2.6, 1.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#fce7f3';
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 0.7;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 4.5, -4);
      ctx.rotate(side * 0.2 + eSway * side);
      ctx.beginPath();
      ctx.ellipse(0, -9, 3, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(0, -9, 1.4, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fce7f3';
      ctx.restore();
    }
    ctx.beginPath();
    ctx.ellipse(0, 3, 8.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(-3, 2, 1.4, 0, Math.PI * 2);
    ctx.arc(3, 2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'haitang') {
    // 九心海棠: rotating 9-petal jade-pink mandala + glowing halo core
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
    hg.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    hg.addColorStop(0.5, 'rgba(249, 168, 212, 0.35)');
    hg.addColorStop(1, 'rgba(134, 239, 172, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(time * 0.7);
    for (let a = 0; a < 9; a++) {
      const ang = (Math.PI * 2 * a) / 9;
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = a % 2 === 0 ? '#f9a8d4' : '#fbcfe8';
      ctx.strokeStyle = 'rgba(190, 24, 93, 0.45)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.ellipse(9.5, 0, 6.4, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 4.6 + Math.sin(time * 5) * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'panlonggun') {
    // 盘龙棍: obsidian-gold warstaff + additive spiraling golden dragon ribbon & light rings
    ctx.save();
    ctx.rotate(-0.18 + Math.sin(time * 2.4) * 0.06 - clampedSurge * 0.35);
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 0.8;
    ctx.fillRect(-2.6, -22, 5.2, 42);
    ctx.strokeRect(-2.6, -22, 5.2, 42);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-4.6, -22, 9.2, 4.2);
    ctx.fillRect(-4.6, 16, 9.2, 4.2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const sx = Math.sin(u * Math.PI * 4 - time * 5.2) * 6.5;
      const sy = -18 + u * 34;
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(Math.sin(-time * 5.2) * 6.5, -18, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  } else if (soulId === 'pojunqiang') {
    // 破魂枪: diamond-tipped spear + fluttering crimson tassel + additive spiral wind vortex
    ctx.save();
    ctx.rotate(-0.26 - clampedSurge * 0.38);
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(-1.9, -12, 3.8, 36);
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(4.8, -11);
    ctx.lineTo(0, -6.5);
    ctx.lineTo(-4.8, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const ts = Math.sin(time * 8) * 4.5;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(ts, -4, ts * 1.4, 2);
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let r = 0; r < 2; r++) {
      ctx.strokeStyle = r === 0 ? '#7dd3fc' : '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -16 + ((time * 18 + r * 10) % 18), 8.5 - r * 2, 2.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  } else if (soulId === 'xuanshuangren') {
    // 玄霜冰刃: counter-tilting crossed crystalline ice daggers + frost mist + orbiting ice shards
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(0, -4, 2, 0, -4, 20);
    fg.addColorStop(0, 'rgba(224, 242, 254, 0.5)');
    fg.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, -4, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * (0.38 + Math.sin(time * 3.8) * 0.08 + clampedSurge * 0.25));
      const ig = ctx.createLinearGradient(-3, -22, 3, 14);
      ig.addColorStop(0, '#ffffff');
      ig.addColorStop(0.5, '#67e8f9');
      ig.addColorStop(1, '#0e7490');
      ctx.fillStyle = ig;
      ctx.strokeStyle = '#083344';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(3.6, -8);
      ctx.lineTo(2.4, 10);
      ctx.lineTo(-2.4, 10);
      ctx.lineTo(-3.6, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-5, 9, 10, 2.5);
      ctx.restore();
    }
    for (let i = 0; i < 6; i++) {
      const a = time * 2.2 + (i * Math.PI) / 3;
      ctx.fillStyle = '#ecfeff';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 15, -4 + Math.sin(a) * 10 - 2);
      ctx.lineTo(Math.cos(a) * 15 + 1.5, -4 + Math.sin(a) * 10);
      ctx.lineTo(Math.cos(a) * 15, -4 + Math.sin(a) * 10 + 2);
      ctx.lineTo(Math.cos(a) * 15 - 1.5, -4 + Math.sin(a) * 10);
      ctx.closePath();
      ctx.fill();
    }
  } else if (soulId === 'xingchenluopan') {
    // 星辰罗盘: counter-rotating dual golden astrolabe rings + constellation star-lines + spinning needle
    ctx.save();
    ctx.rotate(time * 1.1);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -2, 14.5, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 12, -2 + Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a) * 16.5, -2 + Math.sin(a) * 16.5);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.rotate(-time * 1.9);
    ctx.strokeStyle = '#a5b4fc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -2, 9.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(0, -2, 8.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(2, -7);
    ctx.lineTo(5, 2);
    ctx.lineTo(-3, 5);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(0, -10.5);
    ctx.lineTo(2.5, -2);
    ctx.lineTo(0, 6.5);
    ctx.lineTo(-2.5, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (soulId === 'xuanwugui') {
    // 玄武神龟: rune-engraved hexagonal emerald-gold tortoise fortress + additive barrier glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -1, 17 + Math.sin(time * 4) * 1.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#0f766e';
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      const sx = Math.cos(a) * 14;
      const sy = -1 + Math.sin(a) * 13;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(0, -1);
    ctx.rotate(time * 0.9);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 9);
    }
    ctx.stroke();
    ctx.restore();
  } else if (soulId === 'xiangchang') {
    // 食神香肠: golden-glazed spirit sausage + golden blessing halo + rising steam curls
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 1, 16, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const sg = ctx.createLinearGradient(-12, -8, 12, 8);
    sg.addColorStop(0, '#fb923c');
    sg.addColorStop(0.5, '#ea580c');
    sg.addColorStop(1, '#7c2d12');
    ctx.fillStyle = sg;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-12, -4, 24, 10, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 251, 235, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-8, -2, 16, 2.8, 1.4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 1.4;
    for (const sx of [-6, 0, 6]) {
      const off = (time * 12 + sx) % 10;
      ctx.beginPath();
      ctx.moveTo(sx, -6 - off * 0.4);
      ctx.quadraticCurveTo(sx + Math.sin(time * 5 + sx) * 3, -11 - off * 0.6, sx, -15 - off * 0.7);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Renders a towering, translucent additive-glowing Martial Soul True-Body Phantom (武魂真身虚影)
 * looming behind the cultivator during 武魂附体 / 武魂真身 or active skill release.
 */
export function drawMartialSoulTrueBodyPhantom(
  ctx: CanvasRenderingContext2D,
  soulId: string | null,
  cx: number,
  cy: number,
  time: number,
  alpha: number,
  scale = 3.2
): void {
  if (!soulId || alpha <= 0.02) return;
  const soulColorMap: Record<string, string> = {
    haotianchui: '#ef4444',
    lanyincao: '#38bdf8',
    tiejian: '#cbd5e1',
    qishajian: '#7dd3fc',
    qibaoliulita: '#facc15',
    xiehuofenghuang: '#f97316',
    liuyizhitian: '#fde047',
    xiemoubaihu: '#e2e8f0',
    youminglingmao: '#a855f7',
    yaomeihu: '#f43f5e',
    rougutu: '#f472b6',
    landianbawanglong: '#38bdf8',
    bilinshehuang: '#22c55e',
    haitang: '#f9a8d4',
    panlonggun: '#eab308',
    pojunqiang: '#38bdf8',
    xiangchang: '#fb923c',
    xingchenluopan: '#818cf8',
    xuanshuangren: '#67e8f9',
    xuanwugui: '#2dd4bf',
  };
  const auraCol = soulColorMap[soulId] ?? '#fde047';
  const clampedAlpha = Math.max(0, Math.min(0.95, alpha));

  ctx.save();
  // Tall soft cached glow pillar + unblurred 3D perspective summoning ring (zero shadowBlur!)
  const glowImg = getGlowSprite(auraCol);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = clampedAlpha * 0.36;
  const pW = 140 + scale * 32;
  const pH = 220 + scale * 30;
  ctx.drawImage(glowImg, cx - pW / 2, cy - pH * 0.48, pW, pH);

  // Tilted 3D perspective summoning rune array at phantom base
  ctx.save();
  ctx.translate(cx, cy + 118);
  ctx.scale(1, 0.3);
  ctx.rotate(time * 0.85);
  ctx.strokeStyle = auraCol;
  ctx.lineWidth = 4.5;
  ctx.globalAlpha = clampedAlpha * 0.4;
  ctx.beginPath();
  ctx.arc(0, 0, 74 + Math.sin(time * 4) * 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.8;
  ctx.globalAlpha = clampedAlpha * 0.72;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  ctx.restore();

  // Towering hand-painted Martial Soul True-Body Phantom (1 fast GPU drawImage call!)
  const soulImg = getMartialSoulImage(soulId);
  if (soulImg) {
    const maxBox = scale * 58;
    const iw = Math.max(1, soulImg.naturalWidth);
    const ih = Math.max(1, soulImg.naturalHeight);
    const fit = Math.min(maxBox / iw, maxBox / ih);
    const dw = iw * fit;
    const dh = ih * fit;
    const bob = Math.sin(time * 2.2) * 5;
    ctx.globalAlpha = clampedAlpha * 0.56;
    ctx.drawImage(soulImg, cx - dw / 2, cy - dh / 2 + bob, dw, dh);
  } else {
    ctx.globalAlpha = clampedAlpha * 0.58;
    drawMartialSoulManifest(ctx, soulId, cx, cy, time * 1.15, true, scale, Math.min(0.6, clampedAlpha * 0.6));
  }
  ctx.restore();
}

export function drawPetCompanion(
  ctx: CanvasRenderingContext2D,
  spriteId: string,
  color: string,
  cx: number,
  cy: number,
  time: number,
  scale = 1
): void {
  const bob = Math.sin(time * 4.2 + 1) * 3.5 * scale;
  const img = getBeastSpriteImage(spriteId);
  const drawH = 30 * scale;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.34;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12 * scale, 14 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (img) {
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const drawW = drawH * ratio;
    ctx.drawImage(img, cx - drawW / 2, cy - drawH * 0.65 + bob, drawW, drawH);
  } else {
    const sprite = getBeastSprite(spriteId);
    const drawW = 28 * scale;
    ctx.drawImage(
      sprite,
      cx - drawW / 2,
      cy - drawW * 0.58 + bob,
      drawW,
      drawW * (150 / 160)
    );
  }
  ctx.restore();
}

export function drawAvatarPreview(
  canvas: HTMLCanvasElement,
  avatarId: AvatarId,
  soulId: string | null,
  rings: SoulRing[],
  time: number
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const pedG = ctx.createRadialGradient(w * 0.5, h * 0.88, 2, w * 0.5, h * 0.88, w * 0.38);
  pedG.addColorStop(0, 'rgba(234, 179, 8, 0.35)');
  pedG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = pedG;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.88, w * 0.38, h * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  rings.forEach((ring, idx) => {
    const ry = h * 0.72 - idx * (h * 0.085) + Math.sin(time * 4 + idx) * 2;
    const hex = getRingHexColor(ring.color);
    ctx.save();
    ctx.strokeStyle = hex;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, ry, w * 0.36, h * 0.075, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });

  if (soulId) {
    drawMartialSoulManifest(ctx, soulId, w * 0.22, h * 0.3, time, false, w / 96);
  }

  const bob = Math.sin(time * 2.5) * 1.5;
  const heroImg = getHeroSpriteImage(avatarId);
  if (heroImg) {
    const drawH = Math.round(h * 0.9);
    const ratio = heroImg.naturalWidth / Math.max(1, heroImg.naturalHeight);
    const drawW = Math.round(drawH * ratio);
    ctx.drawImage(
      heroImg,
      Math.round((w - drawW) / 2),
      Math.round(h * 0.94 - drawH + bob),
      drawW,
      drawH
    );
  } else {
    const sprite = getBattleCharacterCanvas(avatarId);
    const drawH = Math.round(h * 0.84);
    const drawW = Math.round(drawH * (160 / 200));
    ctx.drawImage(
      sprite,
      Math.round((w - drawW) / 2),
      Math.round(h * 0.91 - drawH + bob),
      drawW,
      drawH
    );
  }
}
