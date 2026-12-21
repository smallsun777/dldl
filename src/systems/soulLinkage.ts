import { getMartialSoulById } from '../data/martialSouls';
import {
  LinkageTier,
  PlayerState,
  SkillEffectType,
  SoulSkill,
  VfxType,
} from '../types';

export type LinkageMechanic =
  | 'vine_sustain'
  | 'heavy_crush'
  | 'blade_crit'
  | 'flame_detonate'
  | 'swift_echo'
  | 'thunder_shock'
  | 'venom_burst'
  | 'support_aegis'
  | 'mind_control'
  | 'tiger_fury';

export interface SoulLinkProfile {
  id: string;
  prefix: string;
  resonanceTitle: string;
  passiveSummary: string;
  deepVfx: VfxType[];
  deepEffects: SkillEffectType[];
  deepBeasts: string[];
  linkageEffectSummary: string;
  mechanic: LinkageMechanic;
}

export interface LinkageEvaluation {
  tier: LinkageTier;
  badgeLabel: string;
  transformedName: string;
  effectDesc: string;
  powerMult: number;
  mpDiscount: number;
  bonusCrit: number;
  armorPen: number;
  bonusEffectChance: number;
  resonanceTitle: string;
  mechanic: LinkageMechanic;
  triggeredByTwin: boolean;
}

