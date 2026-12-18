import { getMartialSoulById } from '../data/martialSouls';
import { createOwnedPet, getPetDefForBeast } from '../data/pets';
import { getSoulBeastById } from '../data/soulBeasts';
import {
  BattleBeastInstance,
  OwnedPet,
  PlayerState,
  RingColor,
  SoulSkill,
  StatusEffect,
  VfxType,
} from '../types';
import { getEquippedBoneTotals, getRingColor } from './progression';

export interface FloatingText {
  text: string;
  x: number;
  y: number;
  color: string;
  ttl: number;
}

export interface BattleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  ttl: number;
}

export interface BattleState {
  beast: BattleBeastInstance;
  roamingUid: string;
  towerFloor?: number;
  capturedPet?: OwnedPet;
  playerStatuses: StatusEffect[];
  turn: 'player' | 'enemy' | 'busy' | 'over';
  outcome: 'none' | 'win' | 'lose' | 'fled' | 'captured';
  logs: string[];
  activeRingFlash: RingColor | null;
  activeRingTimer: number;
  playerFlashTimer: number;
  enemyFlashTimer: number;
  shakeTimer: number;
  playerLunge: number;
  enemyLunge: number;
  floatingTexts: FloatingText[];
  particles: BattleParticle[];
}

export function createBattleBeast(
  beastId: string,
  level: number,
  years: number
): BattleBeastInstance {
  const def = getSoulBeastById(beastId);
  const lvOffset = Math.max(0, level - def.levelRange[0]);
  const yearFactor = 1 + Math.min(0.45, Math.log10(Math.max(10, years)) * 0.08);
  const maxHp = Math.round((def.baseStats.hp + lvOffset * 20) * yearFactor);
  return {
    def,
    level,
    years,
    color: getRingColor(years),
    hp: maxHp,
    maxHp,
    atk: Math.round((def.baseStats.atk + lvOffset * 2.9) * yearFactor),
    defStat: Math.round(def.baseStats.def + lvOffset * 1.6),
    spd: Math.round(def.baseStats.spd + lvOffset * 1.4),
    crit: def.baseStats.crit,
    statuses: [],
    cooldownTurn: 0,
  };
}

export function createBattleState(
  roamingUid: string,
  beastId: string,
  level: number,
  years: number,
  towerFloor?: number
): BattleState {
  const beast = createBattleBeast(beastId, level, years);
  const logs = beast.def.isHuman
    ? [`${beast.def.name}（${beast.def.martialSoulName ?? '魂师'} · Lv.${beast.level}）请求切磋！`]
    : [
        `${towerFloor ? `【试炼塔第 ${towerFloor} 层】` : ''}遭遇 ${beast.years} 年【${beast.def.name}】（Lv.${beast.level}）！`,
      ];
  return {
    beast,
    roamingUid,
    towerFloor,
    playerStatuses: [],
    turn: 'player',
    outcome: 'none',
    logs,
    activeRingFlash: null,
    activeRingTimer: 0,
    playerFlashTimer: 0,
    enemyFlashTimer: 0,
    shakeTimer: 0,
    playerLunge: 0,
    enemyLunge: 0,
    floatingTexts: [],
    particles: [],
  };
}

export function isEnemyTelegraphingHeavy(battle: BattleState): boolean {
  return battle.beast.cooldownTurn % 3 === 2;
}

export interface AvailableSkillEntry {
  kind: 'possess' | 'innate' | 'ring';
  ringIndex?: 1 | 2 | 3 | 4 | 5;
  ringColor?: RingColor;
  skill: SoulSkill;
  affinityMatched?: boolean;
}

export function getPlayerBattleSkills(player: PlayerState): AvailableSkillEntry[] {
  const soul = getMartialSoulById(player.martialSoulId);
  const list: AvailableSkillEntry[] = [
    {
      kind: 'possess',
      skill: {
        id: 'wuhun_possess',
        name: '武魂附体',
        mpCost: 10,
        powerMultiplier: 0,
        target: 'self',
        effectType: 'shield',
        effectChance: 1,
        effectValue: 0.25,
        effectTurns: 4,
        preferredSoulTypes: [],
        vfxType: 'light',
        description: '催动武魂真身！4 回合内攻击 +25%、防御 +25%。',
      },
    },
  ];

  if (soul) {
    list.push({
      kind: 'innate',
      skill: soul.innateSkill,
    });
  }

  for (const ring of player.rings) {
    list.push({
      kind: 'ring',
      ringIndex: ring.ringIndex,
      ringColor: ring.color,
      skill: ring.skill,
      affinityMatched: ring.affinityMatched,
    });
  }

  return list;
}

