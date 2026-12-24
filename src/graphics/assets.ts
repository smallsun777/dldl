import { AvatarId } from '../types';
import { getNpcPortraitDataUrl } from './portraits';

export type BattleBgKey =
  | 'bg_forest'
  | 'bg_arena'
  | 'bg_stardou'
  | 'bg_icefire'
  | 'bg_tower'
  | 'bg_seagod';

const BG_KEYS: BattleBgKey[] = [
  'bg_forest',
  'bg_arena',
  'bg_stardou',
  'bg_icefire',
  'bg_tower',
  'bg_seagod',
];

const MAP_IDS = [
  'village',
  'forest_outer',
  'forest_deep',
  'notting_city',
  'soto_city',
  'star_dou_forest',
  'ice_fire_valley',
  'sea_god_island',
] as const;

const HERO_IDS: AvatarId[] = [
  'swordsman',
  'flame_boy',
  'jade_girl',
  'silver_girl',
];

const MARTIAL_SOUL_PNG_SET = new Set<string>([
  'haotianchui',
  'qishajian',
  'lanyincao',
  'xiehuofenghuang',
  'liuyizhitian',
  'qibaoliulita',
  'yaomeihu',
  'bilinshehuang',
  'youminglingmao',
  'landianbawanglong',
  'xiemoubaihu',
  'tiejian',
  'rougutu',
  'haitang',
  'xiangchang',
  'xuanwugui',
  'panlonggun',
  'xingchenluopan',
  'pojunqiang',
  'xuanshuangren',
]);

const CORE_NPC_IDS = new Set<string>([
  'npc_suyuntao',
  'npc_master_yu',
  'npc_elder',
  'npc_dugubo',
  'npc_huliena',
  'npc_xiao',
  'npc_liulong',
  'npc_lingfeng',
  'npc_zhao',
  'npc_bosaixi',
  'npc_referee',
  'npc_merchant',
  'npc_flender',
]);

const NPC_HERO_ALIAS: Record<string, AvatarId> = {
  npc_daimubai: 'flame_boy',
  npc_tangsan: 'swordsman',
};

const NPC_SPRITE_ALIAS: Record<string, string> = {
  npc_shop: 'npc_merchant',
  npc_apothecary: 'npc_merchant',
  npc_forge: 'npc_merchant',
  npc_traveler: 'npc_merchant',
  npc_arena: 'npc_referee',
  npc_arena_host: 'npc_referee',
  npc_deacon: 'npc_referee',
  npc_tower: 'npc_referee',
  npc_huyanli: 'npc_zhao',
  npc_huowu: 'npc_huliena',
  npc_shuibinger: 'npc_bosaixi',
  npc_fengxiaotian: 'npc_lingfeng',
};

const BEAST_IMAGE_MAP: Record<string, string> = {
  beast_wolf: './assets/donghua/beasts/beast_wolf.png',
  beast_leopard: './assets/donghua/beasts/beast_cat.png',
  beast_guzhu: './assets/donghua/beasts/beast_guzhu.png',
  beast_vine: './assets/donghua/beasts/beast_guzhu.png',
  beast_turtle: './assets/donghua/beasts/beast_guzhu.png',
  beast_snake: './assets/donghua/beasts/beast_snake.png',
  beast_spider: './assets/donghua/beasts/beast_spider.png',
  beast_ghost_tiger: './assets/donghua/beasts/beast_ghost_tiger.png',
  beast_lion: './assets/donghua/beasts/beast_lion.png',
  beast_baboon: './assets/donghua/beasts/beast_titan.png',
  beast_titan: './assets/donghua/beasts/beast_titan.png',
  beast_whale: './assets/donghua/beasts/beast_whale.png',
  beast_scorpion: './assets/donghua/beasts/beast_scorpion.png',
  beast_phoenix: './assets/donghua/beasts/beast_phoenix.png',
  beast_dragon: './assets/donghua/beasts/beast_dragon.png',
  beast_bear: './assets/donghua/beasts/beast_bear.png',
  beast_cat: './assets/donghua/beasts/beast_cat.png',
  beast_orca: './assets/donghua/beasts/beast_orca.png',
  beast_frog: './assets/donghua/beasts/beast_frog.png',
  beast_cerberus: './assets/donghua/beasts/beast_cerberus.png',
};

const imageCache = new Map<string, HTMLImageElement>();
let preloaded = false;

function loadAndCache(url: string): HTMLImageElement {
  const existing = imageCache.get(url);
  if (existing) return existing;
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  imageCache.set(url, img);
  return img;
}

