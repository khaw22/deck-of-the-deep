// combat.js — the turn-based fight engine. Pure logic, no DOM: the same
// engine drives the browser game and the headless balance simulator.
import {
  STAMINA_PER_TURN, HAND_SIZE, BASE_OXYGEN_DRAIN, SUFFOCATION_DAMAGE, MAX_OXYGEN,
} from './config.js';
import { cardDef } from './cards.js';
import { enemyDef } from './enemies.js';

export function makeEnemyInstance(id, rng, depth) {
  const def = enemyDef(id);
  const scale = 1 + (depth - 1) * 0.08;
  return {
    id,
    name: def.name,
    art: def.art,
    boss: !!def.boss,
    elite: !!def.elite,
    maxHull: Math.round(def.hull * scale),
    hull: Math.round(def.hull * scale),
    plating: 0,
    pressure: 0,
    current: 0,
    barnacled: 0,
    patternIndex: rng.int(0, def.pattern.length - 1),
    intent: null,
  };
}

export function makeCombatState(run, enemyIds) {
  const rng = run.rng;
  const state = {
    depth: run.depth,
    turn: 0,
    stamina: 0,
    oxygen: Math.min(MAX_OXYGEN, run.oxygen + (run.relics.includes('spare_tank') ? 15 : 0)),
    hull: run.hull,
    maxHull: run.maxHull,
    plating: run.relics.includes('lead_boots') ? 6 : 0,
    pressure: 0,
    current: 0,
    barnacled: 0,
    drawPile: rng.shuffle(run.deck.slice()),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies: enemyIds.map((id) => makeEnemyInstance(id, rng, run.depth)),
    powers: [],
    salvageGained: 0,
    firstAttackUsed: false,
    over: false,
    won: false,
    log: [],
  };
  for (const e of state.enemies) rollIntent(state, e);
  startPlayerTurn(state, run);
  return state;
}

export function oxygenDrainFor(state, run) {
  let drain = BASE_OXYGEN_DRAIN + Math.floor((state.depth - 1) * 0.7);
  if (run.relics.includes('brass_regulator')) drain -= 2;
  if (state.powers.includes('adaptation')) drain = Math.ceil(drain / 2);
  return Math.max(1, drain);
}

export function rollIntent(state, enemy) {
  const def = enemyDef(enemy.id);
  enemy.intent = def.pattern[enemy.patternIndex % def.pattern.length];
  enemy.patternIndex += 1;
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) return;
      state.drawPile = state.discardPile;
      state.discardPile = [];
      // deterministic reshuffle without rng: reverse keeps sims reproducible
      state.drawPile.reverse();
    }
    state.hand.push(state.drawPile.pop());
  }
}

export function startPlayerTurn(state, run) {
  state.turn += 1;
  state.plating = 0;
  if (state.powers.includes('keelPlating')) state.plating += 3;
  state.stamina = STAMINA_PER_TURN;
  let draw = HAND_SIZE;
  if (state.turn === 1 && run.relics.includes('sonar_array')) draw += 1;
  if (state.powers.includes('adaptation')) draw += 1;
  drawCards(state, draw);
  state.log.push('Turn ' + state.turn + ': drew ' + draw + ' cards.');
}

export function canPlay(state, handIndex) {
  const id = state.hand[handIndex];
  if (!id || state.over) return false;
  return cardDef(id).cost <= state.stamina;
}

function dealDamageToEnemy(state, run, enemy, base, events) {
  let dmg = base + state.pressure;
  if (state.current > 0) dmg = Math.floor(dmg * 0.75);
  if (!state.firstAttackUsed && run.relics.includes('copper_coil')) {
    dmg += 4;
    state.firstAttackUsed = true;
  }
  if (enemy.barnacled > 0) {
    dmg = Math.floor(dmg * 1.5);
    if (run.relics.includes('barnacle_scraper')) dmg += 2;
  }
  const blocked = Math.min(enemy.plating, dmg);
  enemy.plating -= blocked;
  const dealt = dmg - blocked;
  enemy.hull -= dealt;
  events.push({ type: 'damage', target: enemy.name, amount: dealt, blocked });
  if (enemy.hull <= 0) events.push({ type: 'kill', target: enemy.name });
}