function addFloating(
  battle: BattleState,
  text: string,
  x: number,
  y: number,
  color: string
): void {
  battle.floatingTexts.push({ text, x, y, color, ttl: 1.0 });
}

function spawnVfxParticles(
  battle: BattleState,
  vfx: VfxType,
  x: number,
  y: number
): void {
  const colorMap: Record<VfxType, string> = {
    slash: '#f8fafc',
    pierce: '#38bdf8',
    fire: '#f97316',
    poison: '#4ade80',
    vine: '#a855f7',
    shield: '#facc15',
    shadow: '#c084fc',
    hammer: '#ef4444',
    light: '#fde047',
  };
  const color = colorMap[vfx] ?? '#ffffff';
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
    const speed = 28 + Math.random() * 48;
    battle.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      size: 2 + Math.floor(Math.random() * 2),
      ttl: 0.45 + Math.random() * 0.25,
    });
  }
}

function hasStatus(list: StatusEffect[], type: StatusEffect['type']): StatusEffect | undefined {
  return list.find((s) => s.type === type && s.turns > 0);
}

function upsertStatus(list: StatusEffect[], effect: StatusEffect): void {
  const existing = list.find((s) => s.type === effect.type);
  if (existing) {
    existing.turns = Math.max(existing.turns, effect.turns);
    existing.value = Math.max(existing.value, effect.value);
  } else {
    list.push({ ...effect });
  }
}

function computeDamage(
  atk: number,
  def: number,
  multiplier: number,
  critRate: number
): { dmg: number; isCrit: boolean } {
  const isCrit = Math.random() < critRate;
  const variance = 0.92 + Math.random() * 0.16;
  const raw = (atk * multiplier - def * 0.45) * variance;
  const baseDmg = Math.max(4, raw);
  const dmg = Math.max(4, Math.round(isCrit ? baseDmg * 1.5 : baseDmg));
  return { dmg, isCrit };
}

function getEffectivePlayerAtk(player: PlayerState, battle: BattleState): number {
  const possess = hasStatus(battle.playerStatuses, 'possess');
  return possess ? Math.round(player.baseAtk * 1.25) : player.baseAtk;
}

function getEffectivePlayerDef(player: PlayerState, battle: BattleState): number {
  const possess = hasStatus(battle.playerStatuses, 'possess');
  return possess ? Math.round(player.baseDef * 1.25) : player.baseDef;
}

function pushLog(battle: BattleState, line: string): void {
  battle.logs.push(line);
  if (battle.logs.length > 6) {
    battle.logs.shift();
  }
}

export function performPlayerBasicAttack(
  player: PlayerState,
  battle: BattleState
): void {
  const soul = getMartialSoulById(player.martialSoulId);
  const atkName = soul?.basicAttackName ?? '普通攻击';
  const bones = getEquippedBoneTotals(player);
  const atk = getEffectivePlayerAtk(player, battle);
  const { dmg, isCrit } = computeDamage(
    atk,
    battle.beast.defStat,
    bones.damageMult,
    player.critRate
  );

  battle.beast.hp = Math.max(0, battle.beast.hp - dmg);
  player.mp = Math.min(player.maxMp, player.mp + 8);
  battle.playerLunge = 18;
  battle.enemyFlashTimer = 0.25;
  battle.shakeTimer = 0.18;
  spawnVfxParticles(battle, 'slash', 236, 108);
  addFloating(
    battle,
    `${isCrit ? '暴击!' : ''}-${dmg}`,
    228,
    72,
    isCrit ? '#facc15' : '#ffffff'
  );
  let stealNote = '';
  if (bones.lifesteal > 0) {
    const heal = Math.max(2, Math.round(dmg * bones.lifesteal));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    addFloating(battle, `+${heal}`, 72, 92, '#4ade80');
    stealNote = `，外附魂骨吸血 +${heal}`;
  }
  pushLog(battle, `你使用【${atkName}】，造成 ${dmg} 点伤害并回复 8 魂力${stealNote}。`);

  if (battle.beast.hp <= 0) {
    battle.outcome = 'win';
    battle.turn = 'over';
  } else {
    performPetAssist(player, battle);
  }
}

