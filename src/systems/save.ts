import { AvatarId, MainQuestStepId, PlayerState } from '../types';
import { expForLevel, recalcStats } from './progression';
import { createInitialStory } from './quest';

const SAVE_KEY = 'dldl_pixel_rpg_save_v1';

export function createInitialPlayer(
  name = '林渊',
  avatarId: AvatarId = 'swordsman'
): PlayerState {
  const cleanName = name.trim() || '林渊';
  return {
    name: cleanName,
    awakened: false,
    martialSoulId: null,
    innateLevel: 0,
    level: 1,
    exp: 0,
    expToNext: expForLevel(1),
    hp: 90,
    maxHp: 90,
    mp: 50,
    maxMp: 50,
    baseAtk: 10,
    baseDef: 7,
    baseSpd: 10,
    critRate: 0.05,
    coins: 80,
    rings: [],
    items: {
      hp_potion: 3,
      mp_potion: 2,
      exp_pill: 0,
      heart_pill: 0,
    },
    mapId: 'village',
    tileX: 11,
    tileY: 11,
    facing: 'up',
    stats: {
      beastsDefeated: 0,
      rerollCount: 0,
      meditateCount: 0,
    },
    story: createInitialStory(),
    defeatedSpecies: [],
    bounties: {},
    avatarId,
    equippedBones: {},
    ownedBones: [],
    openedChests: [],
    arenaWins: [],
    permBonusHp: 0,
    permBonusAtk: 0,
  };
}

function inferLegacyStep(p: PlayerState): MainQuestStepId {
  if (!p.awakened) return 'q1_awaken';
  if (p.rings.length === 0) return 'q2_elder_letter';
  if (p.rings.length === 1) return 'q5_academy_duel';
  return 'q7_graduation';
}

export function normalizeLoadedPlayer(parsed: PlayerState): PlayerState {
  const base = createInitialPlayer(parsed.name);
  const merged: PlayerState = {
    ...base,
    ...parsed,
    items: {
      ...base.items,
      ...(parsed.items ?? {}),
    },
    stats: {
      ...base.stats,
      ...(parsed.stats ?? {}),
    },
    story: parsed.story
      ? { ...createInitialStory(), ...parsed.story }
      : {
          ...createInitialStory(),
          step: inferLegacyStep(parsed),
        },
    defeatedSpecies: Array.isArray(parsed.defeatedSpecies)
      ? parsed.defeatedSpecies
      : [],
    bounties: parsed.bounties ? { ...parsed.bounties } : {},
    avatarId: parsed.avatarId ?? 'swordsman',
    equippedBones: parsed.equippedBones ? { ...parsed.equippedBones } : {},
    ownedBones: Array.isArray(parsed.ownedBones) ? parsed.ownedBones : [],
    openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests : [],
    arenaWins: Array.isArray(parsed.arenaWins) ? parsed.arenaWins : [],
    permBonusHp: typeof parsed.permBonusHp === 'number' ? parsed.permBonusHp : 0,
    permBonusAtk: typeof parsed.permBonusAtk === 'number' ? parsed.permBonusAtk : 0,
  };
  recalcStats(merged, false);
  return merged;
}

export function saveGame(player: PlayerState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(player));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadGame(): PlayerState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlayerState;
    if (!parsed || typeof parsed.name !== 'string' || !parsed.mapId) {
      return null;
    }
    return normalizeLoadedPlayer(parsed);
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}

export function exportSaveCode(player: PlayerState): string {
  const json = JSON.stringify(player);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

export function importSaveCode(code: string): PlayerState | null {
  try {
    const binary = atob(code.trim());
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as PlayerState;
    if (!parsed || typeof parsed.name !== 'string' || !parsed.mapId) {
      return null;
    }
    return normalizeLoadedPlayer(parsed);
  } catch {
    return null;
  }
}
