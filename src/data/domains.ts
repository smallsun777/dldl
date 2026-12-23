import { DomainDef, PlayerState } from '../types';

export const DOMAINS: DomainDef[] = [
  {
    id: 'domain_blue_silver',
    name: '蓝银领域',
    subtitle: '生生不息 · 生命律动',
    accentColor: '#38bdf8',
    overlayColor: 'rgba(14, 165, 233, 0.14)',
    durationTurns: 4,
    unlockDesc: '达成条件：拥有任意 2 枚魂环，或主线觉醒蓝银系武魂',
    atkPct: 0.1,
    defPct: 0.15,
    critBonus: 0.04,
    lifesteal: 0.08,
    enemyDefDebuff: 0,
    enemyAtkDebuff: 0.08,
    dotPct: 0,
    hpRegenPct: 0.06,
    mpRegen: 10,
    description: '展开 4 回合生机草海：自身攻 +10%、防 +15%、吸血 +8%，每回合自动回血 6% 与 10 魂力，削弱敌方攻击 8%。',
  },
  {
    id: 'domain_seven_treasure',
    name: '七宝琉璃域',
    subtitle: '辉光守护 · 极速增幅',
    accentColor: '#fde047',
    overlayColor: 'rgba(250, 204, 21, 0.13)',
    durationTurns: 4,
    unlockDesc: '达成条件：等级 ≥ 18 级，或击败赵无极试炼',
    atkPct: 0.18,
    defPct: 0.2,
    critBonus: 0.08,
    lifesteal: 0,
    enemyDefDebuff: 0.1,
    enemyAtkDebuff: 0,
    dotPct: 0,
    hpRegenPct: 0.04,
    mpRegen: 14,
    openingShieldPct: 0.18,
    description: '开启瞬间获得 18% 最大生命琉璃盾！4 回合攻 +18%、防 +20%、暴击 +8%、破甲 10%，每回合回蓝 14。',
  },
  {
    id: 'domain_ice_fire',
    name: '冰火两仪域',
    subtitle: '极寒烈焰 · 双重侵蚀',
    accentColor: '#f97316',
    overlayColor: 'rgba(249, 115, 22, 0.14)',
    durationTurns: 4,
    unlockDesc: '达成条件：炼化冰火两仪眼仙草，或等级 ≥ 35 级',
    atkPct: 0.2,
    defPct: 0.1,
    critBonus: 0.1,
    lifesteal: 0,
    enemyDefDebuff: 0.15,
    enemyAtkDebuff: 0.1,
    dotPct: 0.05,
    hpRegenPct: 0,
    mpRegen: 6,
    openingShockMult: 0.9,
    description: '开启瞬间引动冰火雷暴！4 回合攻 +20%、暴击 +10%、敌方破甲 15% 且每回合损失 5% 最大生命（有上限）。',
  },
  {
    id: 'domain_death_god',
    name: '杀神领域',
    subtitle: '修罗血雾 · 震慑群雄',
    accentColor: '#ef4444',
    overlayColor: 'rgba(220, 38, 38, 0.16)',
    durationTurns: 4,
    unlockDesc: '达成条件：击败 15 只魂兽或通过精英金斗魂/泰坦试炼',
    atkPct: 0.26,
    defPct: 0.08,
    critBonus: 0.14,
    lifesteal: 0.12,
    enemyDefDebuff: 0.18,
    enemyAtkDebuff: 0.15,
    dotPct: 0.03,
    hpRegenPct: 0,
    mpRegen: 0,
    description: '凝炼百战杀气！4 回合攻 +26%、暴击 +14%、吸血 +12%，强行压制敌方攻 -15% / 防 -18%！',
  },
  {
    id: 'domain_angel',
    name: '天使圣域',
    subtitle: '六翼辉光 · 神圣裁决',
    accentColor: '#fef08a',
    overlayColor: 'rgba(253, 224, 71, 0.16)',
    durationTurns: 4,
    unlockDesc: '达成条件：等级 ≥ 50 级，或拥有 ≥ 5 枚魂环',
    atkPct: 0.24,
    defPct: 0.24,
    critBonus: 0.12,
    lifesteal: 0.08,
    enemyDefDebuff: 0.16,
    enemyAtkDebuff: 0.14,
    dotPct: 0.04,
    hpRegenPct: 0.05,
    mpRegen: 10,
    openingShieldPct: 0.22,
    openingShockMult: 1.0,
    description: '金色圣翼照耀全场！开启即获 22% 圣盾与裁决冲击；4 回合攻防 +24%、暴击 +12%，每回合净化回血！',
  },
  {
    id: 'domain_sea_god',
    name: '海神神域',
    subtitle: '无定风波 · 万海臣服',
    accentColor: '#0ea5e9',
    overlayColor: 'rgba(14, 165, 233, 0.2)',
    durationTurns: 4,
    unlockDesc: '达成条件：击败波塞西或达到 70 级封号试炼门槛',
    atkPct: 0.32,
    defPct: 0.28,
    critBonus: 0.16,
    lifesteal: 0.12,
    enemyDefDebuff: 0.22,
    enemyAtkDebuff: 0.18,
    dotPct: 0.05,
    hpRegenPct: 0.06,
    mpRegen: 16,
    openingShieldPct: 0.25,
    openingShockMult: 1.25,
    description: '绝世海神领域降临！开场触发沧海怒涛与 25% 神盾，4 回合攻 +32%、防 +28%、破甲 22%、每回合回血回蓝！',
  },
];