export const SOUL_LINK_PROFILES: Record<string, SoulLinkProfile> = {
  lanyincao: {
    id: 'lanyincao',
    prefix: '蓝银',
    resonanceTitle: '蓝银皇·生生不息',
    passiveSummary: '控制/毒类魂技深度联动，命中异常目标回复生命与魂力；3层共鸣强制缠绕定身。',
    deepVfx: ['vine', 'poison'],
    deepEffects: ['bind', 'poison'],
    deepBeasts: ['guiteng', 'mantuoluoshe', 'renmianmozhu', 'renmian_wang'],
    linkageEffectSummary: '威力+25%，控制概率+12%，命中带异常敌方额外回血+10%并回蓝+8MP',
    mechanic: 'vine_sustain',
  },
  tiejian: {
    id: 'tiejian',
    prefix: '剑心',
    resonanceTitle: '心剑合一·万剑归宗',
    passiveSummary: '斩击/穿刺类魂技深度联动，附带暴击与剑气追击；3层共鸣追加高额剑气斩击。',
    deepVfx: ['slash', 'pierce'],
    deepEffects: ['damage', 'multi_hit'],
    deepBeasts: ['guzhu', 'youminglang', 'anjin_xiong'],
    linkageEffectSummary: '威力+25%，暴击率+10%，触发暴击时追加一段 35% 剑气破空斩',
    mechanic: 'blade_crit',
  },
  rougutu: {
    id: 'rougutu',
    prefix: '柔骨',
    resonanceTitle: '瞬移爆杀·腰弓八段',
    passiveSummary: '敏攻/连击类魂技深度联动，附加额外影踢追击；3层共鸣可连贯暴杀追击并定身。',
    deepVfx: ['pierce', 'slash'],
    deepEffects: ['multi_hit', 'damage'],
    deepBeasts: ['fengfeifei', 'fengwei_she', 'youmingyingbao'],
    linkageEffectSummary: '威力+25%，暴击率+8%，自动追加一段 30% 疾影追踢',
    mechanic: 'swift_echo',
  },
  youminglingmao: {
    id: 'youminglingmao',
    prefix: '幽冥',
    resonanceTitle: '幽冥百爪·暗影绝杀',
    passiveSummary: '暗影/敏攻类魂技深度联动，暴击飙升且连击追加撕裂；3层共鸣必爆影刃收割。',
    deepVfx: ['shadow', 'pierce'],
    deepEffects: ['multi_hit'],
    deepBeasts: ['youmingyingbao', 'qiannian_guihu', 'fengwei_she'],
    linkageEffectSummary: '威力+25%，暴击率+14%，自动追加一段 32% 幽冥影爪斩',
    mechanic: 'swift_echo',
  },
  xiangchang: {
    id: 'xiangchang',
    prefix: '食神',
    resonanceTitle: '奥斯卡食神·魂力涌泉',
    passiveSummary: '辅助/恢复类魂技深度联动，释放魂环技附带护盾或回蓝；3层共鸣全队状态振奋。',
    deepVfx: ['light', 'shield'],
    deepEffects: ['shield', 'heal'],
    deepBeasts: ['tiejiagui', 'linjia_shou', 'fenhong_niangniang'],
    linkageEffectSummary: '威力+25%，耗蓝-10%，同时回复自身 12% 生命并凝结护盾',
    mechanic: 'support_aegis',
  },
  xuanshuangren: {
    id: 'xuanshuangren',
    prefix: '玄霜',
    resonanceTitle: '极北冰域·霜华连斩',
    passiveSummary: '穿刺/冰刃类魂技深度联动，极速连击追伤；3层共鸣冰封滞敌并二段追斩。',
    deepVfx: ['pierce', 'shadow'],
    deepEffects: ['multi_hit'],
    deepBeasts: ['guzhu', 'fengfeifei', 'binghuo_molong', 'fengwei_she'],
    linkageEffectSummary: '威力+25%，暴击率+10%，追加一段极寒冰芒追击',
    mechanic: 'swift_echo',
  },
  xiemoubaihu: {
    id: 'xiemoubaihu',
    prefix: '白虎',
    resonanceTitle: '白虎魔神变·金刚破界',
    passiveSummary: '强攻系虎豹类魂技深度联动，越战越勇；3层共鸣触发白虎金刚暴走增伤护体。',
    deepVfx: ['slash', 'hammer'],
    deepEffects: ['damage', 'multi_hit'],
    deepBeasts: ['youminglang', 'qiannian_guihu', 'anjin_xiong', 'titian_juyuan'],
    linkageEffectSummary: '威力+25%，生命越低伤害越高（最多+28%），并附加 12% 虎啸护盾',
    mechanic: 'tiger_fury',
  },
  qibaoliulita: {
    id: 'qibaoliulita',
    prefix: '九宝',
    resonanceTitle: '九宝有名·琉璃天佑',
    passiveSummary: '辅助/守护类魂技深度联动，施法附带高额护盾与回蓝；3层共鸣琉璃真身全属性爆发。',
    deepVfx: ['light', 'shield'],
    deepEffects: ['shield', 'heal'],
    deepBeasts: ['tiejiagui', 'linjia_shou'],
    linkageEffectSummary: '威力+25%，耗蓝-10%，释放后获得 14% 生命护盾并回复 10 MP',
    mechanic: 'support_aegis',
  },
  panlonggun: {
    id: 'panlonggun',
    prefix: '盘龙',
    resonanceTitle: '盘龙镇狱·千钧碎甲',
    passiveSummary: '重击/火土类魂技深度联动，无视目标部分防御并附带震晕；3层共鸣震慑四方。',
    deepVfx: ['hammer', 'fire'],
    deepEffects: ['bind', 'damage'],
    deepBeasts: ['dadi_zhiwang', 'titian_juyuan', 'tiejiagui'],
    linkageEffectSummary: '威力+25%，无视敌方 28% 防御，附体期间额外震击增伤',
    mechanic: 'heavy_crush',
  },
  pojunqiang: {
    id: 'pojunqiang',
    prefix: '破魂',
    resonanceTitle: '一枪破魂·穿云透甲',
    passiveSummary: '穿刺/单体爆发技深度联动，拥有极高暴击与穿甲剑枪追击；3层共鸣直击破防。',
    deepVfx: ['pierce', 'slash'],
    deepEffects: ['damage'],
    deepBeasts: ['guzhu', 'fengwei_she', 'anjin_xiong'],
    linkageEffectSummary: '威力+25%，暴击率+14%，暴击时额外穿透目标护甲造成 38% 枪芒追击',
    mechanic: 'blade_crit',
  },
  xuanwugui: {
    id: 'xuanwugui',
    prefix: '玄武',
    resonanceTitle: '玄冥真甲·不动如岳',
    passiveSummary: '防御/守护类魂技深度联动，叠加高额玄甲护盾并反哺气血；3层共鸣固若金汤。',
    deepVfx: ['shield', 'light'],
    deepEffects: ['shield', 'heal'],
    deepBeasts: ['tiejiagui', 'linjia_shou', 'titian_juyuan'],
    linkageEffectSummary: '威力+25%，耗蓝-10%，释放后获得 18% 最大生命护盾与减伤气场',
    mechanic: 'support_aegis',
  },
  yaomeihu: {
    id: 'yaomeihu',
    prefix: '妖狐',
    resonanceTitle: '九尾倾城·天狐摄魂',
    passiveSummary: '精神控制/火狐类魂技深度联动，大幅提升定身控制并汲取魂力；3层共鸣夺魄控场。',
    deepVfx: ['fire', 'vine', 'shadow'],
    deepEffects: ['bind', 'poison'],
    deepBeasts: ['fenhong_niangniang', 'huoyanmoshi', 'guiteng'],
    linkageEffectSummary: '威力+25%，控制概率+16%，成功控场时汲取 12 点魂力',
    mechanic: 'mind_control',
  },
  xiehuofenghuang: {
    id: 'xiehuofenghuang',
    prefix: '凤炎',
    resonanceTitle: '凤凰涅槃·九天焚烬',
    passiveSummary: '火焰/灼烧类魂技深度联动，命中灼烧目标可引爆烈焰重创；3层共鸣浴火回血爆伤。',
    deepVfx: ['fire'],
    deepEffects: ['burn'],
    deepBeasts: ['huoyanmoshi', 'dadi_zhiwang', 'binghuo_molong', 'qiannian_guihu'],
    linkageEffectSummary: '威力+25%，灼烧概率+15%，攻击已灼烧敌方直接引爆造成额外 45% 烈焰伤害',
    mechanic: 'flame_detonate',
  },
  haotianchui: {
    id: 'haotianchui',
    prefix: '昊天',
    resonanceTitle: '大须弥锤·炸环破天',
    passiveSummary: '重击/强攻爆发技深度联动，天生无视高额防御，附体下威力暴涨；3层共鸣一锤碎岳。',
    deepVfx: ['hammer', 'fire', 'slash'],
    deepEffects: ['damage', 'bind'],
    deepBeasts: ['qiannian_guihu', 'dadi_zhiwang', 'anjin_xiong', 'titian_juyuan'],
    linkageEffectSummary: '威力+25%，无视目标 35% 防御，武魂附体状态下额外提升 15% 锤击伤害',
    mechanic: 'heavy_crush',
  },
  qishajian: {
    id: 'qishajian',
    prefix: '七杀',
    resonanceTitle: '万剑归宗·七杀剑域',
    passiveSummary: '剑气/斩击类魂技深度联动，超高暴击并在暴击后斩出追魂剑芒；3层共鸣剑域齐发。',
    deepVfx: ['slash', 'pierce'],
    deepEffects: ['damage', 'multi_hit'],
    deepBeasts: ['anjin_xiong', 'youminglang', 'guzhu', 'qiannian_guihu'],
    linkageEffectSummary: '威力+25%，暴击率+15%，暴击时引动剑域额外追加 40% 真实剑意伤害',
    mechanic: 'blade_crit',
  },
  landianbawanglong: {
    id: 'landianbawanglong',
    prefix: '雷龙',
    resonanceTitle: '真龙九冠·雷霆万钧',
    passiveSummary: '雷霆/强攻龙威技深度联动，附加麻痹定身与高额穿透；3层共鸣龙化降雷镇压。',
    deepVfx: ['pierce', 'hammer', 'fire'],
    deepEffects: ['damage', 'bind'],
    deepBeasts: ['binghuo_molong', 'dadi_zhiwang', 'titian_juyuan'],
    linkageEffectSummary: '威力+25%，附带 25% 雷霆麻痹定身概率与 20% 护甲穿透',
    mechanic: 'thunder_shock',
  },
  haitang: {
    id: 'haitang',
    prefix: '海棠',
    resonanceTitle: '九心海棠·生息永昼',
    passiveSummary: '植物/辅助治疗类魂技深度联动，技能兼具回血护盾；3层共鸣妙手回春大幅续航。',
    deepVfx: ['light', 'shield', 'vine'],
    deepEffects: ['shield', 'heal'],
    deepBeasts: ['tiejiagui', 'linjia_shou', 'fenhong_niangniang'],
    linkageEffectSummary: '威力+25%，耗蓝-10%，释放同时回复 16% 生命并驱散自身疲态',
    mechanic: 'support_aegis',
  },
  bilinshehuang: {
    id: 'bilinshehuang',
    prefix: '碧磷',
    resonanceTitle: '碧磷神毒·万毒蚀天',
    passiveSummary: '剧毒/蛇类控制技深度联动，可引爆目标身上毒素爆发高伤；3层共鸣碧磷毒阵全开。',
    deepVfx: ['poison', 'vine'],
    deepEffects: ['poison'],
    deepBeasts: ['mantuoluoshe', 'renmianmozhu', 'renmian_wang', 'fenhong_niangniang', 'binghuo_molong'],
    linkageEffectSummary: '威力+25%，施毒概率+15%，命中已中毒敌方引爆余毒造成额外 45% 毒爆伤害',
    mechanic: 'venom_burst',
  },
  xingchenluopan: {
    id: 'xingchenluopan',
    prefix: '星辰',
    resonanceTitle: '天机星阵·星轨镇域',
    passiveSummary: '星象/控制类魂技深度联动，定身敌方同时返还魂力；3层共鸣星阵锁魂绝杀。',
    deepVfx: ['shadow', 'vine', 'light'],
    deepEffects: ['bind', 'multi_hit'],
    deepBeasts: ['guiteng', 'renmian_wang', 'fenhong_niangniang'],
    linkageEffectSummary: '威力+25%，控制概率+15%，触发定身或控场时回复 14 MP',
    mechanic: 'mind_control',
  },
  liuyizhitian: {
    id: 'liuyizhitian',
    prefix: '天使',
    resonanceTitle: '天使神域·太阳真火',
    passiveSummary: '神圣/火焰/斩击类魂技深度联动，神火破防兼引爆灼烧；3层共鸣降临神圣裁决。',
    deepVfx: ['light', 'fire', 'slash'],
    deepEffects: ['burn', 'damage'],
    deepBeasts: ['huoyanmoshi', 'binghuo_molong', 'anjin_xiong', 'titian_juyuan'],
    linkageEffectSummary: '威力+25%，暴击率+10%且无视 20% 防御，命中灼烧目标触发神火净化追击',
    mechanic: 'flame_detonate',
  },
};

