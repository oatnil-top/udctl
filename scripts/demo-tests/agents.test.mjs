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

const list = (w, id, o = {}) => AG.switchList(w, id, { pins: [], monthOf, read: Infinity, ...o });
const ids = (rows) => rows.map((r) => r.id);

test('the title lists: pinned, waiting, a week\'s activity or at work; the rest by month; the ended ones apart, newest first', () => {
  const { w } = world('zh'), l = list(w, 'dev');
  assert.deepEqual(ids(l.top), ['export', 'drag', 'export2']);
  assert.equal(l.top.length + l.months.reduce((n, m) => n + m.rows.length, 0) + l.ended.length, l.all.length, 'every conversation once');
  assert.deepEqual(l.months.map((m) => m.key), [...l.months.map((m) => m.key)].sort().reverse());
  assert.ok(l.ended.length > 1 && l.ended.every((r) => r.status !== 'open') && l.months.every((m) => m.rows.every((r) => r.status === 'open')), 'ended ones only among the ended');
  assert.deepEqual(l.ended.map((r) => r.ago), l.ended.map((r) => r.ago).sort((a, b) => a - b));
  assert.ok(l.all.length > AG.SEARCH_OVER && l.months.length > 1, 'enough for the search box and folded months to show');
  assert.equal(list(w, 'dev', { pins: ['dev-tz'] }).top[0].id, 'dev-tz', 'a pin brings an old one to the top');
  assert.ok(!ids(list(w, 'dev', { pins: ['dev-old'] }).top).includes('dev-old'), 'a pinned one that is over is among the ended');
  const old = w.rows.map((r) => (r.id === 'drag' ? { ...r, ago: 60 * 1440 } : r));
  assert.ok(ids(list({ ...w, rows: old }, 'dev').top).includes('drag'), 'at work now stays at the top however old');
});

test('the open conversation, when it is over, is told apart: it stays on screen with the ended ones folded', () => {
  const { w } = world('zh');
  assert.equal(list(w, 'dev', { current: 'dev-old' }).openEnded.id, 'dev-old');
  assert.equal(list(w, 'dev', { current: 'export' }).openEnded, null);
});

for (const lang of ['zh', 'en']) test(`${lang}: earlier ones are read page by page, each click shows something new, down to the last`, () => {
  const { w } = world(lang);
  let read = AG.PAGE, clicks = 0, l = list(w, 'dev', { read });
  assert.equal(l.complete, false, 'more than one page of dev');
  assert.ok(l.ended.length > 0 && l.months.length > 0, 'the first page already has a month and ended ones');
  while (!l.complete) {
    const more = AG.readOlder(w, 'dev', { pins: [], monthOf, read }, false), next = list(w, 'dev', { read: more.read });
    assert.ok(more.read > read);
    assert.ok(more.first && next.months.some((m) => m.key === monthOf(more.first) && m.rows.includes(more.first)) && !ids(l.top.concat(...l.months.map((m) => m.rows))).includes(more.first.id), 'the first new one is in a month that can be unfolded');
    read = more.read; l = next; clicks += 1;
  }
  assert.ok(clicks >= 2, 'more than one click to the end');
  assert.equal(l.ended.length + l.top.length + l.months.reduce((n, m) => n + m.rows.length, 0), l.all.length);
});

test('what waits, a pin and the open one are listed before their page is read', () => {
  const { w } = world('zh'), last = list(w, 'dev').all.at(-1).id;
  const rows = w.rows.map((r) => (r.id === last ? { ...r, status: 'open', needBy: 'dev' } : r));
  assert.ok(ids(list({ ...w, rows }, 'dev', { read: AG.PAGE }).top).includes(last));
  const over = list(w, 'dev').ended.at(-1).id;
  assert.ok(!ids(list(w, 'dev', { read: AG.PAGE }).ended).includes(over));
  assert.equal(list(w, 'dev', { read: AG.PAGE, current: over }).openEnded.id, over);
});

test('a page of only ended ones is read past, unless they are unfolded', () => {
  const { w } = world('zh');
  const rows = Array.from({ length: 20 }, (_, i) => ({ id: 'x' + i, title: 'x', parts: ['me', 'dev'], ago: 20000 + i * 1440, last: ['me', ''], status: i > 5 && i < 14 ? 'resolved' : 'open' }));
  const o = { pins: [], monthOf, read: 6 }, ww = { ...w, rows };
  assert.equal(AG.readOlder(ww, 'dev', o, false).first.id, 'x14');
  assert.equal(AG.readOlder(ww, 'dev', o, false).read, 18);
  assert.equal(AG.readOlder(ww, 'dev', o, true).read, 12);
});

test('a session stopped at a choice or permission box makes its agent wait on you: yellow, also while it works; counted once with its conversation (card f452a540)', () => {
  assert.equal(AG.agentMark({ needs: 0, asks: 1, running: 0 }), 'waiting');
  assert.equal(AG.agentMark({ needs: 0, asks: 1, running: 2 }, true, true), 'waiting', 'another session of it works');
  const { w } = world('zh');
  const none = AG.agentRows(w, []).filter((r) => r.id === 'rel')[0];
  assert.deepEqual([none.needs, none.asks, none.askOnly], [0, 0, 0], 'a world that says nothing about boxes');
  const rows = AG.agentRows({ ...w, asking: (r) => (r.id === 'rel' || r.id === 'settings' ? [r.id === 'rel' ? 'rel' : 'arch'] : []) }, []);
  const rel = rows.filter((r) => r.id === 'rel')[0], arch = rows.filter((r) => r.id === 'arch')[0];
  assert.deepEqual([rel.needs, rel.asks, rel.askOnly], [0, 1, 1], 'only the box waits');
  assert.deepEqual([arch.needs, arch.asks, arch.askOnly], [1, 1, 0], 'its conversation waits as well: once');
  assert.ok(rows.findIndex((r) => r.id === 'rel') < rows.findIndex((r) => r.id === 'tester'), 'sorted with those that wait on you');
});

