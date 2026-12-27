/* udctl homepage demo: the sessions view and the overview board, as pure functions (card 4bc39a0c, then card 85aef998,
   design note 407c83e2 section 2). Mirrors the product v0.205.0 (ud-all-in-one 687ed18e1): sidebar rows =
   components/sessions/session-view.ts; board = pages/workspaces-v2-page/overview/ overview-layout.ts (three columns,
   same constants, cards with their thread rows), agent-graph.ts (the agents as rings round the one with the most
   lines), board-view.ts (the canvas's zoom and pan), link-capsule.ts (a dispatch line's capsule).
   Left out on purpose (note 407c83e2 section 2, "still not drawn"): splitting into more columns (chooseColumns),
   dragging avatars, more than four idle per frame, more than four threads per card, thread lines between agents,
   subscription lines; and from agent-graph.ts the obstacle search for a bowed line (every line the demo's data and
   scripts can make runs along the ring tree, which is straight).
   No DOM here. ui.js draws what these return; scripts/demo-tests/sessions.test.mjs checks them under node.
   Classic script with a CommonJS export, like engine.js. */
(function (root) {
'use strict';

/* A session object in the data is { actor, where, run, idle, sec }: run = working, idle = open on standby, neither = ended.
   Optional, for the block's lines 2 and 3: branch, cwd (only a worktree's, which the block names), worktree, up (minutes). */
function state(s) { return s.run ? 'run' : s.idle ? 'idle' : 'ended'; }

/* The rows the sidebar's sessions view lists, which the board and the tab counts also read.
   opts: { me, mac: your machine's name in this language, cardOf(row): the card a row's session sits on }.
   One row per running or idle session of one of my agents; plus, while my agent answers with no session object of its
   own (engine.js mode 'turn': Alfred), one running row on your machine, where agents answer since v0.210.
   Someone else's agent (the quote helper) is not listed: the product lists only what runs for you.
   Each row also carries what the board writes: its conversation (the thread row), whether that waits on you, how long
   ago it moved, and the block's CLI, repository, branch, worktree directory, the
   agent's own directory (written when there is no branch) and uptime. */
function sessionRows(rows, members, opts) {
  var out = [];
  var mine = function (id) { var m = members[id]; return !!m && m.kind === 'agent' && m.owner === opts.me; };
  var base = function (r, actor) { return { key: r.id + ':' + actor, conv: r.id, actor: actor, name: r.title, card: opts.cardOf(r), waiting: !!r.needBy, ago: r.ago || 0 }; };
  rows.forEach(function (r) {
    (r.sessions || []).forEach(function (s) {
      var st = state(s), m = members[s.actor];
      if (st === 'ended' || !mine(s.actor)) return;
      var x = base(r, s.actor);
      x.where = s.where; x.state = st; x.sec = s.sec;
      x.cli = m.cli || null; x.repo = s.branch ? m.repo || '' : ''; x.branch = s.branch || ''; x.cwd = s.cwd || ''; x.dir = m.dir || ''; x.worktree = !!s.worktree; x.up = s.up || 0;
      out.push(x);
    });
    var a = r.answering;
    var turn = a && mine(a) && (!r.turnMode || r.turnMode === 'turn') && !(r.sessions || []).some(function (s) { return s.actor === a && s.run; });
    if (turn) {
      var y = base(r, a);
      y.where = opts.mac; y.state = 'run'; y.sec = r.turnSec || 0; y.cwd = ''; y.dir = members[a].dir || '';
      y.cli = members[a].cli || null; y.repo = ''; y.branch = ''; y.worktree = false; y.up = 0; y.turn = true;
      out.push(y);
    }
  });
  /* working first, the shortest clock first; idle keep the data's order */
  var run = out.filter(function (x) { return x.state === 'run'; }).sort(function (x, y) { return x.sec - y.sec; });
  return run.concat(out.filter(function (x) { return x.state === 'idle'; }));
}
function runningOf(list) { return list.filter(function (x) { return x.state === 'run'; }); }
/* 「N 个 agent 在干活」: distinct agents among the working rows */
function workingAgents(list) { var seen = {}; runningOf(list).forEach(function (x) { seen[x.actor] = 1; }); return Object.keys(seen).length; }
function runningBy(list, actor) { return runningOf(list).filter(function (x) { return x.actor === actor; }).length; }

/* the new tab's tiles list working agents first; a stable sort (product lib/agents running-first) */
function runningFirst(agents, list) { return agents.filter(function (a) { return runningBy(list, a.id); }).concat(agents.filter(function (a) { return !runningBy(list, a.id); })); }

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

/* ---------- the agent graph (product agent-graph.ts) ---------- */
var GRAPH_R = 17, LONE_R = 13, RING_GAP = 4, NAME_GAP = 6, NAME_H = 14, LONE_TOGGLE_H = 26, MAX_RING = 3;
var NAME_W_MIN = 84, NAME_W_MAX = 140, NAME_SLACK = 4;
var BOW_MAX = 70, LANE = 5, LONE_SPACE = 8, LONE_LANE = 40, LONE_ROW_H = 54, LONE_WIRE_GAP = 4, LONE_LABEL_H = 38;
var ARROW_L = 12, ARROW_W = 12, ARROW_LIT_SCALE = 2.4 / 1.7, ARROW_NAME_GAP = 2;
/* a name's width at 11px semibold, from its characters (the product's estimate, no DOM) */
function nameWidth(name) {
  var w = 0;
  Array.from(name).forEach(function (ch) {
    w += /[⺀-鿿가-힯＀-￯]/.test(ch) ? 11 : /[iltrfjI\-.()]/.test(ch) ? 4 : ch === ' ' ? 2.5
      : /[mw]/.test(ch) ? 9.5 : /[MW]/.test(ch) ? 10.5 : /[CDGHNOQUA]/.test(ch) ? 8.5 : /[A-Z0-9]/.test(ch) ? 7.5 : 6.5;
  });
  return Math.ceil(w);
}
function loneNameWidth(name, rowW) {
  var est = Math.ceil((nameWidth(name) * 10) / 11) + NAME_SLACK;
  return Math.min(NAME_W_MAX, rowW, Math.max(2 * (LONE_R + RING_GAP), est));
}
/* closest two graph centres may be for names nameW wide: a node box's diagonal plus a little */
function sepFor(nameW) { return Math.ceil(Math.hypot(nameW, 2 * (GRAPH_R + RING_GAP) + NAME_GAP - RING_GAP + NAME_H)) + 4; }

/* Where each linked agent stands, relative to the circle's centre: the one with the most partners in the middle,
   ring n holding those n steps from it; ring 1 evenly from straight up, linked neighbours side by side; further out
   under the one it hangs from; neighbours pushed apart to `sep`. */
function ringPlaces(ids, lines, sep) {
  var rank = {}, nb = {};
  ids.forEach(function (id, i) { rank[id] = i; nb[id] = {}; });
  lines.forEach(function (l) { if (nb[l.from] && nb[l.to]) { nb[l.from][l.to] = 1; nb[l.to][l.from] = 1; } });
  var deg = function (id) { return Object.keys(nb[id]).length; };
  var partners = function (id) { return Object.keys(nb[id]).sort(function (a, b) { return rank[a] - rank[b]; }); };
  var chain = function (ls) {
    var used = {}, out = [];
    ls.forEach(function (x) {
      if (used[x]) return;
      var c = [x]; used[x] = 1;
      for (;;) {
        var t = ls.filter(function (y) { return !used[y] && nb[c[c.length - 1]][y]; })[0];
        var h = t ? undefined : ls.filter(function (y) { return !used[y] && nb[c[0]][y]; })[0];
        if (t) c.push(t); else if (h) c.unshift(h); else break;
        used[t || h] = 1;
      }
      out.push.apply(out, c);
    });
    return out;
  };
  var most = function (xs) { return xs.reduce(function (b, id) { return deg(id) > deg(b) ? id : b; }); };
  var ring = {}, parent = {}, reached = [];
  var walk = function (s, r0) {
    ring[s] = r0; reached.push(s);
    for (var q = [s]; q.length;) {
      var a = q.shift();
      partners(a).forEach(function (b) {
        if (ring[b] !== undefined) return;
        ring[b] = Math.min(MAX_RING, ring[a] + 1); parent[b] = a; reached.push(b); q.push(b);
      });
    }
  };
  var hub = ids.length ? most(ids) : null;
  if (hub) walk(hub, 0);
  for (var rest = ids.filter(function (id) { return ring[id] === undefined; }); rest.length; rest = ids.filter(function (id) { return ring[id] === undefined; })) {
    var group = {}; group[rest[0]] = 1;
    for (var q = [rest[0]]; q.length;) Object.keys(nb[q.shift()]).forEach(function (b) { if (!group[b]) { group[b] = 1; q.push(b); } });
    walk(most(ids.filter(function (id) { return group[id]; })), 2);
  }
  var T = 2 * Math.PI, at = {}, ang = {}, radius = 0;
  if (hub) at[hub] = { x: 0, y: 0 };
  for (var g = 1; g <= MAX_RING; g++) {
    var ls = reached.filter(function (id) { return ring[id] === g; });
    if (!ls.length) continue;
    var n = ls.length;
    radius = Math.max(radius + sep, n > 1 ? sep / (2 * Math.sin(Math.PI / n)) : 0);
    var gap = 2 * Math.asin(Math.min(1, sep / (2 * radius)));
    var A = {}, kids = {}, kidOrder = [];
    ls.forEach(function (id) { var p = parent[id]; if (p !== undefined && p !== hub) { if (!kids[p]) { kids[p] = []; kidOrder.push(p); } kids[p].push(id); } });
    kidOrder.forEach(function (p) {
      var ks = kids[p], base = ang[p] !== undefined ? ang[p] : A[p] !== undefined ? A[p] : -T / 4;
      chain(ks).forEach(function (id, i) { A[id] = base + (i - (ks.length - 1) / 2) * gap; });
    });
    var free = ls.filter(function (id) { return A[id] === undefined; });
    if (!Object.keys(A).length) chain(free).forEach(function (id, i) { A[id] = -T / 4 + (i * T) / n; });
    else free.forEach(function (id) { A[id] = widestGapMiddle(Object.keys(A).map(function (k) { return A[k]; })); });
    var ord = ls.slice().sort(function (a, b) { return A[a] - A[b]; });
    var spread = spreadAngles(ord.map(function (id) { return A[id]; }), gap);
    ord.forEach(function (id, i) { ang[id] = spread[i]; at[id] = { x: radius * Math.cos(spread[i]), y: radius * Math.sin(spread[i]) }; });
  }
  return { hub: hub, at: at, parent: parent, radius: radius };
}
function widestGapMiddle(angles) {
  var T = 2 * Math.PI, s = angles.map(function (a) { return ((a % T) + T) % T; }).sort(function (a, b) { return a - b; });
  var best = -1, at = 0;
  s.forEach(function (v, i) { var w = (i + 1 < s.length ? s[i + 1] : s[0] + T) - v; if (w > best) { best = w; at = v + w / 2; } });
  return at;
}
function spreadAngles(sorted, gap) {
  var T = 2 * Math.PI, n = sorted.length, A = sorted.slice();
  var tight = function () { return A.some(function (a, i) { return (i + 1 < n ? A[i + 1] - a : A[0] + T - a) < gap - 1e-6; }); };
  if (n < 2) return A;
  for (var it = 0; it < 500 && tight(); it++) {
    for (var i = 0; i < n; i++) { var j = (i + 1) % n, d = A[j] - A[i] + (j === 0 ? T : 0); if (d < gap) { A[i] -= (gap - d) / 2; A[j] += (gap - d) / 2; } }
  }
  if (!tight() && A.every(function (a, i) { return i === 0 || a >= A[i - 1]; })) return A;
  var step = T / n, start = sorted.reduce(function (t, a, i) { return t + a - i * step; }, 0) / n;
  return sorted.map(function (_, i) { return start + i * step; });
}
/* the name under a graph avatar, as the node draws it */
function nameBox(q, w) { return { x: q.x - w / 2, y: q.y + q.r + NAME_GAP, w: w, h: NAME_H }; }
function arrowPolygon(h, scale) {
  scale = scale || 1;
  var L = ARROW_L * scale, W = (ARROW_W * scale) / 2, bx = h.x - h.ux * L, by = h.y - h.uy * L;
  return [{ x: h.x, y: h.y }, { x: bx - h.uy * W, y: by + h.ux * W }, { x: bx + h.uy * W, y: by - h.ux * W }];
}
function polyHitsRect(poly, r) {
  var corners = [{ x: r.x, y: r.y }, { x: r.x + r.w, y: r.y }, { x: r.x + r.w, y: r.y + r.h }, { x: r.x, y: r.y + r.h }];
  var axes = [{ x: 1, y: 0 }, { x: 0, y: 1 }].concat(poly.map(function (p, i) { var n = poly[(i + 1) % poly.length]; return { x: n.y - p.y, y: p.x - n.x }; }));
  return axes.every(function (ax) {
    var pr = function (pts) { return pts.map(function (p) { return p.x * ax.x + p.y * ax.y; }); };
    var A = pr(poly), B = pr(corners);
    return Math.max.apply(null, A) > Math.min.apply(null, B) && Math.max.apply(null, B) > Math.min.apply(null, A);
  });
}
/* the arrowhead: tip 3 past the line's end; backed along the line while it would cover the receiver's name */
function arrowHead(s, q, nameW) {
  var at = function (t) { return { x: (1 - t) * (1 - t) * s.a.x + 2 * (1 - t) * t * s.k.x + t * t * s.b.x, y: (1 - t) * (1 - t) * s.a.y + 2 * (1 - t) * t * s.k.y + t * t * s.b.y }; };
  var dir = function (t) {
    var x = 2 * (1 - t) * (s.k.x - s.a.x) + 2 * t * (s.b.x - s.k.x), y = 2 * (1 - t) * (s.k.y - s.a.y) + 2 * t * (s.b.y - s.k.y), n = Math.hypot(x, y) || 1;
    return { ux: x / n, uy: y / n };
  };
  var box = nameBox(q, nameW), room = { x: box.x - ARROW_NAME_GAP, y: box.y - ARROW_NAME_GAP, w: box.w + 2 * ARROW_NAME_GAP, h: box.h + 2 * ARROW_NAME_GAP };
  var clear = function (h) { return !polyHitsRect(arrowPolygon(h, ARROW_LIT_SCALE), room); };
  var end = dir(1), rest = { x: s.b.x + end.ux * 3, y: s.b.y + end.uy * 3, ux: end.ux, uy: end.uy };
  if (clear(rest)) return rest;
  var len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) + 2 * Math.hypot(s.k.x - (s.a.x + s.b.x) / 2, s.k.y - (s.a.y + s.b.y) / 2) || 1;
  for (var t = 1; t > 0.3; t -= 0.5 / len) { var p = at(t), d = dir(t), h = { x: p.x, y: p.y, ux: d.ux, uy: d.uy }; if (clear(h)) return h; }
  return rest;
}
/* how much further than half the edge of a square ring (rounded 30%) is from its centre along the unit direction (ux, uy):
   0 straight across, most at 45 degrees (product squareExtra) */
function squareExtra(half, ux, uy) {
  var x = Math.abs(ux), y = Math.abs(uy), corner = 0.6 * half, flat = half - corner, side = half / Math.max(x, y);
  if (Math.min(x, y) * side <= flat) return side - half;
  var along = flat * (x + y);
  return along + Math.sqrt(along * along - 2 * flat * flat + corner * corner) - half;
}
/* a line between two avatars: along the ring tree straight from ring to ring; any other a bow away from the centre */
function ringLink(p, q, centre, tree, lane, toNameW) {
  var f = function (n) { return Math.round(n * 10) / 10; };
  var dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d;
  var P = { x: p.x + nx * lane, y: p.y + ny * lane }, Q = { x: q.x + nx * lane, y: q.y + ny * lane };
  var ra = p.r + 2, rb = q.r + 5;
  var toward = function (o, k, r) { var ex = k.x - o.x, ey = k.y - o.y, e = Math.hypot(ex, ey) || 1, out = r + squareExtra(p.r + RING_GAP, ex / e, ey / e); return { x: o.x + (ex / e) * out, y: o.y + (ey / e) * out }; };
  var seg;
  if (tree) {
    var a = toward(P, Q, ra), b = toward(Q, P, rb), m0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    seg = { d: 'M' + f(a.x) + ' ' + f(a.y) + 'L' + f(b.x) + ' ' + f(b.y), mid: m0, s: { a: a, k: m0, b: b } };
  } else {
    var m = { x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 }, ox = m.x - centre.x, oy = m.y - centre.y, od = Math.hypot(ox, oy);
    if (od < 1) { ox = nx; oy = ny; od = 1; }
    var bow = Math.min(BOW_MAX, d * 0.32), k = { x: m.x + (ox / od) * bow, y: m.y + (oy / od) * bow };
    var a2 = toward(P, k, ra), b2 = toward(Q, k, rb);
    seg = { d: 'M' + f(a2.x) + ' ' + f(a2.y) + 'Q' + f(k.x) + ' ' + f(k.y) + ' ' + f(b2.x) + ' ' + f(b2.y), mid: { x: (a2.x + 2 * k.x + b2.x) / 4, y: (a2.y + 2 * k.y + b2.y) / 4 }, s: { a: a2, k: k, b: b2 } };
  }
  return { d: seg.d, mid: seg.mid, head: toNameW === null ? null : arrowHead(seg.s, q, toNameW) };
}

/* agents: my agents [{ id, name }]; list: sessionRows(); links: dispatch lines [{ from, to, ... }] (the data's and the
   scripts'); me: never a line's end. Returns the nodes, the lines, the 「没有往来」 grid and the column width it needs. */
function layoutAgentGraph(agents, list, links, left, top, width, me, loneExpanded) {
  var info = {}, infoOrder = [];
  list.forEach(function (x, i) {
    var a = info[x.actor];
    if (a) { a.working = a.working || x.state === 'run'; }
    else { info[x.actor] = { working: x.state === 'run', order: i }; infoOrder.push(x.actor); }
  });
  var nameOf = function (id) { var a = agents.filter(function (x) { return x.id === id; })[0]; return a ? a.name : id; };
  var seen = {}, lines = [];
  links.forEach(function (l) {
    var key = l.from + '>' + l.to;
    if (!l.from || !l.to || l.from === l.to || l.from === me || l.to === me || seen[key]) return;
    seen[key] = 1; lines.push({ key: key, from: l.from, to: l.to, link: l });
  });
  var linked = {}; lines.forEach(function (l) { linked[l.from] = 1; linked[l.to] = 1; });
  var order = agents.map(function (a) { return a.id; }).concat(infoOrder, lines.reduce(function (o, l) { return o.concat([l.from, l.to]); }, []));
  var graphIds = order.filter(function (id, i) { return order.indexOf(id) === i && linked[id]; });
  var nameW = Math.min(NAME_W_MAX, Math.max.apply(null, [NAME_W_MIN].concat(graphIds.map(function (id) { return nameWidth(nameOf(id)) + NAME_SLACK; }))));
  var rings = ringPlaces(graphIds, lines, sepFor(nameW));
  var R = rings.radius, pad = nameW / 2 + 4;
  var colW = Math.max(width, graphIds.length ? Math.ceil(2 * R + 2 * pad) : 0);
  var cx = left + colW / 2, cy = top + R + GRAPH_R + RING_GAP + 2;
  var ringOf = function (id) { var a = info[id]; return !a ? 'ended' : a.working ? 'working' : 'idle'; };
  var nodes = graphIds.map(function (id) {
    var p = rings.at[id];
    return { id: id, name: nameOf(id), x: cx + p.x, y: cy + p.y, r: GRAPH_R, ring: ringOf(id), you: false, lone: false, nameW: nameW };
  });
  var pos = {}; nodes.forEach(function (n) { pos[n.id] = n; });
  var boxBottom = function (n) { return n.y - n.r - RING_GAP + 2 * (n.r + RING_GAP) + NAME_GAP - RING_GAP + NAME_H; };
  var bottom = nodes.length ? Math.max.apply(null, [top].concat(nodes.map(boxBottom))) + 4 : top;
  /* 「没有往来」: you first, then working, then the data's order; as many to a row as the column holds */
  var loneIds = infoOrder.filter(function (id) { return !linked[id]; }).sort(function (p, q) {
    return ((q === me) - (p === me)) || (info[q].working - info[p].working) || (info[p].order - info[q].order);
  });
  var lone = null;
  if (loneIds.length) {
    var fold = foldList(loneIds, loneExpanded), y = nodes.length ? bottom + 8 : top;
    var rowL = left + 8, rowR = left + colW - 8 - LONE_LANE, x = rowL, rowN = 0;
    fold.shown.forEach(function (id) {
      var w = id === me ? 2 * (LONE_R + RING_GAP) : loneNameWidth(nameOf(id), rowR - rowL);
      if (x > rowL && x + w > rowR) { x = rowL; rowN++; }
      nodes.push({ id: id, name: nameOf(id), x: x + w / 2, y: y + LONE_LABEL_H + rowN * LONE_ROW_H, r: LONE_R, ring: ringOf(id), you: id === me, lone: true, nameW: w });
      x += w + LONE_SPACE;
    });
    var toggleY = y + LONE_LABEL_H + rowN * LONE_ROW_H + LONE_R + NAME_GAP + NAME_H + LONE_WIRE_GAP;
    bottom = toggleY + (fold.foldable ? LONE_TOGGLE_H : 0);
    lone = { y: y, hidden: fold.hidden, toggle: fold.foldable, toggleY: toggleY };
  }
  var centre = { x: cx, y: cy };
  return {
    nodes: nodes, hub: rings.hub, bottom: bottom, width: colW, nameW: nameW, lone: lone,
    links: lines.map(function (l) {
      var p = pos[l.from], q = pos[l.to], tree = rings.parent[l.to] === l.from || rings.parent[l.from] === l.to;
      var lane = seen[l.to + '>' + l.from] ? LANE : 0, toName = Math.min(nameW, nameWidth(q.name) + NAME_SLACK);
      var g = ringLink(p, q, centre, tree, lane, toName);
      return { key: l.key, from: l.from, to: l.to, link: l.link, d: g.d, mid: g.mid, head: g.head };
    })
  };
}

/* ---------- the board (product overview-layout.ts, three columns) ---------- */
var WIDE = { marginL: 24, agentW: 220, gap1: 114, frameW: 264, gap2: 110, cardW: 284, marginR: 24 };
var FRAME_INSET = 14, GAP1_MIN = 40;
var TOP = 34, FRAME_HEAD = 34, FRAME_GAP = 16, FRAME_PAD = 4, BLOCK_H = 60, BLOCK_GAP = 8;
var CARD_HEAD_H = 30, THREAD_H = 32, CARD_FOOT = 4, THREAD_INDENT = 12, CARD_GAP = 12, REST_LABEL_H = 18, REST_ROW_H = 32;
var MAX_THREAD_AVATARS = 3;
var SERVER = '__server';

function boardGeometry() {
  var agentX = WIDE.marginL, frameX = agentX + WIDE.agentW + WIDE.gap1, cardX = frameX + WIDE.frameW + WIDE.gap2;
  return { width: cardX + WIDE.cardW + WIDE.marginR, agentX: agentX, agentW: WIDE.agentW, frameX: frameX, frameW: WIDE.frameW,
    blockX: frameX + FRAME_INSET, blockW: WIDE.frameW - 2 * FRAME_INSET, cardX: cardX, cardW: WIDE.cardW };
}
/* the agent column at agentW: the extra comes out of gap1 down to GAP1_MIN, the rest widens the board */
function widenAgentColumn(g, agentW) {
  var extra = agentW - g.agentW;
  if (extra <= 0) return g;
  var gap1 = g.frameX - g.agentX - g.agentW, grow = extra - Math.max(0, Math.min(extra, gap1 - GAP1_MIN));
  var o = {}; Object.keys(g).forEach(function (k) { o[k] = g[k]; });
  o.agentW = agentW; o.width = g.width + grow; o.frameX += grow; o.blockX += grow; o.cardX += grow;
  return o;
}
var avg = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0) / xs.length; };
/* nodes of their own height that want their centre at `want`, top-down, each at least gap below the last */
function stack(nodes, gap) {
  nodes.sort(function (a, b) { return a.want - b.want; });
  var bottom = TOP;
  nodes.forEach(function (n) { n.top = Math.max(n.want - n.h / 2, bottom); bottom = n.top + n.h + gap; });
  return bottom;
}
var THREAD_RANK = { on: 0, you: 1, quiet: 2 };

