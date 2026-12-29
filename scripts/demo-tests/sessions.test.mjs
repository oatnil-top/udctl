// sessions.js of the homepage demo: the sidebar's session rows and the overview board (card 4bc39a0c, design note
// ebe93e71 sections 3 to 5 and 11; redrawn after the product v0.205.0 by card 85aef998, note 407c83e2 sections 2 and 7,
// width corrected to 1052 by note b09af2c3; agents on your machine by card 20659489). Run: npm run test:demo
import test from 'node:test';
import assert from 'node:assert/strict';
import { sessions as SX, workspace } from './load.mjs';

for (const lang of ['zh', 'en']) {
  test(`${lang}: the starting data gives 4 working, 3 on standby, 3 agents at work`, () => {
    const { list } = workspace(lang);
    assert.equal(SX.runningOf(list).length, 4);
    assert.equal(list.filter((x) => x.state === 'idle').length, 3); // designer and tester stopped at a box, release idle
    assert.equal(SX.workingAgents(list), 3);
    // working first, shortest clock first: Alfred's turn (48 s) leads
    assert.deepEqual(list.map((x) => x.key), ['alfred:alfred', 'export:dev', 'drag:dev', 'empty:arch', 'settings:arch', 'login-reg:tester', 'rel:rel']);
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

  test(`${lang}: working agents come first on the tiles, the rest in their own order`, () => {
    const { list, agents } = workspace(lang);
    assert.deepEqual(SX.runningFirst(agents, list).map((a) => a.id), ['alfred', 'dev', 'arch', 'tester', 'rel', 'docs', 'infra', 'blog']);
  });

  const board = (lang) => { const w = workspace(lang); return { ...w, lay: SX.layout(w.list, w.D.MACHINES, w.agents, { server: w.D.SERVER, me: 'me', links: w.D.LINKS }) }; };

  test(`${lang}: the agent graph: dev in the middle, Alfred and tester on the first ring, tester on standby (stopped at a box)`, () => {
    const { lay } = board(lang);
    const at = (id) => lay.agents.find((a) => a.id === id);
    const dev = at('dev'), alfred = at('alfred'), tester = at('tester');
    assert.equal(dev.lone, false);
    // ring 1 at 107 from dev (sepFor(84)): Alfred straight up, tester straight down
    assert.ok(Math.abs(alfred.x - dev.x) < 0.01 && Math.abs(dev.y - alfred.y - 107) < 0.01, `Alfred at ${alfred.x},${alfred.y}, dev at ${dev.x},${dev.y}`);
    assert.ok(Math.abs(tester.x - dev.x) < 0.01 && Math.abs(tester.y - dev.y - 107) < 0.01, `tester at ${tester.x},${tester.y}`);
    assert.deepEqual([dev.ring, alfred.ring, tester.ring], ['working', 'working', 'idle']);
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

test('a session stopped at a choice or permission box is still on standby in every count, and says so on its row (card e66ea644)', () => {
  const members = { dev: { kind: 'agent', owner: 'me' } }, opts = { me: 'me', mac: 'Mac', cardOf: () => '' };
  const rows = SX.sessionRows([{ id: 'a', title: 'a', sessions: [{ actor: 'dev', where: 'Mac', idle: true, ask: true }] }, { id: 'b', title: 'b', sessions: [{ actor: 'dev', where: 'Mac', idle: true }] }], members, opts);
  assert.deepEqual(rows.map((x) => [x.state, x.ask]), [['idle', true], ['idle', false]]);
  for (const lang of ['zh', 'en']) {
    const asks = workspace(lang).D.ROWS.flatMap((r) => r.sessions || []).filter((s) => s.ask);
    assert.deepEqual(asks.map((x) => x.actor), ['arch', 'tester'], lang + ': the starting data shows two, designer (whose conversation waits too) and tester (card f452a540)');
    assert.ok(asks.every((x) => x.idle && !x.run), lang + ': open and not working');
    assert.ok(asks.every((x) => x.box && x.box.text && x.box.yes && x.box.no && x.waited > 0), lang + ': each has its box to answer and how long it has waited (card e4b6dbec)');
  }
});

test('embedded: a board that fits only under 70% starts at 70%, left edge 16 in; one that fits at 70% or more is fitted', () => {
  const board = { width: 1052, height: 700 };
  const small = SX.embedStartView(board, { width: 545, height: 520 });
  assert.deepEqual([small.z, small.x], [0.7, 16]);
  assert.ok(SX.fitView(board, { width: 545, height: 520 }).z < 0.7);
  const wide = { width: 839, height: 541 };
  assert.deepEqual(SX.embedStartView(board, wide), SX.fitView(board, wide));
});

test('a square ring reaches further out toward its corners, not at all straight across', () => {
  assert.equal(SX.squareExtra(21, 1, 0), 0);
  assert.equal(SX.squareExtra(21, 0, -1), 0);
  const c = SX.squareExtra(21, Math.SQRT1_2, Math.SQRT1_2);
  assert.ok(c > 3 && c < 21 * (Math.SQRT2 - 1), `at 45 degrees ${c}`);
});

// ---------- the board at phone width (card 531b6277): sessions.js layoutTall ----------
// 334, 364 and 404 are what the demo gets inside the homepage on a 360, 390 and 430 wide phone; the other three are the
// demo opened in a window of its own
const PHONE = [334, 364, 404, 360, 390, 430];
const tallOf = (lang, width, extra = {}) => {
  const { D, list, agents } = workspace(lang);
  return { D, list, agents, lay: SX.layoutTall(list, D.MACHINES, agents, { server: D.SERVER, me: 'me', links: D.LINKS, width, ...extra }) };
};
const agentBoxes = (lay) => lay.agents.map((a) => ({ id: 'agent ' + a.id, ...SX.tallBox(a) }));
// every box a line must stay out of: agents with their names, session blocks, cards with their thread rows
const solids = (lay) => [
  ...agentBoxes(lay),
  ...lay.blocks.map((b) => ({ id: 'block ' + b.key, x: b.x, y: b.y, w: lay.geometry.blockW, h: lay.sizes.BLOCK_H })),
  ...lay.cards.map((c) => ({ id: 'card ' + c.title, x: c.x, y: c.top, w: lay.geometry.cardW, h: c.h })),
];
const segments = (e) => e.points.slice(1).map((p, i) => [e.points[i], p]);
const inside = ([a, b], r) => Math.max(a.x, b.x) > r.x + 0.5 && Math.min(a.x, b.x) < r.x + r.w - 0.5 && Math.max(a.y, b.y) > r.y + 0.5 && Math.min(a.y, b.y) < r.y + r.h - 0.5;
const crossings = (edges) => {
  let n = 0;
  const segs = edges.map((e) => segments(e));
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) for (const [a, b] of segs[i]) for (const [c, d] of segs[j]) {
    const h = a.y === b.y ? [a, b] : c.y === d.y ? [c, d] : null, v = a.x === b.x ? [a, b] : c.x === d.x ? [c, d] : null;
    if (!h || !v || h === v || (h[0] === a) === (v[0] === a)) continue;
    const x = v[0].x, y = h[0].y;
    if (x > Math.min(h[0].x, h[1].x) + 0.5 && x < Math.max(h[0].x, h[1].x) - 0.5 && y > Math.min(v[0].y, v[1].y) + 0.5 && y < Math.max(v[0].y, v[1].y) - 0.5) n++;
  }
  return n;
};

for (const lang of ['zh', 'en']) {
  test(`${lang} phone: at every width all of it is there and inside the width, nothing to swipe sideways for`, () => {
    for (const w of PHONE) {
      const { list, lay, D } = tallOf(lang, w);
      assert.equal(lay.tall, true); assert.equal(lay.width, w);
      assert.deepEqual(lay.blocks.map((b) => b.key).sort(), list.map((x) => x.key).sort(), 'a block per session');
      assert.deepEqual(lay.frames.map((f) => f.name), D.MACHINES.filter((m) => m[1] === 'on').map((m) => m[0]).concat([D.SERVER], D.MACHINES.filter((m) => m[1] !== 'on').map((m) => m[0])));
      assert.equal(lay.cards.reduce((n, c) => n + c.threads.length, 0), new Set(list.map((x) => x.conv)).size, 'a row per thread');
      assert.deepEqual(lay.links.map((l) => [l.key, !!l.d]), [['alfred>dev', true], ['dev>tester', true]], 'both dispatch lines drawn as lines');
      assert.deepEqual(lay.more, []);
      const boxes = [...solids(lay), ...lay.frames.map((f) => ({ id: 'frame ' + f.name, x: f.x, y: f.y, w: f.w, h: f.h })), ...lay.rest.map((r) => ({ id: 'rest ' + r.id, x: r.x, y: r.y, w: r.w, h: 1 }))];
      for (const b of boxes) assert.ok(b.x >= 0 && b.x + b.w <= w && b.y >= 0 && b.y + b.h <= lay.height, `${w}: ${b.id} at ${b.x}..${b.x + b.w}`);
      for (const e of lay.edges) for (const p of e.points) assert.ok(p.x >= 2 && p.x <= w - 2 && p.y <= lay.height, `${w}: ${e.key} reaches x ${p.x}`);
    }
  });

  test(`${lang} phone: top to bottom: the agents, then each machine, each session with its card and thread right under it`, () => {
    const { lay, list } = tallOf(lang, 364), Z = lay.sizes;
    const first = lay.frames[0];
    assert.ok(Math.max(...agentBoxes(lay).map((b) => b.y + b.h)) < first.y, 'agents above the first machine');
    assert.ok(first.y <= 300, `the first machine starts at ${first.y}, on the first screen`);
    for (const c of lay.cards) {
      const b = lay.blocks.find((q) => q.key === c.under), f = lay.frames.find((q) => q.key === b.frame);
      assert.ok(c.keys.includes(c.under));
      assert.ok(c.top >= b.y + Z.BLOCK_H && c.top - (b.y + Z.BLOCK_H) <= 8, `${c.title} starts ${c.top - b.y - Z.BLOCK_H} under its session`);
      assert.ok(c.top + c.h <= f.y + f.h, `${c.title} is inside ${f.name}`);
      assert.ok(c.x > b.x, 'set in from its session');
    }
    assert.equal(lay.cards.length, new Set(list.map((x) => x.card)).size);
    // nothing sits on anything else
    const all = solids(lay).filter((r) => !r.id.startsWith('agent'));
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.ok(all[i].y + all[i].h <= all[j].y || all[j].y + all[j].h <= all[i].y, `${all[i].id} and ${all[j].id} overlap`);
  });

  test(`${lang} phone: every session has a line to its thread and its agent a line to it; lines run beside things, never across them`, () => {
    for (const w of PHONE) {
      const { lay, list } = tallOf(lang, w), g = lay.geometry, all = solids(lay), Z = lay.sizes;
      for (const x of list) {
        const c = lay.edges.find((e) => e.key === 'c:' + x.key), a = lay.edges.find((e) => e.key === 'a:' + x.key), b = lay.blocks.find((q) => q.key === x.key);
        const th = lay.cards.flatMap((q) => q.threads).find((t) => t.conv === x.conv);
        // the starting data has one session per card: each line is the short one, from the session's foot to its thread's left
        assert.equal(c.near, true);
        assert.deepEqual([c.from, c.to], [{ x: b.x + SX.TALL.FOOT_X, y: b.y + Z.BLOCK_H }, { x: g.cardX, y: th.y }], `${x.key} to its thread`);
        assert.ok(c.to.y - c.from.y <= 70, `${x.key}: ${c.to.y - c.from.y} px from session to thread`);
        assert.deepEqual(a.to, { x: b.x, y: b.cy }, `${x.key} from its agent`);
        assert.equal(a.way, 'down');
      }
      assert.equal(lay.lanes, 0);
      for (const e of lay.edges) for (const s of segments(e)) for (const r of all) assert.ok(!inside(s, r), `${w}: ${e.key} runs across ${r.id}`);
      assert.equal(crossings(lay.edges.filter((e) => e.side === 'card')), 0, 'no session line crosses another');
    }
  });

  test(`${lang} phone: a finger's height, and the lines of one lit agent share the left edge`, () => {
    const { lay } = tallOf(lang, 334), Z = lay.sizes;
    assert.ok(Z.BLOCK_H >= 44 && Z.THREAD_H >= 40 && Z.FRAME_HEAD >= 36 && Z.CARD_HEAD_H >= 36);
    for (const b of agentBoxes(lay)) assert.ok(b.w >= 34 && b.h >= 44, `${b.id} is ${b.w} x ${b.h}`);
    assert.ok(lay.geometry.blockW >= 236, `a block is ${lay.geometry.blockW} wide, the wide board's is 236`);
    const dev = lay.edges.filter((e) => e.agent === 'dev');
    assert.equal(dev.length, 2);
    for (const e of dev) assert.ok(e.points.some((p) => p.x === SX.TALL.WIRE_X) && SX.TALL.WIRE_X < lay.geometry.frameX);
  });
}

// made-up workspaces, for what the starting data never reaches
const made = (n, links, where = () => 'm1') => {
  const agents = Array.from({ length: n }, (_, i) => ({ id: 'a' + i, name: 'bot' + i }));
  const list = agents.map((a, i) => ({ key: 'c' + i + ':' + a.id, conv: 'c' + i, actor: a.id, name: 'thread ' + i, card: 'card ' + i, waiting: false, ago: i, where: where(i), state: i % 2 ? 'run' : 'idle', sec: i }));
  return { agents, list, links: links.map(([f, t]) => ({ from: 'a' + f, to: 'a' + t })) };
};
test('phone: the graph holds one agent with six round it at 334; a seventh partner or a second ring is drawn small with its lines as rows', () => {
  const star = (k) => made(k + 1, Array.from({ length: k }, (_, i) => [0, i + 1]));
  const six = star(6), l6 = SX.layoutTall(six.list, [['m1', 'on']], six.agents, { server: 's', me: 'me', links: six.links, width: 334 });
  assert.deepEqual(l6.more, []); assert.equal(l6.links.filter((l) => l.d).length, 6);
  for (const b of l6.agents.map((a) => SX.tallBox(a))) assert.ok(b.x >= 0 && b.x + b.w <= 334);
  const deep = made(9, [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 7], [7, 8]]);
  const l = SX.layoutTall(deep.list, [['m1', 'on']], deep.agents, { server: 's', me: 'me', links: deep.links, width: 334 });
  assert.deepEqual(l.more, ['a7', 'a8']);
  assert.deepEqual(l.links.filter((x) => x.row).map((x) => x.key), ['a1>a7', 'a7>a8']);
  assert.equal(l.links.filter((x) => x.d).length, 6);
  for (const id of l.more) { const a = l.agents.find((x) => x.id === id); assert.ok(a.more && a.lone && a.keys.length === 1, `${id} is still there, small, with its session`); }
  // rows, small avatars and the graph do not sit on each other
  const rows = l.links.filter((x) => x.row).map((x) => x.row), boxes = l.agents.map((a) => SX.tallBox(a)).concat(rows);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const p = boxes[i], q = boxes[j];
    assert.ok(p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y, `boxes ${i} and ${j} overlap`);
  }
});

test('phone: a lit agent\'s line leaves downward, else to the left, else over the top, and says when none is free', () => {
  const n = (id, x, y) => ({ id, x, y, r: 17, nameW: 56 });
  const me = n('me', 160, 100), ch = [200], top = 20;
  assert.equal(SX.wireRoute(me, [me], ch, top).way, 'down');
  assert.equal(SX.wireRoute(me, [me, n('below', 160, 160)], ch, top).way, 'left');
  assert.equal(SX.wireRoute(me, [me, n('below', 160, 160), n('left', 70, 100)], ch, top).way, 'up');
  const shut = SX.wireRoute(me, [me, n('below', 160, 160), n('left', 70, 100), n('above', 160, 40)], ch, top);
  assert.equal(shut.way, 'under');
  assert.deepEqual(shut.points.at(-1), { x: SX.TALL.WIRE_X, y: 200 });
});

test('phone: a card with several sessions sits under the last; the others reach it by a lane right of the frames, also from another machine', () => {
  const agents = ['a', 'b', 'c'].map((id) => ({ id, name: id }));
  const row = (actor, conv, where) => ({ key: conv + ':' + actor, conv, actor, name: conv, card: 'one card', waiting: false, ago: 1, where, state: 'run', sec: 1 });
  const list = [row('a', 't1', 'm1'), row('b', 't1', 'm1'), row('c', 't2', 'm2')];
  const l = SX.layoutTall(list, [['m1', 'on'], ['m2', 'on']], agents, { server: 's', me: 'me', links: [], width: 334 }), g = l.geometry;
  assert.equal(l.cards.length, 1); assert.equal(l.cards[0].under, 't2:c'); assert.equal(l.cards[0].threads.length, 2);
  const e = Object.fromEntries(l.edges.filter((x) => x.side === 'card').map((x) => [x.session, x]));
  assert.equal(e['t2:c'].near, true);
  for (const k of ['t1:a', 't1:b']) {
    assert.equal(e[k].near, false);
    assert.ok(e[k].points[1].x >= g.frameX + g.frameW + 6 && e[k].points[1].x <= 332, 'its lane is right of the frames');
    assert.deepEqual(e[k].to, { x: g.cardX + g.cardW, y: l.cards[0].threads.find((t) => t.conv === 't1').y });
  }
  assert.equal(e['t1:a'].points[1].x, e['t1:b'].points[1].x, 'two sessions of one thread share its lane');
  assert.equal(l.lanes, 1);
  const all = solids(l);
  for (const x of l.edges) for (const sg of segments(x)) for (const r of all) assert.ok(!inside(sg, r), `${x.key} runs across ${r.id}`);
});

test('phone: many sessions make the page longer, never narrower than a block can be read; past 14 lanes side by side they are shared', () => {
  const big = made(20, []), l = SX.layoutTall(big.list, [['m1', 'on']], big.agents, { server: 's', me: 'me', links: [], width: 334 });
  assert.equal(l.blocks.length, 20); assert.equal(l.cards.length, 20); assert.equal(l.lanes, 0);
  assert.equal(l.geometry.blockW, 334 - 14 - 14 - 24);
  // 16 threads with two sessions each, the second sessions all below the first: 16 lanes wanted, 14 drawn
  const agents = Array.from({ length: 32 }, (_, i) => ({ id: 'a' + i, name: 'bot' + i }));
  const list = agents.map((a, i) => ({ key: 'c' + (i % 16) + ':' + a.id, conv: 'c' + (i % 16), actor: a.id, name: 't', card: 'card ' + (i % 16), waiting: false, ago: i, where: 'm1', state: 'idle', sec: 0 }));
  const l2 = SX.layoutTall(list, [['m1', 'on']], agents, { server: 's', me: 'me', links: [], width: 334 });
  assert.equal(l2.lanes, 16);
  assert.equal(new Set(l2.edges.filter((e) => e.side === 'card' && !e.near).map((e) => e.points[1].x)).size, 14);
  assert.ok(l2.geometry.blockW >= 220, `block ${l2.geometry.blockW} wide`);
  for (const e of l2.edges) for (const p of e.points) assert.ok(p.x >= 2 && p.x <= 332);
});

test('phone: a corner is rounded and the line still ends where it should', () => {
  assert.equal(SX.orthoPath([{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 30 }], 5), 'M0 0L15 0Q20 0 20 5L20 30');
  assert.equal(SX.orthoPath([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 30 }], 5), 'M0 0L2 0Q4 0 4 2L4 30');
});
