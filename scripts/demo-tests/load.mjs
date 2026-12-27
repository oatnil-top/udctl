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
export const agents = createRequire(import.meta.url)(path.join(DEMO_DIR, 'agents.js'));
export const tabs = createRequire(import.meta.url)(path.join(DEMO_DIR, 'tabs.js'));
export const tour = createRequire(import.meta.url)(path.join(DEMO_DIR, 'tour.js'));
export function loadLang(lang) {
  const win = {};
  new Function('window', fs.readFileSync(path.join(DEMO_DIR, `data.${lang}.js`), 'utf8'))(win);
  return win.DEMO;
}
// the starting workspace of one language, built the way ui.js boot() builds it (fixed clock, no browser)
export function workspace(lang) {
  const L = loadLang(lang), now = new Date(2026, 11, 8, 10, 0);
  const day = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const H = {
    agoAt: (back, h, m) => { const d = day(now); d.setDate(d.getDate() - back); d.setHours(h, m); return Math.max(1, Math.round((now - d) / 60000)); },
    ago: (min) => new Date(now - min * 60000),
    inDays: (n) => { const d = day(now); d.setDate(d.getDate() + n); return d; },
    monthsBack: (n) => { const d = day(now); d.setDate(1); d.setMonth(d.getMonth() - n); return d; },
  };
  const R = (id, title, card, owner, parts, ago, last, extra) => ({ id, title, card, cardOwner: owner, parts, ago, last, status: 'open', ...(extra || {}) });
  const D = L.data(now, H, R);
  const cardOf = (r) => (r.direct ? D.ALFRED_CARD : r.shell || !r.card ? r.title : r.card);
  const list = sessions.sessionRows(D.ROWS, D.MEMBERS, { me: 'me', mac: L.S.where.mac, cardOf });
  const agents = Object.keys(D.MEMBERS).filter((k) => D.MEMBERS[k].kind === 'agent' && D.MEMBERS[k].owner === 'me').map((k) => ({ id: k, name: D.MEMBERS[k].name }));
  return { L, D, list, agents };
}
