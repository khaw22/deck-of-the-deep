// audio.js — WebAudio synth: no audio files, every sound is a few oscillators.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.12, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playCardSound(kind) {
  if (kind === 'attack') tone(220, 0.16, 'sawtooth', 0.1, 90);
  else if (kind === 'power') { tone(392, 0.2, 'sine', 0.12); tone(587, 0.28, 'sine', 0.08); }
  else tone(330, 0.14, 'triangle', 0.1, 440);
}

export function playHitSound(big) {
  tone(big ? 90 : 140, 0.22, 'square', 0.14, 50);
}

export function playBubbleSound() {
  tone(600 + Math.random() * 300, 0.12, 'sine', 0.05, 900);
}

export function playTurnSound() {
  tone(262, 0.12, 'triangle', 0.08);
}

export function playWinSound() {
  [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.12), i * 110));
}

export function playLoseSound() {
  tone(196, 0.7, 'sawtooth', 0.1, 65);
}
