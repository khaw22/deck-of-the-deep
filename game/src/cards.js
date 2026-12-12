// cards.js — the dive kit: every card a diver can draft, with its air cost.
// kind: 'attack' | 'skill' | 'power'. oxygen: negative spends air, positive restores it.
// target: 'enemy' | 'all' | 'self' | 'none'. fx is read by combat.js.
export const CARDS = {
  harpoon_jab: {
    name: 'Harpoon Jab', kind: 'attack', cost: 1, oxygen: -2, target: 'enemy', rarity: 'starter',
    text: 'Deal 7 damage.', fx: { damage: 7 }, art: 'harpoon',
  },
  harpoon_jab_plus: {
    name: 'Harpoon Jab+', kind: 'attack', cost: 1, oxygen: -2, target: 'enemy', rarity: 'starter',
    text: 'Deal 10 damage.', fx: { damage: 10 }, art: 'harpoon',
  },
  brace_hull: {
    name: 'Brace Hull', kind: 'skill', cost: 1, oxygen: -1, target: 'self', rarity: 'starter',
    text: 'Gain 7 Plating.', fx: { plating: 7 }, art: 'hull',
  },
  brace_hull_plus: {
    name: 'Brace Hull+', kind: 'skill', cost: 1, oxygen: -1, target: 'self', rarity: 'starter',
    text: 'Gain 10 Plating.', fx: { plating: 10 }, art: 'hull',
  },
  deep_breath: {
    name: 'Deep Breath', kind: 'skill', cost: 0, oxygen: 8, target: 'self', rarity: 'starter',
    text: 'Restore 8 Oxygen. Draw 1 card.', fx: { draw: 1 }, art: 'breath',
  },
  pressure_lance: {
    name: 'Pressure Lance', kind: 'attack', cost: 2, oxygen: -4, target: 'enemy', rarity: 'common',
    text: 'Deal 15 damage.', fx: { damage: 15 }, art: 'lance',
  },
  riptide_slash: {
    name: 'Riptide Slash', kind: 'attack', cost: 1, oxygen: -3, target: 'enemy', rarity: 'common',
    text: 'Deal 6 damage. Apply 2 Barnacled.', fx: { damage: 6, barnacled: 2 }, art: 'riptide',
  },
  twin_torpedoes: {
    name: 'Twin Torpedoes', kind: 'attack', cost: 2, oxygen: -5, target: 'enemy', rarity: 'common',
    text: 'Deal 6 damage twice.', fx: { damage: 6, hits: 2 }, art: 'torpedo',
  },
  anchor_drop: {
    name: 'Anchor Drop', kind: 'attack', cost: 2, oxygen: -6, target: 'all', rarity: 'uncommon',
    text: 'Deal 11 damage to ALL enemies.', fx: { damage: 11 }, art: 'anchor',
  },
  depth_charge: {
    name: 'Depth Charge', kind: 'attack', cost: 3, oxygen: -8, target: 'all', rarity: 'rare',
    text: 'Deal 20 damage to ALL enemies. Gain 8 Plating.', fx: { damage: 20, plating: 8 }, art: 'charge',
  },
  keel_strike: {
    name: 'Keel Strike', kind: 'attack', cost: 1, oxygen: -2, target: 'enemy', rarity: 'common',
    text: 'Deal 5 damage. Gain 4 Plating.', fx: { damage: 5, plating: 4 }, art: 'keel',
  },
  barnacle_breaker: {
    name: 'Barnacle Breaker', kind: 'attack', cost: 1, oxygen: -3, target: 'enemy', rarity: 'uncommon',
    text: 'Deal 9 damage. +6 if the target is Barnacled.', fx: { damage: 9, bonusVsBarnacled: 6 }, art: 'breaker',
  },
  siphon_strike: {
    name: 'Siphon Strike', kind: 'attack', cost: 1, oxygen: 4, target: 'enemy', rarity: 'uncommon',
    text: 'Deal 6 damage. Restore 4 Oxygen.', fx: { damage: 6 }, art: 'siphon',
  },
  ballast_shift: {
    name: 'Ballast Shift', kind: 'skill', cost: 1, oxygen: -2, target: 'self', rarity: 'common',
    text: 'Gain 9 Plating. Draw 1 card.', fx: { plating: 9, draw: 1 }, art: 'ballast',
  },
  evasive_roll: {
    name: 'Evasive Roll', kind: 'skill', cost: 1, oxygen: -4, target: 'self', rarity: 'common',
    text: 'Gain 6 Plating. Apply 1 Current to ALL enemies.', fx: { plating: 6, currentAll: 1 }, art: 'roll',
  },
  sonar_pulse: {
    name: 'Sonar Pulse', kind: 'skill', cost: 0, oxygen: -3, target: 'all', rarity: 'uncommon',
    text: 'Apply 2 Barnacled to ALL enemies. Draw 1 card.', fx: { barnacledAll: 2, draw: 1 }, art: 'sonar',
  },
  oxygen_siphon: {
    name: 'Oxygen Siphon', kind: 'skill', cost: 1, oxygen: 12, target: 'self', rarity: 'common',
    text: 'Restore 12 Oxygen.', fx: {}, art: 'siphon',
  },
  emergency_ascent: {
    name: 'Emergency Ascent', kind: 'skill', cost: 0, oxygen: 6, target: 'self', rarity: 'rare',
    text: 'Restore 6 Oxygen. Gain 2 Stamina. Exhaust.', fx: { stamina: 2, exhaust: true }, art: 'ascent',
  },
  current_rider: {
    name: 'Current Rider', kind: 'skill', cost: 1, oxygen: -2, target: 'self', rarity: 'uncommon',
    text: 'Draw 2 cards. Gain 1 Stamina.', fx: { draw: 2, stamina: 1 }, art: 'current',
  },
  patch_kit: {
    name: 'Patch Kit', kind: 'skill', cost: 1, oxygen: -3, target: 'self', rarity: 'uncommon',
    text: 'Repair 6 Hull. Exhaust.', fx: { heal: 6, exhaust: true }, art: 'patch',
  },
  reinforced_keel: {
    name: 'Reinforced Keel', kind: 'power', cost: 1, oxygen: -3, target: 'self', rarity: 'uncommon',
    text: 'Power: gain 3 Plating at the start of each turn.', fx: { power: 'keelPlating' }, art: 'keel',
  },
  bioluminescent_lure: {
    name: 'Bioluminescent Lure', kind: 'power', cost: 1, oxygen: -2, target: 'self', rarity: 'uncommon',
    text: 'Power: enemies deal 2 less damage.', fx: { power: 'lureWeak' }, art: 'lure',
  },
  deep_adaptation: {
    name: 'Deep Adaptation', kind: 'power', cost: 2, oxygen: -4, target: 'self', rarity: 'rare',
    text: 'Power: Oxygen drain is halved. Draw 1 extra card each turn.', fx: { power: 'adaptation' }, art: 'adapt',
  },
  pressure_surge: {
    name: 'Pressure Surge', kind: 'power', cost: 1, oxygen: -4, target: 'self', rarity: 'common',
    text: 'Power: gain 2 Pressure (attacks deal +2).', fx: { power: 'pressureUp', pressure: 2 }, art: 'surge',
  },
  salvage_net: {
    name: 'Salvage Net', kind: 'skill', cost: 1, oxygen: -2, target: 'self', rarity: 'common',
    text: 'Gain 6 Plating. Gain 8 Salvage.', fx: { plating: 6, salvage: 8 }, art: 'net',
  },
  kraken_bait: {
    name: 'Kraken Bait', kind: 'attack', cost: 2, oxygen: -5, target: 'enemy', rarity: 'rare',
    text: 'Deal 12 damage. Apply 3 Current.', fx: { damage: 12, current: 3 }, art: 'bait',
  },
};

export const STARTER_DECK = [
  'harpoon_jab', 'harpoon_jab', 'harpoon_jab', 'harpoon_jab',
  'brace_hull', 'brace_hull', 'brace_hull', 'brace_hull',
  'deep_breath', 'deep_breath',
];

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function cardDef(id) {
  return CARDS[id];
}

export function upgradedId(id) {
  return CARDS[id + '_plus'] ? id + '_plus' : id;
}

export function draftChoices(rng, count, depth) {
  const weights = { common: 10, uncommon: 5, rare: 2 + depth };
  const pool = [];
  for (const id of DRAFT_POOL) {
    const w = weights[CARDS[id].rarity] || 1;
    for (let i = 0; i < w; i++) pool.push(id);
  }
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const id = rng.pick(pool);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
