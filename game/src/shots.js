// shots.js — deterministic scenes for the entry screenshots. Each scene is a
// genuine game state built with the real engine, frozen for the camera.
import { newRun, chooseNode } from './run.js';
import { makeCombatState } from './combat.js';
import { reachableNodes } from './map.js';

function coverScene() {
  const run = newRun('abyss-4213');
  run.depth = 3;
  run.hull = 52;
  run.oxygen = 64;
  run.salvage = 86;
  run.deck = [
    'harpoon_jab_plus', 'pressure_lance', 'riptide_slash', 'brace_hull_plus',
    'ballast_shift', 'sonar_pulse', 'siphon_strike', 'harpoon_jab',
    'brace_hull', 'deep_breath', 'keel_strike', 'salvage_net',
    'evasive_roll', 'oxygen_siphon',
  ];
  run.relics = ['brass_regulator', 'copper_coil'];
  run.combat = makeCombatState(run, ['glass_squid', 'brine_jelly']);
  const c = run.combat;
  c.turn = 3;
  c.hull = 52;
  c.oxygen = 64;
  c.stamina = 2;
  c.plating = 7;
  c.hand = ['pressure_lance', 'riptide_slash', 'ballast_shift', 'deep_breath', 'siphon_strike'];
  c.drawPile = run.deck.slice(0, 6);
  c.discardPile = run.deck.slice(6, 9);
  c.enemies[0].hull = 18;
  c.enemies[0].barnacled = 2;
  c.enemies[0].intent = { kind: 'attack', amount: 10 };
  c.enemies[1].hull = 29;
  c.enemies[1].intent = { kind: 'hex', amount: 2 };
  run.screen = 'combat';
  return { run, selectedCard: 0, log: ['Turn 3: Riptide Slash applied 2 Barnacled to Glass Squid.', 'Oxygen 64 — the Brass Regulator holds drain to 2/turn.'] };
}

function mapScene() {
  const run = newRun('abyss-4213');
  run.hull = 58;
  run.oxygen = 71;
  run.salvage = 64;
  run.deck = run.deck.concat(['pressure_lance', 'ballast_shift', 'siphon_strike', 'salvage_net']);
  run.relics = ['brass_regulator'];
  let guard = 0;
  while (run.depth < 2 && guard++ < 6) {
    const options = reachableNodes(run.map, run.currentNodeId);
    const pick = options.find((id) => run.map.byId[id].kind === 'fight') || options[0];
    chooseNode(run, pick);
    if (run.screen === 'combat') {
      run.combat = null;
      run.fightsWon += 1;
      run.screen = 'map';
    }
  }
  run.screen = 'map';
  return { run, selectedCard: null, log: [] };
}

function draftScene() {
  const run = newRun('abyss-4213');
  run.depth = 2;
  run.hull = 61;
  run.oxygen = 58;
  run.salvage = 74;
  run.deck = run.deck.concat(['pressure_lance', 'riptide_slash', 'ballast_shift']);
  run.relics = ['pearl_compass'];
  run.draftOptions = ['anchor_drop', 'deep_adaptation', 'siphon_strike', 'depth_charge'];
  run.screen = 'draft';
  return { run, selectedCard: null, log: [] };
}

function bossScene() {
  const run = newRun('abyss-4213');
  run.depth = 5;
  run.hull = 44;
  run.oxygen = 47;
  run.salvage = 212;
  run.deck = [
    'harpoon_jab_plus', 'pressure_lance', 'anchor_drop', 'depth_charge',
    'brace_hull_plus', 'ballast_shift', 'sonar_pulse', 'siphon_strike',
    'kraken_bait', 'reinforced_keel', 'deep_breath', 'barnacle_breaker',
    'twin_torpedoes', 'evasive_roll', 'oxygen_siphon', 'current_rider',
  ];
  run.relics = ['brass_regulator', 'lead_boots', 'barnacle_scraper'];
  run.combat = makeCombatState(run, ['hollow_whale']);
  const c = run.combat;
  c.turn = 6;
  c.hull = 44;
  c.oxygen = 47;
  c.stamina = 3;
  c.plating = 10;
  c.pressure = 2;
  c.powers = ['keelPlating'];
  c.hand = ['depth_charge', 'barnacle_breaker', 'sonar_pulse', 'brace_hull_plus', 'siphon_strike'];
  c.drawPile = run.deck.slice(0, 7);
  c.discardPile = run.deck.slice(7, 11);
  c.enemies[0].hull = 71;
  c.enemies[0].barnacled = 3;
  c.enemies[0].intent = { kind: 'attack', amount: 17 };
  run.screen = 'combat';
  return { run, selectedCard: 0, log: ['Turn 6: the Hollow Whale is Barnacled — every hit lands half again as hard.', 'Oxygen 47. Finish it, or surface with nothing.'] };
}

export function buildShotScene(name) {
  switch (name) {
    case 'cover': return coverScene();
    case 'map': return mapScene();
    case 'draft': return draftScene();
    case 'boss': return bossScene();
    default: return coverScene();
  }
}