/* list: sessionRows(); machines: D.MACHINES rows [name, 'on'|'off', ...]; agents: my agents [{ id, name }] in order;
   opts: { server: the server's name (its rows go to the dashed frame), me, links: dispatch lines, restExpanded, loneExpanded }. */
function layout(list, machines, agents, opts) {
  opts = opts || {};
  var server = opts.server, links = opts.links || [];
  var g0 = boardGeometry();
  var graph = layoutAgentGraph(agents, list, links, g0.agentX, TOP, g0.agentW, opts.me, opts.loneExpanded);
  var g = widenAgentColumn(g0, graph.width);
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
  /* cards: one group per card, its threads (the conversations its sessions sit in) under its name, the group level
     with its working blocks, else with all of them */
  var cmap = {}, corder = [];
  blocks.forEach(function (b) {
    var x = b.row, c = cmap[x.card];
    if (!c) { c = cmap[x.card] = { title: x.card, links: [], threads: {}, torder: [] }; corder.push(x.card); }
    c.links.push({ key: b.key, actor: x.actor, cy: b.cy, kind: x.state === 'run' ? 'on' : 'idle', conv: x.conv });
    var th = c.threads[x.conv];
    if (!th) { th = c.threads[x.conv] = { conv: x.conv, name: x.name, ago: x.ago, waiting: x.waiting, rows: [] }; c.torder.push(x.conv); }
    th.rows.push(x);
  });
  var cards = corder.map(function (t) {
    var c = cmap[t], on = c.links.filter(function (l) { return l.kind === 'on'; });
    var threads = c.torder.map(function (k) {
      var th = c.threads[k], working = th.rows.filter(function (r) { return r.state === 'run'; });
      var actors = th.rows.slice().sort(function (a, b) { return (b.state === 'run') - (a.state === 'run'); }).map(function (r) { return r.actor; });
      return { conv: th.conv, name: th.name, ago: th.ago, state: working.length ? 'on' : th.waiting ? 'you' : 'quiet',
        clockKey: working.length ? working.slice().sort(function (a, b) { return b.sec - a.sec; })[0].key : null,
        actors: actors.filter(function (a, i) { return actors.indexOf(a) === i; }), y: 0 };
    }).sort(function (a, b) { return (THREAD_RANK[a.state] - THREAD_RANK[b.state]) || (a.ago - b.ago); });
    return { title: t, x: g.cardX, y: 0, top: 0, h: CARD_HEAD_H + threads.length * THREAD_H + (threads.length ? CARD_FOOT : 0),
      want: avg((on.length ? on : c.links).map(function (l) { return l.cy; })), sessions: c.links.length, keys: c.links.map(function (l) { return l.key; }), links: c.links, threads: threads };
  });
  var cardBottom = stack(cards, CARD_GAP);
  cards.sort(function (a, b) { return a.top - b.top; });
  var edges = [];
  cards.forEach(function (c) {
    c.y = c.top + CARD_HEAD_H / 2;
    c.threads.forEach(function (th, i) { th.y = c.top + CARD_HEAD_H + i * THREAD_H + THREAD_H / 2; });
    c.links.forEach(function (l) {
      var th = c.threads.filter(function (x) { return x.conv === l.conv; })[0];
      edges.push({ key: 'c:' + l.key, side: 'card', kind: l.kind, session: l.key, card: c.title, thread: l.conv,
        from: { x: g.blockX + g.blockW, y: l.cy }, to: { x: c.x + THREAD_INDENT, y: th.y } });
    });
  });
  /* agents: where the graph put them, moved with the agent column's left edge; one line to each of their blocks */
  var agentNodes = graph.nodes.map(function (n) {
    var bs = blocks.filter(function (b) { return b.row.actor === n.id; });
    var run = bs.filter(function (b) { return b.row.state === 'run'; }).length;
    bs.forEach(function (b) {
      edges.push({ key: 'a:' + b.key, side: 'agent', kind: b.row.state === 'run' ? 'on' : 'idle', session: b.key, agent: n.id,
        from: { x: n.x + n.r + 4, y: n.y }, to: { x: b.x, y: b.cy } });
    });
    return { id: n.id, name: n.name, x: n.x, y: n.y, r: n.r, ring: n.ring, you: n.you, lone: n.lone, nameW: n.nameW, running: run, idle: bs.length - run, keys: bs.map(function (b) { return b.key; }) };
  });
  /* 「现在没有会话」: my agents with neither a session nor a line, under the graph, folded */
  var drawn = {}; list.forEach(function (x) { drawn[x.actor] = 1; }); graph.links.forEach(function (l) { drawn[l.from] = 1; drawn[l.to] = 1; });
  var rest = foldList(agents.filter(function (a) { return !drawn[a.id]; }), opts.restExpanded);
  var restH = REST_LABEL_H + (rest.shown.length + (rest.foldable ? 1 : 0)) * REST_ROW_H;
  var agentBottom = graph.bottom, restY = agentBottom + 8;
  if (rest.shown.length) agentBottom = restY + restH;
  return { geometry: g, width: g.width, height: Math.max(y, agentBottom, cardBottom) + 8, frames: frames, blocks: blocks,
    agents: agentNodes, links: graph.links, lone: graph.lone, nameW: graph.nameW,
    rest: rest.shown, restHidden: rest.hidden, restToggle: rest.foldable, restY: restY, restH: restH,
    cards: cards.map(function (c) { return { title: c.title, x: c.x, y: c.y, top: c.top, h: c.h, sessions: c.sessions, keys: c.keys, threads: c.threads }; }),
    edges: edges };
}
/* a line: a horizontal S-curve between its ends */
function edgePath(e) {
  var r = function (n) { return Math.round(n * 10) / 10; }, mx = r((e.from.x + e.to.x) / 2);
  return 'M' + r(e.from.x) + ' ' + r(e.from.y) + 'C' + mx + ' ' + r(e.from.y) + ' ' + mx + ' ' + r(e.to.y) + ' ' + r(e.to.x) + ' ' + r(e.to.y);
}

