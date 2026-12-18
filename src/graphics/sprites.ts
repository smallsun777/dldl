import { AvatarId, Direction, SoulRing } from '../types';
import { getRingHexColor } from '../systems/progression';

const spriteCache = new Map<string, HTMLCanvasElement>();
const battleHumanCache = new Map<string, HTMLCanvasElement>();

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
    name: '玄衣剑客',
    tag: '俊朗少年',
    description: '墨黑束发配玄青武魂袍，身披暗金披风，沉稳凌厉。',
    hairMain: '#1e293b',
    hairLight: '#475569',
    robeMain: '#2563eb',
    robeDark: '#1e3a8a',
    accent: '#facc15',
    capeColor: '#0f172a',
    pantsColor: '#334155',
  },
  {
    id: 'flame_boy',
    name: '赤炎少年',
    tag: '热血锋芒',
    description: '赤红额带束起黑发，身着炎纹劲装，战意高昂。',
    hairMain: '#18181b',
    hairLight: '#3f3f46',
    robeMain: '#dc2626',
    robeDark: '#991b1b',
    accent: '#fde047',
    capeColor: '#7f1d1d',
    pantsColor: '#27272a',
    hasHeadband: true,
  },
  {
    id: 'jade_girl',
    name: '青衫女侠',
    tag: '灵秀双髻',
    description: '深棕双髻搭配碧青长裙与金丝腰带，灵动优雅。',
    hairMain: '#451a03',
    hairLight: '#78350f',
    robeMain: '#0d9488',
    robeDark: '#115e59',
    accent: '#fde047',
    capeColor: '#134e4a',
    pantsColor: '#0f766e',
    isFemale: true,
  },
  {
    id: 'silver_girl',
    name: '银发灵女',
    tag: '冷艳天才',
    description: '银白长发配星紫学院礼服，自带清冷贵族气质。',
    hairMain: '#cbd5e1',
    hairLight: '#f8fafc',
    robeMain: '#7c3aed',
    robeDark: '#4c1d95',
    accent: '#38bdf8',
    capeColor: '#312e81',
    pantsColor: '#3b0764',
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

const OUTLINE = '#2b1d14';

function makeSmoothCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [c, ctx];
}

