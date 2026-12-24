export type SoulType = '强攻系' | '敏攻系' | '控制系' | '辅助系';

export type SoulCategory = '器武魂' | '兽武魂' | '植物系';

export type Rarity = '普通' | '优秀' | '稀有' | '顶级' | '神话';

export type RingColor = 'white' | 'yellow' | 'purple' | 'black' | 'red';

export type RingIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type MapId =
  | 'village'
  | 'forest_outer'
  | 'forest_deep'
  | 'notting_city'
  | 'soto_city'
  | 'star_dou_forest'
  | 'ice_fire_valley'
  | 'sea_god_island';

export type MainQuestStepId =
  | 'q1_awaken'
  | 'q2_elder_letter'
  | 'q2b_village_forge'
  | 'q2c_rear_treasure'
  | 'q3_enroll_notting'
  | 'q3b_outer_scout'
  | 'q4_first_ring'
  | 'q4b_hall_register'
  | 'q5_academy_duel'
  | 'q5b_notting_arena'
  | 'q5c_pet_pact'
  | 'q6_deep_crisis'
  | 'q7_graduation'
  | 'q8_arrive_soto'
  | 'q9_zhao_trial'
  | 'q9b_tower_first'
  | 'q10_soto_arena'
  | 'q10b_soto_weapons'
  | 'q10c_stardou_snake'
  | 'q11_star_dou_ring3'
  | 'q11b_stardou_lake'
  | 'q11c_dugu_abduct'
  | 'q12_ice_fire_dugu'
  | 'q12b_icefire_beasts'
  | 'q12c_tour_elephant'
  | 'q12d_tour_elements'
  | 'q13_ring4_black'
  | 'q13b_tour_kamikaze'
  | 'q14_golden_gen'
  | 'q14b_stardou_crisis'
  | 'q15_ring5_king'
  | 'q15b_tower_deep'
  | 'q16_epilogue_king'
  | 'q16b_seagod_shark'
  | 'q17_ring7_saint'
  | 'q18_ring9_douluo'
  | 'q19_title_douluo_legend';

export interface StoryState {
  step: MainQuestStepId;
  duelWon: boolean;
  bossDefeated: boolean;
  claimedSubsidy: boolean;
  graduated: boolean;
  zhaoDefeated: boolean;
  sotoArenaWon: boolean;
  starDouBossDefeated: boolean;
  iceFireRefined: boolean;
  goldenGenDefeated: boolean;
  bosaixiDefeated: boolean;
  seaGodTwinGranted?: boolean;
  forgedOnce?: boolean;
  exploredRearMountain?: boolean;
  outerScoutKills?: number;
  hallRegistered?: boolean;
  nottingArenaWon?: boolean;
  petPactDone?: boolean;
  stardouSnakeDefeated?: boolean;
  duguTrialWon?: boolean;
  iceFireBeastCleared?: boolean;
  chiwangDefeated?: boolean;
  seaSharkDefeated?: boolean;
}

export type Direction = 'down' | 'up' | 'left' | 'right';

export type AvatarId = 'swordsman' | 'flame_boy' | 'jade_girl' | 'silver_girl';

export type SoulBoneSlot = 'torso' | 'arm' | 'leg' | 'external';

export interface SoulBoneDef {
  id: string;
  name: string;
  slot: SoulBoneSlot;
  rarity: Rarity;
  sourceBeastId: string;
  yearsLabel: string;
  bonusHp: number;
  bonusMp: number;
  bonusAtk: number;
  bonusDef: number;
  bonusSpd: number;
  bonusCrit: number;
  passiveMpRegen?: number;
  passiveLifesteal?: number;
  passiveDamageMult?: number;
  activeSkill?: SoulSkill;
  description: string;
}

export type PetQuality = '普通' | '优秀' | '杰出' | '极品' | '神兽';

export type PetRole = 'attack' | 'heal' | 'mp' | 'control';

export interface PetDef {
  id: string;
  name: string;
  role: PetRole;
  spriteId: string;
  color: string;
  baseAtk: number;
  baseHp: number;
  skillName: string;
  sourceBeastId?: string;
  description: string;
}

