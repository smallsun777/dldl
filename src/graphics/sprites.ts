import { AvatarId, Direction, SoulRing } from '../types';
import { getRingHexColor } from '../systems/progression';
import { createOffscreenCanvas, Palette, renderPixelGrid } from './pixelArt';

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

function buildHumanoid(key: string, style: HumanoidStyle): void {
  const pal: Palette = {
    O: '#090d16', // outline
    H: style.hairMain,
    L: style.hairLight,
    S: '#fbd3b6', // skin
    E: '#0f172a', // eyes
    C: style.robeMain,
    D: style.robeDark,
    G: style.accent,
    P: style.pantsColor,
    B: '#5c3a21', // boots
    K: style.capeColor ?? style.robeDark,
  };

  const headTop = style.hasHeadband ? '....OHLLLLHO....' : '....OHHHHHHO....';
  const headBand = style.hasHeadband ? '...OHGGGGGGHO...' : '...OHLLHHHLLHO..';
  const skirtRow = style.isFemale ? '....OCCDDCCO....' : '....OPPPPPPO....';

  const down0 = [
    '.....OOOOOO.....',
    headTop,
    headBand,
    '...OHSSSSSSHO...',
    '...OHSESSESHO...',
    '....OSSSSSSO....',
    '....OCCCCCCCO...',
    '...OCCGGGGCCO...',
    '..OSCDDDDDDCSO..',
    '..OSCCCCCCCCSO..',
    '....OGGGGGGO....',
    skirtRow,
    '....OPP..PPO....',
    '....OBB..BBO....',
    '....OOO..OOO....',
    '................',
  ];

  const down1 = [
    '.....OOOOOO.....',
    headTop,
    headBand,
    '...OHSSSSSSHO...',
    '...OHSESSESHO...',
    '....OSSSSSSO....',
    '....OCCCCCCCO...',
    '...OCCGGGGCCO...',
    '..OSCDDDDDDCSO..',
    '..OSCCCCCCCCSO..',
    '....OGGGGGGO....',
    skirtRow,
    '...OPP....PPO...',
    '...OBB....PPO...',
    '...OOO....BBO...',
    '................',
  ];

  const up0 = [
    '.....OOOOOO.....',
    '....OHHHHHHO....',
    '...OHLLHHHLLHO..',
    '...OHHHHHHHHHO..',
    '...OHHHHHHHHHO..',
    '....OHHHHHHO....',
    '....OKKKKKKO....',
    '...OKKGGGGKKO...',
    '..OSKKKKKKKKSO..',
    '..OSKKKKKKKKSO..',
    '....OKKKKKKO....',
    skirtRow,
    '....OPP..PPO....',
    '....OBB..BBO....',
    '....OOO..OOO....',
    '................',
  ];

  const up1 = [
    '.....OOOOOO.....',
    '....OHHHHHHO....',
    '...OHLLHHHLLHO..',
    '...OHHHHHHHHHO..',
    '...OHHHHHHHHHO..',
    '....OHHHHHHO....',
    '....OKKKKKKO....',
    '...OKKGGGGKKO...',
    '..OSKKKKKKKKSO..',
    '..OSKKKKKKKKSO..',
    '....OKKKKKKO....',
    skirtRow,
    '...OPP....PPO...',
    '...OBB....PPO...',
    '...OOO....BBO...',
    '................',
  ];

  const left0 = [
    '.....OOOOOO.....',
    '....OHLLLLHO....',
    '...OHHGGGGHHO...',
    '...OSSSSHHHHO...',
    '...OSESSHHHHO...',
    '....OSSSSSHHO...',
    '....OCCCCCCKO...',
    '...OCCGGGGCKO...',
    '...OSSDDDDCCO...',
    '...OSSCCCCCCKO..',
    '....OGGGGGGO....',
    skirtRow,
    '....OPP..PPO....',
    '...OBB...BBO....',
    '...OOO...OOO....',
    '................',
  ];

  const left1 = [
    '.....OOOOOO.....',
    '....OHLLLLHO....',
    '...OHHGGGGHHO...',
    '...OSSSSHHHHO...',
    '...OSESSHHHHO...',
    '....OSSSSSHHO...',
    '....OCCCCCCKO...',
    '...OCCGGGGCKO...',
    '...OSSDDDDCCO...',
    '...OSSCCCCCCKO..',
    '....OGGGGGGO....',
    skirtRow,
    '...OPP....PPO...',
    '...OBB....BBO...',
    '...OOO....OOO...',
    '................',
  ];

  const right0 = left0.map((row) => row.split('').reverse().join(''));
  const right1 = left1.map((row) => row.split('').reverse().join(''));

  spriteCache.set(`${key}_down_0`, renderPixelGrid(down0, pal));
  spriteCache.set(`${key}_down_1`, renderPixelGrid(down1, pal));
  spriteCache.set(`${key}_up_0`, renderPixelGrid(up0, pal));
  spriteCache.set(`${key}_up_1`, renderPixelGrid(up1, pal));
  spriteCache.set(`${key}_left_0`, renderPixelGrid(left0, pal));
  spriteCache.set(`${key}_left_1`, renderPixelGrid(left1, pal));
  spriteCache.set(`${key}_right_0`, renderPixelGrid(right0, pal));
  spriteCache.set(`${key}_right_1`, renderPixelGrid(right1, pal));
}

