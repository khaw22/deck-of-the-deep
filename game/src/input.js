// input.js — mouse and keyboard wiring. Clicks and keys call into main.js.
export function bindInput(root, handlers) {
  root.addEventListener('click', (ev) => {
    const card = ev.target.closest('[data-card-index]');
    if (card && card.dataset.cardIndex !== '') {
      handlers.onCard(Number(card.dataset.cardIndex));
      return;
    }
    const draftCard = ev.target.closest('[data-card-id]');
    if (draftCard && draftCard.dataset.cardIndex === '') {
      handlers.onDraft(draftCard.dataset.cardId);
      return;
    }
    const enemy = ev.target.closest('[data-enemy-index]');
    if (enemy) {
      handlers.onEnemy(Number(enemy.dataset.enemyIndex));
      return;
    }
    const node = ev.target.closest('[data-node-id]');
    if (node) {
      handlers.onNode(node.dataset.nodeId);
      return;
    }
    const relic = ev.target.closest('[data-relic-id]');
    if (relic) {
      handlers.onRelic(relic.dataset.relicId);
      return;
    }
    const upgrade = ev.target.closest('[data-upgrade-index]');
    if (upgrade) {
      handlers.onUpgrade(Number(upgrade.dataset.upgradeIndex));
      return;
    }
    if (ev.target.id === 'btn-end-turn') handlers.onEndTurn();
    else if (ev.target.id === 'btn-surface') handlers.onSurface();
    else if (ev.target.id === 'btn-skip-draft') handlers.onDraft(null);
    else if (ev.target.id === 'btn-repair') handlers.onRepair();
    else if (ev.target.id === 'btn-start') handlers.onStart();
    else if (ev.target.id === 'btn-new-run') handlers.onNewRun();
    else if (ev.target.id === 'btn-mute') handlers.onMute();
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key >= '1' && key <= '9') handlers.onNumber(Number(key) - 1);
    else if (key === 'e') handlers.onEndTurn();
    else if (key === 'escape') handlers.onCancel();
    else if (key === 'enter') handlers.onConfirm();
    else if (key.startsWith('arrow')) {
      ev.preventDefault();
      handlers.onArrow(key);
    }
  });
}