export interface OwnedPet {
  uid: string;
  defId: string;
  name: string;
  quality: PetQuality;
  aptitude: number; // 60..120
  level: number;
  exp: number;
  atk: number;
  hp: number;
  skillName: string;
  spriteId: string;
  color: string;
  role: PetRole;
}

export type GearSlot = 'weapon' | 'armor' | 'accessory';

export type GearSetId = 'set_swift' | 'set_breaker' | 'set_venom';

export interface GearAffix {
  key: 'atk' | 'def' | 'hp' | 'spd' | 'mp' | 'crit' | 'break' | 'dot';
  label: string;
  value: number; // flat for atk/def/hp/spd/mp, decimal for crit/break/dot
}

export interface GearDef {
  id: string;
  name: string;
  slot: GearSlot;
  rarity: Rarity;
  price: number;
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseSpd: number;
  baseMp: number;
  description: string;
}

export interface OwnedGear {
  uid: string;
  defId: string;
  name: string;
  slot: GearSlot;
  rarity: Rarity;
  enhanceLevel: number; // 0..9
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseSpd: number;
  baseMp: number;
  affixes?: GearAffix[];
  setId?: GearSetId;
}

export type RogueRoomKind = 'combat' | 'elite' | 'camp' | 'altar' | 'boss';

export type RoguePactId =
  | 'pact_swift'
  | 'pact_no_heal'
  | 'pact_double_shield'
  | 'pact_iron_foe';

export interface RogueRunState {
  active: boolean;
  floor: number;
  bestFloor: number;
  blessings: string[];
  pendingChoices: string[];
  hpPct: number;
  mpPct: number;
  kills: number;
  relics?: string[];
  upgradedBlessings?: string[];
  pacts?: RoguePactId[];
  pendingRooms?: RogueRoomKind[];
  currentRoom?: RogueRoomKind;
  roomPhase?: 'choose_room' | 'camp' | 'altar';
}

export interface ActiveDispatchState {
  routeId: string;
  unitKind: 'companion' | 'pet';
  unitId: string;
  unitName: string;
  progress: number;
  required: number;
}

export interface ActiveWorldAnomaly {
  id: string;
  mapId: MapId;
  title: string;
  beastId: string;
  level: number;
  years: number;
  rewardEssence: number;
  rewardCoins: number;
}

export interface AllocatedStats {
  str: number; // +2 ATK, +4 HP per pt
  vit: number; // +16 HP, +1 DEF per pt
  agi: number; // +2 SPD, +0.6% CRIT per pt
  spi: number; // +10 MP, +1 ATK per pt
}

export type GameMode =
  | 'title'
  | 'explore'
  | 'awakening'
  | 'dialogue'
  | 'shop'
  | 'battle'
  | 'absorb'
  | 'quests'
  | 'character'
  | 'arena'
  | 'world_map'
  | 'pets_forge'
  | 'tower'
  | 'party'
  | 'battle_prep'
  | 'saves'
  | 'encounter'
  | 'rogue_pick'
  | 'rogue_room'
  | 'story_scene';

export type FactionId = 'shrek' | 'spirit_hall' | 'haotian';

export interface MountDef {
  id: string;
  name: string;
  title: string;
  rarity: Rarity;
  spriteId: string;
  accentColor: string;
  moveSpeedBonus: number;
  crossWater?: boolean;
  flying?: boolean;
  price: number;
  unlockDesc: string;
  bonusHp: number;
  bonusAtk: number;
  bonusDef: number;
  bonusSpd: number;
  bonusCrit: number;
  description: string;
}

export type GodhoodPath = 'sea_god' | 'asura_god';

export type CompanionAssetKind = 'hero' | 'npc';

export interface CompanionSkillDef {
  name: string;
  description: string;
  vfxType: VfxType;
  powerMultiplier: number;
  hitCount?: number;
  effectType: SkillEffectType;
  effectChance: number;
  effectValue: number;
  effectTurns: number;
  isSupport?: boolean;
  purify?: boolean;
}

