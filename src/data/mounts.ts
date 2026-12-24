import { MountDef, PlayerState } from '../types';

export const MOUNTS: MountDef[] = [
  {
    id: 'mount_wind_wolf',
    name: '疾风魔狼',
    title: '青风掠影',
    rarity: '优秀',
    spriteId: 'beast_wolf',
    accentColor: '#38bdf8',
    moveSpeedBonus: 0.35,
    price: 120,
    unlockDesc: '击败疾风魔狼王 或 120 魂币驯服',
    bonusHp: 65,
    bonusAtk: 10,
    bonusDef: 6,
    bonusSpd: 14,
    bonusCrit: 0.02,
    description: '身法矫健的风属性魂兽，初入魂师界最可靠的代步伙伴。',
  },
  {
    id: 'mount_shadow_leopard',
    name: '幽冥影豹',
    title: '暗夜疾影',
    rarity: '稀有',
    spriteId: 'beast_cat',
    accentColor: '#a78bfa',
    moveSpeedBonus: 0.48,
    price: 280,
    unlockDesc: '击败幽冥影豹 或 280 魂币驯服',
    bonusHp: 110,
    bonusAtk: 22,
    bonusDef: 10,
    bonusSpd: 24,
    bonusCrit: 0.05,
    description: '踏影无声的敏攻魂兽，极大幅度提升移速与暴击直觉。',
  },
  {
    id: 'mount_flame_lion',
    name: '烈焰雄狮',
    title: '赤鬃战骑',
    rarity: '稀有',
    spriteId: 'beast_lion',
    accentColor: '#f97316',
    moveSpeedBonus: 0.52,
    price: 420,
    unlockDesc: '通关试炼塔第 5 层 或 420 魂币驯服',
    bonusHp: 180,
    bonusAtk: 30,
    bonusDef: 18,
    bonusSpd: 20,
    bonusCrit: 0.04,
    description: '浑身缠绕烈火的威猛狮王，骑乘时宛如烈日驰骋大陆。',
  },
  {
    id: 'mount_ghost_tiger',
    name: '千年鬼虎',
    title: '幽煞虎皇',
    rarity: '顶级',
    spriteId: 'beast_ghost_tiger',
    accentColor: '#c084fc',
    moveSpeedBonus: 0.6,
    price: 680,
    unlockDesc: '击败千年鬼虎 或 680 魂币驯服',
    bonusHp: 260,
    bonusAtk: 42,
    bonusDef: 24,
    bonusSpd: 30,
    bonusCrit: 0.06,
    description: '暗影与煞气并存的猎魂深林霸主，攻速双绝的顶级战骑。',
  },
  {
    id: 'mount_sea_orca',
    name: '邪魔虎鲸·踏浪',
    title: '破浪霸主',
    rarity: '顶级',
    spriteId: 'beast_orca',
    accentColor: '#22d3ee',
    moveSpeedBonus: 0.65,
    crossWater: true,
    price: 920,
    unlockDesc: '抵达海神岛 或 920 魂币驯服（可踏水通行！）',
    bonusHp: 380,
    bonusAtk: 50,
    bonusDef: 32,
    bonusSpd: 32,
    bonusCrit: 0.06,
    description: '深海凶猛虎鲸王化身，骑乘可无视河流湖泊踏浪直行！',
  },
  {
    id: 'mount_titan_ape',
    name: '泰坦巨猿·森林王',
    title: '大地至尊',
    rarity: '神话',
    spriteId: 'beast_titan',
    accentColor: '#eab308',
    moveSpeedBonus: 0.68,
    price: 1280,
    unlockDesc: '击败泰坦巨猿 或 1280 魂币驯服',
    bonusHp: 620,
    bonusAtk: 68,
    bonusDef: 52,
    bonusSpd: 26,
    bonusCrit: 0.06,
    description: '星斗大森林十万年王者坐骑，赋予主人泰山压顶般的恐怖体魄。',
  },
  {
    id: 'mount_crimson_phoenix',
    name: '十首烈阳火凤·凌空',
    title: '焚天翼驾',
    rarity: '神话',
    spriteId: 'beast_phoenix',
    accentColor: '#fb7185',
    moveSpeedBonus: 0.82,
    crossWater: true,
    flying: true,
    price: 1600,
    unlockDesc: '通关冰火龙王墓 或 1600 魂币驯服（凌空踏水！）',
    bonusHp: 560,
    bonusAtk: 88,
    bonusDef: 42,
    bonusSpd: 44,
    bonusCrit: 0.09,
    description: '展翼掠过苍穹与烈海的神话火凤，大幅跃升速度与爆发攻击。',
  },
  {
    id: 'mount_blue_dragon',
    name: '光明圣龙·神界御驾',
    title: '真龙巡天',
    rarity: '神话',
    spriteId: 'beast_dragon',
    accentColor: '#fde047',
    moveSpeedBonus: 0.95,
    crossWater: true,
    flying: true,
    price: 0,
    unlockDesc: '完成任意阵营终章（第3幕）或晋升百级神祇免费解锁',
    bonusHp: 780,
    bonusAtk: 108,
    bonusDef: 62,
    bonusSpd: 52,
    bonusCrit: 0.11,
    description: '神界至高真龙御驾，凌空踏水无往不利，威压横扫斗罗大陆！',
  },
];

