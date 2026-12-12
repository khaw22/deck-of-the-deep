// enemies.js — the things that live down here, and what they intend to do.
// intent kinds: 'attack' | 'guard' | 'surge' | 'drain' | 'hex'. The intent is
// always shown before it lands, so every hit can be planned around.
export const ENEMIES = {
  lantern_eel: {
    name: 'Lantern Eel', hull: 26, minDepth: 1, art: 'eel',
    blurb: 'Its lure burns brighter before it bites.',
    pattern: [
      { kind: 'attack', amount: 6 },
      { kind: 'attack', amount: 8 },
      { kind: 'surge', amount: 1 },
    ],
  },
  rust_crab: {
    name: 'Rust Crab', hull: 34, minDepth: 1, art: 'crab',
    blurb: 'A walking scrapyard with opinions.',
    pattern: [
      { kind: 'guard', amount: 8 },
      { kind: 'attack', amount: 7 },
      { kind: 'attack', amount: 9 },
    ],
  },
  vent_shrimp: {
    name: 'Vent Shrimp', hull: 20, minDepth: 1, art: 'shrimp',
    blurb: 'Small, quick, and always near your air hose.',
    pattern: [
      { kind: 'drain', amount: 6 },
      { kind: 'attack', amount: 5 },
      { kind: 'attack', amount: 5 },
    ],
  },
  glass_squid: {
    name: 'Glass Squid', hull: 30, minDepth: 2, art: 'squid',
    blurb: 'You can see its intentions. Literally.',
    pattern: [
      { kind: 'hex', amount: 1 },
      { kind: 'attack', amount: 8 },
      { kind: 'guard', amount: 6 },
    ],
  },
  brine_jelly: {
    name: 'Brine Jelly', hull: 38, minDepth: 2, art: 'jelly',
    blurb: 'It drifts. It stings. It drifts again.',
    pattern: [
      { kind: 'attack', amount: 8 },
      { kind: 'hex', amount: 2 },
      { kind: 'attack', amount: 9 },
    ],
  },
  anchor_golem: {
    name: 'Anchor Golem', hull: 46, minDepth: 3, art: 'golem',
    blurb: 'A lost anchor that learned to walk.',
    pattern: [
      { kind: 'guard', amount: 10 },
      { kind: 'attack', amount: 10 },
      { kind: 'attack', amount: 12 },
    ],
  },
  siren_ray: {
    name: 'Siren Ray', hull: 36, minDepth: 3, art: 'ray',
    blurb: 'Its song makes the water feel thinner.',
    pattern: [
      { kind: 'drain', amount: 9 },
      { kind: 'attack', amount: 9 },
      { kind: 'surge', amount: 2 },
    ],
  },
  drowned_diver: {
    name: 'Drowned Diver', hull: 44, minDepth: 4, art: 'diver',
    blurb: 'It still wears a dive kit. Yours, maybe.',
    pattern: [
      { kind: 'attack', amount: 9 },
      { kind: 'hex', amount: 2 },
      { kind: 'attack', amount: 11 },
      { kind: 'guard', amount: 8 },
    ],
  },
  leviathan_pup: {
    name: 'Leviathan Pup', hull: 56, minDepth: 2, art: 'pup', elite: true,
    blurb: 'A baby. Its parents are a weather event.',
    pattern: [
      { kind: 'attack', amount: 10 },
      { kind: 'surge', amount: 2 },
      { kind: 'attack', amount: 13 },
      { kind: 'guard', amount: 8 },
    ],
  },
  hollow_whale: {
    name: 'The Hollow Whale', hull: 98, minDepth: 5, art: 'whale', boss: true,
    blurb: 'It swallowed a cathedral of ships. It is still hungry.',
    pattern: [
      { kind: 'attack', amount: 12 },
      { kind: 'drain', amount: 10 },
      { kind: 'attack', amount: 15 },
      { kind: 'surge', amount: 2 },
      { kind: 'attack', amount: 18 },
    ],
  },
};

export function enemyDef(id) {
  return ENEMIES[id];
}

export function encounterForDepth(rng, depth, elite) {
  if (depth >= 5) return ['hollow_whale'];
  if (elite) return ['leviathan_pup'];
  const pool = Object.keys(ENEMIES).filter(
    (id) => !ENEMIES[id].elite && !ENEMIES[id].boss && ENEMIES[id].minDepth <= depth,
  );
  const count = depth <= 1 ? rng.int(1, 2) : rng.int(2, 3);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  return group;
}

export function intentLabel(intent) {
  switch (intent.kind) {
    case 'attack': return 'Attack ' + intent.amount;
    case 'guard': return 'Guard +' + intent.amount;
    case 'surge': return 'Surge +' + intent.amount;
    case 'drain': return 'Drain ' + intent.amount + ' O2';
    case 'hex': return 'Hex ' + intent.amount;
    default: return intent.kind;
  }
}
