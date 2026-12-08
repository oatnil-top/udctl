// Loads the demo's engine and both language files into node, no browser (card a2f9b03c W2).
// engine.js is a classic script with a CommonJS export; data.<lang>.js assign window.DEMO, so each runs with a
// stand-in window (in this realm, so its arrays compare with deepStrictEqual).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// DEMO_DIR may point elsewhere (e.g. an older copy, to see the tests fail first)
export const DEMO_DIR = path.resolve(process.env.DEMO_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '../../static/demo'));
export const engine = createRequire(import.meta.url)(path.join(DEMO_DIR, 'engine.js'));
export const sessions = createRequire(import.meta.url)(path.join(DEMO_DIR, 'sessions.js'));
export const tour = createRequire(import.meta.url)(path.join(DEMO_DIR, 'tour.js'));
export function loadLang(lang) {
  const win = {};
  new Function('window', fs.readFileSync(path.join(DEMO_DIR, `data.${lang}.js`), 'utf8'))(win);
  return win.DEMO;
}
