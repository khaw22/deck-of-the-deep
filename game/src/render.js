// render.js — draws every screen as DOM: HUD, combat, map, draft, run end.
// Cards and enemies are real elements so text stays crisp at any size.
import { GAME_TITLE, GAME_TAGLINE, MAX_OXYGEN } from './config.js';
import { cardDef } from './cards.js';
import { intentLabel } from './enemies.js';
import { relicDef } from './relics.js';
import { NODE_KINDS, reachableNodes } from './map.js';
import { runScore } from './run.js';
import { oxygenDrainFor } from './combat.js';

const ICON_PATHS = {
  harpoon: 'M50 8 L58 34 L50 28 L42 34 Z M47 30 L53 30 L53 92 L47 92 Z',
  hull: 'M14 30 L86 30 L76 74 L24 74 Z M30 30 L50 12 L70 30',
  breath: 'M30 70 a14 14 0 1 1 8-26 a18 18 0 1 1 22 14 a12 12 0 1 1 -6 22 Z',
  lance: 'M50 6 L60 44 L50 38 L40 44 Z M46 40 L54 40 L54 94 L46 94 Z',
  riptide: 'M10 40 Q30 20 50 40 T90 40 M10 62 Q30 42 50 62 T90 62',
  torpedo: 'M20 20 L34 20 L34 66 L20 66 Z M58 20 L72 20 L72 66 L58 66 Z M14 74 L40 74 M52 74 L78 74',
  anchor: 'M50 10 a8 8 0 1 1 0.1 0 M50 18 L50 78 M22 52 Q24 84 50 86 Q76 84 78 52 M22 52 L16 64 M22 52 L32 58 M78 52 L84 64 M78 52 L68 58',
  charge: 'M50 14 L58 30 L74 24 L68 42 L86 48 L70 60 L80 76 L62 72 L58 90 L46 76 L30 84 L32 66 L14 60 L28 48 L20 32 L38 34 Z',
  keel: 'M16 66 L84 66 L66 86 L34 86 Z M50 14 L50 66 M50 14 L72 44 L50 44',
  breaker: 'M30 20 L70 20 L70 44 L30 44 Z M42 44 L42 84 L58 84 L58 44',
  siphon: 'M36 12 L64 12 L64 30 L56 44 L56 88 L44 88 L44 44 L36 30 Z',
  ballast: 'M24 24 L76 24 L76 76 L24 76 Z M24 50 L76 50',
  roll: 'M50 14 a36 36 0 1 1 -25 61 M25 75 L24 54 L44 66',
  sonar: 'M50 50 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M50 50 m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M50 50 m-32 0 a32 32 0 1 0 64 0 a32 32 0 1 0 -64 0',
  ascent: 'M50 88 L50 26 M28 46 L50 22 L72 46 M28 66 L50 42 L72 66',
  current: 'M8 34 Q28 18 48 34 T88 34 M8 58 Q28 42 48 58 T88 58 M8 80 Q28 66 48 80 T88 80',
  patch: 'M28 28 L72 72 M72 28 L28 72 M50 16 L50 84 M16 50 L84 50',
  lure: 'M50 12 L50 34 M34 56 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0 M50 40 a5 5 0 1 0 0.1 0',
  adapt: 'M50 12 L78 30 L78 62 Q78 84 50 92 Q22 84 22 62 L22 30 Z M50 34 L50 70 M36 52 L64 52',
  surge: 'M54 8 L26 54 L46 54 L40 92 L74 42 L52 42 Z',
  net: 'M20 20 L80 20 L70 80 L30 80 Z M20 40 L76 40 M23 60 L73 60 M38 20 L36 80 M56 20 L58 80',
  bait: 'M30 30 Q50 14 70 30 Q86 50 70 70 Q50 86 30 70 Q14 50 30 30 M42 44 a4 4 0 1 0 0.1 0 M62 44 a4 4 0 1 0 0.1 0',
  regulator: 'M50 14 a36 36 0 1 0 0.1 0 M50 50 L50 30 M50 50 L64 60',
  tank: 'M38 16 L62 16 L62 88 L38 88 Z M44 16 L44 8 L56 8 L56 16',
  boots: 'M30 14 L46 14 L46 62 L66 74 L66 86 L30 86 Z',
  coil: 'M28 20 Q50 8 72 20 Q88 34 72 48 Q56 62 72 76 M28 34 Q50 22 72 34',
  compass: 'M50 10 a40 40 0 1 0 0.1 0 M50 26 L58 50 L50 74 L42 50 Z M26 50 L50 42 L74 50 L50 58 Z',
  scraper: 'M22 70 L78 22 L86 30 L32 80 Z M22 70 L14 86 L30 80',
  charm: 'M50 14 Q66 30 58 48 Q50 62 42 48 Q34 30 50 14 M50 62 L50 84 M38 76 L62 76',
};

