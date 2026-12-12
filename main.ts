// main.ts — hands Deck of the Deep in: copies game/ and screenshots/ to the
// output directory and writes dossier.json with the kit's buildDossier.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 1000,
  game_max_bytes: 62914560,
  game_path_max_bytes: 1000,
};

// A previous run's copied tree can keep read-only modes (0555 dirs), which
// would make the next run's recursive delete fail. Make the whole previous
// output writable before clearing it; modes never enter the dossier.
function makeWritableTree(dir: string): void {
  let st;
  try {
    st = statSync(dir);
  } catch {
    return;
  }
  try {
    chmodSync(dir, st.isDirectory() ? 0o755 : 0o644);
  } catch {
    // best effort: the delete below reports any real failure
  }
  if (st.isDirectory()) {
    for (const name of readdirSync(dir)) makeWritableTree(join(dir, name));
  }
}

function clearContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  makeWritableTree(dir);
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(from: string, to: string): void {
  cpSync(from, to, { recursive: true });
}

function main(): void {
  const gameFrom = join(here, 'game');
  const shotsFrom = join(here, 'screenshots');
  if (!existsSync(join(gameFrom, 'index.html'))) {
    throw new Error('game/index.html is missing');
  }
  clearContents(outDir);
  copyTree(gameFrom, join(outDir, 'game'));
  copyTree(shotsFrom, join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('dossier.json written: ' + dossier.length + ' bytes');
}

main();
