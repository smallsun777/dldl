import { getCompanionById, syncUnlockedCompanions } from '../data/companions';
import { getDomainById, syncUnlockedDomains } from '../data/domains';
import { AvatarId, MainQuestStepId, MapId, PlayerState } from '../types';
import { expForLevel, getTitleByLevel, recalcStats } from './progression';
import { createInitialStory } from './quest';

const SAVE_KEY = 'dldl_pixel_rpg_save_v1';
const AUTO_SAVE_META_KEY = 'dldl_pixel_rpg_save_auto_meta_v1';
const SAVE_SLOTS_KEY = 'dldl_pixel_rpg_save_slots_v1';

export type SaveSlotId = 1 | 2 | 3;

export interface SaveSlotMeta {
  slotId: 0 | SaveSlotId;
  name: string;
  level: number;
  title: string;
  martialSoulId: string | null;
  secondarySoulId: string | null;
  mapId: MapId;
  ringsCount: number;
  towerFloor: number;
  coins: number;
  avatarId: AvatarId;
  savedAt: number;
}

export interface SaveSlotRecord {
  meta: SaveSlotMeta;
  player: PlayerState;
}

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
      cleanse_pill: 1,
      haste_pill: 1,
      resonance_pill: 0,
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
    hellRoadStage: 0,
    hellRoadCleared: false,
    godhoodPath: null,
    godTrialStage: 0,
    godRingUnlocked: false,
    tournamentTrophyClaimed: false,
    encountersCompleted: 0,
    raidClears: {},
    raidAttempts: {},
    raidBestHpPct: {},
    soulEvolved: false,
    rogueRun: {
      active: false,
      floor: 0,
      bestFloor: 0,
      blessings: [],
      pendingChoices: [],
      hpPct: 1,
      mpPct: 1,
      kills: 0,
      relics: [],
      upgradedBlessings: [],
      pacts: [],
      pendingRooms: [],
    },
    craftEssence: 0,
    dispatches: [],
    activeAnomaly: null,
    anomalyCounter: 0,
    anomaliesCleared: 0,
    ownedMounts: [],
    activeMountId: null,
    ridingMount: false,
    faction: null,
    completedStoryChapters: [],
    storyChoices: {},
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
    hellRoadStage: typeof parsed.hellRoadStage === 'number' ? parsed.hellRoadStage : 0,
    hellRoadCleared: Boolean(parsed.hellRoadCleared),
    godhoodPath:
      parsed.godhoodPath === 'sea_god' || parsed.godhoodPath === 'asura_god'
        ? parsed.godhoodPath
        : null,
    godTrialStage: typeof parsed.godTrialStage === 'number' ? parsed.godTrialStage : 0,
    godRingUnlocked: Boolean(parsed.godRingUnlocked),
    tournamentTrophyClaimed: Boolean(parsed.tournamentTrophyClaimed),
    encountersCompleted:
      typeof parsed.encountersCompleted === 'number' ? parsed.encountersCompleted : 0,
    raidClears: parsed.raidClears ? { ...parsed.raidClears } : {},
    raidAttempts: parsed.raidAttempts ? { ...parsed.raidAttempts } : {},
    raidBestHpPct: parsed.raidBestHpPct ? { ...parsed.raidBestHpPct } : {},
    soulEvolved: Boolean(parsed.soulEvolved),
    rogueRun: parsed.rogueRun
      ? {
          active: Boolean(parsed.rogueRun.active),
          floor: typeof parsed.rogueRun.floor === 'number' ? parsed.rogueRun.floor : 0,
          bestFloor:
            typeof parsed.rogueRun.bestFloor === 'number' ? parsed.rogueRun.bestFloor : 0,
          blessings: Array.isArray(parsed.rogueRun.blessings)
            ? [...parsed.rogueRun.blessings]
            : [],
          pendingChoices: Array.isArray(parsed.rogueRun.pendingChoices)
            ? [...parsed.rogueRun.pendingChoices]
            : [],
          hpPct:
            typeof parsed.rogueRun.hpPct === 'number'
              ? Math.max(0.05, Math.min(1, parsed.rogueRun.hpPct))
              : 1,
          mpPct:
            typeof parsed.rogueRun.mpPct === 'number'
              ? Math.max(0, Math.min(1, parsed.rogueRun.mpPct))
              : 1,
          kills: typeof parsed.rogueRun.kills === 'number' ? parsed.rogueRun.kills : 0,
          relics: Array.isArray(parsed.rogueRun.relics) ? [...parsed.rogueRun.relics] : [],
          upgradedBlessings: Array.isArray(parsed.rogueRun.upgradedBlessings)
            ? [...parsed.rogueRun.upgradedBlessings]
            : [],
          pacts: Array.isArray(parsed.rogueRun.pacts) ? [...parsed.rogueRun.pacts] : [],
          pendingRooms: Array.isArray(parsed.rogueRun.pendingRooms)
            ? [...parsed.rogueRun.pendingRooms]
            : [],
          currentRoom: parsed.rogueRun.currentRoom,
          roomPhase: parsed.rogueRun.roomPhase,
        }
      : {
          active: false,
          floor: 0,
          bestFloor: 0,
          blessings: [],
          pendingChoices: [],
          hpPct: 1,
          mpPct: 1,
          kills: 0,
          relics: [],
          upgradedBlessings: [],
          pacts: [],
          pendingRooms: [],
        },
    craftEssence: typeof parsed.craftEssence === 'number' ? parsed.craftEssence : 0,
    dispatches: Array.isArray(parsed.dispatches) ? [...parsed.dispatches] : [],
    activeAnomaly: parsed.activeAnomaly ?? null,
    anomalyCounter: typeof parsed.anomalyCounter === 'number' ? parsed.anomalyCounter : 0,
    anomaliesCleared:
      typeof parsed.anomaliesCleared === 'number' ? parsed.anomaliesCleared : 0,
    ownedMounts: Array.isArray(parsed.ownedMounts) ? [...parsed.ownedMounts] : [],
    activeMountId: typeof parsed.activeMountId === 'string' ? parsed.activeMountId : null,
    ridingMount: Boolean(parsed.ridingMount && parsed.activeMountId),
    faction:
      parsed.faction === 'shrek' ||
      parsed.faction === 'spirit_hall' ||
      parsed.faction === 'haotian'
        ? parsed.faction
        : null,
    completedStoryChapters: Array.isArray(parsed.completedStoryChapters)
      ? [...parsed.completedStoryChapters]
      : [],
    storyChoices: parsed.storyChoices ? { ...parsed.storyChoices } : {},
  };
  syncUnlockedCompanions(merged);
  syncUnlockedDomains(merged);
  recalcStats(merged, false);
  return merged;
}

