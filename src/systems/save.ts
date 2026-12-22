import { getCompanionById, syncUnlockedCompanions } from '../data/companions';
import { getDomainById, syncUnlockedDomains } from '../data/domains';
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
    secondarySoulId: null,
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
    secondaryRings: [],
    activeSoulSlot: 1,
    douluoTitle: '',
    items: {
      hp_potion: 3,
      mp_potion: 2,
      exp_pill: 0,
      god_exp_pill: 0,
      heart_pill: 0,
      mental_pill: 0,
      soul_seal: 2,
      enhance_stone: 1,
      rebirth_pill: 0,
      stat_reset_scroll: 0,
    },
    mapId: 'village',
    tileX: 16,
    tileY: 13,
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
    permBonusMental: 0,
    unspentStatPoints: 0,
    allocStats: { str: 0, vit: 0, agi: 0, spi: 0 },
    pets: [],
    activePetUid: null,
    ownedGear: [],
    equippedGear: {},
    unlockedMaps: ['village'],
    towerFloor: 0,
    autoBattle: false,
    unlockedCompanions: [],
    partyCompanionIds: [],
    partyEnabled: false,
    hiddenWeapons: { hw_sleeve_arrow: 2 },
    unlockedDomains: [],
    equippedDomainId: null,
    tournamentWins: [],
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
    secondarySoulId: parsed.secondarySoulId ?? null,
    secondaryRings: Array.isArray(parsed.secondaryRings) ? parsed.secondaryRings : [],
    activeSoulSlot:
      parsed.activeSoulSlot === 2 && Boolean(parsed.secondarySoulId) ? 2 : 1,
    douluoTitle: typeof parsed.douluoTitle === 'string' ? parsed.douluoTitle : '',
    items: {
      ...base.items,
      ...(parsed.items ?? {}),
    },
    stats: {
      ...base.stats,
      ...(parsed.stats ?? {}),
    },
    story: parsed.story
      ? {
          ...createInitialStory(),
          ...parsed.story,
          outerScoutKills:
            typeof parsed.story.outerScoutKills === 'number'
              ? parsed.story.outerScoutKills
              : 0,
        }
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
    permBonusMental:
      typeof parsed.permBonusMental === 'number' ? parsed.permBonusMental : 0,
    unspentStatPoints:
      typeof parsed.unspentStatPoints === 'number' ? parsed.unspentStatPoints : 0,
    allocStats: parsed.allocStats
      ? {
          str: parsed.allocStats.str ?? 0,
          vit: parsed.allocStats.vit ?? 0,
          agi: parsed.allocStats.agi ?? 0,
          spi: parsed.allocStats.spi ?? 0,
        }
      : { str: 0, vit: 0, agi: 0, spi: 0 },
    pets: Array.isArray(parsed.pets) ? parsed.pets : [],
    activePetUid: parsed.activePetUid ?? null,
    ownedGear: Array.isArray(parsed.ownedGear) ? parsed.ownedGear : [],
    equippedGear: parsed.equippedGear ? { ...parsed.equippedGear } : {},
    unlockedMaps:
      Array.isArray(parsed.unlockedMaps) && parsed.unlockedMaps.length > 0
        ? parsed.unlockedMaps
        : ['village'],
    towerFloor: typeof parsed.towerFloor === 'number' ? parsed.towerFloor : 0,
    autoBattle: Boolean(parsed.autoBattle),
    unlockedCompanions: Array.isArray(parsed.unlockedCompanions)
      ? parsed.unlockedCompanions.filter((id) => Boolean(getCompanionById(id)))
      : [],
    partyCompanionIds: Array.isArray(parsed.partyCompanionIds)
      ? parsed.partyCompanionIds
          .filter((id) => Boolean(getCompanionById(id)))
          .slice(0, 2)
      : [],
    partyEnabled: Boolean(parsed.partyEnabled),
    hiddenWeapons: parsed.hiddenWeapons
      ? { ...parsed.hiddenWeapons }
      : { hw_sleeve_arrow: 2 },
    unlockedDomains: Array.isArray(parsed.unlockedDomains)
      ? parsed.unlockedDomains.filter((id) => Boolean(getDomainById(id)))
      : [],
    equippedDomainId:
      parsed.equippedDomainId && getDomainById(parsed.equippedDomainId)
        ? parsed.equippedDomainId
        : null,
    tournamentWins: Array.isArray(parsed.tournamentWins)
      ? [...parsed.tournamentWins]
      : [],
  };
  syncUnlockedCompanions(merged);
  syncUnlockedDomains(merged);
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
