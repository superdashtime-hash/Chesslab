// Collects the files the native app ships into www/ (Capacitor's webDir). Run via `npm run build:app`,
// then `npx cap sync` copies them into the iOS and Android projects. The service worker is left out:
// the app already has every file locally.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/load.mjs';

const www = join(ROOT, 'www');
rmSync(www, { recursive: true, force: true });
mkdirSync(www);
// NO_STOCKFISH=1 leaves the GPL-licensed engine out of the app (bots above 1500 and Game review then use the built-in engine).
const files = ['index.html', 'privacy.html', 'manifest.webmanifest', 'icons', ...(process.env.NO_STOCKFISH ? [] : ['vendor'])];
for (const f of files) cpSync(join(ROOT, f), join(www, f), { recursive: true });
console.log(`Copied the app into www/${process.env.NO_STOCKFISH ? ' (without Stockfish)' : ''} — next: npx cap sync`);
