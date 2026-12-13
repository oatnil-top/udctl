/* udctl homepage demo: the sessions view and the overview board, as pure functions (card 4bc39a0c, design note ebe93e71
   sections 3 to 5). Mirrors the product v0.202.0: sidebar rows = components/sessions/session-view.ts, board =
   pages/workspaces-v2-page/overview/overview-layout.ts (same constants, same two-width interpolation, same stacking).
   Left out on purpose (note section 5, "not drawn"): more than four idle per frame, subscription lines, one server
   session on several threads, cordoned machines, and the head-truncation rules.
   No DOM here. ui.js draws what these return; scripts/demo-tests/sessions.test.mjs checks them under node.
   Classic script with a CommonJS export, like engine.js. */
(function (root) {
'use strict';

/* A session object in the data is { actor, where, run, idle, sec }: run = working, idle = open on standby, neither = ended. */
function state(s) { return s.run ? 'run' : s.idle ? 'idle' : 'ended'; }

/* The rows the sidebar's sessions view lists, which the board and the tab counts also read.
   opts: { me, server: the server's name in this language, cardOf(row): the card a row's session sits on }.
   One row per running or idle session of one of my agents; plus, for a conversation my agent is answering from the
   server (engine.js mode 'turn', no session of its own), one running row on the server.
   Someone else's agent (the quote helper) is not listed: the product lists only what runs for you. */
function sessionRows(rows, members, opts) {
  var out = [];
  var mine = function (id) { var m = members[id]; return !!m && m.kind === 'agent' && m.owner === opts.me; };
  rows.forEach(function (r) {
    (r.sessions || []).forEach(function (s) {
      var st = state(s);
      if (st === 'ended' || !mine(s.actor)) return;
      out.push({ key: r.id + ':' + s.actor, conv: r.id, actor: s.actor, name: r.title, card: opts.cardOf(r), where: s.where, state: st, sec: s.sec, server: false });
    });
    var a = r.answering;
    var turn = a && mine(a) && (!r.turnMode || r.turnMode === 'turn') && !(r.sessions || []).some(function (s) { return s.actor === a && s.run; });
    if (turn) out.push({ key: r.id + ':' + a, conv: r.id, actor: a, name: r.title, card: opts.cardOf(r), where: opts.server, state: 'run', sec: r.turnSec || 0, server: true });
  });
  /* working first, the shortest clock first; idle keep the data's order */
  var run = out.filter(function (x) { return x.state === 'run'; }).sort(function (x, y) { return x.sec - y.sec; });
  return run.concat(out.filter(function (x) { return x.state === 'idle'; }));
}
function runningOf(list) { return list.filter(function (x) { return x.state === 'run'; }); }
/* 「N 个 agent 在干活」: distinct agents among the working rows */
function workingAgents(list) { var seen = {}; runningOf(list).forEach(function (x) { seen[x.actor] = 1; }); return Object.keys(seen).length; }
function runningBy(list, actor) { return runningOf(list).filter(function (x) { return x.actor === actor; }).length; }

/* ---------- the board (product overview-layout.ts) ---------- */
var MAX_W = 1040, MIN_W = 684, MIN_SCALE = 0.85;
var WIDE = { marginL: 24, agentW: 190, gap1: 144, frameW: 264, gap2: 164, cardW: 230 };
var NARROW = { marginL: 12, agentW: 150, gap1: 56, frameW: 218, gap2: 56, cardW: 180 };
var INSET = 14, TOP = 34, AGENT_H = 44, FRAME_HEAD = 34, FRAME_GAP = 16, FRAME_PAD = 4, BLOCK_H = 44, BLOCK_GAP = 8, CARD_H = 36, NODE_GAP = 10, REST_LABEL_H = 18, REST_ROW_H = 26;
var SERVER = '__server';

/* between 684 and 1040 the board is as wide as the room and each column sits between its two widths */
function geometry(avail) {
  var width = Math.round(Math.min(MAX_W, Math.max(MIN_W, avail)));
  var t = (width - MIN_W) / (MAX_W - MIN_W);
  var at = function (k) { return Math.round(NARROW[k] + (WIDE[k] - NARROW[k]) * t); };
  var agentX = at('marginL'), agentW = at('agentW'), frameX = agentX + agentW + at('gap1'), frameW = at('frameW'), cardX = frameX + frameW + at('gap2');
  return { width: width, agentX: agentX, agentW: agentW, gap1: at('gap1'), frameX: frameX, frameW: frameW, gap2: at('gap2'), blockX: frameX + INSET, blockW: frameW - 2 * INSET, cardX: cardX, cardW: at('cardW'), marginR: width - cardX - at('cardW') };
}
/* under 684 the board shrinks, never below 0.85; past that it scrolls sideways by itself */
function scaleFor(avail, width) { return Math.min(1, Math.max(MIN_SCALE, avail / width)); }

var avg = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0) / xs.length; };
/* nodes that want a centre height, top-down, each at least gap below the last; returns the bottom */
function stack(nodes, h, gap) {
  nodes.sort(function (a, b) { return a.want - b.want; });
  var bottom = TOP;
  nodes.forEach(function (n) { n.y = Math.max(n.want, bottom + h / 2); bottom = n.y + h / 2 + gap; });
  return bottom;
}