export function getSoulLinkProfile(soulId: string | null): SoulLinkProfile | null {
  if (!soulId) return null;
  return SOUL_LINK_PROFILES[soulId] ?? null;
}

function stripExistingPrefix(skillName: string, knownPrefix?: string): string {
  const idx = skillName.indexOf('·');
  if (idx > 0 && idx <= 4) {
    const head = skillName.slice(0, idx);
    if (
      head === knownPrefix ||
      Object.values(SOUL_LINK_PROFILES).some((p) => p.prefix === head)
    ) {
      return skillName.slice(idx + 1);
    }
  }
  return skillName;
}

function evaluateSingleSoul(
  soulId: string,
  baseSkill: SoulSkill,
  beastId?: string
): LinkageEvaluation {
  const soul = getMartialSoulById(soulId);
  const profile = getSoulLinkProfile(soulId) ?? SOUL_LINK_PROFILES.tiejian;
  const cleanName = stripExistingPrefix(baseSkill.name, profile.prefix);

  const isDeepByBeast = Boolean(beastId && profile.deepBeasts.includes(beastId));
  const isDeepByVfx = profile.deepVfx.includes(baseSkill.vfxType);
  const isDeepByEffect = profile.deepEffects.includes(baseSkill.effectType);
  const isDeep = isDeepByBeast || isDeepByVfx || isDeepByEffect;

  const isAffinity = Boolean(
    soul && baseSkill.preferredSoulTypes.includes(soul.soulType)
  );

  if (isDeep) {
    return {
      tier: 'deep',
      badgeLabel: `★ ${profile.prefix}深度联动`,
      transformedName: `${profile.prefix}·${cleanName}`,
      effectDesc: profile.linkageEffectSummary,
      powerMult: 1.25,
      mpDiscount: 0.1,
      bonusCrit:
        profile.mechanic === 'blade_crit'
          ? 0.12
          : profile.mechanic === 'swift_echo'
            ? 0.1
            : profile.mechanic === 'flame_detonate'
              ? 0.08
              : 0.05,
      armorPen:
        profile.mechanic === 'heavy_crush'
          ? 0.32
          : profile.mechanic === 'thunder_shock'
            ? 0.2
            : profile.mechanic === 'flame_detonate'
              ? 0.15
              : 0.08,
      bonusEffectChance:
        profile.mechanic === 'mind_control' ||
        profile.mechanic === 'vine_sustain' ||
        profile.mechanic === 'venom_burst' ||
        profile.mechanic === 'flame_detonate'
          ? 0.14
          : 0,
      resonanceTitle: profile.resonanceTitle,
      mechanic: profile.mechanic,
      triggeredByTwin: false,
    };
  }

  if (isAffinity) {
    return {
      tier: 'affinity',
      badgeLabel: `✦ ${soul?.soulType ?? ''}契合`,
      transformedName: `${profile.prefix}·${cleanName}`,
      effectDesc: `武魂系别完全契合！威力 +15%，魂力消耗 -10%，兼蓄【${profile.prefix}】共鸣之力`,
      powerMult: 1.15,
      mpDiscount: 0.1,
      bonusCrit: 0.04,
      armorPen: 0.06,
      bonusEffectChance: 0.05,
      resonanceTitle: profile.resonanceTitle,
      mechanic: profile.mechanic,
      triggeredByTwin: false,
    };
  }

  return {
    tier: 'fusion',
    badgeLabel: `◆ ${profile.prefix}异源融合`,
    transformedName: `${profile.prefix}·${cleanName}`,
    effectDesc: `经由【${soul?.name ?? '武魂'}】异源转化融合！威力 +5%，仍可累积武魂共鸣层数并引爆真身联动`,
    powerMult: 1.05,
    mpDiscount: 0,
    bonusCrit: 0.02,
    armorPen: 0,
    bonusEffectChance: 0,
    resonanceTitle: profile.resonanceTitle,
    mechanic: profile.mechanic,
    triggeredByTwin: false,
  };
}

