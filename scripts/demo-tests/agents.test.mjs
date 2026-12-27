// agents.js of the homepage demo: the sidebar's agent list and the title switcher (card 20659489), after the product
// v0.212.0 (agent-rows.ts, agent-target.ts, current-agent.ts, agent-switch.ts). Run: npm run test:demo
import test from 'node:test';
import assert from 'node:assert/strict';
import { agents as AG, workspace } from './load.mjs';

// the starting data of one language with the agents at work in each conversation, as ui.js runners() reads them
function world(lang) {
  const { D } = workspace(lang);
  return { D, w: { rows: D.ROWS, members: D.MEMBERS, me: 'me', runners: (r) => [...new Set([r.answering, ...(r.sessions || []).filter((s) => s.run).map((s) => s.actor)].filter(Boolean))] } };
}
const monthOf = (r) => { const d = new Date(2026, 11, 8, 10, 0); d.setMinutes(d.getMinutes() - r.ago); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const by = (rows, id) => rows.find((r) => r.id === id);

for (const lang of ['zh', 'en']) {
  test(`${lang}: one row per agent: Alfred, those waiting on you, last activity, then the conversations without an agent`, () => {
    const { w } = world(lang), rows = AG.agentRows(w, []);
    assert.deepEqual(rows.map((r) => r.id), ['alfred', 'dev', 'arch', 'tester', 'quote', 'rel', 'docs', 'infra', 'blog', AG.NONE]);
    assert.deepEqual([by(rows, 'dev').needs, by(rows, 'dev').running, by(rows, 'arch').needs, by(rows, 'arch').running, by(rows, 'alfred').running], [1, 2, 1, 1, 1]);
  });
  test(`${lang}: every waiting conversation is counted under exactly one row`, () => {
    const { w } = world(lang), rows = AG.agentRows(w, []);
    assert.equal(rows.reduce((n, r) => n + r.needs, 0), w.rows.filter((r) => r.needBy && r.status === 'open').length);
    assert.equal(by(rows, 'tester').needs, 0, 'export waits for dev, not for tester, who also takes part');
  });
}

test('pins come right after Alfred, the newest pin first; Alfred never moves', () => {
  const { w } = world('zh');
  assert.deepEqual(AG.agentRows(w, ['blog', 'docs']).slice(0, 4).map((r) => r.id), ['alfred', 'blog', 'docs', 'dev']);
  assert.equal(AG.agentRows(w, ['alfred', 'blog'])[0].id, 'alfred');
});

test('an agent you never spoke to is last of the agents; a colleague\'s is listed only with a conversation of yours', () => {
  const { w } = world('zh');
  const members = { ...w.members, fresh: { name: 'fresh', kind: 'agent', owner: 'me' }, far: { name: 'far', kind: 'agent', owner: 'leo' } };
  const ids = AG.agentRows({ ...w, members }, []).map((r) => r.id);
  assert.deepEqual(ids.slice(-2), ['fresh', AG.NONE]);
  assert.ok(ids.includes('quote') && !ids.includes('far'));
});

test('a click on an agent: his chat, the one waiting on you, the latest (ended too), or a new conversation', () => {
  const { w } = world('zh'), only = (rows) => ({ ...w, rows });
  assert.deepEqual(AG.target(w, 'alfred'), { conv: 'alfred' });
  assert.deepEqual(AG.target(w, 'dev'), { conv: 'export' });
  assert.deepEqual(AG.target(w, 'tester'), { conv: 'export' });
  assert.deepEqual(AG.target(w, AG.NONE), { conv: 'demo' }, 'waiting on you wins over a newer one');
  assert.deepEqual(AG.target(only(w.rows.filter((r) => r.status !== 'open')), 'dev'), { conv: 'dev-old' });
  assert.deepEqual(AG.target(only([]), 'dev'), { compose: 'dev' });
  assert.deepEqual(AG.target(only([]), AG.NONE), { all: true });
});

test('whose a conversation is: the agent waiting on you, else the first taking part, else nobody', () => {
  const { w } = world('zh'), row = (id) => w.rows.find((r) => r.id === id);
  assert.equal(AG.agentOf(w, { ...row('export'), needBy: 'tester' }), 'tester');
  assert.equal(AG.agentOf(w, row('empty')), 'arch');
  assert.equal(AG.agentOf(w, row('demo')), AG.NONE, 'waiting for a person');
});

test('the title lists: pinned, waiting, a week\'s activity or at work; the rest by month, newest first', () => {
  const { w } = world('zh'), l = AG.switchList(w, 'dev', [], monthOf);
  assert.deepEqual(l.top.map((r) => r.id), ['export', 'drag', 'export2']);
  const seen = l.top.length + l.months.reduce((n, m) => n + m.rows.length, 0);
  assert.equal(seen, l.all.length, 'every conversation once');
  assert.deepEqual(l.months.map((m) => m.key), [...l.months.map((m) => m.key)].sort().reverse());
  assert.ok(l.all.length > AG.SEARCH_OVER && l.months.length > 1, 'enough for the search box and folded months to show');
  assert.equal(AG.switchList(w, 'dev', ['dev-old'], monthOf).top[0].id, 'dev-old', 'a pin brings an old one to the top');
  const old = w.rows.map((r) => (r.id === 'drag' ? { ...r, ago: 60 * 1440 } : r));
  assert.ok(AG.switchList({ ...w, rows: old }, 'dev', [], monthOf).top.some((r) => r.id === 'drag'), 'at work now stays at the top however old');
});

test('search: every word, in the title or the card\'s name', () => {
  const { w } = world('en'), all = AG.switchList(w, 'dev', [], monthOf).all;
  assert.deepEqual(AG.findIn(all, 'EXPORT date').map((r) => r.id), ['export2']);
  assert.deepEqual(AG.findIn(all, 'spreadsheet').map((r) => r.id), ['dev-csv'], 'by the card');
  assert.equal(AG.findIn(all, 'nothing like it').length, 0);
});

for (const lang of ['zh', 'en']) test(`${lang}: the sessions open as tabs: two at work and one waiting, each with a terminal`, () => {
  const { D } = workspace(lang);
  const st = D.SESSION_TABS.map((k) => { const [c, a] = k.split(':'), s = D.ROWS.find((r) => r.id === c).sessions.find((x) => x.actor === a); assert.ok(D.STREAMS[k], k); return s.run ? 'run' : s.idle ? 'idle' : 'ended'; });
  assert.deepEqual(st, ['run', 'run', 'idle']);
});