/* ---------- the canvas (product board-view.ts): the board's size on screen is its zoom ---------- */
var FIT_PAD = 16, ZOOM_MIN = 0.3, ZOOM_MAX = 2, ZOOM_STEP = 1.25;
/* one press of − or +: by ZOOM_STEP, stopping on 100% when it crosses it */
function stepFactor(z, dir) { var k = dir > 0 ? ZOOM_STEP : 1 / ZOOM_STEP; return (z < 1 && z * k > 1) || (z > 1 && z * k < 1) ? 1 / z : k; }
/* the whole board in the window, 16 clear on each side, never past 100% */
function fitScale(board, vp) { var z = Math.min(1, (vp.width - 2 * FIT_PAD) / board.width, (vp.height - 2 * FIT_PAD) / board.height); return z > 0 ? z : 1; }
function clampView(v, board, vp) {
  var z = Math.min(ZOOM_MAX, Math.max(Math.min(fitScale(board, vp), ZOOM_MIN), v.z));
  var axis = function (win, len, p) { return len <= win ? (win - len) / 2 : Math.min(FIT_PAD, Math.max(win - len - FIT_PAD, p)); };
  return { z: z, x: axis(vp.width, board.width * z, v.x), y: axis(vp.height, board.height * z, v.y) };
}
function fitView(board, vp) { return clampView({ z: fitScale(board, vp), x: 0, y: 0 }, board, vp); }
/* Embedded in the homepage only (note 407c83e2, second correction): a board that fits only under 70% starts at 70%, its
   top left 16 in from the canvas's, the rest reached by dragging; the percentage key still goes to the real fitView. */
