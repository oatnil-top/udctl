// tour.js of the homepage demo: the auto tour's two step tables and its state machine (card 4d34dcff, design note
// 8dc0db37 sections 3, 4, 7, 8 and 9). Run: npm run test:demo
import test from 'node:test';
import assert from 'node:assert/strict';
import { tour as TR, engine as E, loadLang } from './load.mjs';

const EMBED = { embed: true, reduced: false };
const REDUCED = { embed: true, reduced: true };
const run = (evs, env = EMBED, st = TR.initial()) => evs.reduce((s, ev) => TR.next(s, ev, env), st);

// when dev's spawned session reaches the board and leaves it, in ms after the send, read from engine.js (not typed in here)
function devTimes() {
  const S = loadLang('zh').S, ctx = { S, text: '导入第 200 行开始报错，找人看看', who: 'alfred', name: 'Alfred' };
  const spawn = E.expand('B', ctx).find((s) => s.type === 'spawn');
  const dev = E.expand(spawn.script, { ...ctx, who: spawn.who, name: 'dev' });
  return { appear: spawn.at + dev.find((s) => s.type === 'session.start').at, gone: spawn.at + dev.find((s) => s.type === 'session.end').at };
}

for (const [name, table, lo, hi] of [['wide', TR.WIDE, 25000, 32000], ['narrow', TR.NARROW, 28000, 36000]]) {
  test(`${name}: every step has a selector and positive times; one loop is ${lo / 1000} to ${hi / 1000} s`, () => {
    for (const s of table) {
      assert.ok(typeof s.sel === 'string' && s.sel.length, JSON.stringify(s));
      assert.ok(s.move > 0 && s.stay > 0 && (s.hold === null || s.hold >= 0), JSON.stringify(s));
    }
    const { total } = TR.timeline(table, TR.LEAD_FIRST);
    assert.ok(total >= lo && total <= hi, `loop ${total} ms`);
  });
}

test('wide: on the board 200 ms before dev\'s block appears, and the loop outlasts the block', () => {
  const { appear, gone } = devTimes();
  const tl = TR.timeline(TR.WIDE, TR.LEAD_FIRST), i = TR.WIDE.findIndex((s) => s.send), j = TR.WIDE.findIndex((s) => s.arrive);
  assert.ok(i >= 0 && j > i);
  const sent = tl.steps[i].click, there = tl.steps[j].click;
  assert.ok(there - sent <= appear - 200, `arrives ${there - sent} ms after the send, block at ${appear}`);
  assert.ok(tl.total - sent > gone, `loop ends ${tl.total - sent} ms after the send, block leaves at ${gone}`);
});

test('note 3: wide loop is 28.5 s the first time, 27.5 s after', () => {
  assert.equal(TR.timeline(TR.WIDE, TR.LEAD_FIRST).total, 28500);
  assert.equal(TR.timeline(TR.WIDE, TR.LEAD_NEXT).total, 27500);
});

test('narrow: onto the board, dev lit, into its session, the message to Alfred, and back on the board 200 ms before dev\'s block appears (card 531b6277)', () => {
  assert.deepEqual(TR.NARROW.map((s) => s.sel), ['.sv-ov', '.ov-agent[data-k="a:dev"]', '.ov-block[data-id="export"]', '[data-act="paneClose"]', '.back', '.al-b[data-id="alfred"]',
    '.opt[data-act="suggest"][data-i="1"]', '.back', '.sv-ov', '.ov-block[data-id^="spawn-"]']);
  // a finger taps: every step but the last look is a click, and the agent is picked, not hovered
  assert.deepEqual(TR.NARROW.map((s) => s.hold), [0, 0, 0, 0, 0, 0, 0, 0, 0, null]);
  const { appear, gone } = devTimes(), tl = TR.timeline(TR.NARROW, TR.LEAD_NEXT);
  const sent = tl.steps[TR.NARROW.findIndex((s) => s.send)].click, there = tl.steps[TR.NARROW.findIndex((s) => s.arrive)].click;
  assert.ok(there - sent <= appear - 200, `on the board ${there - sent} ms after the send, block at ${appear}`);
  assert.ok(tl.total - sent > gone, `loop ends ${tl.total - sent} ms after the send, block leaves at ${gone}`);
});

test('a real action stops the tour from any state; only the play button leaves stop', () => {
  for (const pre of [[], ['start'], ['start', 'next'], ['start', 'hide'], ['start', 'user']]) assert.equal(run([...pre, 'user']).s, 'stop');
  const stopped = run(['start', 'next', 'user']);
  for (const ev of ['start', 'show', 'hide', 'next', 'loop', 'user']) assert.equal(TR.next(stopped, ev, EMBED).s, 'stop', ev);
  assert.deepEqual(TR.next(stopped, 'play', EMBED), { s: 'run', step: 0, loop: 0, once: false });
});

test('hidden then shown again: running, on the same step', () => {
  const a = run(['start', 'next', 'next']), b = run(['hide'], EMBED, a);
  assert.equal(b.s, 'pause');
  assert.equal(TR.next(b, 'next', EMBED).step, 2); // a step timer that fired late does not advance a paused tour
  const c = TR.next(b, 'show', EMBED);
  assert.equal(c.s, 'run'); assert.equal(c.step, 2);
});

test('a loop goes round again; reduced motion: start does nothing, play gives one loop then stop', () => {
  const l = run(['start', 'next', 'loop']);
  assert.deepEqual([l.s, l.step, l.loop], ['run', 0, 1]);
  assert.equal(run(['start'], REDUCED).s, 'idle');
  const p = run(['start', 'play'], REDUCED);
  assert.equal(p.s, 'run');
  assert.equal(run(['next', 'loop'], REDUCED, p).s, 'stop');
});

test('outside the homepage (no embed=1) the tour does not start by itself', () => {
  assert.equal(run(['start'], { embed: false, reduced: false }).s, 'idle');
  assert.equal(run(['start', 'play'], { embed: false, reduced: false }).s, 'run');
});
