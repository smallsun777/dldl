import { AvatarId } from '../types';

export interface PortraitSpec {
  hairMain: string;
  hairLight: string;
  robeMain: string;
  robeDark: string;
  accent: string;
  eyeColor: string;
  auraColor: string;
  bgTop: string;
  bgBottom: string;
  isFemale?: boolean;
  hasHeadband?: boolean;
  hasBeard?: boolean;
  hasGlasses?: boolean;
  prop?: 'sword' | 'orb' | 'scroll' | 'fox' | 'serpent' | 'blade' | 'none';
}

const HERO_PORTRAITS: Record<AvatarId, PortraitSpec> = {
  swordsman: {
    hairMain: '#131b2e',
    hairLight: '#334155',
    robeMain: '#1e3a8a',
    robeDark: '#0f172a',
    accent: '#eab308',
    eyeColor: '#38bdf8',
    auraColor: 'rgba(56, 189, 248, 0.36)',
    bgTop: '#162038',
    bgBottom: '#0b0f19',
    prop: 'sword',
  },
  flame_boy: {
    hairMain: '#18181b',
    hairLight: '#52525b',
    robeMain: '#b91c1c',
    robeDark: '#450a0a',
    accent: '#facc15',
    eyeColor: '#f97316',
    auraColor: 'rgba(249, 115, 22, 0.42)',
    bgTop: '#331518',
    bgBottom: '#120a0d',
    hasHeadband: true,
    prop: 'blade',
  },
  jade_girl: {
    hairMain: '#2b1810',
    hairLight: '#5c3624',
    robeMain: '#0f766e',
    robeDark: '#042f2e',
    accent: '#fde047',
    eyeColor: '#34d399',
    auraColor: 'rgba(52, 211, 153, 0.36)',
    bgTop: '#122e2b',
    bgBottom: '#081414',
    isFemale: true,
    prop: 'sword',
  },
  silver_girl: {
    hairMain: '#cbd5e1',
    hairLight: '#f8fafc',
    robeMain: '#5b21b6',
    robeDark: '#1e1b4b',
    accent: '#7dd3fc',
    eyeColor: '#a78bfa',
    auraColor: 'rgba(167, 139, 250, 0.38)',
    bgTop: '#241b3f',
    bgBottom: '#0e0b1a',
    isFemale: true,
    prop: 'none',
  },
};

