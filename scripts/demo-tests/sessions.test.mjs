// sessions.js of the homepage demo: the sidebar's session rows and the overview board (card 4bc39a0c, design note
// ebe93e71 sections 3 to 5 and 11; redrawn after the product v0.205.0 by card 85aef998, note 407c83e2 sections 2 and 7,
// width corrected to 1052 by note b09af2c3; agents on your machine and the agent strip by card 20659489). Run: npm run test:demo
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
  const cardOf = (r) => (r.direct ? D.ALFRED_CARD : r.shell || !r.card ? r.title : r.card);
  const list = SX.sessionRows(D.ROWS, D.MEMBERS, { me: 'me', mac: L.S.where.mac, cardOf });
  const agents = Object.keys(D.MEMBERS).filter((k) => D.MEMBERS[k].kind === 'agent' && D.MEMBERS[k].owner === 'me').map((k) => ({ id: k, name: D.MEMBERS[k].name }));
  return { L, D, list, agents };
}

for (const lang of ['zh', 'en']) {
  test(`${lang}: the starting data gives 4 working, 2 on standby, 3 agents at work`, () => {
    const { list } = workspace(lang);
    assert.equal(SX.runningOf(list).length, 4);
    assert.equal(list.filter((x) => x.state === 'idle').length, 2);
    assert.equal(SX.workingAgents(list), 3);
    // working first, shortest clock first: Alfred's turn (48 s) leads
    assert.deepEqual(list.map((x) => x.key), ['alfred:alfred', 'export:dev', 'drag:dev', 'empty:arch', 'settings:arch', 'rel:rel']);
    assert.equal(list[0].sec, 48);
  });

  test(`${lang}: someone else's agent is not listed; every session is on a machine, none on the server`, () => {
    const { D, list } = workspace(lang);
    assert.ok(list.every((x) => D.MEMBERS[x.actor].owner === 'me'));
    assert.ok(!list.some((x) => x.actor === 'quote'));
    const names = D.MACHINES.map((m) => m[0]);
    for (const x of list) assert.ok(names.includes(x.where), `${x.key} runs on ${x.where}`);
  });

  test(`${lang}: Alfred is one conversation, addressed as a direct chat, with days in it`, () => {
    const { L, D } = workspace(lang);
    const his = D.ROWS.filter((r) => r.parts.includes('alfred'));
    assert.deepEqual(his.map((r) => [r.id, r.direct]), [['alfred', true]]);
    const ago = his[0].msgs.map((m) => m[2]);
    assert.ok(ago.every((n) => typeof n === 'number'), 'each message says when');
    assert.deepEqual(ago, ago.slice().sort((a, b) => b - a), 'oldest first');
    assert.ok(ago[0] > 4 * 1440 - 720, 'it goes back several days');
    assert.equal(L.S.suggest.length, 3);
  });

  test(`${lang}: every agent of yours has a one-sentence description, a command line and a directory`, () => {
    const { D, agents } = workspace(lang);
    assert.equal(agents.length, 8);
    for (const a of agents) for (const k of ['desc', 'cli', 'dir']) assert.ok(D.MEMBERS[a.id][k], `${a.id} has no ${k}`);
  });

  test(`${lang}: working agents come first, on the strip and the tiles, the rest in their own order`, () => {
    const { list, agents } = workspace(lang);
    assert.deepEqual(SX.runningFirst(agents, list).map((a) => a.id), ['alfred', 'dev', 'arch', 'tester', 'rel', 'docs', 'infra', 'blog']);
  });

  const board = (lang) => { const w = workspace(lang); return { ...w, lay: SX.layout(w.list, w.D.MACHINES, w.agents, { server: w.D.SERVER, me: 'me', links: w.D.LINKS }) }; };

  test(`${lang}: the agent graph: dev in the middle, Alfred and tester on the first ring, tester's ring ended`, () => {
    const { lay } = board(lang);
    const at = (id) => lay.agents.find((a) => a.id === id);
    const dev = at('dev'), alfred = at('alfred'), tester = at('tester');
    assert.equal(dev.lone, false);
    // ring 1 at 107 from dev (sepFor(84)): Alfred straight up, tester straight down
    assert.ok(Math.abs(alfred.x - dev.x) < 0.01 && Math.abs(dev.y - alfred.y - 107) < 0.01, `Alfred at ${alfred.x},${alfred.y}, dev at ${dev.x},${dev.y}`);
    assert.ok(Math.abs(tester.x - dev.x) < 0.01 && Math.abs(tester.y - dev.y - 107) < 0.01, `tester at ${tester.x},${tester.y}`);
    assert.deepEqual([dev.ring, alfred.ring, tester.ring], ['working', 'working', 'ended']);
    // designer and release have sessions but no line: the 「没有往来」 grid, small; docs, ops, writer: 「现在没有会话」
    assert.deepEqual(lay.agents.filter((a) => a.lone).map((a) => a.id), ['arch', 'rel']);
    assert.deepEqual(lay.agents.filter((a) => a.lone).map((a) => a.ring), ['working', 'idle']);
    assert.deepEqual(lay.rest.map((a) => a.id), ['docs', 'infra', 'blog']);
    assert.ok(lay.lone && lay.lone.y > tester.y && lay.restY > lay.lone.toggleY);
  });

  test(`${lang}: two dispatch lines, straight, each arrowhead clear of the receiver's name`, () => {
    const { lay } = board(lang);
    assert.deepEqual(lay.links.map((l) => l.key), ['alfred>dev', 'dev>tester']);
    for (const l of lay.links) {
      assert.match(l.d, /^M[\d. -]+L[\d. -]+$/, `${l.key} is not a straight line: ${l.d}`);
      const q = lay.agents.find((a) => a.id === l.to), box = SX.nameBox(q, q.nameW);
      const poly = SX.arrowPolygon(l.head, SX.SIZES.ARROW_LIT_SCALE);
      assert.ok(poly.every((p) => !(p.x > box.x && p.x < box.x + box.w && p.y > box.y && p.y < box.y + box.h)), `${l.key}: arrowhead on the name`);
      // the line starts on the sender's ring and the arrow's tip stops at the receiver's
      const tip = Math.hypot(l.head.x - q.x, l.head.y - q.y);
      assert.ok(tip > q.r && tip < q.r + SX.SIZES.RING_GAP + 1, `${l.key}: tip ${tip} from the centre`);
    }
  });

  test(`${lang}: three columns 1052 wide: the graph's 306 column takes gap1 down to 40, the rest widens the board`, () => {
    const { lay } = board(lang);
    const g = lay.geometry;
    assert.equal(lay.width, 1052);
    assert.equal(g.agentW, 306);
    assert.equal(g.frameX - g.agentX - g.agentW, 40);
    assert.deepEqual([g.frameW, g.blockW, g.cardW], [264, 236, 284]);
    // frame order: online machines, the server, offline machines; dev's two sessions in two frames
    assert.deepEqual(lay.frames.map((f) => (f.server ? 'server' : f.online ? 'on' : 'off')), ['on', 'on', 'server', 'off']);
    const devFrames = lay.blocks.filter((b) => b.row.actor === 'dev').map((b) => b.frame);
    assert.equal(new Set(devFrames).size, 2);
  });

  test(`${lang}: every session line ends on a thread row that is drawn; each block's three lines`, () => {
    const { lay, list } = board(lang);
    const cardEdges = lay.edges.filter((e) => e.side === 'card');
    assert.equal(cardEdges.length, list.length);
    for (const e of cardEdges) {
      const b = lay.blocks.find((x) => x.key === e.session);
      assert.ok(b && Math.abs(b.cy - e.from.y) < 0.01 && e.from.x === b.x + lay.geometry.blockW, `${e.key}: no block at its start`);
      const c = lay.cards.find((x) => x.threads.some((t) => t.conv === e.thread && Math.abs(t.y - e.to.y) < 0.01));
      assert.ok(c && e.to.x === c.x + SX.SIZES.THREAD_INDENT, `${e.key}: no thread row at its end`);
    }
    // an agent's line to each of its blocks (drawn while lit), from its ring
    for (const e of lay.edges.filter((x) => x.side === 'agent')) {
      const a = lay.agents.find((x) => x.id === e.agent);
      assert.ok(Math.abs(e.from.x - (a.x + a.r + 4)) < 0.01 && Math.abs(e.from.y - a.y) < 0.01, `${e.key}: not from ${e.agent}'s ring`);
    }
    const row = (k) => lay.blocks.find((b) => b.key === k).row;
    assert.deepEqual([row('export:dev').cli, row('export:dev').repo, row('export:dev').branch], ['claude·opus', 'acme/webapp', 'fix/export-narrow']);
    assert.deepEqual([row('drag:dev').cwd, row('drag:dev').worktree, row('drag:dev').branch], ['wt-drag', true, 'fix/drag-drop-race']);
    assert.deepEqual([row('settings:arch').state, row('settings:arch').up], ['idle', 42]);
    assert.deepEqual([row('rel:rel').cli, row('rel:rel').up, row('rel:rel').branch], ['codex', 180, 'release/2.4.0']);
    // Alfred answers on your machine; no branch there, so the block names the directory he started in
    assert.deepEqual([row('alfred:alfred').where, row('alfred:alfred').cli, row('alfred:alfred').branch, row('alfred:alfred').dir], [workspace(lang).L.S.where.mac, 'claude·opus', '', '~/alfred']);
    assert.equal(lay.frames.find((f) => f.server).keys.length, 0, 'the server frame is drawn, and empty');
    // thread states: answering, waiting on you, quiet
    const th = (conv) => lay.cards.flatMap((c) => c.threads).find((t) => t.conv === conv);
    assert.deepEqual([th('export').state, th('settings').state, th('rel').state], ['on', 'you', 'quiet']);
    // no two card groups overlap
    const cs = lay.cards.slice().sort((a, b) => a.top - b.top);
    for (let i = 1; i < cs.length; i++) assert.ok(cs[i].top >= cs[i - 1].top + cs[i - 1].h, `${cs[i - 1].title} and ${cs[i].title} overlap`);
  });

  test(`${lang}: fitted, the board draws at 0.7 to 0.8 in the homepage's 810 x 558 and at 100% from 1200 wide`, () => {
    const { lay } = board(lang);
    const b = { width: lay.width, height: lay.height };
    const z = SX.fitScale(b, { width: 810, height: 558 });
    assert.ok(z >= 0.7 && z <= 0.8, `fit ${z} at 810 x 558`);
    assert.equal(SX.fitScale(b, { width: 1200, height: 1200 }), 1);
  });
}