test('the demo opens with tester stopped at a permission box and nothing else of it waiting, in both languages (card f452a540)', () => {
  for (const lang of ['zh', 'en']) {
    const { w } = world(lang);
    const asking = (r) => (r.sessions || []).filter((x) => !x.run && x.idle && x.ask).map((x) => x.actor);
    const t = AG.agentRows({ ...w, asking }, []).filter((r) => r.id === 'tester')[0];
    assert.deepEqual([t.needs, t.asks, t.askOnly], [0, 1, 1], lang);
    assert.equal(AG.agentMark(t), 'waiting', lang);
    const box = w.rows.filter((r) => r.id === 'login-reg')[0].sessions[0].box;
    assert.ok(box && box.text && box.yes && box.no, lang + ': the box says what it asks and what each answer leaves in the terminal');
  }
});

test('a click on an avatar with a yellow border goes to what its row says: the session stopped at a box first, the one waiting longest of several (card e4b6dbec)', () => {
  const { w } = world('zh');
  const at = (boxes) => ({ ...w, asking: (r) => Object.keys(boxes).filter((k) => k.split(':')[0] === r.id).map((k) => k.split(':')[1]), waited: (r, id) => boxes[r.id + ':' + id] });
  // the box is in a conversation that does not wait on you, and is not the latest one of that agent
  assert.deepEqual(AG.target(at({ 'login-reg:tester': 6 }), 'tester'), { conv: 'login-reg', sess: 'login-reg:tester' });
  // a box and, elsewhere, a conversation waiting for an answer: the box first
  assert.deepEqual(AG.target(at({ 'drag:dev': 3 }), 'dev'), { conv: 'drag', sess: 'drag:dev' });
  // two boxes: the one waiting longest; answered, the next click goes to the other
  assert.deepEqual(AG.target(at({ 'empty:arch': 2, 'settings:arch': 14 }), 'arch'), { conv: 'settings', sess: 'settings:arch' });
  assert.deepEqual(AG.target(at({ 'empty:arch': 2 }), 'arch'), { conv: 'empty', sess: 'empty:arch' });
  // the conversation is over: its box still waits
  const over = at({ 'dev-old:dev': 9 });
  assert.deepEqual(AG.target(over, 'dev'), { conv: 'dev-old', sess: 'dev-old:dev' });
  // an agent with one chat: stopped at a box it goes to the box, else to the chat
  assert.deepEqual(AG.target(at({ 'alfred:alfred': 1 }), 'alfred'), { conv: 'alfred', sess: 'alfred:alfred' });
  assert.deepEqual(AG.target(at({}), 'alfred'), { conv: 'alfred' });
  // no box (answered just before the click, or never one): as before
  assert.deepEqual(AG.target(at({}), 'tester'), { conv: 'export' });
  assert.deepEqual(AG.target(at({}), 'dev'), { conv: 'export' });
  assert.deepEqual(AG.target(at({ 'login-reg:tester': 6 }), AG.NONE), { conv: 'demo' }, 'the row without an agent has no sessions');
});

test('the border of an avatar: waiting on you wins over at work; neither, none', () => {
  assert.equal(AG.agentMark({ needs: 1, running: 2 }), 'waiting');
  assert.equal(AG.agentMark({ needs: 0, running: 1 }), 'working');
  assert.equal(AG.agentMark({ needs: 0, running: 0 }), '');
  assert.equal(AG.agentMark({ needs: 0, running: 0 }, true), 'working', 'a session of it works');
  assert.equal(AG.agentMark(undefined, false), '', 'an agent without a row');
  // card 90bed506: a session open and not working is standby, after yellow and green; no session, no border
  assert.equal(AG.agentMark({ needs: 0, running: 0 }, false, true), 'standby');
  assert.equal(AG.agentMark(undefined, false, true), 'standby', 'an agent without a row, a session on standby');
  assert.equal(AG.agentMark({ needs: 0, running: 0 }, true, true), 'working', 'one works, one stands by');
  assert.equal(AG.agentMark({ needs: 1, running: 0 }, false, true), 'waiting');
  const { w } = world('zh'), rows = AG.agentRows(w, []);
  assert.deepEqual(rows.filter((r) => AG.agentMark(r)).map((r) => [r.id, AG.agentMark(r)]), [['alfred', 'working'], ['dev', 'waiting'], ['arch', 'waiting'], [AG.NONE, 'waiting']]);
});

test('search: every word, in the title or the card\'s name', () => {
  const { w } = world('en'), all = list(w, 'dev').all;
  assert.deepEqual(AG.findIn(all, 'EXPORT date').map((r) => r.id), ['export2']);
  assert.deepEqual(AG.findIn(all, 'spreadsheet').map((r) => r.id), ['dev-csv'], 'by the card');
  assert.equal(AG.findIn(all, 'nothing like it').length, 0);
});

for (const lang of ['zh', 'en']) test(`${lang}: the sessions open as tabs: two at work and one waiting, each with a terminal`, () => {
  const { D } = workspace(lang);
  const st = D.SESSION_TABS.map((k) => { const [c, a] = k.split(':'), s = D.ROWS.find((r) => r.id === c).sessions.find((x) => x.actor === a); assert.ok(D.STREAMS[k], k); return s.run ? 'run' : s.idle ? 'idle' : 'ended'; });
  assert.deepEqual(st, ['run', 'run', 'idle']);
});