function renderDetailedBattleHumanoid(
  style: HumanoidStyle,
  facingRight: boolean
): HTMLCanvasElement {
  const c = createOffscreenCanvas(32, 32);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  if (!facingRight) {
    ctx.translate(32, 0);
    ctx.scale(-1, 1);
  }

  const px = (x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  // Cape / back aura drape
  px(6, 13, 6, 13, '#090d16');
  px(7, 14, 5, 11, style.capeColor ?? style.robeDark);
  px(8, 15, 2, 9, style.robeDark);

  // Back leg & boot
  px(10, 22, 4, 6, '#090d16');
  px(11, 22, 2, 4, style.pantsColor);
  px(11, 26, 3, 2, '#5c3a21');

  // Front leg & boot
  px(17, 22, 4, 6, '#090d16');
  px(18, 22, 2, 4, style.pantsColor);
  px(18, 26, 4, 2, '#78350f');

  // Skirt / tunic lower hem
  px(10, 19, 11, 4, '#090d16');
  px(11, 20, 9, 3, style.isFemale ? style.robeMain : style.robeDark);
  px(11, 22, 9, 1, style.accent);

  // Torso armor / robe
  px(10, 12, 11, 8, '#090d16');
  px(11, 13, 9, 6, style.robeMain);
  px(12, 14, 5, 4, style.robeDark);
  // Sash & gold buckle
  px(11, 18, 9, 2, style.accent);
  px(15, 18, 2, 2, '#ffffff');
  // Shoulder pauldrons / collar
  px(9, 12, 4, 3, style.accent);
  px(18, 12, 3, 3, style.accent);

  // Forward battle arm & gauntlet
  px(19, 14, 5, 4, '#090d16');
  px(20, 15, 3, 2, style.robeMain);
  px(22, 15, 2, 2, '#fbd3b6');

  // Head & Neck
  px(13, 10, 4, 3, '#e2a888');
  px(10, 3, 11, 9, '#090d16'); // head outline
  px(11, 4, 9, 7, '#fbd3b6'); // face

  // Hair & style details
  px(10, 2, 11, 4, style.hairMain);
  px(9, 4, 3, 6, style.hairMain); // back hair
  if (style.isFemale) {
    px(8, 6, 3, 8, style.hairMain); // long flowing hair
    px(9, 7, 1, 6, style.hairLight);
  }
  px(12, 3, 6, 2, style.hairLight); // hair highlight
  px(18, 4, 3, 2, style.hairMain); // bangs

  if (style.hasHeadband) {
    px(10, 5, 11, 2, style.accent);
  }

  // Eyes (facing right)
  px(15, 7, 2, 2, '#0f172a');
  px(18, 7, 2, 2, '#0f172a');
  px(15, 7, 1, 1, '#ffffff');
  px(18, 7, 1, 1, '#ffffff');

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

function buildBeasts(): void {
  // 1. 孤竹
  spriteCache.set(
    'beast_guzhu',
    renderPixelGrid(
      [
        '.......GG.......',
        '......GGGG......',
        '...GG.GLLG.GG...',
        '....GGGGGGGG....',
        '......GLLG......',
        '......GDDG......',
        '....GGGLLGGG....',
        '.....GGEEGG.....',
        '......GLLG......',
        '......GDDG......',
        '......GLLG......',
        '......GDDG......',
        '......GLLG......',
        '.....GGGGGG.....',
        '....DDDDDDDD....',
        '................',
      ],
      { G: '#16a34a', L: '#4ade80', D: '#14532d', E: '#facc15' }
    )
  );

  // 2. 幽冥狼
  spriteCache.set(
    'beast_wolf',
    renderPixelGrid(
      [
        '................',
        '...W........W...',
        '..WW..WWWW..WW..',
        '..WWWWWWWWWWWW..',
        '..WWWRWWWWWRWW..',
        '...WWWWWWWWWW...',
        '....WWDDDDWW....',
        '...WWWWWWWWWW...',
        '..WWWWWWWWWWWW..',
        '..WWWWWWWWWWWW..',
        '...WW.WWWW.WW...',
        '...WW.WWWW.WW...',
        '...WW..WW..WW...',
        '..CC...CC...CC..',
        '................',
        '................',
      ],
      { W: '#475569', D: '#1e293b', R: '#ef4444', C: '#cbd5e1' }
    )
  );

  // 3. 风狒狒
  spriteCache.set(
    'beast_baboon',
    renderPixelGrid(
      [
        '.....CCCCCC.....',
        '....CCCCCCCC....',
        '....CBBBBBBC....',
        '....BBEBBEEB....',
        '....BBBBBBBB....',
        '...CCBBBBBBCC...',
        '..CCCCBBBBCCCC..',
        '..CC.BBBBBB.CC..',
        '.....BBBBBB.....',
        '....CCCCCCCC....',
        '....CC....CC....',
        '....BB....BB....',
        '...CC......CC...',
        '................',
        '................',
        '................',
      ],
      { C: '#86efac', B: '#b45309', E: '#dc2626' }
    )
  );

  // 4. 铁甲龟
  spriteCache.set(
    'beast_turtle',
    renderPixelGrid(
      [
        '................',
        '................',
        '.....SSSSSS.....',
        '....SSSSSSSS....',
        '...SSDDDDDDSS...',
        '..SSSDDDDDDSSS..',
        '..SSDDDDDDDDSS..',
        'GGGGDDDDDDDDSS..',
        'GEGGDDDDDDDDSS..',
        'GGGGSSSSSSSSSS..',
        '...GG......GG...',
        '...GG......GG...',
        '..DDD......DDD..',
        '................',
        '................',
        '................',
      ],
      { S: '#64748b', D: '#334155', G: '#22c55e', E: '#fef08a' }
    )
  );

  // 5. 鬼藤
  spriteCache.set(
    'beast_vine',
    renderPixelGrid(
      [
        '..T..........T..',
        '...VV..VV..VV...',
        '...VVVVVVVVVV...',
        '..TVVPVVVVPVVT..',
        '...VVVEEEEVVV...',
        '....VVVVVVVV....',
        '...TVVVPPVVVT...',
        '..VVVVVVVVVVVV..',
        '...VV.VVVV.VV...',
        '..VV..VVVV..VV..',
        '..T...VVVV...T..',
        '.....VV..VV.....',
        '....VV....VV....',
        '...TT......TT...',
        '................',
        '................',
      ],
      { V: '#581c87', P: '#9333ea', T: '#bef264', E: '#ef4444' }
    )
  );

  // 6. 曼陀罗蛇
  spriteCache.set(
    'beast_snake',
    renderPixelGrid(
      [
        '................',
        '......GGGG......',
        '.....GLLLLG.....',
        '....GGEGGEGG....',
        '....GGGGGGGG....',
        '.....GGFFGG.....',
        '......GGGG......',
        '....GGGGGGGG....',
        '..GGGGGGGGGGGG..',
        '.GGGDDDDDDDDGGG.',
        '.GGGDDDDDDDDGGG.',
        '..GGGGGGGGGGGG..',
        '...GGGGGGGGGG...',
        '....DDDDDDDD....',
        '................',
        '................',
      ],
      { G: '#15803d', L: '#4ade80', D: '#052e16', E: '#facc15', F: '#ef4444' }
    )
  );

  // 7. 人面魔蛛
  spriteCache.set(
    'beast_spider',
    renderPixelGrid(
      [
        '..L..........L..',
        '.L..P......P..L.',
        'L..PPP....PPP..L',
        '..PPPPBBBBPPPP..',
        '.L.PPBEEEEBPP.L.',
        'L..PPBBBBBBPP..L',
        '...PPPPPPPPPP...',
        '..L.PPPPPPPP.L..',
        '.L..PPP..PPP..L.',
        'L..PP......PP..L',
        '..L..........L..',
        '.L............L.',
        '................',
        '................',
        '................',
        '................',
      ],
      { P: '#1e1b4b', B: '#7e22ce', L: '#4c1d95', E: '#ef4444' }
    )
  );

  // 8. 火焰魔狮
  spriteCache.set(
    'beast_lion',
    renderPixelGrid(
      [
        '....FF....FF....',
        '...FFFFFFFFFF...',
        '..FFYYYYYYYYFF..',
        '..FFYOOEEOOYFF..',
        '..FFOOOOOOOOFF..',
        '...FFOOOOOOFF...',
        '....FFFFFFFF....',
        '...OOOOOOOOOO...',
        '..OOOOOOOOOOOO..',
        '..OO.OOOOOO.OO..',
        '..OO.OOOOOO.OO..',
        '..OO..OOOO..OO..',
        '..FF..FFFF..FF..',
        '................',
        '................',
        '................',
      ],
      { F: '#dc2626', Y: '#fde047', O: '#f97316', E: '#ffffff' }
    )
  );

  // 9. 幽冥影豹
  spriteCache.set(
    'beast_leopard',
    renderPixelGrid(
      [
        '................',
        '..P..........P..',
        '..PP..PPPP..PP..',
        '..PPPPPPPPPPPP..',
        '..PPPEEPPPEEPP..',
        '...PPPPPPPPPP...',
        '....PPDDDDPP....',
        '...PPPPPPPPPP...',
        '..PPPPDDDDPPPP..',
        '..PP.PPPPPP.PP..',
        '..PP.PP..PP.PP..',
        '.PP..PP..PP..PP.',
        '.CC..CC..CC..CC.',
        '................',
        '................',
        '................',
      ],
      { P: '#312e81', D: '#0f172a', E: '#a855f7', C: '#e2e8f0' }
    )
  );

  // 10. 千年鬼虎 (Boss)
  spriteCache.set(
    'beast_ghost_tiger',
    renderPixelGrid(
      [
        '..V..........V..',
        '.VVV..VVVV..VVV.',
        '.VVVVVVVVVVVVVV.',
        '.VVVVEBVVVBEVVV.',
        '.VVVVBBBBBBVVVV.',
        '..VVVVWWWWVVVV..',
        '..VVBBBBBBBBVV..',
        '.VVVVBBBBBBVVVV.',
        '.VVVBBBBBBBBVVV.',
        '.VVV.VVVVVV.VVV.',
        '.VV..VV..VV..VV.',
        '.BB..BB..BB..BB.',
        '..W..W....W..W..',
        '................',
        '................',
        '................',
      ],
      { V: '#581c87', B: '#a855f7', W: '#f3e8ff', E: '#facc15' }
    )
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
 * Draws a crisp pixel-art Martial Soul manifestation floating behind/beside the character.
 */
export function drawMartialSoulManifest(
  ctx: CanvasRenderingContext2D,
  soulId: string | null,
  cx: number,
  cy: number,
  time: number,
  isPossessed: boolean
): void {
  if (!soulId) return;
  const bob = Math.round(Math.sin(time * 3.5) * 2);
  const x = Math.floor(cx);
  const y = Math.floor(cy + bob);
  const pulse = 0.72 + Math.sin(time * 5) * 0.22;

  ctx.save();
  ctx.globalAlpha = isPossessed ? 0.96 : pulse;

  const p = (dx: number, dy: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(x + dx, y + dy, w, h);
  };

  if (soulId === 'haotianchui') {
    p(-2, -2, 3, 14, '#78350f');
    p(-7, -10, 14, 8, '#0f172a');
    p(-6, -9, 12, 6, '#334155');
    p(-6, -7, 12, 2, '#facc15');
    p(-8, -11, 2, 2, '#ef4444');
    p(6, -11, 2, 2, '#ef4444');
  } else if (soulId === 'lanyincao') {
    p(-5, 2, 2, 10, '#22c55e');
    p(1, -2, 2, 14, '#38bdf8');
    p(4, 3, 2, 9, '#4ade80');
    p(-7, -1, 4, 2, '#60a5fa');
    p(3, -5, 4, 2, '#93c5fd');
    p(0, -6, 3, 3, '#bae6fd');
  } else if (soulId === 'tiejian') {
    p(-1, -13, 3, 16, '#e2e8f0');
    p(0, -14, 1, 16, '#ffffff');
    p(-4, 2, 9, 2, '#facc15');
    p(-1, 4, 3, 5, '#475569');
    p(-3, -10, 1, 5, '#38bdf8');
    p(3, -8, 1, 5, '#38bdf8');
  } else if (soulId === 'qibaoliulita') {
    p(-7, 6, 14, 4, '#f59e0b');
    p(-6, 1, 12, 5, '#38bdf8');
    p(-5, -4, 10, 5, '#facc15');
    p(-3, -8, 6, 4, '#7dd3fc');
    p(-1, -12, 2, 4, '#fef08a');
    p(0, -14, 1, 2, '#ffffff');
  } else if (soulId === 'xiehuofenghuang') {
    p(-10, -8, 6, 4, '#ef4444');
    p(-12, -11, 5, 3, '#f97316');
    p(4, -8, 6, 4, '#ef4444');
    p(7, -11, 5, 3, '#f97316');
    p(-4, -5, 8, 8, '#facc15');
    p(-2, -9, 4, 4, '#fef08a');
  } else if (soulId === 'xiemoubaihu') {
    p(-7, -8, 14, 12, '#f8fafc');
    p(-8, -11, 3, 3, '#e2e8f0');
    p(5, -11, 3, 3, '#e2e8f0');
    p(-4, -4, 2, 2, '#0ea5e9');
    p(2, -4, 2, 2, '#0ea5e9');
    p(-3, -1, 6, 1, '#334155');
    p(-6, -6, 2, 1, '#334155');
    p(4, -6, 2, 1, '#334155');
  } else if (soulId === 'rougutu') {
    p(-5, -13, 3, 7, '#f9a8d4');
    p(2, -13, 3, 7, '#f9a8d4');
    p(-5, -6, 10, 9, '#fce7f3');
    p(-3, -3, 2, 2, '#ec4899');
    p(1, -3, 2, 2, '#ec4899');
  } else if (soulId === 'youminglingmao') {
    p(-7, -7, 14, 10, '#3b0764');
    p(-7, -10, 3, 3, '#7e22ce');
    p(4, -10, 3, 3, '#7e22ce');
    p(-4, -3, 2, 2, '#c084fc');
    p(2, -3, 2, 2, '#c084fc');
    p(-10, 2, 4, 2, '#a855f7');
    p(6, 2, 4, 2, '#a855f7');
  } else if (soulId === 'qishajian') {
    p(-2, -14, 4, 18, '#93c5fd');
    p(-1, -15, 2, 19, '#ffffff');
    p(-6, 4, 12, 2, '#facc15');
    p(-1, 6, 2, 5, '#1e3a8a');
    p(-5, -9, 2, 6, '#38bdf8');
    p(3, -11, 2, 6, '#38bdf8');
  } else if (soulId === 'landianbawanglong') {
    p(-6, -8, 12, 10, '#1d4ed8');
    p(-8, -11, 4, 4, '#38bdf8');
    p(4, -11, 4, 4, '#38bdf8');
    p(-4, -4, 3, 2, '#fde047');
    p(1, -4, 3, 2, '#fde047');
    p(-8, 2, 4, 5, '#60a5fa');
    p(4, 2, 4, 5, '#60a5fa');
  } else if (soulId === 'liuyizhitian') {
    // Golden 6-wing seraph aura + holy blade
    p(-12, -10, 6, 4, '#fde047');
    p(-13, -4, 7, 4, '#facc15');
    p(-11, 2, 5, 4, '#fef08a');
    p(6, -10, 6, 4, '#fde047');
    p(6, -4, 7, 4, '#facc15');
    p(6, 2, 5, 4, '#fef08a');
    p(-1, -13, 2, 20, '#ffffff');
    p(-4, 2, 8, 2, '#f59e0b');
  } else if (soulId === 'haitang') {
    p(-1, 3, 2, 9, '#22c55e');
    p(-7, -5, 14, 8, '#f472b6');
    p(-5, -7, 10, 10, '#fbcfe8');
    p(-2, -4, 4, 4, '#fde047');
    p(-6, 5, 4, 2, '#4ade80');
    p(2, 5, 4, 2, '#4ade80');
  } else if (soulId === 'bilinshehuang') {
    p(-6, -8, 12, 8, '#15803d');
    p(-4, -11, 8, 4, '#22c55e');
    p(-3, -5, 2, 2, '#facc15');
    p(1, -5, 2, 2, '#facc15');
    p(-8, 0, 16, 4, '#4ade80');
    p(-5, 4, 10, 5, '#166534');
  } else if (soulId === 'panlonggun') {
    p(-2, -14, 4, 24, '#92400e');
    p(-3, -12, 6, 3, '#facc15');
    p(-3, 5, 6, 3, '#facc15');
    p(-5, -6, 10, 2, '#fde047');
    p(-4, -1, 8, 2, '#fbbf24');
  } else if (soulId === 'pojunqiang') {
    p(-1, -15, 2, 24, '#38bdf8');
    p(-3, -11, 6, 4, '#e0f2fe');
    p(-1, -16, 2, 5, '#ffffff');
    p(-3, -5, 6, 2, '#facc15');
  } else if (soulId === 'xiangchang') {
    p(-7, -4, 14, 6, '#ea580c');
    p(-5, -6, 10, 10, '#fb923c');
    p(-4, -2, 8, 3, '#fde047');
    p(-2, -10, 2, 3, '#ffffff');
    p(2, -11, 2, 3, '#ffffff');
  } else if (soulId === 'xingchenluopan') {
    p(-7, -7, 14, 14, '#312e81');
    p(-5, -5, 10, 10, '#4f46e5');
    p(-8, -1, 16, 2, '#facc15');
    p(-1, -8, 2, 16, '#facc15');
    p(-2, -2, 4, 4, '#e0f2fe');
  } else if (soulId === 'xuanshuangren') {
    p(-6, -12, 3, 16, '#67e8f9');
    p(3, -12, 3, 16, '#a5f3fc');
    p(-7, 4, 5, 2, '#ffffff');
    p(2, 4, 5, 2, '#ffffff');
  } else if (soulId === 'xuanwugui') {
    p(-8, -6, 16, 12, '#0f766e');
    p(-6, -8, 12, 14, '#2dd4bf');
    p(-4, -4, 8, 8, '#134e4a');
    p(-2, -2, 4, 4, '#facc15');
  } else if (soulId === 'yaomeihu') {
    p(-6, -7, 12, 9, '#be123c');
    p(-7, -11, 3, 4, '#f43f5e');
    p(4, -11, 3, 4, '#f43f5e');
    p(-4, -3, 2, 2, '#fde047');
    p(2, -3, 2, 2, '#fde047');
    p(-11, 1, 5, 4, '#fda4af');
    p(6, 1, 5, 4, '#fda4af');
  }

  ctx.restore();
}

export function drawPetCompanion(
  ctx: CanvasRenderingContext2D,
  spriteId: string,
  color: string,
  cx: number,
  cy: number,
  time: number
): void {
  const bob = Math.round(Math.sin(time * 4.5 + 1) * 2);
  const sprite = getBeastSprite(spriteId);
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.drawImage(sprite, Math.floor(cx - 11), Math.floor(cy - 10 + bob), 22, 22);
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
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle pedestal shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.84, w * 0.28, h * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Orbiting soul rings
  rings.forEach((ring, idx) => {
    const ry = h * 0.65 - idx * (h * 0.1) + Math.sin(time * 4 + idx) * 2;
    ctx.strokeStyle = getRingHexColor(ring.color);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, ry, w * 0.34, h * 0.08, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Martial soul floating top-left/behind
  if (soulId) {
    drawMartialSoulManifest(ctx, soulId, w * 0.26, h * 0.34, time, false);
  }

  // Draw crisp 32x32 battle character scaled to fit
  const sprite = getBattleCharacterCanvas(avatarId);
  const scale = Math.max(1, Math.floor((h * 0.72) / 32));
  const drawSize = 32 * scale;
  const bob = Math.round(Math.sin(time * 2.5) * 1);
  ctx.drawImage(
    sprite,
    Math.floor((w - drawSize) / 2),
    Math.floor(h * 0.84 - drawSize + bob),
    drawSize,
    drawSize
  );
}
