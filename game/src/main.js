// main.js — boot: wires the run, the renderer, input and sound together.
import { newRun, chooseNode, finishCombat, takeDraftCard, takeRelic, restRepair, restUpgrade, surfaceNow } from './run.js';
import { playCard, endPlayerTurn, canPlay } from './combat.js';
import { cardDef } from './cards.js';
import { renderApp, spawnFloater } from './render.js';
import { bindInput } from './input.js';
import { buildShotScene } from './shots.js';
import { randomSeedText } from './random.js';
import {
  setMuted, isMuted, playCardSound, playHitSound, playTurnSound, playWinSound, playLoseSound,
} from './audio.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shotName = window.__DEEP_SHOT__ || params.get('shot');

const ui = { selectedCard: null, log: [], muted: false, mapFocus: 0 };
let run;

function logLine(text) {
  ui.log.push(text);
  if (ui.log.length > 30) ui.log.shift();
}

function draw() {
  renderApp(root, run, ui);
}

function describeEvents(events) {
  for (const e of events) {
    if (e.type === 'damage') {
      logLine(e.target + ' takes ' + e.amount + (e.blocked ? ' (' + e.blocked + ' blocked)' : '') + '.');
      spawnFloater('-' + e.amount, 'floater-damage');
      playHitSound(e.amount >= 15);
    } else if (e.type === 'kill') {
      logLine(e.target + ' sinks.');
      spawnFloater(e.target + ' sunk', 'floater-kill');
    } else if (e.type === 'enemyAttack') {
      logLine(e.source + ' hits you for ' + e.amount + (e.blocked ? ' (' + e.blocked + ' blocked)' : '') + '.');
      spawnFloater('-' + e.amount + ' Hull', 'floater-hurt');
      playHitSound(e.amount >= 12);
    } else if (e.type === 'enemyDrain') {
      logLine(e.source + ' drains ' + e.amount + ' Oxygen.');
      spawnFloater('-' + e.amount + ' O2', 'floater-o2');
    } else if (e.type === 'enemyHex') {
      logLine(e.source + ' hexes you (' + e.amount + ').');
    } else if (e.type === 'enemyGuard') {
      logLine(e.source + ' guards +' + e.amount + '.');
    } else if (e.type === 'enemySurge') {
      logLine(e.source + ' surges +' + e.amount + ' Pressure.');
    } else if (e.type === 'oxygenDrain') {
      logLine('Breathing costs ' + e.amount + ' Oxygen (' + e.left + ' left).');
    } else if (e.type === 'suffocate') {
      logLine('No air! Suffocation deals ' + e.amount + ' damage.');
      spawnFloater('SUFFOCATING', 'floater-hurt');
    } else if (e.type === 'victory') {
      logLine('The water goes quiet. Fight won.');
      playWinSound();
    } else if (e.type === 'defeat') {
      logLine('Your hull gives out.');
      playLoseSound();
    }
  }
}

function afterCombatAction() {
  ui.selectedCard = null;
  draw();
  if (run.combat && run.combat.over) {
    setTimeout(() => {
      finishCombat(run);
      if (run.screen === 'end' && run.result.outcome === 'won') playWinSound();
      draw();
    }, 900);
  }
}

function tryPlayCard(handIndex, targetIndex) {
  const c = run.combat;
  if (!c || !canPlay(c, handIndex)) return;
  const def = cardDef(c.hand[handIndex]);
  if (def.target === 'enemy' && targetIndex == null) {
    ui.selectedCard = handIndex;
    draw();
    return;
  }
  playCardSound(def.kind);
  const events = playCard(c, run, handIndex, targetIndex == null ? 0 : targetIndex);
  describeEvents(events);
  afterCombatAction();
}

const handlers = {
  onCard(index) {
    if (run.screen !== 'combat') return;
    if (ui.selectedCard === index) {
      ui.selectedCard = null;
      draw();
      return;
    }
    tryPlayCard(index, null);
  },
  onEnemy(index) {
    if (run.screen !== 'combat' || ui.selectedCard == null) return;
    tryPlayCard(ui.selectedCard, index);
  },
  onNumber(index) {
    if (run.screen === 'combat') {
      if (ui.selectedCard != null) tryPlayCard(ui.selectedCard, index);
      else tryPlayCard(index, null);
    } else if (run.screen === 'draft' && run.draftOptions[index]) {
      takeDraftCard(run, run.draftOptions[index]);
      draw();
    } else if (run.screen === 'relic' && run.relicOptions[index]) {
      takeRelic(run, run.relicOptions[index]);
      draw();
    }
  },
  onEndTurn() {
    if (run.screen !== 'combat' || !run.combat || run.combat.over) return;
    playTurnSound();
    const events = endPlayerTurn(run.combat, run);
    describeEvents(events);
    afterCombatAction();
  },
  onCancel() {
    ui.selectedCard = null;
    draw();
  },
  onConfirm() {
    if (run.screen === 'title') handlers.onStart();
    else if (run.screen === 'map') {
      const open = root.querySelectorAll('.map-node.node-open');
      if (open[ui.mapFocus]) handlers.onNode(open[ui.mapFocus].dataset.nodeId);
    }
  },
  onArrow(key) {
    if (run.screen !== 'map') return;
    const open = root.querySelectorAll('.map-node.node-open');
    if (!open.length) return;
    ui.mapFocus = (ui.mapFocus + (key === 'arrowright' || key === 'arrowdown' ? 1 : -1) + open.length) % open.length;
    open[ui.mapFocus].focus();
  },
  onNode(nodeId) {
    if (chooseNode(run, nodeId)) {
      ui.log = [];
      if (run.screen === 'combat') logLine('Depth ' + run.depth + ': something approaches. Watch its intent.');
      draw();
    }
  },
  onDraft(cardId) {
    if (run.screen !== 'draft') return;
    takeDraftCard(run, cardId);
    draw();
  },
  onRelic(relicId) {
    if (run.screen !== 'relic') return;
    takeRelic(run, relicId);
    draw();
  },
  onRepair() {
    restRepair(run);
    draw();
  },
  onUpgrade(index) {
    restUpgrade(run, index);
    draw();
  },
  onSurface() {
    surfaceNow(run);
    playWinSound();
    draw();
  },
  onStart() {
    run.screen = 'map';
    draw();
  },
  onNewRun() {
    startRun(randomSeedText());
  },
  onMute() {
    ui.muted = !ui.muted;
    setMuted(ui.muted);
    draw();
  },
};

function startRun(seed) {
  run = newRun(seed);
  run.screen = 'title';
  ui.selectedCard = null;
  ui.log = [];
  draw();
}

if (shotName) {
  const scene = buildShotScene(shotName);
  run = scene.run;
  ui.selectedCard = scene.selectedCard;
  ui.log = scene.log;
  draw();
} else {
  bindInput(root, handlers);
  startRun(params.get('seed') || randomSeedText());
}