export function getMountById(id: string | null | undefined): MountDef | undefined {
  if (!id) return undefined;
  return MOUNTS.find((m) => m.id === id);
}

export function getActiveMountDef(player: PlayerState): MountDef | undefined {
  if (!player.activeMountId) return undefined;
  if (!player.ownedMounts?.includes(player.activeMountId)) return undefined;
  return getMountById(player.activeMountId);
}

function isMountMilestoneReached(player: PlayerState, mountId: string): boolean {
  const defeated = player.defeatedSpecies ?? [];
  switch (mountId) {
    case 'mount_wind_wolf':
      return defeated.includes('jifeng_langwang');
    case 'mount_shadow_leopard':
      return defeated.includes('youmingyingbao');
    case 'mount_flame_lion':
      return (player.towerFloor ?? 0) >= 5;
    case 'mount_ghost_tiger':
      return defeated.includes('qiannian_guihu') || Boolean(player.story.bossDefeated);
    case 'mount_sea_orca':
      return Boolean(player.unlockedMaps?.includes('sea_god_island'));
    case 'mount_titan_ape':
      return defeated.includes('titian_juyuan') || Boolean(player.story.starDouBossDefeated);
    case 'mount_crimson_phoenix':
      return Boolean((player.raidClears?.['raid_ice_fire_dragon'] ?? 0) > 0);
    case 'mount_blue_dragon':
      return (
        Boolean(player.godRingUnlocked) ||
        Boolean(
          player.completedStoryChapters?.some(
            (id) => id === 'shrek_3' || id === 'spirit_3' || id === 'haotian_3'
          )
        )
      );
    default:
      return false;
  }
}

export function syncUnlockedMounts(player: PlayerState): string[] {
  if (!Array.isArray(player.ownedMounts)) {
    player.ownedMounts = [];
  }
  const newly: string[] = [];
  for (const m of MOUNTS) {
    if (!player.ownedMounts.includes(m.id) && isMountMilestoneReached(player, m.id)) {
      player.ownedMounts.push(m.id);
      newly.push(m.name);
      if (!player.activeMountId) {
        player.activeMountId = m.id;
      }
    }
  }
  return newly;
}

export function buyOrUnlockMount(
  player: PlayerState,
  mountId: string
): { ok: boolean; message: string } {
  const def = getMountById(mountId);
  if (!def) return { ok: false, message: '未找到该坐骑。' };
  if (!Array.isArray(player.ownedMounts)) player.ownedMounts = [];
  if (player.ownedMounts.includes(mountId)) {
    player.activeMountId = mountId;
    return { ok: true, message: `已切换坐骑为【${def.name}】！` };
  }
  if (def.price <= 0) {
    return { ok: false, message: `【${def.name}】需达成里程碑解锁：${def.unlockDesc}` };
  }
  if (player.coins < def.price) {
    return { ok: false, message: `魂币不足！驯服【${def.name}】需要 ${def.price} 魂币。` };
  }
  player.coins -= def.price;
  player.ownedMounts.push(mountId);
  player.activeMountId = mountId;
  return {
    ok: true,
    message: `🐎 驯服成功！获得坐骑【${def.name}】（移速 +${Math.round(def.moveSpeedBonus * 100)}%${def.crossWater ? ' · 可踏水' : ''}）！`,
  };
}