test('the canvas: steps of 1.25 that stop on 100%, 30% to 200%, centred when smaller than the window', () => {
  const board = { width: 1000, height: 500 }, vp = { width: 1032, height: 600 };
  const fit = SX.fitView(board, vp);
  assert.deepEqual(fit, { z: 1, x: 16, y: 50 });
  assert.equal(SX.stepFactor(1, 1), 1.25);
  assert.equal(SX.stepFactor(0.9, 1), 1 / 0.9);
  assert.equal(SX.stepFactor(1.1, -1), 1 / 1.1);
  let v = fit;
  for (let i = 0; i < 10; i++) v = SX.zoomAt(v, SX.stepFactor(v.z, 1), { x: 500, y: 300 }, board, vp);
  assert.equal(v.z, 2);
  for (let i = 0; i < 20; i++) v = SX.zoomAt(v, SX.stepFactor(v.z, -1), { x: 500, y: 300 }, board, vp);
  assert.ok(Math.abs(v.z - 0.3) < 1e-9, `zoomed out to ${v.z}`);
  // panning a board larger than the window stops 16 past each edge
  const big = SX.panBy({ z: 2, x: 0, y: 0 }, 5000, 5000, board, vp);
  assert.deepEqual([big.x, big.y], [16, 16]);
});