const NPC_PORTRAITS: Record<string, PortraitSpec> = {
  npc_suyuntao: {
    hairMain: '#0f172a',
    hairLight: '#334155',
    robeMain: '#cbd5e1',
    robeDark: '#334155',
    accent: '#38bdf8',
    eyeColor: '#38bdf8',
    auraColor: 'rgba(56, 189, 248, 0.45)',
    bgTop: '#1a2d4a',
    bgBottom: '#0b1220',
    prop: 'orb',
  },
  npc_apothecary: {
    hairMain: '#cbd5e1',
    hairLight: '#f8fafc',
    robeMain: '#6b21a8',
    robeDark: '#2e1065',
    accent: '#fde047',
    eyeColor: '#c084fc',
    auraColor: 'rgba(192, 132, 252, 0.35)',
    bgTop: '#29173b',
    bgBottom: '#110a1a',
    isFemale: true,
    prop: 'none',
  },
  npc_elder: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#78350f',
    robeDark: '#451a03',
    accent: '#fbbf24',
    eyeColor: '#92400e',
    auraColor: 'rgba(251, 191, 36, 0.3)',
    bgTop: '#2e2214',
    bgBottom: '#120d08',
    hasBeard: true,
    prop: 'none',
  },
  npc_traveler: {
    hairMain: '#5c2d16',
    hairLight: '#92400e',
    robeMain: '#166534',
    robeDark: '#052e16',
    accent: '#facc15',
    eyeColor: '#4ade80',
    auraColor: 'rgba(74, 222, 128, 0.3)',
    bgTop: '#152e20',
    bgBottom: '#09140e',
    prop: 'sword',
  },
  npc_master_yu: {
    hairMain: '#334155',
    hairLight: '#64748b',
    robeMain: '#44403c',
    robeDark: '#1c1917',
    accent: '#eab308',
    eyeColor: '#94a3b8',
    auraColor: 'rgba(234, 179, 8, 0.3)',
    bgTop: '#262320',
    bgBottom: '#100e0d',
    prop: 'scroll',
  },
  npc_xiao: {
    hairMain: '#0f172a',
    hairLight: '#334155',
    robeMain: '#991b1b',
    robeDark: '#450a0a',
    accent: '#cbd5e1',
    eyeColor: '#ef4444',
    auraColor: 'rgba(239, 68, 68, 0.35)',
    bgTop: '#331418',
    bgBottom: '#12090b',
    hasHeadband: true,
    prop: 'blade',
  },
  npc_deacon: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#94a3b8',
    robeDark: '#334155',
    accent: '#eab308',
    eyeColor: '#facc15',
    auraColor: 'rgba(250, 204, 21, 0.35)',
    bgTop: '#242938',
    bgBottom: '#0f121a',
    hasBeard: true,
    prop: 'scroll',
  },
  npc_arena_host: {
    hairMain: '#1e293b',
    hairLight: '#475569',
    robeMain: '#b45309',
    robeDark: '#451a03',
    accent: '#fde047',
    eyeColor: '#f59e0b',
    auraColor: 'rgba(245, 158, 11, 0.35)',
    bgTop: '#302010',
    bgBottom: '#140c06',
    prop: 'blade',
  },
  npc_liulong: {
    hairMain: '#7f1d1d',
    hairLight: '#dc2626',
    robeMain: '#c2410c',
    robeDark: '#431407',
    accent: '#fde047',
    eyeColor: '#f97316',
    auraColor: 'rgba(249, 115, 22, 0.38)',
    bgTop: '#361a10',
    bgBottom: '#140a06',
    prop: 'blade',
  },
  npc_lingfeng: {
    hairMain: '#0f766e',
    hairLight: '#2dd4bf',
    robeMain: '#115e59',
    robeDark: '#042f2e',
    accent: '#a7f3d0',
    eyeColor: '#2dd4bf',
    auraColor: 'rgba(45, 212, 191, 0.38)',
    bgTop: '#102e2c',
    bgBottom: '#061413',
    prop: 'sword',
  },
  npc_tangsan: {
    hairMain: '#0f172a',
    hairLight: '#3b82f6',
    robeMain: '#1d4ed8',
    robeDark: '#172554',
    accent: '#38bdf8',
    eyeColor: '#60a5fa',
    auraColor: 'rgba(56, 189, 248, 0.42)',
    bgTop: '#14244a',
    bgBottom: '#091024',
    prop: 'none',
  },
  npc_forge: {
    hairMain: '#44403c',
    hairLight: '#78716c',
    robeMain: '#9a3412',
    robeDark: '#431407',
    accent: '#fb923c',
    eyeColor: '#f59e0b',
    auraColor: 'rgba(251, 146, 60, 0.36)',
    bgTop: '#2e1c12',
    bgBottom: '#120b07',
    hasHeadband: true,
    hasBeard: true,
    prop: 'none',
  },
  npc_flender: {
    hairMain: '#78350f',
    hairLight: '#d97706',
    robeMain: '#3f6212',
    robeDark: '#1a2e05',
    accent: '#facc15',
    eyeColor: '#eab308',
    auraColor: 'rgba(250, 204, 21, 0.34)',
    bgTop: '#232e12',
    bgBottom: '#0e1307',
    hasBeard: true,
    hasGlasses: true,
    prop: 'none',
  },
  npc_zhao: {
    hairMain: '#451a03',
    hairLight: '#92400e',
    robeMain: '#7c2d12',
    robeDark: '#431407',
    accent: '#fbbf24',
    eyeColor: '#f59e0b',
    auraColor: 'rgba(245, 158, 11, 0.38)',
    bgTop: '#331c10',
    bgBottom: '#140b06',
    hasBeard: true,
    prop: 'none',
  },
  npc_dugubo: {
    hairMain: '#15803d',
    hairLight: '#4ade80',
    robeMain: '#14532d',
    robeDark: '#052e16',
    accent: '#86efac',
    eyeColor: '#4ade80',
    auraColor: 'rgba(74, 222, 128, 0.45)',
    bgTop: '#0d2e1b',
    bgBottom: '#04120a',
    prop: 'serpent',
  },
  npc_daimubai: {
    hairMain: '#eab308',
    hairLight: '#fef08a',
    robeMain: '#e2e8f0',
    robeDark: '#334155',
    accent: '#38bdf8',
    eyeColor: '#38bdf8',
    auraColor: 'rgba(56, 189, 248, 0.42)',
    bgTop: '#1f293d',
    bgBottom: '#0c101a',
    prop: 'none',
  },
  npc_huliena: {
    hairMain: '#ec4899',
    hairLight: '#fbcfe8',
    robeMain: '#9d174d',
    robeDark: '#500724',
    accent: '#fde047',
    eyeColor: '#f472b6',
    auraColor: 'rgba(244, 114, 182, 0.45)',
    bgTop: '#381329',
    bgBottom: '#140710',
    isFemale: true,
    prop: 'fox',
  },
  npc_tower: {
    hairMain: '#e2e8f0',
    hairLight: '#ffffff',
    robeMain: '#3730a3',
    robeDark: '#1e1b4b',
    accent: '#38bdf8',
    eyeColor: '#7dd3fc',
    auraColor: 'rgba(125, 211, 252, 0.42)',
    bgTop: '#181c45',
    bgBottom: '#090b1d',
    hasBeard: true,
    prop: 'orb',
  },
};