function renderOverworldHumanoid(
  style: HumanoidStyle,
  dir: Direction,
  frame: number
): HTMLCanvasElement {
  const [c, ctx] = makeSmoothCanvas(44, 44);
  const stride = frame === 1 ? 2.4 : -2.4;
  const bob = frame === 1 ? -1.2 : 0;

  ctx.save();
  if (dir === 'left') {
    ctx.translate(44, 0);
    ctx.scale(-1, 1);
  }
  const isSide = dir === 'left' || dir === 'right';
  const isBack = dir === 'up';

  // Boots / feet
  const leftFootY = 38 + (isSide ? stride * 0.5 : frame === 1 ? -1.5 : 1);
  const rightFootY = 38 + (isSide ? -stride * 0.5 : frame === 1 ? 1 : -1.5);
  ctx.fillStyle = '#4a2c18';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(isSide ? 19 + stride * 0.6 : 17.5, leftFootY, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(isSide ? 25 - stride * 0.6 : 26.5, rightFootY, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flowing cloak when facing up or side
  if (isBack || isSide) {
    const cg = ctx.createLinearGradient(14, 21 + bob, 30, 38 + bob);
    cg.addColorStop(0, style.capeColor ?? style.robeDark);
    cg.addColorStop(1, style.robeDark);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(isSide ? 14 : 13, 23 + bob);
    ctx.quadraticCurveTo(isSide ? 10 : 22, 34 + bob, isSide ? 15 : 31, 37 + bob);
    ctx.lineTo(isSide ? 23 : 13, 37 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Q-version robe / tunic torso
  const rg = ctx.createLinearGradient(13, 22 + bob, 31, 37 + bob);
  rg.addColorStop(0, style.robeMain);
  rg.addColorStop(1, style.robeDark);
  ctx.fillStyle = rg;
  ctx.beginPath();
  if (style.isFemale) {
    ctx.moveTo(15, 22 + bob);
    ctx.lineTo(29, 22 + bob);
    ctx.quadraticCurveTo(32, 31 + bob, 31, 36 + bob);
    ctx.quadraticCurveTo(22, 38 + bob, 13, 36 + bob);
    ctx.quadraticCurveTo(12, 31 + bob, 15, 22 + bob);
  } else {
    ctx.roundRect(14, 22 + bob, 16, 14, 5);
  }
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Golden sash / collar trim
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.roundRect(14.5, 29 + bob, 15, 2.8, 1.5);
  ctx.fill();

  // Hands
  ctx.fillStyle = '#fde0c8';
  ctx.beginPath();
  ctx.arc(isSide ? 27 : 13, 29 + bob, 2.6, 0, Math.PI * 2);
  if (!isSide) ctx.arc(31, 29 + bob, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back long hair for female
  if (style.isFemale) {
    ctx.fillStyle = style.hairMain;
    ctx.beginPath();
    ctx.roundRect(11.5, 11 + bob, 21, 16, 7);
    ctx.fill();
    ctx.stroke();
  }

  // Q-version big rounded head
  const hg = ctx.createRadialGradient(20, 12 + bob, 2, 22, 14 + bob, 12);
  hg.addColorStop(0, '#ffe8d6');
  hg.addColorStop(1, '#f7c5a3');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(22, 14.5 + bob, 10.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Hair cap
  const hairG = ctx.createLinearGradient(12, 3 + bob, 32, 16 + bob);
  hairG.addColorStop(0, style.hairLight);
  hairG.addColorStop(0.55, style.hairMain);
  hairG.addColorStop(1, style.hairMain);
  ctx.fillStyle = hairG;

  if (isBack) {
    ctx.beginPath();
    ctx.ellipse(22, 13.5 + bob, 11, 10.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(22, 12.2 + bob, 10.8, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(28, 12.5 + bob, 25, 10.5 + bob);
    ctx.quadraticCurveTo(22, 14 + bob, 18.5, 10.5 + bob);
    ctx.quadraticCurveTo(15, 13 + bob, 11.4, 12.5 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin buns for female or topknot ornament
    if (style.isFemale) {
      ctx.beginPath();
      ctx.arc(12, 7.5 + bob, 4, 0, Math.PI * 2);
      ctx.arc(32, 7.5 + bob, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.arc(13.5, 8.5 + bob, 1.6, 0, Math.PI * 2);
      ctx.arc(30.5, 8.5 + bob, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(22, 3.2 + bob, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (style.hasHeadband) {
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.roundRect(11.8, 8.8 + bob, 20.4, 2.7, 1.2);
      ctx.fill();
      ctx.stroke();
    }

    // Expressive Q-version eyes + rosy cheeks
    const ex1 = isSide ? 21 : 17.8;
    const ex2 = isSide ? 27.5 : 26.2;
    const ey = 16.2 + bob;

    ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
    ctx.beginPath();
    ctx.ellipse(ex1 - 1.2, ey + 2.6, 2.2, 1.1, 0, 0, Math.PI * 2);
    ctx.ellipse(ex2 + 1.2, ey + 2.6, 2.2, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e1b2e';
    ctx.beginPath();
    ctx.ellipse(ex1, ey, 1.8, 2.3, 0, 0, Math.PI * 2);
    ctx.ellipse(ex2, ey, 1.8, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex1 - 0.5, ey - 0.8, 0.75, 0, Math.PI * 2);
    ctx.arc(ex2 - 0.5, ey - 0.8, 0.75, 0, Math.PI * 2);
    ctx.fill();

    // Cute smile
    ctx.strokeStyle = '#9c5244';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(isSide ? 24.5 : 22, 19.3 + bob, 1.8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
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

function renderDetailedBattleHumanoid(
  style: HumanoidStyle,
  facingRight: boolean
): HTMLCanvasElement {
  const [c, ctx] = makeSmoothCanvas(128, 128);

  ctx.save();
  if (!facingRight) {
    ctx.translate(128, 0);
    ctx.scale(-1, 1);
  }

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Flowing martial cloak behind character
  const cg = ctx.createLinearGradient(22, 54, 52, 114);
  cg.addColorStop(0, style.capeColor ?? style.robeDark);
  cg.addColorStop(1, '#111827');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(48, 56);
  ctx.quadraticCurveTo(22, 82, 24, 112);
  ctx.quadraticCurveTo(40, 116, 56, 108);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Legs & Xianxia boots
  const legG = ctx.createLinearGradient(0, 88, 0, 116);
  legG.addColorStop(0, style.pantsColor);
  legG.addColorStop(1, '#1e293b');
  ctx.fillStyle = legG;
  ctx.beginPath();
  ctx.roundRect(45, 86, 12, 22, 5);
  ctx.roundRect(69, 86, 12, 22, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5c3419';
  ctx.beginPath();
  ctx.ellipse(50, 112, 9, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(76, 112, 9, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Robe / armored tunic
  const rg = ctx.createLinearGradient(42, 54, 86, 98);
  rg.addColorStop(0, style.robeMain);
  rg.addColorStop(0.65, style.robeDark);
  rg.addColorStop(1, style.capeColor ?? style.robeDark);
  ctx.fillStyle = rg;
  ctx.beginPath();
  if (style.isFemale) {
    ctx.moveTo(46, 55);
    ctx.lineTo(82, 55);
    ctx.quadraticCurveTo(92, 82, 88, 99);
    ctx.quadraticCurveTo(64, 104, 39, 99);
    ctx.quadraticCurveTo(36, 80, 46, 55);
  } else {
    ctx.moveTo(45, 55);
    ctx.lineTo(83, 55);
    ctx.lineTo(85, 95);
    ctx.quadraticCurveTo(64, 100, 43, 95);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // Golden waist sash & buckle gem
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.roundRect(43, 76, 42, 7, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(66, 79.5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shoulder pauldrons
  ctx.fillStyle = style.accent;
  ctx.beginPath();
  ctx.ellipse(45, 58, 9, 6, -0.3, 0, Math.PI * 2);
  ctx.ellipse(83, 58, 9, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Forward battle arm & sleeve
  ctx.fillStyle = style.robeMain;
  ctx.beginPath();
  ctx.roundRect(78, 60, 20, 12, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde0c8';
  ctx.beginPath();
  ctx.arc(98, 66, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Back hair for female
  if (style.isFemale) {
    ctx.fillStyle = style.hairMain;
    ctx.beginPath();
    ctx.roundRect(32, 24, 52, 42, 16);
    ctx.fill();
    ctx.stroke();
  }

  // Q-version expressive head
  const faceG = ctx.createRadialGradient(62, 34, 6, 64, 38, 28);
  faceG.addColorStop(0, '#fff0e5');
  faceG.addColorStop(1, '#f4bfa0');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.ellipse(65, 38, 25, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Layered Xianxia hair
  const hg = ctx.createLinearGradient(36, 8, 92, 42);
  hg.addColorStop(0, style.hairLight);
  hg.addColorStop(0.55, style.hairMain);
  hg.addColorStop(1, style.hairMain);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(64, 31, 27, Math.PI * 0.9, Math.PI * 2.12);
  ctx.quadraticCurveTo(83, 35, 76, 26);
  ctx.quadraticCurveTo(67, 36, 56, 26);
  ctx.quadraticCurveTo(47, 35, 37, 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (style.isFemale) {
    ctx.beginPath();
    ctx.arc(41, 17, 9.5, 0, Math.PI * 2);
    ctx.arc(85, 17, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = style.accent;
    ctx.beginPath();
    ctx.arc(44, 19, 3.5, 0, Math.PI * 2);
    ctx.arc(82, 19, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(62, 8, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (style.hasHeadband) {
    ctx.fillStyle = style.accent;
    ctx.beginPath();
    ctx.roundRect(38, 21, 52, 6.5, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Big anime/Tianshu Qitan eyes facing right
  const eyePositions = [61, 78];
  for (const ex of eyePositions) {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.3)';
    ctx.beginPath();
    ctx.ellipse(ex, 48, 5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e1b2e';
    ctx.beginPath();
    ctx.ellipse(ex, 41, 4.4, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.3, 38.8, 2, 0, Math.PI * 2);
    ctx.arc(ex + 1.3, 43.2, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Determined smile
  ctx.strokeStyle = '#9c5244';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(70, 50, 4.2, 0.1 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  ctx.restore();
  return c;
}

const NPC_STYLES: Record<string, HumanoidStyle> = {
  npc_suyuntao: {
    hairMain: '#0f172a',
    hairLight: '#334155',
    robeMain: '#e2e8f0',
    robeDark: '#94a3b8',
    accent: '#38bdf8',
    pantsColor: '#475569',
    capeColor: '#1e3a8a',
  },
  npc_apothecary: {
    hairMain: '#cbd5e1',
    hairLight: '#f8fafc',
    robeMain: '#7e22ce',
    robeDark: '#581c87',
    accent: '#fde047',
    pantsColor: '#3b0764',
    isFemale: true,
  },
  npc_elder: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#92400e',
    robeDark: '#78350f',
    accent: '#fbbf24',
    pantsColor: '#451a03',
  },
  npc_traveler: {
    hairMain: '#7c2d12',
    hairLight: '#b45309',
    robeMain: '#15803d',
    robeDark: '#14532d',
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
    robeDark: '#7f1d1d',
    accent: '#cbd5e1',
    pantsColor: '#1e293b',
    capeColor: '#450a0a',
    hasHeadband: true,
  },
  npc_deacon: {
    hairMain: '#f1f5f9',
    hairLight: '#ffffff',
    robeMain: '#f8fafc',
    robeDark: '#cbd5e1',
    accent: '#eab308',
    pantsColor: '#64748b',
    capeColor: '#ca8a04',
  },
  npc_arena_host: {
    hairMain: '#1e293b',
    hairLight: '#475569',
    robeMain: '#d97706',
    robeDark: '#92400e',
    accent: '#fef08a',
    pantsColor: '#451a03',
    capeColor: '#78350f',
  },
  npc_liulong: {
    hairMain: '#7f1d1d',
    hairLight: '#ef4444',
    robeMain: '#ea580c',
    robeDark: '#9a3412',
    accent: '#fde047',
    pantsColor: '#27272a',
    capeColor: '#7c2d12',
  },
  npc_lingfeng: {
    hairMain: '#115e59',
    hairLight: '#2dd4bf',
    robeMain: '#0f766e',
    robeDark: '#134e4a',
    accent: '#a7f3d0',
    pantsColor: '#1e293b',
    capeColor: '#042f2e',
  },
  npc_tangsan: {
    hairMain: '#0f172a',
    hairLight: '#3b82f6',
    robeMain: '#1d4ed8',
    robeDark: '#1e3a8a',
    accent: '#38bdf8',
    pantsColor: '#0f172a',
    capeColor: '#172554',
  },
  npc_forge: {
    hairMain: '#57534e',
    hairLight: '#a8a29e',
    robeMain: '#b45309',
    robeDark: '#78350f',
    accent: '#f97316',
    pantsColor: '#292524',
    hasHeadband: true,
  },
  npc_flender: {
    hairMain: '#78350f',
    hairLight: '#d97706',
    robeMain: '#4d7c0f',
    robeDark: '#365314',
    accent: '#facc15',
    pantsColor: '#1c1917',
    capeColor: '#3f6212',
  },
  npc_zhao: {
    hairMain: '#451a03',
    hairLight: '#92400e',
    robeMain: '#9a3412',
    robeDark: '#7c2d12',
    accent: '#fde047',
    pantsColor: '#292524',
    capeColor: '#431407',
  },
  npc_dugubo: {
    hairMain: '#15803d',
    hairLight: '#4ade80',
    robeMain: '#166534',
    robeDark: '#14532d',
    accent: '#86efac',
    pantsColor: '#052e16',
    capeColor: '#064e3b',
  },
  npc_daimubai: {
    hairMain: '#facc15',
    hairLight: '#fef08a',
    robeMain: '#f8fafc',
    robeDark: '#cbd5e1',
    accent: '#0ea5e9',
    pantsColor: '#1e293b',
    capeColor: '#0f172a',
  },
  npc_huliena: {
    hairMain: '#f472b6',
    hairLight: '#fbcfe8',
    robeMain: '#be185d',
    robeDark: '#831843',
    accent: '#fde047',
    pantsColor: '#500724',
    isFemale: true,
  },
  npc_tower: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#4338ca',
    robeDark: '#312e81',
    accent: '#38bdf8',
    pantsColor: '#1e1b4b',
    capeColor: '#1e1b4b',
  },
};

function makeBeast(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const [c, ctx] = makeSmoothCanvas(96, 96);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw(ctx);
  return c;
}

function drawCuteEye(ctx: CanvasRenderingContext2D, x: number, y: number, glowColor: string): void {
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(x, y, 4.2, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = glowColor;
  ctx.beginPath();
  ctx.arc(x, y + 1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - 1.3, y - 1.6, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function buildBeasts(): void {
  // 1. 孤竹
  spriteCache.set(
    'beast_guzhu',
    makeBeast((ctx) => {
      const g = ctx.createLinearGradient(34, 14, 62, 84);
      g.addColorStop(0, '#86efac');
      g.addColorStop(0.5, '#22c55e');
      g.addColorStop(1, '#14532d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(35, 16, 26, 68, 12);
      ctx.fill();
      ctx.stroke();

      // Bamboo segments & leaves
      ctx.strokeStyle = '#14532d';
      ctx.beginPath();
      ctx.moveTo(36, 36);
      ctx.lineTo(60, 36);
      ctx.moveTo(36, 58);
      ctx.lineTo(60, 58);
      ctx.stroke();

      ctx.strokeStyle = OUTLINE;
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(24, 30, 12, 5, -0.45, 0, Math.PI * 2);
      ctx.ellipse(72, 34, 12, 5, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCuteEye(ctx, 42, 47, '#fde047');
      drawCuteEye(ctx, 54, 47, '#fde047');
    })
  );

  // 2. 幽冥狼
  spriteCache.set(
    'beast_wolf',
    makeBeast((ctx) => {
      const bg = ctx.createRadialGradient(46, 48, 8, 48, 52, 34);
      bg.addColorStop(0, '#94a3b8');
      bg.addColorStop(1, '#334155');
      ctx.fillStyle = bg;
      // Tail
      ctx.beginPath();
      ctx.ellipse(74, 58, 15, 7, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Body
      ctx.beginPath();
      ctx.ellipse(52, 62, 24, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ears
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(26, 34);
      ctx.lineTo(22, 16);
      ctx.lineTo(36, 26);
      ctx.closePath();
      ctx.moveTo(48, 28);
      ctx.lineTo(54, 14);
      ctx.lineTo(58, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(38, 42, 20, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, 30, 40, '#ef4444');
      drawCuteEye(ctx, 44, 40, '#ef4444');
    })
  );

  // 3. 风狒狒
  spriteCache.set(
    'beast_baboon',
    makeBeast((ctx) => {
      // Wind green mane
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(48, 38, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Body
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(48, 66, 21, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Face
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(48, 40, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, 41, 37, '#ef4444');
      drawCuteEye(ctx, 55, 37, '#ef4444');
    })
  );

  // 4. 铁甲龟
  spriteCache.set(
    'beast_turtle',
    makeBeast((ctx) => {
      // Legs & head
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(24, 58, 12, 10, -0.2, 0, Math.PI * 2);
      ctx.roundRect(30, 68, 12, 14, 5);
      ctx.roundRect(58, 68, 12, 14, 5);
      ctx.fill();
      ctx.stroke();
      // Armored steel shell
      const sg = ctx.createRadialGradient(50, 46, 6, 54, 54, 30);
      sg.addColorStop(0, '#cbd5e1');
      sg.addColorStop(0.6, '#64748b');
      sg.addColorStop(1, '#1e293b');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(54, 56, 28, 22, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(82, 68);
      ctx.lineTo(26, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, 21, 56, '#fef08a');
    })
  );

  // 5. 鬼藤
  spriteCache.set(
    'beast_vine',
    makeBeast((ctx) => {
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.moveTo(22, 76);
      ctx.quadraticCurveTo(16, 40, 32, 24);
      ctx.quadraticCurveTo(48, 42, 64, 22);
      ctx.quadraticCurveTo(82, 42, 74, 76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.ellipse(48, 52, 22, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCuteEye(ctx, 40, 48, '#ef4444');
      drawCuteEye(ctx, 56, 48, '#ef4444');
    })
  );

  // 6. 曼陀罗蛇
  spriteCache.set(
    'beast_snake',
    makeBeast((ctx) => {
      const sg = ctx.createLinearGradient(20, 20, 76, 80);
      sg.addColorStop(0, '#4ade80');
      sg.addColorStop(1, '#14532d');
      ctx.fillStyle = sg;
      // Coiled body
      ctx.beginPath();
      ctx.ellipse(50, 70, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(48, 58, 21, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Raised snake hood & head
      ctx.beginPath();
      ctx.ellipse(45, 34, 18, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, 37, 32, '#facc15');
      drawCuteEye(ctx, 51, 32, '#facc15');
      // Red forked tongue
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(43, 44);
      ctx.lineTo(43, 52);
      ctx.stroke();
    })
  );

  // 7. 人面魔蛛
  spriteCache.set(
    'beast_spider',
    makeBeast((ctx) => {
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 4.5;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(48 + side * 12, 48 + i * 5);
          ctx.quadraticCurveTo(48 + side * 34, 34 + i * 10, 48 + side * 38, 62 + i * 8);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      const ag = ctx.createRadialGradient(48, 44, 4, 48, 48, 24);
      ag.addColorStop(0, '#9333ea');
      ag.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.ellipse(48, 50, 22, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, 40, 46, '#ef4444');
      drawCuteEye(ctx, 56, 46, '#ef4444');
    })
  );

  // 8. 火焰魔狮
  spriteCache.set(
    'beast_lion',
    makeBeast((ctx) => {
      // Flame mane
      const mg = ctx.createRadialGradient(44, 40, 8, 44, 40, 28);
      mg.addColorStop(0, '#fde047');
      mg.addColorStop(0.6, '#f97316');
      mg.addColorStop(1, '#dc2626');
      ctx.fillStyle = mg;
      for (let a = 0; a < 10; a++) {
        const ang = (Math.PI * 2 * a) / 10;
        ctx.beginPath();
        ctx.arc(44 + Math.cos(ang) * 19, 40 + Math.sin(ang) * 19, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      // Body
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(54, 66, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(44, 41, 18, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, 37, 39, '#fef08a');
      drawCuteEye(ctx, 51, 39, '#fef08a');
    })
  );

  // 9. 幽冥影豹
  spriteCache.set(
    'beast_leopard',
    makeBeast((ctx) => {
      const lg = ctx.createRadialGradient(46, 52, 6, 48, 56, 30);
      lg.addColorStop(0, '#6366f1');
      lg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(54, 64, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(38, 42, 19, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteEye(ctx, 31, 40, '#c084fc');
      drawCuteEye(ctx, 45, 40, '#c084fc');
    })
  );

  // 10. 千年鬼虎 (Boss)
  spriteCache.set(
    'beast_ghost_tiger',
    makeBeast((ctx) => {
      const tg = ctx.createRadialGradient(48, 44, 8, 48, 52, 34);
      tg.addColorStop(0, '#a855f7');
      tg.addColorStop(1, '#3b0764');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.ellipse(52, 64, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(44, 40, 22, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiger forehead 王 mark
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(39, 27);
      ctx.lineTo(49, 27);
      ctx.moveTo(44, 27);
      ctx.lineTo(44, 34);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      drawCuteEye(ctx, 36, 40, '#facc15');
      drawCuteEye(ctx, 52, 40, '#facc15');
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
 * Draws a luminous hand-painted Q-version Martial Soul manifestation.
 */
export function drawMartialSoulManifest(
  ctx: CanvasRenderingContext2D,
  soulId: string | null,
  cx: number,
  cy: number,
  time: number,
  isPossessed: boolean,
  scale = 1
): void {
  if (!soulId) return;
  const bob = Math.sin(time * 3.2) * 3 * scale;
  const pulse = 0.78 + Math.sin(time * 4.8) * 0.18;

  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(scale, scale);
  ctx.globalAlpha = isPossessed ? 0.96 : pulse;
  ctx.shadowBlur = isPossessed ? 18 : 10;
  ctx.shadowColor = '#fde047';

  const r = (dx: number, dy: number, w: number, h: number, col: string, rad = 2) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(dx, dy, w, h, rad);
    ctx.fill();
  };

  if (soulId === 'haotianchui') {
    ctx.shadowColor = '#ef4444';
    r(-2, -2, 4, 18, '#78350f', 2);
    r(-10, -14, 20, 11, '#0f172a', 3);
    r(-8, -12, 16, 7, '#334155', 2);
    r(-8, -9, 16, 2.5, '#facc15', 1);
  } else if (soulId === 'lanyincao') {
    ctx.shadowColor = '#38bdf8';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const ox of [-5, 0, 5]) {
      ctx.beginPath();
      ctx.moveTo(ox, 12);
      ctx.quadraticCurveTo(ox * 1.8, 0, ox * 1.4, -12 + Math.abs(ox));
      ctx.stroke();
    }
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.arc(0, -11, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'tiejian' || soulId === 'qishajian') {
    ctx.shadowColor = '#7dd3fc';
    r(-2.2, -18, 4.4, 22, soulId === 'qishajian' ? '#bae6fd' : '#e2e8f0', 2);
    r(-1, -20, 2, 24, '#ffffff', 1);
    r(-7, 3, 14, 3, '#facc15', 1.5);
    r(-1.8, 6, 3.6, 7, '#475569', 1.5);
  } else if (soulId === 'qibaoliulita') {
    ctx.shadowColor = '#facc15';
    r(-9, 6, 18, 5, '#f59e0b', 2);
    r(-7, 1, 14, 5, '#38bdf8', 2);
    r(-5.5, -4, 11, 5, '#facc15', 2);
    r(-4, -9, 8, 5, '#7dd3fc', 2);
    r(-2, -14, 4, 5, '#fef08a', 2);
  } else if (soulId === 'xiehuofenghuang') {
    ctx.shadowColor = '#f97316';
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(-9, -4, 9, 4.5, -0.45, 0, Math.PI * 2);
    ctx.ellipse(9, -4, 9, 4.5, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -4, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'liuyizhitian') {
    ctx.shadowColor = '#fde047';
    ctx.fillStyle = '#fde047';
    for (const dy of [-9, -3, 3]) {
      ctx.beginPath();
      ctx.ellipse(-10, dy, 8, 3.2, -0.25, 0, Math.PI * 2);
      ctx.ellipse(10, dy, 8, 3.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    r(-1.5, -16, 3, 24, '#ffffff', 1.5);
    r(-6, 3, 12, 2.5, '#f59e0b', 1);
  } else if (soulId === 'xiemoubaihu' || soulId === 'youminglingmao' || soulId === 'yaomeihu') {
    const col =
      soulId === 'xiemoubaihu' ? '#f8fafc' : soulId === 'youminglingmao' ? '#7e22ce' : '#f43f5e';
    const eye =
      soulId === 'xiemoubaihu' ? '#0ea5e9' : soulId === 'youminglingmao' ? '#e879f9' : '#fde047';
    ctx.shadowColor = col;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -1, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(-10, -14);
    ctx.lineTo(-3, -9);
    ctx.moveTo(9, -6);
    ctx.lineTo(10, -14);
    ctx.lineTo(3, -9);
    ctx.fill();
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.arc(-4, -2, 2, 0, Math.PI * 2);
    ctx.arc(4, -2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'rougutu') {
    ctx.shadowColor = '#f472b6';
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.ellipse(-4, -10, 3, 7, -0.15, 0, Math.PI * 2);
    ctx.ellipse(4, -10, 3, 7, 0.15, 0, Math.PI * 2);
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(-3, -1, 1.6, 0, Math.PI * 2);
    ctx.arc(3, -1, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'landianbawanglong' || soulId === 'bilinshehuang') {
    const col = soulId === 'landianbawanglong' ? '#38bdf8' : '#22c55e';
    ctx.shadowColor = col;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, -2, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-4, -3, 2, 0, Math.PI * 2);
    ctx.arc(4, -3, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'haitang') {
    ctx.shadowColor = '#f472b6';
    ctx.fillStyle = '#f9a8d4';
    for (let a = 0; a < 5; a++) {
      const ang = (Math.PI * 2 * a) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 7, -2 + Math.sin(ang) * 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'panlonggun' || soulId === 'pojunqiang') {
    ctx.shadowColor = soulId === 'panlonggun' ? '#facc15' : '#38bdf8';
    r(-2, -16, 4, 28, soulId === 'panlonggun' ? '#92400e' : '#38bdf8', 2);
    r(-4, -12, 8, 4, '#facc15', 2);
    r(-4, 4, 8, 3, '#facc15', 1.5);
  } else if (soulId === 'xiangchang') {
    ctx.shadowColor = '#fb923c';
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.roundRect(-10, -5, 20, 9, 4.5);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.roundRect(-7, -3, 14, 3, 1.5);
    ctx.fill();
  } else if (soulId === 'xingchenluopan') {
    ctx.shadowColor = '#818cf8';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -2, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#4f46e5';
    ctx.beginPath();
    ctx.arc(0, -2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(0, -2, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (soulId === 'xuanshuangren') {
    ctx.shadowColor = '#67e8f9';
    r(-8, -14, 4, 20, '#67e8f9', 2);
    r(4, -14, 4, 20, '#a5f3fc', 2);
  } else if (soulId === 'xuanwugui') {
    ctx.shadowColor = '#2dd4bf';
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;
    ctx.stroke();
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
  const sprite = getBeastSprite(spriteId);
  const drawSize = 26 * scale;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.32;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12 * scale, 13 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.drawImage(
    sprite,
    cx - drawSize / 2,
    cy - drawSize * 0.55 + bob,
    drawSize,
    drawSize
  );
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

  // Glowing Xianxia pedestal
  const pedG = ctx.createRadialGradient(w * 0.5, h * 0.85, 2, w * 0.5, h * 0.85, w * 0.36);
  pedG.addColorStop(0, 'rgba(250, 204, 21, 0.32)');
  pedG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = pedG;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.85, w * 0.36, h * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Orbiting glowing soul rings
  rings.forEach((ring, idx) => {
    const ry = h * 0.66 - idx * (h * 0.095) + Math.sin(time * 4 + idx) * 2;
    const hex = getRingHexColor(ring.color);
    ctx.save();
    ctx.strokeStyle = hex;
    ctx.shadowColor = hex;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, ry, w * 0.36, h * 0.08, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  if (soulId) {
    drawMartialSoulManifest(ctx, soulId, w * 0.24, h * 0.32, time, false, w / 86);
  }

  const sprite = getBattleCharacterCanvas(avatarId);
  const drawSize = Math.round(h * 0.82);
  const bob = Math.sin(time * 2.5) * 1.8;
  ctx.drawImage(
    sprite,
    Math.round((w - drawSize) / 2),
    Math.round(h * 0.88 - drawSize + bob),
    drawSize,
    drawSize
  );
}