function getReadyImage(url: string): HTMLImageElement | null {
  const img = imageCache.get(url) ?? loadAndCache(url);
  if (img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

export function getBattleBgUrl(key: BattleBgKey): string {
  return `./assets/bg/${key}.png`;
}

export function getOverworldMapUrl(mapId: string): string {
  return `./assets/maps/map_${mapId}.jpg`;
}

export function getOverworldMapImage(mapId: string): HTMLImageElement | null {
  return getReadyImage(getOverworldMapUrl(mapId));
}

export function getHeroSpriteUrl(avatarId: AvatarId | string): string {
  return `./assets/donghua/heroes/hero_${avatarId}.png`;
}

function resolveNpcSpriteId(spriteId: string): string {
  return NPC_SPRITE_ALIAS[spriteId] ?? spriteId;
}

export function getNpcSpriteUrl(spriteId: string): string | null {
  if (NPC_HERO_ALIAS[spriteId]) {
    return getHeroSpriteUrl(NPC_HERO_ALIAS[spriteId]);
  }
  const resolved = resolveNpcSpriteId(spriteId);
  if (!CORE_NPC_IDS.has(resolved)) return null;
  return `./assets/donghua/npcs/${resolved}.png`;
}

export function getAvatarPortraitUrl(avatarId: AvatarId | string): string {
  return `./assets/donghua/portraits/avatar_${avatarId}.png`;
}

export function getAvatarPortraitImage(avatarId: AvatarId | string): HTMLImageElement | null {
  return getReadyImage(getAvatarPortraitUrl(avatarId));
}

export function getNpcPortraitUrl(spriteId?: string): string | null {
  if (!spriteId) return null;
  if (NPC_HERO_ALIAS[spriteId]) {
    return getAvatarPortraitUrl(NPC_HERO_ALIAS[spriteId]);
  }
  const resolved = resolveNpcSpriteId(spriteId);
  if (CORE_NPC_IDS.has(resolved)) {
    return `./assets/donghua/portraits/${resolved}.png`;
  }
  return getNpcPortraitDataUrl(spriteId);
}

export function getNpcPortraitImage(spriteId: string): HTMLImageElement | null {
  if (NPC_HERO_ALIAS[spriteId]) {
    return getAvatarPortraitImage(NPC_HERO_ALIAS[spriteId]);
  }
  const resolved = resolveNpcSpriteId(spriteId);
  if (!CORE_NPC_IDS.has(resolved)) return null;
  return getReadyImage(`./assets/donghua/portraits/${resolved}.png`);
}

export function getCompanionPortraitUrl(
  assetKind: 'hero' | 'npc',
  assetId: string
): string {
  return assetKind === 'hero'
    ? getAvatarPortraitUrl(assetId)
    : `./assets/donghua/portraits/${assetId}.png`;
}

export function getCompanionSpriteImage(
  assetKind: 'hero' | 'npc',
  assetId: string
): HTMLImageElement | null {
  return assetKind === 'hero'
    ? getHeroSpriteImage(assetId)
    : getNpcSpriteImage(assetId);
}

export function getCompanionPortraitImage(
  assetKind: 'hero' | 'npc',
  assetId: string
): HTMLImageElement | null {
  return assetKind === 'hero'
    ? getAvatarPortraitImage(assetId)
    : getNpcPortraitImage(assetId);
}

export function preloadGameAssets(): void {
  if (preloaded) return;
  preloaded = true;
  for (const key of BG_KEYS) {
    loadAndCache(getBattleBgUrl(key));
  }
  for (const mapId of MAP_IDS) {
    loadAndCache(getOverworldMapUrl(mapId));
  }
  for (const id of HERO_IDS) {
    loadAndCache(getHeroSpriteUrl(id));
    loadAndCache(getAvatarPortraitUrl(id));
  }
  for (const npcId of CORE_NPC_IDS) {
    loadAndCache(`./assets/donghua/npcs/${npcId}.png`);
    loadAndCache(`./assets/donghua/portraits/${npcId}.png`);
  }
  for (const url of new Set(Object.values(BEAST_IMAGE_MAP))) {
    loadAndCache(url);
  }
  for (const soulId of MARTIAL_SOUL_PNG_SET) {
    loadAndCache(getMartialSoulUrl(soulId));
  }
}

export function getMartialSoulUrl(soulId: string): string {
  return `./assets/donghua/souls/soul_${soulId}.png`;
}

export function getMartialSoulImage(soulId: string): HTMLImageElement | null {
  if (!MARTIAL_SOUL_PNG_SET.has(soulId)) return null;
  return getReadyImage(getMartialSoulUrl(soulId));
}

export function getBattleBgImage(key: BattleBgKey): HTMLImageElement | null {
  return getReadyImage(getBattleBgUrl(key));
}

export function getHeroSpriteImage(avatarId: AvatarId | string): HTMLImageElement | null {
  return getReadyImage(getHeroSpriteUrl(avatarId));
}

export function getNpcSpriteImage(spriteId: string): HTMLImageElement | null {
  const url = getNpcSpriteUrl(spriteId);
  if (!url) return null;
  return getReadyImage(url);
}

export function getBeastSpriteUrl(spriteId: string): string | null {
  return BEAST_IMAGE_MAP[spriteId] ?? null;
}

export function getBeastSpriteImage(spriteId: string): HTMLImageElement | null {
  const url = BEAST_IMAGE_MAP[spriteId];
  if (!url) return null;
  return getReadyImage(url);
}
