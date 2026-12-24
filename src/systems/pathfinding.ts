import { isTileWalkable } from '../data/maps';
import { GameMapDef } from '../types';

export interface GridPoint {
  x: number;
  y: number;
}

/**
 * Fast BFS shortest path on the tile grid.
 * Stops before stepping onto blocked tiles (NPCs, solid props), or finds a path
 * to the nearest walkable neighbor if `goalIsInteractable` is true.
 */
export function findPath(
  map: GameMapDef,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
  blockedKeys: Set<string>,
  goalIsInteractable = false,
  allowWater = false
): GridPoint[] {
  if (goalX < 0 || goalY < 0 || goalX >= map.width || goalY >= map.height) {
    return [];
  }
  if (startX === goalX && startY === goalY) return [];

  const targetPassable =
    isTileWalkable(map.tiles[goalY][goalX], allowWater) &&
    !blockedKeys.has(`${goalX},${goalY}`);

  let goals: GridPoint[] = [];
  if (targetPassable && !goalIsInteractable) {
    goals = [{ x: goalX, y: goalY }];
  } else {
    // Pick nearest walkable adjacent tiles around an NPC / chest / herb
    const dirs = [
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ];
    for (const d of dirs) {
      const nx = goalX + d.dx;
      const ny = goalY + d.dy;
      if (
        nx >= 0 &&
        ny >= 0 &&
        nx < map.width &&
        ny < map.height &&
        isTileWalkable(map.tiles[ny][nx], allowWater) &&
        !blockedKeys.has(`${nx},${ny}`)
      ) {
        goals.push({ x: nx, y: ny });
      }
    }
    if (targetPassable) goals.push({ x: goalX, y: goalY });
  }

  if (goals.length === 0) return [];
  const goalSet = new Set(goals.map((g) => `${g.x},${g.y}`));
  if (goalSet.has(`${startX},${startY}`)) return [];

  const queue: GridPoint[] = [{ x: startX, y: startY }];
  const cameFrom = new Map<string, GridPoint | null>();
  cameFrom.set(`${startX},${startY}`, null);

  let found: GridPoint | null = null;
  let head = 0;
  const maxVisited = 2200;

  while (head < queue.length && cameFrom.size < maxVisited) {
    const cur = queue[head++];
    const curKey = `${cur.x},${cur.y}`;
    if (goalSet.has(curKey)) {
      found = cur;
      break;
    }

    const dirs = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ];
    for (const d of dirs) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) continue;
      const key = `${nx},${ny}`;
      if (cameFrom.has(key)) continue;
      if (!isTileWalkable(map.tiles[ny][nx], allowWater)) continue;
      if (blockedKeys.has(key)) continue;
      cameFrom.set(key, cur);
      queue.push({ x: nx, y: ny });
    }
  }

  if (!found) return [];
  const path: GridPoint[] = [];
  let cur: GridPoint | null = found;
  while (cur && !(cur.x === startX && cur.y === startY)) {
    path.push(cur);
    cur = cameFrom.get(`${cur.x},${cur.y}`) ?? null;
  }
  path.reverse();
  return path;
}