export function iconSvg(key, cls) {
  const d = ICON_PATHS[key] || ICON_PATHS.sonar;
  return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
}

const CREATURES = {
  eel: '<path d="M8 62 Q34 30 58 52 Q82 72 96 44" stroke-width="9"/><circle cx="90" cy="42" r="4" fill="currentColor"/><circle cx="70" cy="30" r="6"/><path d="M70 36 L74 46"/>',
  crab: '<ellipse cx="50" cy="58" rx="26" ry="16"/><path d="M28 48 L12 34 M72 48 L88 34"/><circle cx="12" cy="32" r="7"/><circle cx="88" cy="32" r="7"/><path d="M30 72 L20 84 M46 74 L42 86 M58 74 L62 86 M72 72 L82 84"/><circle cx="42" cy="52" r="3" fill="currentColor"/><circle cx="58" cy="52" r="3" fill="currentColor"/>',
  shrimp: '<path d="M24 70 Q20 40 48 32 Q76 24 84 44 Q88 60 74 66"/><path d="M30 66 L18 80 M44 68 L36 82 M60 66 L56 80"/><path d="M80 40 L94 30 M82 48 L96 46"/><circle cx="78" cy="52" r="3" fill="currentColor"/>',
  squid: '<path d="M32 44 Q32 16 50 14 Q68 16 68 44 L64 56 L36 56 Z"/><path d="M38 56 Q36 74 30 84 M46 56 Q46 76 42 88 M54 56 Q54 76 58 88 M62 56 Q64 74 70 84"/><circle cx="43" cy="40" r="3" fill="currentColor"/><circle cx="57" cy="40" r="3" fill="currentColor"/>',
  jelly: '<path d="M26 46 Q26 18 50 16 Q74 18 74 46 Q62 38 50 46 Q38 38 26 46 Z"/><path d="M34 48 Q30 66 36 84 M46 48 Q44 68 48 86 M56 48 Q58 68 54 86 M66 48 Q70 66 64 84"/>',
  golem: '<path d="M50 14 a8 8 0 1 1 0.1 0 M50 22 L50 70 M28 46 Q30 76 50 78 Q70 76 72 46 M28 46 L22 58 M72 46 L78 58"/><circle cx="42" cy="38" r="3" fill="currentColor"/><circle cx="58" cy="38" r="3" fill="currentColor"/>',
  ray: '<path d="M8 52 Q32 26 50 30 Q68 26 92 52 Q68 66 50 62 Q32 66 8 52 Z"/><path d="M50 62 Q48 76 56 88"/><circle cx="42" cy="46" r="3" fill="currentColor"/><circle cx="58" cy="46" r="3" fill="currentColor"/>',
  diver: '<circle cx="50" cy="26" r="12"/><path d="M50 38 L50 64 M50 46 L30 58 M50 46 L70 58 M50 64 L36 86 M50 64 L64 86"/><rect x="62" y="34" width="10" height="26" rx="4"/>',
  pup: '<path d="M14 56 Q30 34 56 36 Q80 38 88 52 Q80 68 56 70 Q30 72 14 56 Z"/><path d="M86 52 L98 40 L98 64 Z"/><path d="M40 70 L34 84 L52 76"/><circle cx="30" cy="50" r="3" fill="currentColor"/><path d="M16 60 Q28 66 40 62"/>',
  whale: '<path d="M4 54 Q20 24 52 24 Q84 26 92 46 Q96 60 84 68 Q58 82 32 72 Q12 66 4 54 Z"/><path d="M90 48 L100 32 L100 66 Z"/><circle cx="24" cy="46" r="4" fill="currentColor"/><path d="M34 34 Q30 50 34 66 M46 30 Q42 50 46 70 M58 30 Q54 50 58 70 M70 34 Q66 50 70 66"/><path d="M12 62 Q30 72 52 68"/><path d="M44 24 Q48 14 56 10 M58 24 Q64 16 72 14"/>',
};

