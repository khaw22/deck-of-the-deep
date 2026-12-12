// run.js — one dive from first splash to the run-ending screen.
// Screens: 'title' | 'map' | 'combat' | 'draft' | 'relic' | 'rest' | 'end'.
import {
  STARTING_HULL, MAX_HULL, STARTING_OXYGEN, REST_REPAIR_FRACTION,
  DRAFT_CHOICES, SKIP_DRAFT_SALVAGE, SCORE_PER_DEPTH, SCORE_PER_HULL,
} from './config.js';
import { makeRng } from './random.js';
import { STARTER_DECK, draftChoices, upgradedId } from './cards.js';
import { encounterForDepth } from './enemies.js';
import { relicChoices } from './relics.js';
import { generateMap, reachableNodes } from './map.js';
import { makeCombatState } from './combat.js';

export function newRun(seedText) {
  const rng = makeRng(seedText);
  return {
    seed: seedText,
    rng,
    screen: 'map',
    hull: STARTING_HULL,
    maxHull: MAX_HULL,
    oxygen: STARTING_OXYGEN,
    deck: STARTER_DECK.slice(),
    relics: [],
    salvage: 0,
    depth: 0,
    map: generateMap(rng),
    currentNodeId: null,
    visited: [],
    combat: null,
    draftOptions: [],
    relicOptions: [],
    fightsWon: 0,
    result: null,
  };
}

export function runScore(run) {
  return run.depth * SCORE_PER_DEPTH + run.salvage + Math.max(0, run.hull) * SCORE_PER_HULL + run.fightsWon * 25;
}

export function chooseNode(run, nodeId) {
  const allowed = reachableNodes(run.map, run.currentNodeId);
  if (!allowed.includes(nodeId)) return false;
  const node = run.map.byId[nodeId];
  run.currentNodeId = nodeId;
  run.visited.push(nodeId);
  run.depth = node.depth;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    run.combat = makeCombatState(run, encounterForDepth(run.rng, node.depth, node.kind === 'elite'));
    run.screen = 'combat';
  } else if (node.kind === 'cache') {
    run.relicOptions = relicChoices(run.rng, run.relics, 3);
    run.screen = run.relicOptions.length ? 'relic' : 'map';
    if (!run.relicOptions.length) run.salvage += 20;
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  }
  return true;
}

export function finishCombat(run) {
  const c = run.combat;
  run.hull = c.hull;
  run.oxygen = Math.max(run.oxygen - 10, Math.min(100, c.oxygen + 20));
  run.salvage += c.salvageGained;
  run.combat = null;
  if (!c.won) {
    run.result = { outcome: 'lost', reason: 'Your hull gave out at depth ' + run.depth + '.' };
    run.screen = 'end';
    return;
  }
  run.fightsWon += 1;
  run.salvage += 10 + run.depth * 4;
  if (run.relics.includes('tide_charm')) run.hull = Math.min(run.maxHull, run.hull + 4);
  const node = run.map.byId[run.currentNodeId];
  if (node.kind === 'boss') {
    run.result = { outcome: 'won', reason: 'The Hollow Whale goes silent. You surface a legend.' };
    run.screen = 'end';
    return;
  }
  if (node.kind === 'elite') {
    run.relicOptions = relicChoices(run.rng, run.relics, 3);
    run.screen = run.relicOptions.length ? 'relic' : 'draft';
    if (!run.relicOptions.length) openDraft(run);
    return;
  }
  openDraft(run);
}

export function openDraft(run) {
  const count = DRAFT_CHOICES + (run.relics.includes('pearl_compass') ? 1 : 0);
  run.draftOptions = draftChoices(run.rng, count, run.depth);
  run.screen = 'draft';
}

export function takeDraftCard(run, cardId) {
  if (cardId) run.deck.push(cardId);
  else run.salvage += SKIP_DRAFT_SALVAGE;
  run.draftOptions = [];
  run.screen = 'map';
}

export function takeRelic(run, relicId) {
  if (relicId) run.relics.push(relicId);
  run.relicOptions = [];
  const node = run.map.byId[run.currentNodeId];
  if (node && node.kind === 'elite') openDraft(run);
  else run.screen = 'map';
}

export function restRepair(run) {
  run.hull = Math.min(run.maxHull, run.hull + Math.round(run.maxHull * REST_REPAIR_FRACTION));
  run.oxygen = 100;
  run.screen = 'map';
}

export function restUpgrade(run, deckIndex) {
  const id = run.deck[deckIndex];
  if (id) run.deck[deckIndex] = upgradedId(id);
  run.oxygen = 100;
  run.screen = 'map';
}

export function surfaceNow(run) {
  run.result = {
    outcome: 'surfaced',
    reason: 'You kicked for the light at depth ' + run.depth + ' and banked your salvage.',
  };
  run.screen = 'end';
}
