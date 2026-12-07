// The demo makes no network call and links nowhere (design note 4423e209 5.7 and section 8; card a2f9b03c, criterion 9).
// Every file under static/demo is read whole, strings included. Names are matched as whole words, so the terminal
// line `refetch();` in both data files is not a fetch(): "refetch" has no word boundary before its "fetch".
// No exceptions. Run: npm run test:demo
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DEMO_DIR } from './load.mjs';

const FORBIDDEN = [
  ['fetch', /\bfetch\b/],
  ['XMLHttpRequest', /\bXMLHttpRequest\b/],
  ['WebSocket', /\bWebSocket\b/],
  ['EventSource', /\bEventSource\b/],
  ['sendBeacon', /\bsendBeacon\b/],
  ['navigator.connection', /\bnavigator\s*\.\s*connection\b/],
  ['http:// or https:// address', /\bhttps?:\/\//i],
  ['protocol-relative address', /(["'(=]|url\()\s*\/\/[a-z0-9]/i],
];

export function findNetwork(text) {
  const hits = [];
  text.split('\n').forEach((line, i) => {
    for (const [what, re] of FORBIDDEN) if (re.test(line)) hits.push(`${i + 1}: ${what}: ${line.trim().slice(0, 100)}`);
  });
  return hits;
}

test('no file under static/demo calls the network or holds an outside address', () => {
  const files = fs.readdirSync(DEMO_DIR).filter((f) => /\.(js|html|css)$/.test(f));
  assert.ok(files.length >= 6, `expected the six demo files, found ${files.join(', ')}`);
  const hits = files.flatMap((f) => findNetwork(fs.readFileSync(path.join(DEMO_DIR, f), 'utf8')).map((h) => `${f}:${h}`));
  assert.deepEqual(hits, []);
});

test('the check sees what it is meant to see, and not the terminal line refetch()', () => {
  assert.deepEqual(findNetwork("'41:    refetch();  // on window focus'"), []);
  for (const bad of ["fetch('/x')", 'new XMLHttpRequest()', 'new WebSocket(u)', 'new EventSource(u)', 'navigator.sendBeacon(u)', 'navigator.connection.type', "'https://udctl.com'", '<a href="http://x.y">', '<script src="//cdn.x/y.js">', 'background:url(//x.y/z.png)']) {
    assert.equal(findNetwork(bad).length, 1, bad);
  }
});