export function creatureSvg(art) {
  const body = CREATURES[art] || CREATURES.eel;
  return '<svg class="creature" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
}

export function diverSvg() {
  return '<svg class="creature diver-art" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="46" cy="24" r="13"/><path d="M38 20 a8 8 0 0 1 16 0"/><path d="M46 37 L46 62 M46 44 L28 54 M46 44 L62 50 M46 62 L34 84 M46 62 L58 82"/>' +
    '<rect x="58" y="30" width="11" height="30" rx="5"/><path d="M28 54 L16 66 M34 84 L24 92 M58 82 L66 92"/><circle cx="46" cy="24" r="3" fill="currentColor"/></svg>';
}

function statusChips(unit) {
  const chips = [];
  if (unit.plating > 0) chips.push('<span class="chip chip-plating">Plating ' + unit.plating + '</span>');
  if (unit.pressure > 0) chips.push('<span class="chip chip-pressure">Pressure +' + unit.pressure + '</span>');
  if (unit.current > 0) chips.push('<span class="chip chip-current">Current ' + unit.current + '</span>');
  if (unit.barnacled > 0) chips.push('<span class="chip chip-barnacled">Barnacled ' + unit.barnacled + '</span>');
  return chips.join('');
}

function intentChip(intent) {
  const icons = { attack: 'ATK', guard: 'GRD', surge: 'SRG', drain: 'O2-', hex: 'HEX' };
  return '<span class="intent intent-' + intent.kind + '"><b>' + icons[intent.kind] + '</b> ' + intentLabel(intent) + '</span>';
}

export function cardHtml(cardId, opts) {
  const def = cardDef(cardId);
  const o = opts || {};
  const o2 = def.oxygen > 0 ? '+' + def.oxygen + ' O2' : def.oxygen + ' O2';
  const classes = ['card', 'card-' + def.kind, 'rarity-' + def.rarity];
  if (o.selected) classes.push('card-selected');
  if (o.disabled) classes.push('card-disabled');
  if (o.big) classes.push('card-big');
  return '<button type="button" class="' + classes.join(' ') + '" data-card-index="' + (o.index ?? '') + '" data-card-id="' + cardId + '">' +
    '<span class="card-top"><span class="card-cost" title="Stamina cost">' + def.cost + '</span>' +
    '<span class="card-name">' + def.name + '</span>' +
    '<span class="card-o2 ' + (def.oxygen >= 0 ? 'o2-gain' : 'o2-spend') + '">' + o2 + '</span></span>' +
    '<span class="card-art">' + iconSvg(def.art) + '</span>' +
    '<span class="card-kind">' + def.kind.toUpperCase() + ' · ' + def.rarity + '</span>' +
    '<span class="card-text">' + def.text + '</span>' +
    (o.hotkey ? '<span class="card-hotkey">' + o.hotkey + '</span>' : '') +
    '</button>';
}