export function getDomainById(id: string | null | undefined): DomainDef | undefined {
  if (!id) return undefined;
  return DOMAINS.find((d) => d.id === id);
}

export function getEffectiveDomainDef(def: DomainDef, player: PlayerState): DomainDef {
  if (def.id === 'domain_death_god' && player.hellRoadCleared) {
    return {
      ...def,
      name: '杀神领域·修罗真域',
      subtitle: '地狱路圆满 · 血海裁决',
      atkPct: 0.34,
      defPct: 0.14,
      critBonus: 0.18,
      lifesteal: 0.16,
      enemyDefDebuff: 0.24,
      enemyAtkDebuff: 0.2,
      dotPct: 0.05,
      openingShockMult: 1.15,
      description: '地狱路通关觉醒！开场血海震爆，4 回合攻 +34%、防 +14%、暴击 +18%、吸血 +16%，压制敌方攻 -20% / 防 -24%！',
    };
  }
  return def;
}

export function isDomainNaturallyUnlocked(player: PlayerState, domainId: string): boolean {
  const totalRings = player.rings.length + player.secondaryRings.length;
  switch (domainId) {
    case 'domain_blue_silver':
      return (
        player.rings.length >= 2 ||
        (player.awakened && player.martialSoulId === 'lanyincao')
      );
    case 'domain_seven_treasure':
      return player.level >= 18 || Boolean(player.story.zhaoDefeated);
    case 'domain_ice_fire':
      return Boolean(player.story.iceFireRefined) || player.level >= 35;
    case 'domain_death_god':
      return (
        Boolean(player.hellRoadCleared) ||
        player.stats.beastsDefeated >= 15 ||
        player.arenaWins.includes('king') ||
        player.defeatedSpecies.includes('titian_juyuan')
      );
    case 'domain_angel':
      return player.level >= 50 || totalRings >= 5;
    case 'domain_sea_god':
      return Boolean(player.story.bosaixiDefeated) || player.level >= 70;
    default:
      return false;
  }
}

export function syncUnlockedDomains(player: PlayerState): string[] {
  const newlyUnlocked: string[] = [];
  for (const d of DOMAINS) {
    if (!player.unlockedDomains.includes(d.id) && isDomainNaturallyUnlocked(player, d.id)) {
      player.unlockedDomains.push(d.id);
      newlyUnlocked.push(d.id);
    }
  }
  if (!player.equippedDomainId && player.unlockedDomains.length > 0) {
    player.equippedDomainId = player.unlockedDomains[0];
  }
  return newlyUnlocked;
}