var EMBED_MIN = 0.7;
function embedStartView(board, vp) {
  var fit = fitView(board, vp);
  return fit.z >= EMBED_MIN ? fit : clampView({ z: EMBED_MIN, x: 16, y: 16 }, board, vp);
}
function zoomAt(v, factor, at, board, vp) {
  var z = clampView({ z: v.z * factor, x: v.x, y: v.y }, board, vp).z, k = z / v.z;
  return clampView({ z: z, x: at.x - (at.x - v.x) * k, y: at.y - (at.y - v.y) * k }, board, vp);
}
function panBy(v, dx, dy, board, vp) { return clampView({ z: v.z, x: v.x + dx, y: v.y + dy }, board, vp); }

/* ---------- a dispatch line's capsule (product link-capsule.ts) ---------- */
/* 「12m」 / 「3h」 since a time in ms */
function agoShort(at, now) { var m = Math.max(0, Math.floor((now - at) / 60000)); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h'; }
/* 「@派工 · 12m」, or 「派工 · 发起会话已结束」 once the sending session has ended. ov: T.ov */
function capsuleText(l, live, now, ov) { return !live ? ov.capEnded : ov.capDispatch(ov.dispComment, agoShort(l.at, now)); }

var DemoSessions = { foldList: foldList, visibleTiles: visibleTiles, state: state, sessionRows: sessionRows, runningOf: runningOf, workingAgents: workingAgents, runningBy: runningBy, runningFirst: runningFirst,
  nameWidth: nameWidth, squareExtra: squareExtra, ringPlaces: ringPlaces, spreadAngles: spreadAngles, arrowPolygon: arrowPolygon, nameBox: nameBox, layoutAgentGraph: layoutAgentGraph,
  boardGeometry: boardGeometry, widenAgentColumn: widenAgentColumn, layout: layout, edgePath: edgePath,
  stepFactor: stepFactor, fitScale: fitScale, clampView: clampView, fitView: fitView, embedStartView: embedStartView, EMBED_MIN: EMBED_MIN, zoomAt: zoomAt, panBy: panBy, agoShort: agoShort, capsuleText: capsuleText,
  SIZES: { BLOCK_H: BLOCK_H, FRAME_HEAD: FRAME_HEAD, CARD_HEAD_H: CARD_HEAD_H, THREAD_H: THREAD_H, THREAD_INDENT: THREAD_INDENT, REST_LABEL_H: REST_LABEL_H, REST_ROW_H: REST_ROW_H,
    RING_GAP: RING_GAP, NAME_GAP: NAME_GAP, NAME_H: NAME_H, LONE_TOGGLE_H: LONE_TOGGLE_H, ARROW_LIT_SCALE: ARROW_LIT_SCALE, MAX_THREAD_AVATARS: MAX_THREAD_AVATARS,
    FIT_PAD: FIT_PAD, ZOOM_MIN: ZOOM_MIN, ZOOM_MAX: ZOOM_MAX, ZOOM_STEP: ZOOM_STEP, FOLD_LIMIT: FOLD_LIMIT }, SERVER: SERVER };
root.DemoSessions = DemoSessions;
if (typeof module === 'object' && module.exports) module.exports = DemoSessions;
})(typeof window !== 'undefined' ? window : globalThis);