export function performPetAssist(player: PlayerState, battle: BattleState): void {
  if (!player.activePetUid || battle.outcome !== 'none') return;
  const pet = player.pets.find((p) => p.uid === player.activePetUid);
  if (!pet) return;

  if (pet.role === 'heal') {
    const heal = Math.max(8, Math.round(pet.atk * 1.45));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    addFloating(battle, `+${heal}`, 50, 95, '#4ade80');
    pushLog(battle, `魂灵【${pet.name}】施展${pet.skillName}，为主人恢复 ${heal} 生命！`);
  } else if (pet.role === 'mp') {
    const mpHeal = Math.max(8, Math.round(pet.atk * 0.9));
    player.mp = Math.min(player.maxMp, player.mp + mpHeal);
    addFloating(battle, `+${mpHeal}MP`, 50, 95, '#38bdf8');
    pushLog(battle, `魂灵【${pet.name}】施展${pet.skillName}，为主人回复 ${mpHeal} 魂力！`);
  } else {
    const { dmg } = computeDamage(pet.atk * 1.15, battle.beast.defStat * 0.6, 1.0, 0.12);
    battle.beast.hp = Math.max(0, battle.beast.hp - dmg);
    addFloating(battle, `宠-${dmg}`, 220, 96, pet.color);
    let extra = '';
    if (pet.role === 'control' && Math.random() < 0.28 && battle.beast.hp > 0) {
      upsertStatus(battle.beast.statuses, { type: 'bind', turns: 1, value: 0 });
      extra = '（目标被定身！）';
    }
    pushLog(battle, `魂灵【${pet.name}】协同【${pet.skillName}】造成 ${dmg} 伤害${extra}`);
    if (battle.beast.hp <= 0) {
      battle.outcome = 'win';
      battle.turn = 'over';
    }
  }
}

export function attemptCapturePet(
  player: PlayerState,
  battle: BattleState
): { ok: boolean; captured: boolean; message: string } {
  if (battle.beast.def.isHuman) {
    return { ok: false, captured: false, message: '不能收服人类魂师为魂灵！' };
  }
  if (battle.towerFloor) {
    return { ok: false, captured: false, message: '试炼塔投影无法收服为魂灵！' };
  }
  if (battle.beast.def.id === 'titian_juyuan') {
    return { ok: false, captured: false, message: '泰坦巨猿意志过于恐怖，无法契约收服！' };
  }
  const hpPct = battle.beast.hp / Math.max(1, battle.beast.maxHp);
  if (hpPct > 0.6) {
    pushLog(battle, '目标生命高于 60%，先削弱它再尝试收服魂灵！');
    return { ok: false, captured: false, message: '需将魂兽生命削弱至 60% 以下！' };
  }

  let usedBead = false;
  if ((player.items['soul_seal'] ?? 0) > 0) {
    player.items['soul_seal'] -= 1;
    usedBead = true;
  }

  const rate = Math.min(0.95, 0.35 + (0.6 - hpPct) * 0.7 + (usedBead ? 0.32 : 0));
  if (Math.random() <= rate) {
    const petDef = getPetDefForBeast(battle.beast.def.id);
    const pet = createOwnedPet(petDef.id, Math.max(1, Math.min(player.level, battle.beast.level)));
    player.pets.push(pet);
    if (!player.activePetUid) {
      player.activePetUid = pet.uid;
    }
    battle.capturedPet = pet;
    battle.outcome = 'captured';
    battle.turn = 'over';
    spawnVfxParticles(battle, 'light', 236, 108);
    pushLog(battle, `契约成功！收服了 ${pet.quality}级魂灵【${pet.name}】（悟性 ${pet.aptitude}）！`);
    return { ok: true, captured: true, message: `收服成功！获得【${pet.name}】！` };
  }

  pushLog(
    battle,
    `收服失败！${usedBead ? '契约珠碎裂，' : '可备好【魂灵契约珠】提升成功率，'}魂兽挣脱了束缚！`
  );
  return { ok: true, captured: false, message: '魂兽挣脱了契约！' };
}