export interface CompanionDef {
  id: string;
  name: string;
  title: string;
  martialSoulId: string;
  martialSoulName: string;
  soulType: SoulType;
  color: string;
  assetKind: CompanionAssetKind;
  assetId: string;
  unlockDesc: string;
  earlyRecruitCost: number;
  passiveDesc: string;
  passiveBonus: {
    hpPct?: number;
    atkPct?: number;
    defPct?: number;
    crit?: number;
    mpRegen?: number;
  };
  baseStats: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
    crit: number;
  };
  growthPerLevel: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
  };
  basicAttackName: string;
  skill: CompanionSkillDef;
}

export interface FusionSkillDef {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  accentColor: string;
  vfxPrimary: VfxType;
  vfxSecondary: VfxType;
  powerMultiplier: number;
  hitCount?: number;
  armorPen?: number;
  bonusCrit?: number;
  healPct?: number;
  shieldPct?: number;
  mpRestore?: number;
  statusEffect?: {
    type: 'bind' | 'burn' | 'poison';
    turns: number;
    chance: number;
    valueMult: number;
  };
  detonateDot?: boolean;
}

export interface BattleCompanionInstance {
  def: CompanionDef;
  hp: number;
  maxHp: number;
  atk: number;
  defStat: number;
  spd: number;
  crit: number;
  turnCount: number;
  lunge: number;
  flashTimer: number;
}

export interface BountyProgress {
  count: number;
  claimedCount: number;
}

export type StatusEffectType =
  | 'poison'
  | 'burn'
  | 'bind'
  | 'shield'
  | 'possess'
  | 'guard'
  | 'vulnerable'
  | 'haste';

export interface StatusEffect {
  type: StatusEffectType;
  turns: number;
  value: number;
}

export type SkillEffectType =
  | 'damage'
  | 'poison'
  | 'burn'
  | 'bind'
  | 'shield'
  | 'heal'
  | 'multi_hit';

export type VfxType =
  | 'slash'
  | 'pierce'
  | 'fire'
  | 'poison'
  | 'vine'
  | 'shield'
  | 'shadow'
  | 'hammer'
  | 'light';

export interface SoulSkill {
  id: string;
  name: string;
  mpCost: number;
  powerMultiplier: number;
  hitCount?: number;
  target: 'enemy' | 'self';
  effectType: SkillEffectType;
  effectChance: number;
  effectValue: number;
  effectTurns: number;
  preferredSoulTypes: SoulType[];
  vfxType: VfxType;
  description: string;
  linkageTag?: string;
  isAoe?: boolean;
}

export interface MartialSoulDef {
  id: string;
  name: string;
  category: SoulCategory;
  soulType: SoulType;
  rarity: Rarity;
  weight: number;
  innateRange: [number, number];
  fullPowerEasterEggChance?: number;
  baseStats: {
    hp: number;
    mp: number;
    atk: number;
    def: number;
    spd: number;
    crit: number;
  };
  growthPerLevel: {
    hp: number;
    mp: number;
    atk: number;
    def: number;
    spd: number;
  };
  basicAttackName: string;
  innateSkill: SoulSkill;
  color: string;
  description: string;
}

export type LinkageTier = 'deep' | 'affinity' | 'fusion';

export interface SoulRing {
  ringIndex: RingIndex;
  beastId: string;
  beastName: string;
  years: number;
  color: RingColor;
  skill: SoulSkill;
  bonusSkill?: SoulSkill;
  affinityMatched: boolean;
  linkageTier?: LinkageTier;
  linkageName?: string;
  linkageDesc?: string;
}

export interface SoulBeastDef {
  id: string;
  name: string;
  spriteId: string;
  zone:
    | 'forest_outer'
    | 'forest_deep'
    | 'academy'
    | 'star_dou_forest'
    | 'ice_fire_valley'
    | 'sea_god_island';
  levelRange: [number, number];
  yearRange: [number, number];
  baseStats: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
    crit: number;
  };
  expReward: number;
  coinReward: number;
  skillId: string;
  soulType: SoulType;
  isBoss?: boolean;
  isHuman?: boolean;
  martialSoulName?: string;
  fixedRings?: RingColor[];
  description: string;
}

