// map.js — the branching chart of rooms, five depths down to the Hollow Whale.
import { MAP_DEPTHS, MAP_COLUMNS } from './config.js';

export const NODE_KINDS = {
  fight: { label: 'Fight', icon: 'X', blurb: 'Something is moving in the dark.' },
  elite: { label: 'Elite', icon: 'E', blurb: 'A big one. Big salvage, big teeth.' },
  cache: { label: 'Cache', icon: 'C', blurb: 'A sunken locker. Salvage gear inside.' },
  rest: { label: 'Air Pocket', icon: 'A', blurb: 'Trapped air. Repair or upgrade.' },
  boss: { label: 'The Hollow Whale', icon: 'W', blurb: 'The run ends here, one way or another.' },
};

export function generateMap(rng) {
  const rows = [];
  for (let d = 1; d <= MAP_DEPTHS; d++) {
    const row = [];
    if (d === MAP_DEPTHS) {
      row.push({ id: 'd5-boss', depth: 5, col: 1, kind: 'boss', next: [] });
      rows.push(row);
      continue;
    }
    const cols = d === 1 ? [1, 2] : [0, 1, 2, 3].slice(0, MAP_COLUMNS);
    for (const col of cols) {
      let kind = 'fight';
      const roll = rng.next();
      if (d >= 2 && roll < 0.16) kind = 'elite';
      else if (roll < 0.34) kind = 'cache';
      else if (roll < 0.5) kind = 'rest';
      row.push({ id: 'd' + d + 'c' + col, depth: d, col, kind, next: [] });
    }
    rows.push(row);
  }
  for (let d = 0; d < rows.length - 1; d++) {
    const here = rows[d];
    const below = rows[d + 1];
    for (const node of here) {
      const reachable = below.filter((b) => Math.abs(b.col - node.col) <= 1);
      const picks = reachable.length ? reachable : below;
      node.next = picks.map((b) => b.id);
    }
    for (const b of below) {
      if (!here.some((n) => n.next.includes(b.id))) {
        const nearest = here.slice().sort((a, c) => Math.abs(a.col - b.col) - Math.abs(c.col - b.col))[0];
        nearest.next.push(b.id);
      }
    }
  }
  const byId = {};
  for (const row of rows) for (const n of row) byId[n.id] = n;
  return { rows, byId };
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const node = map.byId[currentId];
  return node ? node.next.slice() : [];
}
