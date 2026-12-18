import { AvatarId } from '../types';

export type BattleBgKey =
  | 'bg_forest'
  | 'bg_arena'
  | 'bg_stardou'
  | 'bg_icefire'
  | 'bg_tower';

const BG_KEYS: BattleBgKey[] = [
  'bg_forest',
  'bg_arena',
  'bg_stardou',
  'bg_icefire',
  'bg_tower',
];

const AVATAR_IDS: AvatarId[] = [
  'swordsman',
  'flame_boy',
  'jade_girl',
  'silver_girl',
];

const CORE_NPC_PORTRAITS = new Set<string>([
  'npc_suyuntao',
  'npc_elder',
  'npc_master_yu',
  'npc_flender',
  'npc_dugubo',
]);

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

export function getBattleBgUrl(key: BattleBgKey): string {
  return `./assets/bg/${key}.png`;
}

export function getAvatarPortraitUrl(avatarId: AvatarId | string): string {
  return `./assets/portraits/avatar_${avatarId}.png`;
}

export function getNpcPortraitUrl(spriteId?: string): string | null {
  if (!spriteId || !CORE_NPC_PORTRAITS.has(spriteId)) return null;
  return `./assets/portraits/${spriteId}.png`;
}

export function preloadGameAssets(): void {
  if (preloaded) return;
  preloaded = true;
  for (const key of BG_KEYS) {
    loadAndCache(getBattleBgUrl(key));
  }
  for (const id of AVATAR_IDS) {
    loadAndCache(getAvatarPortraitUrl(id));
  }
  for (const npcId of CORE_NPC_PORTRAITS) {
    loadAndCache(`./assets/portraits/${npcId}.png`);
  }
}

export function getBattleBgImage(key: BattleBgKey): HTMLImageElement | null {
  const url = getBattleBgUrl(key);
  const img = imageCache.get(url) ?? loadAndCache(url);
  if (img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}
