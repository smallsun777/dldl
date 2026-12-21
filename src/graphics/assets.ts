import { AvatarId } from '../types';
import { getHeroPortraitDataUrl, getNpcPortraitDataUrl } from './portraits';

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
  return getHeroPortraitDataUrl(avatarId);
}

export function getNpcPortraitUrl(spriteId?: string): string | null {
  return getNpcPortraitDataUrl(spriteId);
}

export function preloadGameAssets(): void {
  if (preloaded) return;
  preloaded = true;
  for (const key of BG_KEYS) {
    loadAndCache(getBattleBgUrl(key));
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