export function chooseAutoBattleAction(
  player: PlayerState,
  battle: BattleState
): { type: 'guard' } | { type: 'skill'; entry: AvailableSkillEntry } | { type: 'basic' } {
  if (isEnemyTelegraphingHeavy(battle) && player.hp < player.maxHp * 0.6) {
    return { type: 'guard' };
  }
  const skills = getPlayerBattleSkills(player);
  const needsHeal = player.hp < player.maxHp * 0.52;
  if (needsHeal) {
    const healSkill = skills.find(
      (s) => s.skill.target === 'self' && s.kind !== 'possess' && player.mp >= s.skill.mpCost
    );
    if (healSkill) return { type: 'skill', entry: healSkill };
  }
  // Prefer highest power ring or innate offensive skill
  const offensive = skills
    .filter((s) => s.skill.target === 'enemy' && player.mp >= s.skill.mpCost)
    .sort((a, b) => b.skill.powerMultiplier - a.skill.powerMultiplier);
  if (offensive.length > 0) {
    return { type: 'skill', entry: offensive[0] };
  }
  if (player.mp < 14) {
    return { type: 'basic' };
  }
  return { type: 'basic' };
}

export function performPlayerGuard(
  player: PlayerState,
  battle: BattleState
): void {
  upsertStatus(battle.playerStatuses, {
    type: 'guard',
    turns: 2,
    value: 0.45,
  });
  const mpGain = 22;
  const hpGain = Math.max(5, Math.round(player.maxHp * 0.1));
  player.mp = Math.min(player.maxMp, player.mp + mpGain);
  player.hp = Math.min(player.maxHp, player.hp + hpGain);
  spawnVfxParticles(battle, 'shield', 84, 118);
  addFloating(battle, `防御 +${mpGain}MP`, 52, 78, '#facc15');
  pushLog(
    battle,
    `你沉气格挡蓄力！下回合受击减伤 45%，回复 ${hpGain} 生命与 ${mpGain} 魂力。`
  );
}

export function performPlayerSkill(
  player: PlayerState,
  battle: BattleState,
  entry: AvailableSkillEntry
): boolean {
  const skill = entry.skill;
  if (player.mp < skill.mpCost) {
    pushLog(battle, `魂力不足（需要 ${skill.mpCost} 点）！`);
    return false;
  }

  player.mp -= skill.mpCost;
  if (entry.ringColor) {
    battle.activeRingFlash = entry.ringColor;
    battle.activeRingTimer = 0.9;
  }

  if (entry.kind === 'possess') {
    upsertStatus(battle.playerStatuses, {
      type: 'possess',
      turns: 4,
      value: 0.25,
    });
    spawnVfxParticles(battle, 'light', 84, 118);
    addFloating(battle, '武魂附体!', 68, 80, '#facc15');
    pushLog(battle, '【武魂附体】展开！4 回合内攻防提升 25%。');
    return true;
  }

  if (skill.target === 'self') {
    const shieldVal = Math.round(player.maxHp * skill.effectValue);
    upsertStatus(battle.playerStatuses, {
      type: 'shield',
      turns: skill.effectTurns,
      value: shieldVal,
    });
    const healVal = Math.round(player.maxHp * 0.22);
    player.hp = Math.min(player.maxHp, player.hp + healVal);
    spawnVfxParticles(battle, skill.vfxType, 84, 118);
    addFloating(battle, `+${healVal} 护盾${shieldVal}`, 54, 78, '#4ade80');
    pushLog(
      battle,
      `施展【${skill.name}】，恢复 ${healVal} 生命并获得 ${shieldVal} 点护盾！`
    );
    return true;
  }

  const bones = getEquippedBoneTotals(player);
  const atk = getEffectivePlayerAtk(player, battle);
  const hits = skill.hitCount ?? 1;
  let totalDmg = 0;
  let anyCrit = false;

  for (let i = 0; i < hits; i++) {
    const { dmg, isCrit } = computeDamage(
      atk,
      battle.beast.defStat,
      skill.powerMultiplier * bones.damageMult,
      player.critRate + (skill.vfxType === 'shadow' ? 0.1 : 0)
    );
    totalDmg += dmg;
    if (isCrit) anyCrit = true;
  }

  battle.beast.hp = Math.max(0, battle.beast.hp - totalDmg);
  battle.playerLunge = 22;
  battle.enemyFlashTimer = 0.3;
  battle.shakeTimer = 0.25;
  spawnVfxParticles(battle, skill.vfxType, 236, 108);
  addFloating(
    battle,
    `${hits > 1 ? `${hits}连击 ` : ''}${anyCrit ? '暴击!' : ''}-${totalDmg}`,
    214,
    72,
    anyCrit ? '#facc15' : '#fb7185'
  );
  if (bones.lifesteal > 0) {
    const heal = Math.max(2, Math.round(totalDmg * bones.lifesteal));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    addFloating(battle, `+${heal}`, 72, 92, '#4ade80');
  }

  let statusNote = '';
  if (battle.beast.hp > 0 && skill.effectChance > 0 && Math.random() < skill.effectChance) {
    if (skill.effectType === 'bind') {
      upsertStatus(battle.beast.statuses, {
        type: 'bind',
        turns: skill.effectTurns,
        value: 0,
      });
      statusNote = '，目标被【缠绕定身】！';
      if (skill.effectValue > 0) {
        upsertStatus(battle.beast.statuses, {
          type: 'poison',
          turns: 2,
          value: Math.max(4, Math.round(atk * skill.effectValue)),
        });
        statusNote = '，目标被【束缚并中毒】！';
      }
    } else if (skill.effectType === 'poison') {
      upsertStatus(battle.beast.statuses, {
        type: 'poison',
        turns: skill.effectTurns,
        value: Math.max(5, Math.round(atk * skill.effectValue)),
      });
      statusNote = '，目标进入【中毒】状态！';
    } else if (skill.effectType === 'burn') {
      upsertStatus(battle.beast.statuses, {
        type: 'burn',
        turns: skill.effectTurns,
        value: Math.max(6, Math.round(atk * skill.effectValue)),
      });
      statusNote = '，目标陷入【灼烧】！';
    }
  }

  pushLog(
    battle,
    `施展${entry.ringIndex ? `第${entry.ringIndex}魂技` : ''}【${skill.name}】，造成 ${totalDmg} 伤害${statusNote}`
  );

  if (battle.beast.hp <= 0) {
    battle.outcome = 'win';
    battle.turn = 'over';
  } else {
    performPetAssist(player, battle);
  }
  return true;
}