function hudHtml(run, combat) {
  const hull = combat ? combat.hull : run.hull;
  const maxHull = combat ? combat.maxHull : run.maxHull;
  const oxygen = combat ? combat.oxygen : run.oxygen;
  const stamina = combat ? combat.stamina : 3;
  const drain = combat ? oxygenDrainFor(combat, run) : 0;
  let pips = '';
  for (let i = 0; i < 3; i++) pips += '<span class="pip' + (i < stamina ? ' pip-on' : '') + '"></span>';
  if (combat && stamina > 3) pips += '<span class="pip-bonus">+' + (stamina - 3) + '</span>';
  const relics = run.relics.map((id) => '<span class="relic-chip" title="' + relicDef(id).text + '">' + iconSvg(relicDef(id).art, 'icon-sm') + relicDef(id).name + '</span>').join('');
  return '<header class="hud">' +
    '<div class="hud-brand"><span class="hud-title">' + GAME_TITLE + '</span><span class="hud-seed">seed ' + run.seed + '</span></div>' +
    '<div class="hud-stat"><label>Hull</label><b>' + hull + ' / ' + maxHull + '</b><span class="bar bar-hull"><i style="width:' + Math.max(0, hull / maxHull * 100) + '%"></i></span></div>' +
    '<div class="hud-stat"><label>Oxygen' + (combat ? ' (-' + drain + '/turn)' : '') + '</label><b>' + oxygen + ' / ' + MAX_OXYGEN + '</b><span class="bar bar-o2"><i style="width:' + oxygen + '%"></i></span></div>' +
    '<div class="hud-stat"><label>Stamina</label><span class="pips">' + pips + '</span></div>' +
    '<div class="hud-stat"><label>Depth</label><b>' + (run.depth || '-') + ' / 5</b></div>' +
    '<div class="hud-stat"><label>Salvage</label><b>' + run.salvage + '</b></div>' +
    '<div class="hud-stat"><label>Deck</label><b>' + run.deck.length + ' cards</b></div>' +
    '<div class="hud-relics">' + relics + '</div>' +
    '</header>';
}

function enemyHtml(enemy, index, targetable) {
  const pct = Math.max(0, enemy.hull / enemy.maxHull * 100);
  return '<div class="enemy' + (enemy.boss ? ' enemy-boss' : '') + (targetable ? ' enemy-targetable' : '') + '" data-enemy-index="' + index + '">' +
    intentChip(enemy.intent) +
    '<div class="enemy-art">' + creatureSvg(enemy.art) + '</div>' +
    '<div class="enemy-name">' + enemy.name + (enemy.elite ? ' <em>ELITE</em>' : '') + (enemy.boss ? ' <em>BOSS</em>' : '') + '</div>' +
    '<div class="bar bar-enemy"><i style="width:' + pct + '%"></i></div>' +
    '<div class="enemy-hull">Hull ' + Math.max(0, enemy.hull) + ' / ' + enemy.maxHull + '</div>' +
    '<div class="chips">' + statusChips(enemy) + '</div>' +
    '</div>';
}

function combatHtml(run, ui) {
  const c = run.combat;
  const selectedDef = ui.selectedCard != null ? cardDef(c.hand[ui.selectedCard]) : null;
  const targetable = selectedDef && selectedDef.target === 'enemy';
  const enemies = c.enemies.map((e, i) => enemyHtml(e, i, targetable)).join('');
  const hand = c.hand.map((id, i) => cardHtml(id, {
    index: i,
    selected: ui.selectedCard === i,
    disabled: cardDef(id).cost > c.stamina,
    hotkey: String(i + 1),
  })).join('');
  const powerNames = { keelPlating: 'Reinforced Keel', lureWeak: 'Bioluminescent Lure', adaptation: 'Deep Adaptation', pressureUp: 'Pressure Surge' };
  const powers = c.powers.length ? '<div class="powers">Powers: ' + c.powers.map((p) => powerNames[p] || p).join(', ') + '</div>' : '';
  const log = ui.log.slice(-4).map((l) => '<div>' + l + '</div>').join('');
  return '<section class="scene scene-combat">' +
    '<div class="combat-top"><span class="combat-depth">Depth ' + c.depth + ' — Turn ' + c.turn + '</span>' +
    '<span class="combat-hint">' + (targetable ? 'Choose a target for ' + selectedDef.name : 'Play cards (keys 1-5), then End Turn (E)') + '</span></div>' +
    '<div class="battlefield">' +
    '<div class="diver-side"><div class="diver-art-wrap">' + diverSvg() + '</div>' +
    '<div class="enemy-name">You, the Diver</div>' +
    '<div class="chips">' + statusChips(c) + '</div>' + powers + '</div>' +
    '<div class="enemies">' + enemies + '</div>' +
    '</div>' +
    '<div class="floaters" id="floaters"></div>' +
    '<div class="combat-bottom">' +
    '<div class="pile pile-draw"><b>' + c.drawPile.length + '</b><span>Draw pile</span></div>' +
    '<div class="hand">' + hand + '</div>' +
    '<div class="pile pile-discard"><b>' + c.discardPile.length + '</b><span>Discard</span></div>' +
    '<div class="pile pile-exhaust"><b>' + c.exhaustPile.length + '</b><span>Exhaust</span></div>' +
    '<button type="button" class="btn btn-end" id="btn-end-turn">End Turn<span class="btn-key">E</span></button>' +
    '</div>' +
    '<div class="combat-log">' + log + '</div>' +
    '</section>';
}