export function playCard(state, run, handIndex, targetIndex) {
  const events = [];
  if (!canPlay(state, handIndex)) return events;
  const id = state.hand[handIndex];
  const def = cardDef(id);
  state.hand.splice(handIndex, 1);
  state.stamina -= def.cost;
  state.oxygen = Math.max(0, Math.min(MAX_OXYGEN, state.oxygen + def.oxygen));
  const fx = def.fx || {};
  events.push({ type: 'play', card: def.name, oxygen: def.oxygen });

  if (fx.power) {
    state.powers.push(fx.power);
    if (fx.pressure) state.pressure += fx.pressure;
    events.push({ type: 'power', card: def.name });
  }
  if (fx.damage) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (def.target === 'all') {
        for (const e of state.enemies) if (e.hull > 0) dealDamageToEnemy(state, run, e, fx.damage, events);
      } else {
        const t = state.enemies[targetIndex];
        if (t && t.hull > 0) {
          let base = fx.damage;
          if (fx.bonusVsBarnacled && t.barnacled > 0) base += fx.bonusVsBarnacled;
          dealDamageToEnemy(state, run, t, base, events);
        }
      }
    }
  }
  const target = state.enemies[targetIndex];
  if (fx.barnacled && target) target.barnacled += fx.barnacled;
  if (fx.current && target) target.current += fx.current;
  if (fx.barnacledAll) for (const e of state.enemies) e.barnacled += fx.barnacledAll;
  if (fx.currentAll) for (const e of state.enemies) e.current += fx.currentAll;
  if (fx.plating) state.plating += fx.plating;
  if (fx.heal) state.hull = Math.min(state.maxHull, state.hull + fx.heal);
  if (fx.stamina) state.stamina += fx.stamina;
  if (fx.salvage) state.salvageGained += fx.salvage;
  if (fx.draw) drawCards(state, fx.draw);

  if (fx.exhaust || def.kind === 'power') state.exhaustPile.push(id);
  else state.discardPile.push(id);

  state.enemies = state.enemies.filter((e) => e.hull > 0 || e.boss === true && e.hull > 0);
  if (state.enemies.every((e) => e.hull <= 0) || state.enemies.length === 0) {
    state.over = true;
    state.won = true;
    events.push({ type: 'victory' });
  }
  return events;
}

export function endPlayerTurn(state, run) {
  const events = [];
  if (state.over) return events;
  state.discardPile.push(...state.hand);
  state.hand = [];

  for (const e of state.enemies) {
    if (e.hull <= 0) continue;
    const intent = e.intent;
    if (intent.kind === 'attack') {
      let dmg = intent.amount + e.pressure;
      if (e.current > 0) dmg = Math.floor(dmg * 0.75);
      if (state.powers.includes('lureWeak')) dmg = Math.max(0, dmg - 2);
      if (state.barnacled > 0) dmg = Math.floor(dmg * 1.5);
      const blocked = Math.min(state.plating, dmg);
      state.plating -= blocked;
      const dealt = dmg - blocked;
      state.hull -= dealt;
      events.push({ type: 'enemyAttack', source: e.name, amount: dealt, blocked });
    } else if (intent.kind === 'guard') {
      e.plating += intent.amount;
      events.push({ type: 'enemyGuard', source: e.name, amount: intent.amount });
    } else if (intent.kind === 'surge') {
      e.pressure += intent.amount;
      events.push({ type: 'enemySurge', source: e.name, amount: intent.amount });
    } else if (intent.kind === 'drain') {
      state.oxygen = Math.max(0, state.oxygen - intent.amount);
      events.push({ type: 'enemyDrain', source: e.name, amount: intent.amount });
    } else if (intent.kind === 'hex') {
      if (state.turn % 2 === 0) state.barnacled += intent.amount;
      else state.current += intent.amount;
      events.push({ type: 'enemyHex', source: e.name, amount: intent.amount });
    }
    rollIntent(state, e);
    if (e.current > 0) e.current -= 1;
    if (e.barnacled > 0) e.barnacled -= 1;
  }

  const drain = oxygenDrainFor(state, run);
  state.oxygen = Math.max(0, state.oxygen - drain);
  events.push({ type: 'oxygenDrain', amount: drain, left: state.oxygen });
  if (state.oxygen <= 0) {
    state.hull -= SUFFOCATION_DAMAGE;
    events.push({ type: 'suffocate', amount: SUFFOCATION_DAMAGE });
  }
  if (state.current > 0) state.current -= 1;
  if (state.barnacled > 0) state.barnacled -= 1;

  if (state.hull <= 0) {
    state.hull = 0;
    state.over = true;
    state.won = false;
    events.push({ type: 'defeat' });
    return events;
  }
  startPlayerTurn(state, run);
  return events;
}