/* list: sessionRows(); machines: D.MACHINES rows [name, 'on'|'off', ...]; agents: my agents [{ id, name }] in order;
   server: the server's name (a row whose where is it goes to the dashed frame). */
function layout(list, machines, agents, avail, server) {
  var g = geometry(avail);
  var rank = {};
  list.forEach(function (x) { if (rank[x.actor] === undefined) rank[x.actor] = Object.keys(rank).length; });
  var frameOf = function (x) { return x.where === server ? SERVER : x.where; };
  /* frames: online machines, the server, offline machines; a machine a session names that the list lacks counts as online */
  var known = machines.map(function (m) { return { key: m[0], name: m[0], online: m[1] === 'on' }; });
  list.forEach(function (x) { var k = frameOf(x); if (k !== SERVER && !known.some(function (f) { return f.key === k; })) known.push({ key: k, name: k, online: true }); });
  var order = known.filter(function (f) { return f.online; }).concat([{ key: SERVER, name: server, online: true, server: true }], known.filter(function (f) { return !f.online; }));
  var frames = [], blocks = [], y = TOP;
  order.forEach(function (f) {
    var mine = list.filter(function (x) { return frameOf(x) === f.key; }).sort(function (a, b) { return (rank[a.actor] - rank[b.actor]) || ((b.state === 'run') - (a.state === 'run')); });
    var h = FRAME_HEAD + (mine.length ? mine.length * (BLOCK_H + BLOCK_GAP) + FRAME_PAD : 0);
    mine.forEach(function (x, i) { var top = y + FRAME_HEAD + i * (BLOCK_H + BLOCK_GAP); blocks.push({ key: x.key, row: x, frame: f.key, x: g.blockX, y: top, cy: top + BLOCK_H / 2 }); });
    frames.push({ key: f.key, name: f.name, server: !!f.server, online: f.online, x: g.frameX, y: y, w: g.frameW, h: h,
      running: mine.filter(function (x) { return x.state === 'run'; }).length, idle: mine.filter(function (x) { return x.state === 'idle'; }).length,
      keys: mine.map(function (x) { return x.key; }) });
    y += h + FRAME_GAP;
  });
  var edges = [];
  /* agents: level with the average of their blocks, then stacked so none overlap */
  var nodes = Object.keys(rank).map(function (id) {
    var bs = blocks.filter(function (b) { return b.row.actor === id; });
    var named = agents.filter(function (a) { return a.id === id; })[0];
    return { id: id, name: named ? named.name : id, x: g.agentX, y: 0, want: avg(bs.map(function (b) { return b.cy; })),
      running: bs.filter(function (b) { return b.row.state === 'run'; }).length, idle: bs.filter(function (b) { return b.row.state === 'idle'; }).length,
      keys: bs.map(function (b) { return b.key; }), ends: bs };
  });
  var agentBottom = stack(nodes, AGENT_H, NODE_GAP);
  var rest = agents.filter(function (a) { return rank[a.id] === undefined; });
  var restY = agentBottom + 8, restH = REST_LABEL_H + rest.length * REST_ROW_H;
  if (rest.length) agentBottom = restY + restH;
  nodes.forEach(function (a) { a.ends.forEach(function (b) {
    edges.push({ key: 'a:' + b.key, side: 'agent', kind: b.row.state === 'run' ? 'on' : 'idle', lit: b.key, from: { x: g.agentX + g.agentW, y: a.y }, to: { x: g.blockX, y: b.cy } });
  }); });
  /* cards: one node per card title; level with its working blocks, else with all of them */
  var cmap = {}, corder = [];
  blocks.forEach(function (b) {
    var t = b.row.card; if (!cmap[t]) { cmap[t] = { title: t, links: [] }; corder.push(t); }
    cmap[t].links.push({ key: b.key, cy: b.cy, kind: b.row.state === 'run' ? 'on' : 'idle' });
  });
  var cards = corder.map(function (t) {
    var c = cmap[t], on = c.links.filter(function (l) { return l.kind === 'on'; });
    return { title: t, x: g.cardX, y: 0, want: avg((on.length ? on : c.links).map(function (l) { return l.cy; })), sessions: c.links.length, keys: c.links.map(function (l) { return l.key; }), links: c.links };
  });
  var cardBottom = stack(cards, CARD_H, NODE_GAP);
  cards.forEach(function (c) { c.links.forEach(function (l) {
    edges.push({ key: 'c:' + l.key, side: 'card', kind: l.kind, lit: l.key, from: { x: g.blockX + g.blockW, y: l.cy }, to: { x: g.cardX, y: c.y } });
  }); });
  return { geometry: g, width: g.width, height: Math.max(y, agentBottom, cardBottom) + 8, frames: frames, blocks: blocks,
    agents: nodes.map(function (a) { return { id: a.id, name: a.name, x: a.x, y: a.y, running: a.running, idle: a.idle, keys: a.keys }; }),
    rest: rest, restY: restY, restH: restH,
    cards: cards.map(function (c) { return { title: c.title, x: c.x, y: c.y, sessions: c.sessions, keys: c.keys }; }), edges: edges };
}
/* a line: a horizontal S-curve between its ends */
function edgePath(e) {
  var r = function (n) { return Math.round(n * 10) / 10; }, mx = r((e.from.x + e.to.x) / 2);
  return 'M' + r(e.from.x) + ' ' + r(e.from.y) + 'C' + mx + ' ' + r(e.from.y) + ' ' + mx + ' ' + r(e.to.y) + ' ' + r(e.to.x) + ' ' + r(e.to.y);
}