test('folding: 8 items are all shown, 9 show 7 and a toggle; a picked tile past the fold takes the 7th place', () => {
  const ids = (n) => Array.from({ length: n }, (_, i) => 'a' + i);
  assert.deepEqual(SX.foldList(ids(8)), { shown: ids(8), hidden: 0, foldable: false });
  const f = SX.foldList(ids(9));
  assert.deepEqual([f.shown.length, f.hidden, f.foldable], [7, 2, true]);
  assert.equal(SX.foldList(ids(9), true).shown.length, 9);
  assert.deepEqual(SX.visibleTiles(ids(9), 'a8').shown, ['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a8']);
});

test('the agent strip: 46 px a face and the last cell is "add"; never fewer than two faces', () => {
  assert.deepEqual([280, 240, 390, 560, 100].map(SX.stripFit), [4, 3, 6, 10, 2]);
});

test('a dispatch capsule: 「@派工 · 12m」, hours past 60 minutes, or the sender ended', () => {
  const ov = { capDispatch: (k, a) => k + ' · ' + a, dispComment: '@派工', capEnded: '派工 · 发起会话已结束' };
  const now = Date.now();
  assert.equal(SX.capsuleText({ at: now - 12 * 60000 }, true, now, ov), '@派工 · 12m');
  assert.equal(SX.capsuleText({ at: now - 130 * 60000 }, true, now, ov), '@派工 · 2h');
  assert.equal(SX.capsuleText({ at: now }, false, now, ov), '派工 · 发起会话已结束');
});

test('three states: working, on standby, ended; only a turn mode of turn makes a row without a session', () => {
  assert.equal(SX.state({ run: true, idle: true }), 'run');
  assert.equal(SX.state({ run: false, idle: true }), 'idle');
  assert.equal(SX.state({ run: false }), 'ended');
  const members = { me: { kind: 'user' }, dev: { kind: 'agent', owner: 'me' } };
  const opts = { me: 'me', mac: 'Your Mac', cardOf: (r) => r.title };
  assert.equal(SX.sessionRows([{ id: 'x', title: 'x', answering: 'dev', turnMode: 'term' }], members, opts).length, 0);
  assert.equal(SX.sessionRows([{ id: 'x', title: 'x', answering: 'dev', turnMode: 'turn' }], members, opts).length, 1);
});

test('embedded: a board that fits only under 70% starts at 70%, left edge 16 in; one that fits at 70% or more is fitted', () => {
  const board = { width: 1052, height: 700 };
  const small = SX.embedStartView(board, { width: 545, height: 520 });
  assert.deepEqual([small.z, small.x], [0.7, 16]);
  assert.ok(SX.fitView(board, { width: 545, height: 520 }).z < 0.7);
  const wide = { width: 839, height: 541 };
  assert.deepEqual(SX.embedStartView(board, wide), SX.fitView(board, wide));
});