export function performPlayerItem(
  player: PlayerState,
  battle: BattleState,
  itemId: 'hp_potion' | 'mp_potion'
): boolean {
  if ((player.items[itemId] ?? 0) <= 0) {
    pushLog(battle, '该丹药数量不足！');
    return false;
  }

  player.items[itemId] -= 1;
  if (itemId === 'hp_potion') {
    const heal = Math.round(player.maxHp * 0.45);
    player.hp = Math.min(player.maxHp, player.hp + heal);
    spawnVfxParticles(battle, 'light', 84, 118);
    addFloating(battle, `+${heal} HP`, 66, 78, '#4ade80');
    pushLog(battle, `服下【金疮药】，恢复了 ${heal} 点生命！`);
  } else {
    const mpHeal = Math.round(player.maxMp * 0.5);
    player.mp = Math.min(player.maxMp, player.mp + mpHeal);
    spawnVfxParticles(battle, 'pierce', 84, 118);
    addFloating(battle, `+${mpHeal} MP`, 66, 78, '#38bdf8');
    pushLog(battle, `服下【回魂丹】，恢复了 ${mpHeal} 点魂力！`);
  }
  return true;
}

export function attemptFlee(player: PlayerState, battle: BattleState): boolean {
  const chance = player.baseSpd >= battle.beast.spd ? 0.92 : 0.72;
  if (Math.random() < chance) {
    battle.outcome = 'fled';
    battle.turn = 'over';
    pushLog(battle, '你身形一闪，成功脱离战斗！');
    return true;
  }
  pushLog(battle, '撤退失败！魂兽封住了去路！');
  return false;
}