function mapHtml(run, ui) {
  const allowed = reachableNodes(run.map, run.currentNodeId);
  const rowsHtml = run.map.rows.map((row) => {
    const nodes = row.map((node) => {
      const kind = NODE_KINDS[node.kind];
      const state = run.visited.includes(node.id) ? ' node-done' : allowed.includes(node.id) ? ' node-open' : ' node-locked';
      const current = run.currentNodeId === node.id ? ' node-current' : '';
      return '<button type="button" class="map-node node-' + node.kind + state + current + '" data-node-id="' + node.id + '"' +
        (allowed.includes(node.id) ? '' : ' disabled') + ' title="' + kind.blurb + '">' +
        '<span class="node-icon">' + kind.icon + '</span><span class="node-label">' + kind.label + '</span></button>';
    }).join('<span class="map-link"></span>');
    return '<div class="map-row"><span class="map-depth">Depth ' + row[0].depth + '</span><div class="map-nodes">' + nodes + '</div></div>';
  }).join('');
  return '<section class="scene scene-map">' +
    '<h2 class="scene-title">Chart your descent</h2>' +
    '<p class="scene-sub">Pick a glowing room. Every room ends the run one step closer — the Hollow Whale waits at Depth 5. Or surface now and bank your salvage.</p>' +
    '<div class="map-chart">' + rowsHtml + '</div>' +
    '<div class="map-legend">' + Object.keys(NODE_KINDS).map((k) => '<span><b>' + NODE_KINDS[k].icon + '</b> ' + NODE_KINDS[k].label + '</span>').join('') + '</div>' +
    '<div class="scene-actions"><button type="button" class="btn btn-surface" id="btn-surface">Surface now — bank ' + runScore(run) + ' pts</button></div>' +
    '</section>';
}

function draftHtml(run) {
  const cards = run.draftOptions.map((id) => cardHtml(id, { big: true })).join('');
  return '<section class="scene scene-draft">' +
    '<h2 class="scene-title">Salvage recovered — draft 1 card</h2>' +
    '<p class="scene-sub">Your deck grows. Skipping banks +12 Salvage instead. Deck: ' + run.deck.length + ' cards.</p>' +
    '<div class="draft-row">' + cards + '</div>' +
    '<div class="scene-actions"><button type="button" class="btn" id="btn-skip-draft">Skip — take +12 Salvage</button></div>' +
    '</section>';
}

function relicHtml(run) {
  const cards = run.relicOptions.map((id) => {
    const r = relicDef(id);
    return '<button type="button" class="relic-card" data-relic-id="' + id + '"><span class="relic-art">' + iconSvg(r.art) + '</span><span class="relic-name">' + r.name + '</span><span class="relic-text">' + r.text + '</span></button>';
  }).join('');
  return '<section class="scene scene-relic">' +
    '<h2 class="scene-title">Salvage gear — choose 1</h2>' +
    '<p class="scene-sub">Permanent kit for the rest of this dive.</p>' +
    '<div class="draft-row">' + cards + '</div>' +
    '</section>';
}