/* One folding rule for long agent lists (product lib/fold-list.ts, card 549b1ec0): the new-conversation tiles and the
   overview's agent lists show the first `limit` (7) and fold the rest behind a "show all N" toggle; one item over the
   limit is shown rather than folded. foldable: whether the toggle is drawn, also while expanded. */
var FOLD_LIMIT = 7;
function foldList(items, expanded, limit) {
  limit = limit || FOLD_LIMIT;
  var foldable = items.length > limit + 1;
  if (expanded || !foldable) return { shown: items.slice(), hidden: 0, foldable: foldable };
  return { shown: items.slice(0, limit), hidden: items.length - limit, foldable: foldable };
}
/* the new-conversation tiles (product new-tab/new-conversation.ts visibleTiles): the picked one always stays in view */
function visibleTiles(ids, picked, expanded) {
  var f = foldList(ids, expanded);
  if (f.hidden && ids.indexOf(picked) >= 0 && f.shown.indexOf(picked) < 0) f.shown[FOLD_LIMIT - 1] = picked;
  return f;
}

var DemoSessions = { foldList: foldList, visibleTiles: visibleTiles, state: state, sessionRows: sessionRows, runningOf: runningOf, workingAgents: workingAgents, runningBy: runningBy, geometry: geometry, scaleFor: scaleFor, layout: layout, edgePath: edgePath,
  SIZES: { AGENT_H: AGENT_H, FRAME_HEAD: FRAME_HEAD, BLOCK_H: BLOCK_H, CARD_H: CARD_H, REST_LABEL_H: REST_LABEL_H, REST_ROW_H: REST_ROW_H, MIN_W: MIN_W, MAX_W: MAX_W, MIN_SCALE: MIN_SCALE }, SERVER: SERVER };
root.DemoSessions = DemoSessions;
if (typeof module === 'object' && module.exports) module.exports = DemoSessions;
})(typeof window !== 'undefined' ? window : globalThis);