export interface ItemDef {
  id: string;
  name: string;
  price: number;
  category: 'battle' | 'absorb' | 'field' | 'forge';
  description: string;
}

export interface PlayerState {
  name: string;
  awakened: boolean;
  martialSoulId: string | null;
  secondarySoulId: string | null;
  innateLevel: number;
  level: number;
  exp: number;
  expToNext: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  critRate: number;
  coins: number;
  rings: SoulRing[];
  secondaryRings: SoulRing[];
  activeSoulSlot: 1 | 2;
  douluoTitle: string;
  items: Record<string, number>;
  mapId: MapId;
  tileX: number;
  tileY: number;
  facing: Direction;
  stats: {
    beastsDefeated: number;
    rerollCount: number;
    meditateCount: number;
  };
  story: StoryState;
  defeatedSpecies: string[];
  bounties: Record<string, BountyProgress>;
  avatarId: AvatarId;
  equippedBones: Partial<Record<SoulBoneSlot, string>>;
  ownedBones: string[];
  openedChests: string[];
  arenaWins: string[];
  permBonusHp: number;
  permBonusAtk: number;
  permBonusMental?: number;
  unspentStatPoints: number;
  allocStats: AllocatedStats;
  pets: OwnedPet[];
  activePetUid: string | null;
  ownedGear: OwnedGear[];
  equippedGear: Partial<Record<GearSlot, string>>;
  unlockedMaps: MapId[];
  towerFloor: number;
  autoBattle: boolean;
  unlockedCompanions: string[];
  partyCompanionIds: string[];
  partyEnabled: boolean;
  hiddenWeapons: Record<string, number>;
  unlockedDomains: string[];
  equippedDomainId: string | null;
  tournamentWins: string[];
  battleSpeed?: 1 | 2;
  hellRoadStage?: number;
  hellRoadCleared?: boolean;
  godhoodPath?: GodhoodPath | null;
  godTrialStage?: number;
  godRingUnlocked?: boolean;
  tournamentTrophyClaimed?: boolean;
  encountersCompleted?: number;
  raidClears?: Record<string, number>;
  raidAttempts?: Record<string, number>;
  raidBestHpPct?: Record<string, number>;
  soulEvolved?: boolean;
  rogueRun?: RogueRunState;
  craftEssence?: number;
  dispatches?: ActiveDispatchState[];
  activeAnomaly?: ActiveWorldAnomaly | null;
  anomalyCounter?: number;
  anomaliesCleared?: number;
  ownedMounts?: string[];
  activeMountId?: string | null;
  ridingMount?: boolean;
  faction?: FactionId | null;
  completedStoryChapters?: string[];
  storyChoices?: Record<string, string>;
}

export interface HiddenWeaponDef {
  id: string;
  name: string;
  rank: '玄器' | '地器' | '天器' | '绝世神兵';
  coinCost: number;
  materialItemId?: string;
  materialCount?: number;
  powerMultiplier: number;
  hitCount?: number;
  armorPen: number;
  executeBonus?: number; // extra damage multiplier when enemy HP <= 40%
  bonusCrit?: number;
  vfxType: VfxType;
  accentColor: string;
  statusEffect?: {
    type: 'poison' | 'burn' | 'bind';
    turns: number;
    chance: number;
    valueMult: number;
  };
  description: string;
  isAoe?: boolean;
}

export interface DomainDef {
  id: string;
  name: string;
  subtitle: string;
  accentColor: string;
  overlayColor: string;
  durationTurns: number;
  unlockDesc: string;
  atkPct: number;
  defPct: number;
  critBonus: number;
  lifesteal: number;
  enemyDefDebuff: number;
  enemyAtkDebuff: number;
  dotPct: number; // % of enemy maxHp per turn (capped for balance)
  hpRegenPct: number;
  mpRegen: number;
  openingShieldPct?: number;
  openingShockMult?: number;
  description: string;
}

export interface ActiveDomainState {
  def: DomainDef;
  turnsLeft: number;
}