function restHtml(run) {
  const upgradable = run.deck.map((id, i) => ({ id, i })).filter((x) => !x.id.endsWith('_plus'));
  const list = upgradable.slice(0, 6).map((x) => '<button type="button" class="btn btn-upgrade" data-upgrade-index="' + x.i + '">Upgrade ' + cardDef(x.id).name + '</button>').join('');
  return '<section class="scene scene-rest">' +
    '<h2 class="scene-title">Air pocket</h2>' +
    '<p class="scene-sub">Trapped air, a moment to breathe. Oxygen refills either way. Hull ' + run.hull + ' / ' + run.maxHull + '.</p>' +
    '<div class="rest-actions"><button type="button" class="btn btn-big" id="btn-repair">Repair 30% Hull</button>' +
    '<div class="upgrade-list">' + list + '</div></div>' +
    '</section>';
}

function endHtml(run) {
  const r = run.result;
  const title = r.outcome === 'won' ? 'You surfaced a legend' : r.outcome === 'surfaced' ? 'You surfaced alive' : 'The deep keeps you';
  return '<section class="scene scene-end">' +
    '<h2 class="scene-title end-' + r.outcome + '">' + title + '</h2>' +
    '<p class="scene-sub">' + r.reason + '</p>' +
    '<div class="score-grid">' +
    '<div><label>Score</label><b>' + runScore(run) + '</b></div>' +
    '<div><label>Depth reached</label><b>' + run.depth + ' / 5</b></div>' +
    '<div><label>Fights won</label><b>' + run.fightsWon + '</b></div>' +
    '<div><label>Salvage</label><b>' + run.salvage + '</b></div>' +
    '<div><label>Deck size</label><b>' + run.deck.length + '</b></div>' +
    '<div><label>Seed</label><b>' + run.seed + '</b></div>' +
    '</div>' +
    '<div class="scene-actions"><button type="button" class="btn btn-big" id="btn-new-run">Dive again (new seed)</button></div>' +
    '</section>';
}

function titleHtml(run) {
  return '<section class="scene scene-title-screen">' +
    '<div class="title-diver">' + diverSvg() + '</div>' +
    '<h1 class="game-title">' + GAME_TITLE + '</h1>' +
    '<p class="game-tagline">' + GAME_TAGLINE + '</p>' +
    '<div class="howto">' +
    '<div><b>1 · Descend</b><span>Chart a path through 5 depths of branching rooms.</span></div>' +
    '<div><b>2 · Fight</b><span>Play cards with Stamina. Enemies show their intent — plan around it.</span></div>' +
    '<div><b>3 · Breathe</b><span>Every card spends or restores Oxygen. Run dry and you suffocate.</span></div>' +
    '<div><b>4 · Surface or slay</b><span>Bank salvage early, or kill the Hollow Whale at Depth 5.</span></div>' +
    '</div>' +
    '<div class="scene-actions"><button type="button" class="btn btn-big" id="btn-start">Start dive — seed ' + run.seed + '</button></div>' +
    '<p class="controls-line">Mouse: click cards and targets. Keyboard: 1-5 play a card, 1-3 pick a target, E ends the turn, arrows + Enter on the map.</p>' +
    '</section>';
}

export function renderApp(root, run, ui) {
  let scene = '';
  if (run.screen === 'title') scene = titleHtml(run);
  else if (run.screen === 'combat') scene = combatHtml(run, ui);
  else if (run.screen === 'map') scene = mapHtml(run, ui);
  else if (run.screen === 'draft') scene = draftHtml(run);
  else if (run.screen === 'relic') scene = relicHtml(run);
  else if (run.screen === 'rest') scene = restHtml(run);
  else if (run.screen === 'end') scene = endHtml(run);
  root.innerHTML = hudHtml(run, run.screen === 'combat' ? run.combat : null) + scene +
    '<footer class="foot"><span>' + GAME_TITLE + ' — an original roguelike deckbuilder. Every card costs air.</span>' +
    '<button type="button" class="btn btn-small" id="btn-mute">' + (ui.muted ? 'Sound: off' : 'Sound: on') + '</button></footer>';
}

export function spawnFloater(text, cls) {
  const host = document.getElementById('floaters');
  if (!host) return;
  const el = document.createElement('div');
  el.className = 'floater ' + (cls || '');
  el.textContent = text;
  el.style.left = (30 + Math.random() * 40) + '%';
  host.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}