export function performEnemyTurn(player: PlayerState, battle: BattleState): void {
  if (battle.outcome !== 'none') return;

  // Tick player buffs
  for (const s of battle.playerStatuses) {
    s.turns -= 1;
  }
  battle.playerStatuses = battle.playerStatuses.filter((s) => s.turns > 0);

  // Tick beast DoT (poison/burn)
  for (const s of battle.beast.statuses) {
    if (s.type === 'poison' || s.type === 'burn') {
      battle.beast.hp = Math.max(0, battle.beast.hp - s.value);
      addFloating(
        battle,
        `-${s.value} ${s.type === 'poison' ? '毒' : '灼'}`,
        228,
        88,
        s.type === 'poison' ? '#4ade80' : '#f97316'
      );
      pushLog(
        battle,
        `${battle.beast.def.name}受到${s.type === 'poison' ? '毒素' : '灼烧'}伤害 ${s.value} 点。`
      );
    }
  }

  if (battle.beast.hp <= 0) {
    battle.outcome = 'win';
    battle.turn = 'over';
    return;
  }

  // Check bind
  const bound = hasStatus(battle.beast.statuses, 'bind');
  for (const s of battle.beast.statuses) {
    s.turns -= 1;
  }
  battle.beast.statuses = battle.beast.statuses.filter((s) => s.turns > 0);

  if (bound) {
    addFloating(battle, '定身无法行动', 214, 72, '#c084fc');
    pushLog(battle, `${battle.beast.def.name}被控制定身，本回合无法攻击！`);
    battle.turn = 'player';
    return;
  }

  // Beast attack (uses strong beast skill every 3rd turn)
  battle.beast.cooldownTurn += 1;
  const useHeavy = battle.beast.cooldownTurn % 3 === 0;
  const mult = useHeavy ? 1.32 : 1.0;
  const pDef = getEffectivePlayerDef(player, battle);
  const { dmg, isCrit } = computeDamage(
    battle.beast.atk,
    pDef,
    mult,
    battle.beast.crit
  );

  let remainingDmg = dmg;
  const guard = hasStatus(battle.playerStatuses, 'guard');
  if (guard) {
    remainingDmg = Math.max(1, Math.round(remainingDmg * (1 - guard.value)));
    battle.playerStatuses = battle.playerStatuses.filter((s) => s.type !== 'guard');
  }

  const shield = hasStatus(battle.playerStatuses, 'shield');
  if (shield && shield.value > 0) {
    const absorbed = Math.min(shield.value, remainingDmg);
    shield.value -= absorbed;
    remainingDmg -= absorbed;
    if (shield.value <= 0) {
      battle.playerStatuses = battle.playerStatuses.filter((s) => s.type !== 'shield');
    }
  }

  player.hp = Math.max(0, player.hp - remainingDmg);
  battle.enemyLunge = 18;
  battle.playerFlashTimer = 0.25;
  battle.shakeTimer = 0.2;
  spawnVfxParticles(battle, useHeavy ? 'fire' : 'slash', 84, 118);
  addFloating(
    battle,
    remainingDmg === 0 ? '护盾抵挡!' : `${guard ? '格挡!' : isCrit ? '痛击!' : ''}-${remainingDmg}`,
    66,
    78,
    remainingDmg === 0 ? '#facc15' : guard ? '#7dd3fc' : '#ef4444'
  );
  const heavyHumanSkills: Record<string, string> = {
    duel_xiaochenyu: '施展第一魂技【狼爪破空】',
    duel_liulong: '施展第一魂技【烈焰穿云枪】',
    duel_lingfeng: '施展第一魂技【疾风狼牙破】',
    duel_tangsan: '施展双环控制技【蓝银缠绕·破】',
    duel_zhaowuji: '施展第三魂技【重力挤压·明王怒】',
    duel_daimubai: '施展第三魂技【白虎金刚变】',
    duel_dugubo: '施展碧磷蛇皇技【碧磷迷阵】',
    duel_huliena: '施展黄金一代杀招【妖狐倾城斩】',
  };
  const moveName = battle.beast.def.isHuman
    ? useHeavy
      ? heavyHumanSkills[battle.beast.def.id] ?? '施展魂技猛攻'
      : '挥拳突袭'
    : useHeavy
      ? '狂暴蓄力重击'
      : '发起攻击';
  pushLog(
    battle,
    `${battle.beast.def.name}${moveName}，造成 ${remainingDmg} 点伤害${
      remainingDmg < dmg ? `（防御/护盾减免 ${dmg - remainingDmg}）` : ''
    }！`
  );

  if (player.hp <= 0) {
    battle.outcome = 'lose';
    battle.turn = 'over';
  } else {
    const bones = getEquippedBoneTotals(player);
    if (bones.mpRegen > 0) {
      player.mp = Math.min(player.maxMp, player.mp + bones.mpRegen);
    }
    battle.turn = 'player';
  }
}
