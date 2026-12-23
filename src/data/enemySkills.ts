import { BattleBeastInstance, VfxType } from '../types';

export interface EnemySkillDef {
  id: string;
  name: string;
  vfxType: VfxType;
  powerMultiplier: number;
  hitCount?: number;
  isAoe?: boolean;
  isHeavy?: boolean;
  isSupport?: boolean;
  selfShieldPct?: number;
  selfHealPct?: number;
  mpDrain?: number;
  inflictStatus?: {
    type: 'poison' | 'burn';
    pct: number;
    turns: number;
    chance: number;
  };
  cutIn?: boolean;
}

export interface EnemySkillKit {
  basicName: string;
  regularSkills: EnemySkillDef[];
  heavySkill: EnemySkillDef;
}

export function getEnemySkillKit(enemy: BattleBeastInstance): EnemySkillKit {
  const id = enemy.def.id;
  const overrideHeavyName = enemy.telegraphSkillName;
  const makeHeavy = (def: EnemySkillDef): EnemySkillDef =>
    overrideHeavyName ? { ...def, name: overrideHeavyName } : def;

  // 1. Spider / Venom / Dugubo
  if (
    id === 'renmianmozhu' ||
    id.includes('mantuoluo') ||
    id.includes('bilin') ||
    id === 'duel_dugubo'
  ) {
    const isDugubo = id === 'duel_dugubo';
    return {
      basicName: isDugubo ? '毒瘴鞭挞' : '毒牙撕咬',
      regularSkills: [
        {
          id: 'venom_fang',
          name: isDugubo ? '碧磷蛇皇毒雾' : '剧毒毒牙',
          vfxType: 'poison',
          powerMultiplier: isDugubo ? 1.05 : 1.08,
          isAoe: isDugubo,
          inflictStatus: { type: 'poison', pct: 0.045, turns: 2, chance: 0.65 },
        },
        {
          id: 'web_pierce',
          name: isDugubo ? '碧磷磷火刺' : '蛛网穿刺',
          vfxType: 'vine',
          powerMultiplier: 0.62,
          hitCount: 2,
          inflictStatus: { type: 'poison', pct: 0.035, turns: 2, chance: 0.4 },
        },
      ],
      heavySkill: makeHeavy({
        id: 'venom_heavy',
        name: isDugubo ? '碧磷蛇皇毒阵' : '剧毒蛛网灭杀',
        vfxType: 'poison',
        powerMultiplier: 1.34,
        isAoe: true,
        isHeavy: true,
        cutIn: true,
        inflictStatus: { type: 'poison', pct: 0.055, turns: 2, chance: 0.85 },
      }),
    };
  }

  // 2. Swift Wolf / Leopard / Ape / Lingfeng / Feng Xiaotian
  if (
    id === 'youminglang' ||
    id === 'jifeng_molang' ||
    id === 'jifeng_langwang' ||
    id === 'youming_bao' ||
    id === 'fengfeifei' ||
    id === 'duel_lingfeng' ||
    id === 'tour_fengxiaotian'
  ) {
    const isFxt = id === 'tour_fengxiaotian';
    return {
      basicName: '利爪扑击',
      regularSkills: [
        {
          id: 'gale_double',
          name: isFxt ? '疾风魔狼连斩' : '疾风二连爪',
          vfxType: 'slash',
          powerMultiplier: isFxt ? 0.46 : 0.62,
          hitCount: isFxt ? 3 : 2,
        },
        {
          id: 'shadow_pounce',
          name: '暗影突袭',
          vfxType: 'shadow',
          powerMultiplier: 1.18,
        },
      ],
      heavySkill: makeHeavy({
        id: 'wolf_heavy',
        name: isFxt ? '疾风斩月破' : '啸月狼王破',
        vfxType: 'slash',
        powerMultiplier: 1.34,
        hitCount: 2,
        isHeavy: true,
        cutIn: true,
      }),
    };
  }

  // 3. Tiger / Lion / Bear / Titan / Evil God / Zhao Wuji / Dai Mubai
  if (
    id === 'qiannian_guihu' ||
    id === 'huoyanmoshi' ||
    id === 'anjin_xiong' ||
    id === 'dadi_zhiwang' ||
    id === 'titian_juyuan' ||
    id === 'anmo_xieshenhu' ||
    id === 'duel_zhaowuji' ||
    id === 'duel_daimubai'
  ) {
    const isZhao = id === 'duel_zhaowuji';
    const isDai = id === 'duel_daimubai';
    const isFire = id === 'huoyanmoshi';
    return {
      basicName: isZhao ? '金刚重拳' : '裂岩猛扑',
      regularSkills: [
        {
          id: 'brute_roar',
          name: isFire ? '烈焰狮吼' : isDai ? '白虎烈光波' : '重力震地',
          vfxType: isFire ? 'fire' : isDai ? 'light' : 'hammer',
          powerMultiplier: 1.04,
          isAoe: true,
          mpDrain: isFire ? 0 : 8,
          inflictStatus: isFire ? { type: 'burn', pct: 0.045, turns: 2, chance: 0.6 } : undefined,
        },
        isZhao
          ? {
              id: 'mingwang_body',
              name: '不动明王身',
              vfxType: 'shield',
              powerMultiplier: 0,
              isSupport: true,
              selfShieldPct: 0.16,
              selfHealPct: 0.08,
            }
          : {
              id: 'darkgold_rend',
              name: '暗金撕裂爪',
              vfxType: 'slash',
              powerMultiplier: 0.64,
              hitCount: 2,
            },
      ],
      heavySkill: makeHeavy({
        id: 'brute_heavy',
        name:
          id === 'titian_juyuan'
            ? '泰坦苍穹破'
            : id === 'anmo_xieshenhu'
              ? '邪神灭世雷'
              : isZhao
                ? '大力金刚掌'
                : '幽魂厉啸破',
        vfxType: id === 'anmo_xieshenhu' ? 'shadow' : 'hammer',
        powerMultiplier: 1.36,
        isAoe: true,
        isHeavy: true,
        cutIn: true,
      }),
    };
  }

  // 4. Ice / Sea / Turtle / Azure Bull / Bo Saixi / Shui Binger
  if (
    id === 'bingbi_xie' ||
    id === 'tiejiagui' ||
    id === 'haigui_wang' ||
    id === 'mohun_shayu' ||
    id === 'shenhai_mojing' ||
    id === 'tianqing_niumang' ||
    id === 'duel_bosaixi' ||
    id === 'tour_shuibinger'
  ) {
    const isBosaixi = id === 'duel_bosaixi';
    const isTurtle = id === 'tiejiagui' || id === 'haigui_wang';
    return {
      basicName: isBosaixi ? '沧海波澜' : '玄冰撞击',
      regularSkills: [
        isBosaixi
          ? {
              id: 'seagod_light',
              name: '海神之光',
              vfxType: 'light',
              powerMultiplier: 0.96,
              selfHealPct: 0.07,
              mpDrain: 10,
            }
          : {
              id: 'ice_shard',
              name: isTurtle ? '玄甲水弹' : '极寒冰锥',
              vfxType: 'pierce',
              powerMultiplier: 0.6,
              hitCount: 2,
            },
        isTurtle
          ? {
              id: 'ice_shell',
              name: '玄冰护甲',
              vfxType: 'shield',
              powerMultiplier: 0,
              isSupport: true,
              selfShieldPct: 0.18,
              selfHealPct: 0.06,
            }
          : {
              id: 'abyss_wave',
              name: '深海怒涛',
              vfxType: 'pierce',
              powerMultiplier: 1.0,
              isAoe: true,
              mpDrain: 10,
            },
      ],
      heavySkill: makeHeavy({
        id: 'sea_heavy',
        name: isBosaixi
          ? '海神惊涛怒'
          : id === 'shenhai_mojing'
            ? '深海灭世雷暴'
            : id === 'tour_shuibinger'
              ? '冰雪飘零·封'
              : '天青迟钝神爪',
        vfxType: isBosaixi ? 'light' : 'pierce',
        powerMultiplier: 1.35,
        isAoe: true,
        isHeavy: true,
        cutIn: true,
        mpDrain: 10,
      }),
    };
  }

  // 5. Firebird / Plant / Snake / Huo Wu / Tang San
  if (
    id === 'chiyan_huofenghuang' ||
    id === 'guzhu' ||
    id === 'fengwei_she' ||
    id === 'tour_huowu' ||
    id === 'duel_tangsan'
  ) {
    const isFire = id === 'chiyan_huofenghuang' || id === 'tour_huowu';
    const isTs = id === 'duel_tangsan';
    return {
      basicName: isFire ? '炎羽轻拂' : '藤蔓鞭击',
      regularSkills: [
        isFire
          ? {
              id: 'phoenix_feather',
              name: id === 'tour_huowu' ? '抗拒火环' : '凤火焚羽',
              vfxType: 'fire',
              powerMultiplier: 1.05,
              isAoe: true,
              selfHealPct: id === 'chiyan_huofenghuang' ? 0.05 : 0,
              inflictStatus: { type: 'burn', pct: 0.045, turns: 2, chance: 0.7 },
            }
          : isTs
            ? {
                id: 'ts_bind',
                name: '蓝银缠绕',
                vfxType: 'vine',
                powerMultiplier: 1.08,
                inflictStatus: { type: 'poison', pct: 0.04, turns: 2, chance: 0.55 },
              }
            : {
                id: 'bamboo_pierce',
                name: '千钧竹刺',
                vfxType: 'pierce',
                powerMultiplier: 0.62,
                hitCount: 2,
              },
        {
          id: 'wind_dart',
          name: isFire ? '炽焰连珠' : '疾影飞刺',
          vfxType: isFire ? 'fire' : 'pierce',
          powerMultiplier: 0.58,
          hitCount: 2,
        },
      ],
      heavySkill: makeHeavy({
        id: 'plant_fire_heavy',
        name: id === 'tour_huowu' ? '抗拒火环·爆' : '炽焰焚天羽',
        vfxType: isFire ? 'fire' : 'vine',
        powerMultiplier: 1.35,
        isAoe: true,
        isHeavy: true,
        cutIn: true,
        inflictStatus: isFire ? { type: 'burn', pct: 0.055, turns: 2, chance: 0.8 } : undefined,
      }),
    };
  }

  // 6. Charm / Fox / Human / Default
  if (id === 'duel_huliena' || id === 'tour_championship') {
    return {
      basicName: '狐影轻刺',
      regularSkills: [
        {
          id: 'fox_charm',
          name: '妖狐魅惑',
          vfxType: 'shadow',
          powerMultiplier: 1.12,
          mpDrain: 12,
        },
        {
          id: 'fox_fire',
          name: '狐火连弹',
          vfxType: 'fire',
          powerMultiplier: 0.62,
          hitCount: 2,
          inflictStatus: { type: 'burn', pct: 0.04, turns: 2, chance: 0.5 },
        },
      ],
      heavySkill: makeHeavy({
        id: 'huliena_heavy',
        name: '狐魅噬魂诀',
        vfxType: 'shadow',
        powerMultiplier: 1.36,
        isAoe: true,
        isHeavy: true,
        cutIn: true,
        mpDrain: 14,
      }),
    };
  }

  if (id === 'tour_huyanli') {
    return {
      basicName: '重象踏击',
      regularSkills: [
        {
          id: 'elephant_charge',
          name: '钻石猛犸冲撞',
          vfxType: 'hammer',
          powerMultiplier: 1.14,
          selfShieldPct: 0.1,
        },
        {
          id: 'elephant_shell',
          name: '重甲壁垒',
          vfxType: 'shield',
          powerMultiplier: 0,
          isSupport: true,
          selfShieldPct: 0.18,
        },
      ],
      heavySkill: makeHeavy({
        id: 'elephant_heavy',
        name: '蛮象崩山印',
        vfxType: 'hammer',
        powerMultiplier: 1.34,
        isAoe: true,
        isHeavy: true,
        cutIn: true,
      }),
    };
  }

  return {
    basicName: enemy.def.isHuman ? '魂力直击' : '狂野冲撞',
    regularSkills: [
      {
        id: 'default_burst',
        name: enemy.def.isHuman ? '凝魂斩' : '灵兽突袭',
        vfxType: enemy.def.isHuman ? 'slash' : 'pierce',
        powerMultiplier: 1.12,
      },
      {
        id: 'default_combo',
        name: enemy.def.isHuman ? '双连击' : '撕咬连击',
        vfxType: 'slash',
        powerMultiplier: 0.6,
        hitCount: 2,
      },
    ],
    heavySkill: makeHeavy({
      id: 'default_heavy',
      name: enemy.def.isHuman ? '终极魂技蓄力' : '狂暴兽王重击',
      vfxType: 'fire',
      powerMultiplier: 1.34,
      isHeavy: true,
      cutIn: Boolean(enemy.def.isBoss || enemy.def.isHuman),
    }),
  };
}

export function chooseEnemySkill(
  enemy: BattleBeastInstance,
  useHeavy: boolean
): EnemySkillDef | null {
  const kit = getEnemySkillKit(enemy);
  if (useHeavy) return kit.heavySkill;

  // Smartly favor support shield/heal skill when injured and unshielded
  const supportSkill = kit.regularSkills.find((s) => s.isSupport);
  if (supportSkill && enemy.hp < enemy.maxHp * 0.75 && (enemy.shield ?? 0) <= 0 && Math.random() < 0.55) {
    return supportSkill;
  }

  // 70% chance to cast a regular named skill so enemies feel lively and varied
  if (kit.regularSkills.length > 0 && Math.random() < 0.7) {
    const pickable = kit.regularSkills.filter(
      (s) => !s.isSupport || (enemy.shield ?? 0) <= 0
    );
    const pool = pickable.length > 0 ? pickable : kit.regularSkills;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  return null;
}