const TIER_RANK: Record<LinkageTier, number> = {
  deep: 3,
  affinity: 2,
  fusion: 1,
};

export function evaluateRingLinkage(
  primarySoulId: string | null,
  secondarySoulId: string | null,
  baseSkill: SoulSkill,
  beastId?: string
): LinkageEvaluation {
  if (!primarySoulId) {
    return {
      tier: 'fusion',
      badgeLabel: '未觉醒',
      transformedName: baseSkill.name,
      effectDesc: '尚未觉醒武魂，无法激活武魂共鸣。',
      powerMult: 1.0,
      mpDiscount: 0,
      bonusCrit: 0,
      armorPen: 0,
      bonusEffectChance: 0,
      resonanceTitle: '武魂真身·聚灵一击',
      mechanic: 'blade_crit',
      triggeredByTwin: false,
    };
  }

  const primaryEval = evaluateSingleSoul(primarySoulId, baseSkill, beastId);
  if (!secondarySoulId) return primaryEval;

  const secondaryEval = evaluateSingleSoul(secondarySoulId, baseSkill, beastId);
  if (TIER_RANK[secondaryEval.tier] > TIER_RANK[primaryEval.tier]) {
    return {
      ...secondaryEval,
      badgeLabel: `${secondaryEval.badgeLabel}（双生）`,
      triggeredByTwin: true,
    };
  }
  return primaryEval;
}

export function transformSkillForPlayer(
  player: PlayerState,
  baseSkill: SoulSkill,
  beastId: string
): { skill: SoulSkill; evalResult: LinkageEvaluation } {
  const evalResult = evaluateRingLinkage(
    player.martialSoulId,
    player.secondarySoulId,
    baseSkill,
    beastId
  );
  const transformed: SoulSkill = {
    ...baseSkill,
    name: evalResult.transformedName,
    mpCost: Math.max(8, Math.round(baseSkill.mpCost * (1 - evalResult.mpDiscount))),
    linkageTag: baseSkill.id,
  };
  return { skill: transformed, evalResult };
}
