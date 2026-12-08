// sessions.js of the homepage demo: the sidebar's session rows and the overview board (card 4bc39a0c, design note
// ebe93e71 sections 3 to 5 and 11). Run: npm run test:demo
import test from 'node:test';
import assert from 'node:assert/strict';
import { sessions as SX, loadLang } from './load.mjs';

// the starting workspace of one language, built the way ui.js boot() builds it (fixed clock, no browser)
function workspace(lang) {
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
  const cardOf = (r) => (r.day ? D.ALFRED_CARD : r.shell || !r.card ? r.title : r.card);
  const list = SX.sessionRows(D.ROWS, D.MEMBERS, { me: 'me', server: D.SERVER, cardOf });
  const agents = Object.keys(D.MEMBERS).filter((k) => D.MEMBERS[k].kind === 'agent' && D.MEMBERS[k].owner === 'me').map((k) => ({ id: k, name: D.MEMBERS[k].name }));
  return { L, D, list, agents };
}

for (const lang of ['zh', 'en']) {
  test(`${lang}: the starting data gives 4 working, 2 on standby, 3 agents at work`, () => {
    const { list } = workspace(lang);
    assert.equal(SX.runningOf(list).length, 4);
    assert.equal(list.filter((x) => x.state === 'idle').length, 2);
    assert.equal(SX.workingAgents(list), 3);
    // working first, shortest clock first: Alfred's turn on the server (48 s) leads
    assert.deepEqual(list.map((x) => x.key), ['a-today:alfred', 'export:dev', 'drag:dev', 'empty:arch', 'settings:arch', 'rel:rel']);
    assert.equal(list[0].server, true);
    assert.equal(list[0].sec, 48);
  });

  test(`${lang}: someone else's agent is not listed; every where is a machine or the server`, () => {
    const { D, list } = workspace(lang);
    assert.ok(list.every((x) => D.MEMBERS[x.actor].owner === 'me'));
    assert.ok(!list.some((x) => x.actor === 'quote'));
    const names = D.MACHINES.map((m) => m[0]).concat([D.SERVER]);
    for (const x of list) assert.ok(names.includes(x.where), `${x.key} runs on ${x.where}`);
  });

  test(`${lang}: the board at 794 (the homepage iframe) fills the width exactly and puts dev's two sessions in two frames`, () => {
    const { D, list, agents } = workspace(lang);
    const g = SX.geometry(794);
    assert.equal(g.agentX + g.agentW + g.gap1 + g.frameW + g.gap2 + g.cardW + g.marginR, 794);
    assert.equal(g.width, 794);
    const lay = SX.layout(list, D.MACHINES, agents, 794, D.SERVER);
    const devFrames = lay.blocks.filter((b) => b.row.actor === 'dev').map((b) => b.frame);
    assert.equal(devFrames.length, 2);
    assert.notEqual(devFrames[0], devFrames[1]);
    // frame order: online machines, the server, offline machines
    assert.deepEqual(lay.frames.map((f) => (f.server ? 'server' : f.online ? 'on' : 'off')), ['on', 'on', 'server', 'off']);
    // agents with no session sit in the "no session now" row: tester, docs, ops, writer
    assert.deepEqual(lay.rest.map((a) => a.id), ['tester', 'docs', 'infra', 'blog']);
  });

  test(`${lang}: both ends of every line are a node on the board`, () => {
    const { D, list, agents } = workspace(lang);
    const lay = SX.layout(list, D.MACHINES, agents, 794, D.SERVER);
    const blockAt = (x, y) => lay.blocks.some((b) => Math.abs(b.cy - y) < 0.01 && (x === b.x || x === b.x + lay.geometry.blockW));
    for (const e of lay.edges) {
      if (e.side === 'agent') {
        assert.ok(lay.agents.some((a) => Math.abs(a.y - e.from.y) < 0.01 && e.from.x === a.x + lay.geometry.agentW), `${e.key}: no agent at its start`);
        assert.ok(blockAt(e.to.x, e.to.y), `${e.key}: no block at its end`);
      } else {
        assert.ok(blockAt(e.from.x, e.from.y), `${e.key}: no block at its start`);
        assert.ok(lay.cards.some((c) => Math.abs(c.y - e.to.y) < 0.01 && e.to.x === c.x), `${e.key}: no card at its end`);
      }
    }
    assert.equal(lay.edges.filter((e) => e.side === 'agent').length, list.length);
    // no two agents or two cards overlap
    for (const [nodes, h] of [[lay.agents, SX.SIZES.AGENT_H], [lay.cards, SX.SIZES.CARD_H]]) {
      const ys = nodes.map((n) => n.y).sort((a, b) => a - b);
      for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= h, `nodes ${ys[i - 1]} and ${ys[i]} overlap`);
    }
  });
}

test('width: 684 to 1040 follows the room; under 684 it shrinks to no less than 0.85, then scrolls', () => {
  assert.equal(SX.geometry(1200).width, 1040);
  assert.equal(SX.geometry(500).width, 684);
  assert.equal(SX.scaleFor(794, 794), 1);
  assert.equal(SX.scaleFor(620, 684), 620 / 684);
  assert.equal(SX.scaleFor(400, 684), 0.85);
  const wide = SX.geometry(1040), narrow = SX.geometry(684);
  assert.deepEqual([wide.agentW, wide.frameW, wide.cardW], [190, 264, 230]);
  assert.deepEqual([narrow.agentW, narrow.frameW, narrow.cardW], [150, 218, 180]);
});

test('three states: working, on standby, ended; a turn mode other than turn is not a server session', () => {
  assert.equal(SX.state({ run: true, idle: true }), 'run');
  assert.equal(SX.state({ run: false, idle: true }), 'idle');
  assert.equal(SX.state({ run: false }), 'ended');
  const members = { me: { kind: 'user' }, dev: { kind: 'agent', owner: 'me' } };
  const opts = { me: 'me', server: 'Server', cardOf: (r) => r.title };
  assert.equal(SX.sessionRows([{ id: 'x', title: 'x', answering: 'dev', turnMode: 'term' }], members, opts).length, 0);
  assert.equal(SX.sessionRows([{ id: 'x', title: 'x', answering: 'dev', turnMode: 'turn' }], members, opts).length, 1);
});