export function buildSaveMeta(
  slotId: 0 | SaveSlotId,
  player: PlayerState,
  savedAt = Date.now()
): SaveSlotMeta {
  return {
    slotId,
    name: player.name,
    level: player.level,
    title: getTitleByLevel(player.level, player.rings?.length ?? 0, player.douluoTitle),
    martialSoulId: player.martialSoulId,
    secondarySoulId: player.secondarySoulId,
    mapId: player.mapId,
    ringsCount: (player.rings?.length ?? 0) + (player.secondaryRings?.length ?? 0),
    towerFloor: player.towerFloor ?? 0,
    coins: player.coins ?? 0,
    avatarId: player.avatarId ?? 'swordsman',
    savedAt,
  };
}

function readSlotsMap(): Partial<Record<SaveSlotId, SaveSlotRecord>> {
  try {
    const raw = localStorage.getItem(SAVE_SLOTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<Record<SaveSlotId, SaveSlotRecord>>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSlotsMap(map: Partial<Record<SaveSlotId, SaveSlotRecord>>): void {
  try {
    localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function listSaveSlots(): Array<{ slotId: SaveSlotId; record: SaveSlotRecord | null }> {
  const map = readSlotsMap();
  return ([1, 2, 3] as SaveSlotId[]).map((slotId) => ({
    slotId,
    record: map[slotId] ?? null,
  }));
}

export function saveGame(player: PlayerState): void {
  try {
    const now = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(player));
    localStorage.setItem(AUTO_SAVE_META_KEY, JSON.stringify(buildSaveMeta(0, player, now)));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveToSlot(slotId: SaveSlotId, player: PlayerState): SaveSlotRecord {
  const cloned = JSON.parse(JSON.stringify(player)) as PlayerState;
  const now = Date.now();
  const record: SaveSlotRecord = {
    meta: buildSaveMeta(slotId, cloned, now),
    player: cloned,
  };
  const map = readSlotsMap();
  map[slotId] = record;
  writeSlotsMap(map);
  saveGame(cloned);
  return record;
}

export function loadFromSlot(slotId: SaveSlotId): PlayerState | null {
  try {
    const map = readSlotsMap();
    const rec = map[slotId];
    if (!rec?.player || typeof rec.player.name !== 'string' || !rec.player.mapId) {
      return null;
    }
    const loaded = normalizeLoadedPlayer(rec.player);
    saveGame(loaded);
    return loaded;
  } catch {
    return null;
  }
}

export function deleteSaveSlot(slotId: SaveSlotId): void {
  const map = readSlotsMap();
  delete map[slotId];
  writeSlotsMap(map);
}

export function getAutoSaveMeta(): SaveSlotMeta | null {
  try {
    const rawMeta = localStorage.getItem(AUTO_SAVE_META_KEY);
    const rawSave = localStorage.getItem(SAVE_KEY);
    if (!rawSave) return null;
    if (rawMeta) {
      const m = JSON.parse(rawMeta) as SaveSlotMeta;
      if (m && typeof m.name === 'string' && typeof m.level === 'number') {
        return { ...m, slotId: 0 };
      }
    }
    const parsed = JSON.parse(rawSave) as PlayerState;
    if (!parsed || typeof parsed.name !== 'string' || !parsed.mapId) return null;
    return buildSaveMeta(0, parsed, 0);
  } catch {
    return null;
  }
}

export function hasAnySaveSlot(): boolean {
  const map = readSlotsMap();
  return Boolean(map[1] || map[2] || map[3]);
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
    localStorage.removeItem(AUTO_SAVE_META_KEY);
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
