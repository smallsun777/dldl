import { Direction } from '../types';
import { Palette, renderPixelGrid } from './pixelArt';

const spriteCache = new Map<string, HTMLCanvasElement>();

const BASE_HUMAN_PALETTE: Palette = {
  H: '#1e293b', // hair dark
  S: '#fbd3b6', // skin
  E: '#0f172a', // eyes
  C: '#3b82f6', // tunic primary
  D: '#1d4ed8', // tunic shadow
  G: '#facc15', // gold trim
  P: '#334155', // pants
  B: '#78350f', // boots
};

function buildHumanoid(
  key: string,
  hairColor: string,
  robeMain: string,
  robeDark: string,
  accent: string
): void {
  const pal: Palette = {
    ...BASE_HUMAN_PALETTE,
    H: hairColor,
    C: robeMain,
    D: robeDark,
    G: accent,
  };

  const down0 = [
    '.....HHHHHH.....',
    '....HHHHHHHH....',
    '....SSSSSSSS....',
    '....SEESSESS....',
    '....SSSSSSSS....',
    '.....CCCCCC.....',
    '....CCGGGGCC....',
    '...SCCDDDDCCS...',
    '...SCCCCCCCCS...',
    '.....CCCCCC.....',
    '.....PPPPPP.....',
    '.....PP..PP.....',
    '.....PP..PP.....',
    '.....BB..BB.....',
    '................',
    '................',
  ];

  const down1 = [
    '.....HHHHHH.....',
    '....HHHHHHHH....',
    '....SSSSSSSS....',
    '....SEESSESS....',
    '....SSSSSSSS....',
    '.....CCCCCC.....',
    '....CCGGGGCC....',
    '...SCCDDDDCCS...',
    '...SCCCCCCCCS...',
    '.....CCCCCC.....',
    '.....PPPPPP.....',
    '....PP....PP....',
    '....BB....PP....',
    '..........BB....',
    '................',
    '................',
  ];

  const up0 = [
    '.....HHHHHH.....',
    '....HHHHHHHH....',
    '....HHHHHHHH....',
    '....HHHHHHHH....',
    '.....HHHHHH.....',
    '.....CCCCCC.....',
    '....CCDDDDCC....',
    '...SCCDDDDCCS...',
    '...SCCCCCCCCS...',
    '.....CCCCCC.....',
    '.....PPPPPP.....',
    '.....PP..PP.....',
    '.....PP..PP.....',
    '.....BB..BB.....',
    '................',
    '................',
  ];

  const left0 = [
    '.....HHHHHH.....',
    '....HHHHHHHH....',
    '....SSSSHHH.....',
    '....SESSHHH.....',
    '....SSSSSHH.....',
    '.....CCCCCC.....',
    '....CCGGGGCC....',
    '....SSDDDDCC....',
    '....SSCCCCCC....',
    '.....CCCCCC.....',
    '.....PPPPPP.....',
    '.....PP..PP.....',
    '.....PP..PP.....',
    '....BB...BB.....',
    '................',
    '................',
  ];

  const right0 = left0.map((row) => row.split('').reverse().join(''));

  spriteCache.set(`${key}_down_0`, renderPixelGrid(down0, pal));
  spriteCache.set(`${key}_down_1`, renderPixelGrid(down1, pal));
  spriteCache.set(`${key}_up_0`, renderPixelGrid(up0, pal));
  spriteCache.set(`${key}_up_1`, renderPixelGrid(up0, pal));
  spriteCache.set(`${key}_left_0`, renderPixelGrid(left0, pal));
  spriteCache.set(`${key}_left_1`, renderPixelGrid(left0, pal));
  spriteCache.set(`${key}_right_0`, renderPixelGrid(right0, pal));
  spriteCache.set(`${key}_right_1`, renderPixelGrid(right0, pal));
}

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
  buildHumanoid('player', '#1e293b', '#3b82f6', '#1e40af', '#facc15');
  buildHumanoid('npc_suyuntao', '#0f172a', '#e2e8f0', '#94a3b8', '#38bdf8');
  buildHumanoid('npc_apothecary', '#cbd5e1', '#7e22ce', '#581c87', '#fde047');
  buildHumanoid('npc_elder', '#e2e8f0', '#92400e', '#78350f', '#fbbf24');
  buildHumanoid('npc_traveler', '#7c2d12', '#15803d', '#14532d', '#facc15');
  buildHumanoid('npc_master_yu', '#334155', '#57534e', '#292524', '#facc15');
  buildHumanoid('npc_xiao', '#0f172a', '#b91c1c', '#7f1d1d', '#cbd5e1');
  buildHumanoid('npc_deacon', '#f1f5f9', '#f8fafc', '#cbd5e1', '#eab308');
  buildBeasts();
}

export function getCharacterSprite(
  spriteId: string,
  dir: Direction,
  frame: number
): HTMLCanvasElement {
  initSprites();
  const f = Math.abs(Math.floor(frame)) % 2;
  return (
    spriteCache.get(`${spriteId}_${dir}_${f}`) ??
    spriteCache.get(`${spriteId}_down_0`) ??
    spriteCache.get('player_down_0')!
  );
}

export function getBeastSprite(spriteId: string): HTMLCanvasElement {
  initSprites();
  return spriteCache.get(spriteId) ?? spriteCache.get('beast_guzhu')!;
}

export function getBattleOpponentSprite(
  spriteId: string,
  isHuman?: boolean
): HTMLCanvasElement {
  if (isHuman) {
    return getCharacterSprite(spriteId, 'left', 0);
  }
  return getBeastSprite(spriteId);
}