export interface TournamentMatchDef {
  id: string;
  round: number;
  roundName: string;
  academyName: string;
  opponentId: string;
  recommendedLevel: number;
  arenaModifierLabel: string;
  arenaModifierDesc: string;
  enemyAtkMult?: number;
  enemyDefMult?: number;
  enemyHpMult?: number;
  firstClearCoins: number;
  firstClearItems: Array<{ id: string; count: number }>;
  firstClearHiddenWeapon?: { id: string; count: number };
  requireMatchId?: string;
  escortIds?: string[];
}

export type TileType =
  | 'grass'
  | 'flower'
  | 'path'
  | 'stone'
  | 'wall'
  | 'roof_red'
  | 'roof_blue'
  | 'roof_gold'
  | 'tree'
  | 'water'
  | 'bridge'
  | 'sand'
  | 'ice_spring'
  | 'fire_spring'
  | 'mat'
  | 'awakening_circle'
  | 'campfire'
  | 'sign'
  | 'monolith'
  | 'deep_grass'
  | 'ruin_floor'
  | 'ruin_pillar'
  | 'portal'
  | 'chest_closed'
  | 'chest_open'
  | 'herb_glow';

export interface PortalDef {
  x: number;
  y: number;
  targetMap: MapId;
  targetX: number;
  targetY: number;
  requireAwakened?: boolean;
  label: string;
}

export interface NpcDef {
  id: string;
  name: string;
  spriteId: string;
  x: number;
  y: number;
  role:
    | 'awakening'
    | 'shop'
    | 'elder'
    | 'traveler'
    | 'master_yu'
    | 'duel_xiao'
    | 'hall_deacon'
    | 'arena_host'
    | 'forge_master'
    | 'flender'
    | 'zhao_wuji'
    | 'dugu_bo'
    | 'tower_keeper'
    | 'soto_arena'
    | 'golden_gen'
    | 'sea_god_priest'
    | 'sea_god_guardian';
}

export interface InteractableDef {
  id: string;
  x: number;
  y: number;
  kind: 'meditate' | 'campfire' | 'sign' | 'chest' | 'herb' | 'monolith' | 'ice_fire_spring';
  label: string;
  text?: string;
}

export interface BeastSpawnPoint {
  x: number;
  y: number;
  beastPool: string[];
  fixedBoss?: boolean;
}

export interface GameMapDef {
  id: MapId;
  name: string;
  subtitle: string;
  recommendedLevel: string;
  width: number;
  height: number;
  tiles: TileType[][];
  portals: PortalDef[];
  npcs: NpcDef[];
  interactables: InteractableDef[];
  beastSpawns: BeastSpawnPoint[];
}

export interface RoamingBeast {
  uid: string;
  beastId: string;
  level: number;
  years: number;
  color: RingColor;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  isBoss: boolean;
  isElite?: boolean;
  moveCooldown: number;
  respawnTimer: number;
}

export interface BattleBeastInstance {
  def: SoulBeastDef;
  level: number;
  years: number;
  color: RingColor;
  hp: number;
  maxHp: number;
  atk: number;
  defStat: number;
  spd: number;
  crit: number;
  statuses: StatusEffect[];
  cooldownTurn: number;
  isElite?: boolean;
  lunge?: number;
  flashTimer?: number;
  deathFade?: number;
  shield?: number;
  maxShield?: number;
  phase?: 1 | 2 | 3;
  phase2Triggered?: boolean;
  phase3Triggered?: boolean;
  enraged?: boolean;
  telegraphSkillName?: string;
}

export interface PendingRingDrop {
  ringIndex: RingIndex;
  targetSoulSlot: 1 | 2;
  canToggleSlot?: boolean;
  beastId: string;
  beastName: string;
  years: number;
  color: RingColor;
  skill: SoulSkill;
  bonusSkill?: SoulSkill;
  affinityMatched: boolean;
  safeLimit: number;
  baseSafeLimit?: number;
  linkageTier?: LinkageTier;
  linkageName?: string;
  linkageDesc?: string;
}