const portraitCache = new Map<string, string>();

function renderHeroicPortrait(spec: PortraitSpec): string {
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 240;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Ink-wash Xuanhuan backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, 240);
  bg.addColorStop(0, spec.bgTop);
  bg.addColorStop(1, spec.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 240, 240);

  // Spiritual aura behind shoulders
  const aura = ctx.createRadialGradient(120, 125, 16, 120, 125, 112);
  aura.addColorStop(0, spec.auraColor);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 240, 240);

  // Subtle ink-wash mountain/cloud wisps
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 175);
  ctx.quadraticCurveTo(68, 148, 128, 168);
  ctx.quadraticCurveTo(185, 184, 232, 156);
  ctx.stroke();

  // Back prop (sword/orb/aura tendrils)
  if (spec.prop === 'sword' || spec.prop === 'blade') {
    ctx.save();
    ctx.translate(168, 72);
    ctx.rotate(0.55);
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -54);
    ctx.lineTo(4, -54);
    ctx.lineTo(6, 56);
    ctx.lineTo(-6, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.accent;
    ctx.fillRect(-16, -2, 32, 6);
    ctx.restore();
  } else if (spec.prop === 'serpent') {
    ctx.save();
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(42, 230);
    ctx.bezierCurveTo(22, 160, 74, 125, 48, 75);
    ctx.stroke();
    ctx.restore();
  } else if (spec.prop === 'fox') {
    ctx.save();
    ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
    for (const dx of [-58, 58]) {
      ctx.beginPath();
      ctx.ellipse(120 + dx, 145, 22, 52, dx > 0 ? 0.35 : -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Long flowing back hair
  ctx.fillStyle = spec.hairMain;
  ctx.strokeStyle = '#110d14';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (spec.isFemale) {
    ctx.moveTo(70, 56);
    ctx.quadraticCurveTo(44, 125, 52, 212);
    ctx.lineTo(188, 212);
    ctx.quadraticCurveTo(196, 125, 170, 56);
  } else {
    ctx.moveTo(74, 62);
    ctx.quadraticCurveTo(64, 118, 68, 170);
    ctx.lineTo(172, 170);
    ctx.quadraticCurveTo(176, 118, 166, 62);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Broad tailored martial shoulders & layered Xuanhuan robes
  const rg = ctx.createLinearGradient(42, 148, 198, 240);
  rg.addColorStop(0, spec.robeMain);
  rg.addColorStop(1, spec.robeDark);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(24, 240);
  ctx.quadraticCurveTo(36, 172, 78, 158);
  ctx.lineTo(120, 166);
  ctx.lineTo(162, 158);
  ctx.quadraticCurveTo(204, 172, 216, 240);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Overlapping Chinese V-collar & gold embroidery
  ctx.fillStyle = spec.robeDark;
  ctx.beginPath();
  ctx.moveTo(86, 158);
  ctx.lineTo(120, 218);
  ctx.lineTo(154, 158);
  ctx.lineTo(142, 154);
  ctx.lineTo(120, 198);
  ctx.lineTo(98, 154);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Shoulder armor / collar trim
  ctx.fillStyle = spec.accent;
  ctx.strokeStyle = '#110d14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(66, 175, 22, 10, -0.35, 0, Math.PI * 2);
  ctx.ellipse(174, 175, 22, 10, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Slender neck with subtle chin shadow
  ctx.fillStyle = '#e6b89c';
  ctx.fillRect(105, 130, 30, 34);
  ctx.fillStyle = 'rgba(130, 72, 48, 0.35)';
  ctx.beginPath();
  ctx.ellipse(120, 142, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chiseled heroic anime/donghua face (tapered jaw & distinct chin)
  const faceG = ctx.createRadialGradient(116, 94, 8, 120, 102, 48);
  faceG.addColorStop(0, '#ffe8d8');
  faceG.addColorStop(0.75, '#f2c4a7');
  faceG.addColorStop(1, '#dfa482');
  ctx.fillStyle = faceG;
  ctx.strokeStyle = '#2b1912';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(84, 72);
  ctx.lineTo(86, 108);
  ctx.quadraticCurveTo(93, 132, 120, 144);
  ctx.quadraticCurveTo(147, 132, 154, 108);
  ctx.lineTo(156, 72);
  ctx.quadraticCurveTo(120, 50, 84, 72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp Donghua sword eyebrows & narrow expressive eyes
  for (const side of [-1, 1]) {
    const ex = 120 + side * 17;
    const ey = 97;

    // Eyebrow
    ctx.strokeStyle = spec.hairMain;
    ctx.lineWidth = spec.isFemale ? 2.1 : 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - side * 11, ey - 9);
    ctx.quadraticCurveTo(ex, ey - 13, ex + side * 12, ey - 10);
    ctx.stroke();

    // Almond sclera
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(ex - 9, ey);
    ctx.quadraticCurveTo(ex, ey - 5.5, ex + 9, ey);
    ctx.quadraticCurveTo(ex, ey + 4.5, ex - 9, ey);
    ctx.closePath();
    ctx.fill();

    // Crisp iris
    ctx.fillStyle = spec.eyeColor;
    ctx.beginPath();
    ctx.arc(ex, ey, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex, ey, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.3, ey - 1.3, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Upper lash line
    ctx.strokeStyle = '#1f1210';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(ex - 10, ey);
    ctx.quadraticCurveTo(ex, ey - 6, ex + 10, ey - 1);
    ctx.stroke();
  }

  // Gold round glasses (Flender)
  if (spec.hasGlasses) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(103, 97, 11, 0, Math.PI * 2);
    ctx.arc(137, 97, 11, 0, Math.PI * 2);
    ctx.moveTo(114, 97);
    ctx.lineTo(126, 97);
    ctx.stroke();
  }

  // Nose bridge shadow & composed mouth
  ctx.strokeStyle = 'rgba(130, 72, 48, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(121, 102);
  ctx.lineTo(119, 116);
  ctx.lineTo(122, 118);
  ctx.stroke();

  ctx.strokeStyle = spec.isFemale ? '#b9484e' : '#8c4a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, 127);
  ctx.quadraticCurveTo(120, 130, 128, 127);
  ctx.stroke();

  // Elder / master beard
  if (spec.hasBeard) {
    ctx.fillStyle = spec.hairMain;
    ctx.strokeStyle = '#1f1712';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(106, 132);
    ctx.quadraticCurveTo(120, 182, 134, 132);
    ctx.quadraticCurveTo(120, 138, 106, 132);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Windswept Xuanhuan front hair & crown
  const hg = ctx.createLinearGradient(74, 24, 166, 94);
  hg.addColorStop(0, spec.hairLight);
  hg.addColorStop(0.55, spec.hairMain);
  hg.addColorStop(1, '#090b10');
  ctx.fillStyle = hg;
  ctx.strokeStyle = '#110d14';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(76, 96);
  ctx.quadraticCurveTo(70, 52, 120, 40);
  ctx.quadraticCurveTo(170, 52, 164, 96);
  // Dynamic sharp hairlocks
  ctx.quadraticCurveTo(154, 72, 140, 86);
  ctx.quadraticCurveTo(132, 64, 120, 84);
  ctx.quadraticCurveTo(108, 64, 100, 88);
  ctx.quadraticCurveTo(88, 70, 76, 96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Topknot / Hairpin / Headband
  if (spec.isFemale) {
    // Graceful ornate hairpins
    ctx.fillStyle = spec.hairMain;
    ctx.beginPath();
    ctx.arc(120, 38, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(92, 42);
    ctx.lineTo(148, 34);
    ctx.stroke();
  } else {
    // Heroic topknot with jade/gold crown
    ctx.fillStyle = spec.hairMain;
    ctx.beginPath();
    ctx.roundRect(108, 22, 24, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.roundRect(106, 36, 28, 7, 3);
    ctx.fill();
  }

  if (spec.hasHeadband) {
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.roundRect(80, 62, 80, 9, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Foreground prop (orb / scroll)
  if (spec.prop === 'orb') {
    const og = ctx.createRadialGradient(184, 184, 4, 188, 188, 24);
    og.addColorStop(0, '#ffffff');
    og.addColorStop(0.5, '#38bdf8');
    og.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(188, 188, 24, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.prop === 'scroll') {
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(166, 176, 44, 18, 5);
    ctx.fill();
    ctx.stroke();
  }

  return c.toDataURL('image/png');
}

export function getHeroPortraitDataUrl(avatarId: AvatarId | string): string {
  const key = `hero_${avatarId}`;
  const cached = portraitCache.get(key);
  if (cached) return cached;
  const spec =
    HERO_PORTRAITS[(avatarId as AvatarId) ?? 'swordsman'] ??
    HERO_PORTRAITS.swordsman;
  const url = renderHeroicPortrait(spec);
  portraitCache.set(key, url);
  return url;
}

export function getNpcPortraitDataUrl(spriteId?: string): string | null {
  if (!spriteId) return null;
  const key = `npc_${spriteId}`;
  const cached = portraitCache.get(key);
  if (cached) return cached;
  const spec = NPC_PORTRAITS[spriteId];
  if (!spec) return null;
  const url = renderHeroicPortrait(spec);
  portraitCache.set(key, url);
  return url;
}
