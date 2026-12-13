/* udctl homepage demo: the drawing and interaction layer.
   Forked from the conversation-sidebar POC, artifact T7hd3kAx9DW8DmLzj2GjhE version 1796580012-b502
   (design note 4423e209 on card 60710dbb). Changes after the fork never come over by themselves.

   Files (all under static/demo/, no library, no bundler, nothing loaded from anywhere else):
     app.html      picks the language, sets data-theme, loads the files below in order
     data.zh.js    window.DEMO = { T: interface text, data(now, H): the fabricated workspace }  (Chinese)
     data.en.js    the same shape, the same stories rewritten in English (not a line-by-line translation)
     engine.js     what happens after a message is sent; W2 puts the replies there
     sessions.js   the sidebar's session rows and the overview board, pure (card 4bc39a0c)
     tour.js       the auto tour's step tables and state machine, pure (card 4d34dcff); executed near the end of this file
     ui.js         this file: state, drawing, events. Holds no user-facing text of its own: every
                   visible string comes from T, every row/card/member from D, so a stray Chinese line
                   in the English demo is a bug here (scripts/demo-tests/demo-check.mjs looks for it).
   Nothing is stored: no cookie, no localStorage; reload = reset, and the footer "reset" rebuilds in memory. */
(function () {
'use strict';
var L = window.DEMO, T = L.T;
var SX = window.DemoSessions; /* sessions.js: sidebar session rows and the overview board, pure (card 4bc39a0c) */
var PARAMS = new URLSearchParams(location.search);
var EMBED = PARAMS.get('embed') === '1'; /* inside the homepage iframe: never move focus on load (note 4.8) */

/* ---------- time: every date is counted back from the moment the page opened (note 4.5) ---------- */
var NOW;
function dayStart(d) { var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }
function daysBack(d) { return Math.round((dayStart(NOW) - dayStart(d)) / 864e5); }
function agoDate(min) { return new Date(NOW.getTime() - min * 60000); }
function whenOf(min) {
  var d = agoDate(min), back = daysBack(d);
  if (back === 0) return min < 60 ? T.mins(Math.max(1, min)) : T.hours(Math.floor(min / 60));
  return back === 1 ? T.yesterday : T.date(d);
}
function dayLabel(d) { var back = daysBack(d); return back === 0 ? T.today : back === 1 ? T.yesterday : T.date(d); }
function hhmm(d) { return d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); }
/* handed to data(now, H) so both languages place their rows on the same days */
var H = {
  /* minutes from a given clock time `back` days ago until now */
  agoAt: function (back, h, m) { var d = dayStart(NOW); d.setDate(d.getDate() - back); d.setHours(h, m); return Math.max(1, Math.round((NOW - d) / 60000)); },
  ago: agoDate,
  inDays: function (n) { var d = dayStart(NOW); d.setDate(d.getDate() + n); return d; },
  monthsBack: function (n) { var d = dayStart(NOW); d.setDate(1); d.setMonth(d.getMonth() - n); return d; }
};

/* ---------- the fabricated workspace (rebuilt by reset) ---------- */
var D, ME = 'me', MEMBERS, ROWS, STREAMS, CARDS, TREE, PAGES, BLOCKS, S;
function R(id, title, card, owner, parts, ago, last, extra) {
  var r = { id: id, title: title, card: card, cardOwner: owner, parts: parts, ago: ago, when: whenOf(ago), last: last, status: 'open' };
  for (var k in (extra || {})) r[k] = extra[k];
  /* msgs is the thread as the data starts it; last is only the sidebar preview and changes on every send, so the
     thread never derives from it (it used to: sending into such a row replaced its first message with yours) */
  if (!r.msgs) r.msgs = [last];
  return r;
}
function initialState() {
  return { gpage: {}, ldg: {}, note: 'closed', noteMax: false, noteText: '', hints: { pin: true, card: true, rail: true }, sideUsed: false, rowMenu: null, newAgent: false, pins: { member: ['alfred'], card: [] }, drag: null, mute: { 'export:tester': true }, sendOff: {}, sendOpen: {}, stMenu: null, tagAdd: null, ntMore: false, tabs: [], tabId: 2, tabSeq: 4, idleOpen: false, ovOnly: null, ovView: null, ovRest: false, ovLone: false, ntMode: 'chat', flash: null, chat: null, sv: 'sess', page: D.PAGE_SESSIONS, blk: { boards: true }, fold: {}, explorer: false, float: null, pane: null, sess: null, paneCard: null, full: false, menu: false, pinned: {}, dismissed: {}, mode: 'member', more: {}, read: {}, sideNeed: false, pageFilter: 'open', rail: false, peek: false,
    /* starting screen (card 4d34dcff, note 8dc0db37 2): the sessions overview in tab 2, the sidebar on sessions; at 760
       and below the same state shows only the sidebar's session list (the product has no overview there).
       conv stays 'a-today' for "back to a conversation"; Alfred's row starts open so the auto tour's narrow table
       finds "today" in the conversations view without scrolling */
    open: { 'side:alfred': true }, got: { 'side:alfred': true },
    view: 'home', conv: 'a-today', to: null, order: null, picked: {} };
}
function boot() {
  NOW = new Date();
  D = L.data(NOW, H, R);
  MEMBERS = D.MEMBERS; ROWS = D.ROWS; STREAMS = D.STREAMS; CARDS = D.CARDS; TREE = D.TREE; PAGES = D.PAGES; BLOCKS = D.BLOCKS;
  /* a session has no name of its own: it shows the title of the thread it is on */
  ROWS.forEach(function (r) { (r.sessions || []).forEach(function (x) { x.name = r.title; }); });
  S = initialState();
  refreshOrder();
}
/* desktop (tabs) above 760, web (no tabs, saves 36px) at 760 and below; replaces the POC's footer toggle (note 4.2) */
var NARROW = window.matchMedia('(max-width:760px)');
function isWeb() { return NARROW.matches; }

/* ---------- the pure part: rows -> member groups ---------- */
var SOLO = '__solo';
function firstName(id) { return MEMBERS[id].name.split(' ')[0]; }
/* waiting on you ends when you answer, pick an option or end the conversation; opening it does not end it */
function needsMe(row) { return !!row.needBy && row.status === 'open'; }
function passes(row, filter) {
  if (filter === 'all') return true;
  if (row.status !== 'open') return false;
  return filter === 'need' ? needsMe(row) : true;
}
function cardKey(row) { return 'card:' + (row.day ? 'alfred-days' : row.shell ? 'shell' : (row.cardKey || (row.cardOwner + '/' + row.card))); }
function cardTitle(row) { return row.day ? D.ALFRED_CARD : row.shell ? T.shellCard : row.card; }
/* mode 'member': one group per other participant (a row sits under each of them).
   mode 'card': one group per card; its people are everyone on any of its threads. */
function groupByMember(rows, filter, read, mode) {
  var groups = {}, total = {};
  rows.forEach(function (row) {
    if (!passes(row, filter)) return;
    var others = row.parts.filter(function (p) { return p !== ME; });
    var keys = mode === 'card' ? [cardKey(row)] : (others.length ? others : [SOLO]);
    keys.forEach(function (k) {
      var g = groups[k] || (groups[k] = { id: k, rows: [], needN: 0, workN: 0, ago: Infinity, people: [], title: cardTitle(row), owner: row.cardOwner });
      g.rows.push(row);
      others.forEach(function (p) { if (g.people.indexOf(p) < 0) g.people.push(p); });
      if (needsMe(row)) { total[row.id] = 1; if (mode === 'card' || k === row.needBy || others.indexOf(row.needBy) < 0) g.needN += 1; }
      var mine = mode === 'card'
        ? ((row.sessions || []).some(function (s) { return s.run; }) || !!row.answering)
        : ((row.sessions || []).some(function (s) { return s.actor === k && s.run; }) || row.answering === k);
      if (mine && row.status === 'open') g.workN += 1;
      if (row.ago < g.ago) g.ago = row.ago;
    });
  });
  var list = Object.keys(groups).map(function (k) {
    var g = groups[k];
    g.rows.sort(function (a, b) { return (needsMe(b) - needsMe(a)) || (a.ago - b.ago); });
    return g;
  });
  return { groups: list, needTotal: Object.keys(total).length };
}
/* order: waiting-on-you first, then latest activity; "only you" always last.
   Frozen in `order` so the row you just read does not jump under the pointer. */
function orderOf(groups) {
  return groups.slice().sort(function (a, b) {
    if ((a.id === SOLO) !== (b.id === SOLO)) return a.id === SOLO ? 1 : -1;
    return ((b.needN > 0) - (a.needN > 0)) || (a.ago - b.ago);
  }).map(function (g) { return g.id; });
}
var G_PAGE = 8; /* groups per screen here; the real page size is the API's */
var SKEL_M = '<div class="skel"><span class="sk a"></span><span class="skl"><span class="sk" style="width:46%"></span><span class="sk" style="width:78%"></span></span></div>';
var SKEL_C = '<div class="skel c"><span class="skl"><span class="sk" style="width:70%"></span><span class="sk" style="width:44%"></span></span></div>';
var SIDE_CAP = 1e9, CONV_CAP = 2; /* ruled 2026-12-06: no member cap in the sidebar, the list scrolls */
function refreshOrder() { S.order = orderOf(groupByMember(ROWS, 'all', S.read, S.mode).groups); }

/* ---------- drawing ---------- */
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function svg(d, w) { return '<svg aria-hidden="true" width="' + (w || 15) + '" height="' + (w || 15) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
var I = { people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.900 1.900 6.500 5.500"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.800c1.700.800 2.700 2.600 3 5.200"/>', card: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M7.500 10h9M7.500 14h5"/>', plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="M9 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', note: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h6"/>', files: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 4v16"/>', chat: '<path d="M5 5h14v10H10l-5 4z"/>', fold: '<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>', unfold: '<path d="M13 6l6 6-6 6M5 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>', check: '<path d="M5 12l5 5 9-10"/>', ring: '<path d="M12 3a9 9 0 1 0 9 9"/>', circle: '<circle cx="12" cy="12" r="8"/>', net: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/>', hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>' };
function avatar(id, dot) {
  if (id === SOLO) return '<span class="av user" style="background:var(--hover);color:var(--muted)">' + esc(T.youShort) + '</span>';
  var m = MEMBERS[id], dark = m.hue === 0;
  var st = dark ? 'background:var(--ink);color:var(--bg)' : 'background:hsl(' + m.hue + ' 70% 88%);color:hsl(' + m.hue + ' 60% 26%)';
  return '<span class="av ' + (m.kind === 'agent' ? 'agent' : 'user') + '" style="' + st + '">' + esc(m.name.charAt(0).toUpperCase()) + (dot ? '<span class="dot"></span>' : '') + '</span>';
}
/* the one participants component. variants: size 'sm' (rows) or 'md' (thread header), max = avatars shown before +N */
var BELLOFF = '<path d="M8.7 3A6 6 0 0 1 18 8c0 2.7.7 4.6 1.5 6M17 17H3s3-2 3-9a4.7 4.7 0 0 1 .3-1.7"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/><path d="M2 2l20 20"/>';
function participants(people, max, size, mutedIn) {
  var isMuted = function (p) { return !!(mutedIn && S.mute[mutedIn + ':' + p]); };
  var av = function (p) { var a = avatar(p, false); return isMuted(p) ? a.replace('class="av', 'class="av muted') : a; };
  if (!people.length) return '<span class="pp-solo">' + esc(T.onlyYou) + '</span>';
  var shown = people.slice(0, max), extra = people.length - shown.length;
  var pop = people.map(function (p) { var m = MEMBERS[p];
    return '<span class="pp-item">' + av(p) + '<span>' + esc(m.name) + '</span>' + (isMuted(p) ? '<span class="mu" style="font-size:11px">' + esc(T.unsubscribed) + '</span>' : '') + (m.kind === 'agent' && m.owner !== ME ? '<span class="mu" style="font-size:11px">' + esc(T.owns(firstName(m.owner))) + '</span>' : '')
      /* on a conversation page an agent's row carries the one routing action there is: mute, or undo it */
      + (mutedIn && m.kind === 'agent' ? '<button type="button" class="pp-act" data-act="mute" data-k="' + mutedIn + ':' + p + '">' + svg(BELLOFF, 11) + esc(isMuted(p) ? T.sub : T.unsub) + '</button>' : '') + '</span>'; }).join('');
  return '<span class="pp' + (size === 'md' ? ' md' : '') + '" aria-label="' + esc(T.participants(people.map(function (p) { return MEMBERS[p].name; }))) + '"><span class="pp-avs">' + shown.map(function (p) { return av(p); }).join('') + (extra > 0 ? '<span class="pp-more">+' + extra + '</span>' : '') + '</span><span class="pp-pop">' + pop + '</span></span>';
}
function memberLabel(id) {
  if (id === SOLO) return '<span class="t">' + esc(T.onlyYou) + '</span>';
  var m = MEMBERS[id];
  var h = '<span class="t">' + esc(m.name) + '</span>';
  if (m.kind === 'agent' && m.owner !== ME) h += '<span class="mu" style="font-size:11px;flex-shrink:0">' + esc(T.owns(firstName(m.owner))) + '</span>';
  return h;
}
function clock(sec) { var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
/* a session's mark in every list: spinning ring = working, hollow circle = on standby, tick = ended (sessions.js state) */
function sessMark(s, n) { var st = SX.state(s); return st === 'run' ? '<span class="spin" style="color:var(--live);display:flex">' + svg(I.ring, n) + '</span>' : st === 'idle' ? '<span class="idlem" style="display:flex">' + svg(I.circle, n) + '</span>' : svg(I.check, n); }
function sessWord(s) { var st = SX.state(s); return st === 'run' ? T.running : st === 'idle' ? T.idle : T.ended; }
function cardLine(row) {
  if (row.day) return esc(row.source || '');
  if (row.shell) return esc(T.noCard);
  return esc(row.card);
}
function tree(filter, host) {
  var byCard = S.mode === 'card';
  var res = groupByMember(ROWS, filter, S.read, S.mode), by = {};
  res.groups.forEach(function (g) { by[g.id] = g; });
  var ids = S.order.filter(function (id) { return by[id]; });
  Object.keys(by).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
  var soloAt = ids.indexOf(SOLO); if (soloAt >= 0) { ids.splice(soloAt, 1); ids.push(SOLO); }
  var total = ids.filter(function (id) { return id !== SOLO; }).length;
  var cut = host === 'page' ? ids : ids.filter(function (id, i) { return id === SOLO || i < SIDE_CAP; });
  if (S.only) cut = ids.filter(function (id) { return id === S.only; });
  /* pinned members (or cards) stand first in the order the person gave them, whether or not they pass the filter */
  var pins = [];
  if (!S.only) {
    var allBy = {}; groupByMember(ROWS, 'all', S.read, S.mode).groups.forEach(function (g) { allBy[g.id] = g; });
    pins = S.pins[S.mode].filter(function (id) { return by[id] || allBy[id]; });
    pins.forEach(function (id) { if (!by[id]) by[id] = allBy[id]; });
    cut = pins.concat(cut.filter(function (id) { return pins.indexOf(id) < 0; }));
  }
  /* progressive: the list arrives a screen at a time. Pinned rows always come with the first screen; the rest load when the end scrolls into view */
  var moreG = 0;
  if (!S.only) { var shown = 0, lim = G_PAGE * (S.gpage[host] || 1); cut = cut.filter(function (id) { if (pins.indexOf(id) >= 0) return true; if (id === SOLO) return true; shown++; if (shown > lim) { moreG++; return false; } return true; });
    if (moreG) cut = cut.filter(function (id) { return id !== SOLO; }); }
  var sepDone = false;
  var pinSep = function () { return S.only ? '' : '<div class="pinsep' + (pins.length ? '' : ' empty') + '" data-drop="end"><span>' + esc(T.dropHereToPin) + '</span></div>'; };
  var h = '', curDone = false;
  var curG = S.curG && by[S.curG] && by[S.curG].rows.some(function (r) { return r.id === S.conv; }) ? S.curG : null;
  cut.forEach(function (id) {
    var g = by[id], m = MEMBERS[id];
    var pinned = pins.indexOf(id) >= 0;
    if (!pinned && !sepDone) { h += pinSep(); sepDone = true; }
    var key = host + ':' + id;
    var isOpen = S.only ? true : (S.open[key] !== undefined ? S.open[key] : (host === 'page' || filter === 'need'));
    var latest = g.rows.slice().sort(function (a, b) { return a.ago - b.ago; })[0];
    var line = g.needN > 0 ? '<span class="t">' + esc(T.waitN(g.needN)) + '</span>' + (g.workN > 0 ? '<span class="live" style="margin-left:6px"></span><span style="font-weight:400;flex-shrink:0">' + esc(T.runN(g.workN)) + '</span>' : '')
      : g.workN > 0 ? '<span class="live"></span><span class="t">' + esc(T.runN(g.workN)) + '</span>'
      : '<span class="t">' + esc(MEMBERS[latest.last[0]].name + ' · ' + latest.last[1]) + '</span>';
    if (byCard) line = participants(g.people, host === 'page' ? 6 : 4) + line;
    var head = byCard
      ? '<span class="av card">' + svg(I.note, 14) + (g.needN > 0 ? '<span class="dot"></span>' : '') + '</span>'
      : avatar(id, g.needN > 0);
    var label = byCard
      ? '<span class="t2">' + esc(g.title) + '</span>'
      : memberLabel(id);
    h += '<div class="' + (isOpen ? 'open' : '') + '"' + (S.only || id === SOLO ? '' : ' data-gid="' + esc(id) + '" data-pin="' + (pinned ? 1 : 0) + '"') + '><div class="m-row hov"' + (S.only || id === SOLO ? '' : ' draggable="true" title="' + esc(pinned ? T.pinnedDragTip : T.dragToPinTip) + '"') + '>'
      + '<button class="m-btn" data-act="toggle" data-key="' + key + '" aria-expanded="' + isOpen + '">' + head
      + '<span class="m-main"><span class="m-name" style="' + (g.needN > 0 ? 'font-weight:600' : '') + '">' + label + '</span>'
      + '<span class="m-line' + (g.needN > 0 ? ' need' : '') + '">' + line + '<span class="mono" style="margin-left:auto;padding-left:6px">' + esc(latest.when) + '</span></span></span>'
      + '<span class="chev">' + svg(I.chev, 11) + '</span></button>'
      + (!byCard && m && m.kind === 'agent' ? '<button class="ic add" data-act="compose" data-to="' + id + '" title="' + esc(T.newWith(m.name)) + '" aria-label="' + esc(T.newWith(m.name)) + '">' + svg(I.plus, 13) + '</button>' : '')
      + '</div>';
    if (isOpen && S.ldg[key]) h += SKEL_C + SKEL_C;
    else if (isOpen) {
      var showAll = host === 'page' || S.more[key];
      var rows = showAll ? g.rows : g.rows.slice(0, CONV_CAP);
      rows.forEach(function (row) {
        var need = needsMe(row), cur = S.view === 'thread' && S.conv === row.id && (curG ? id === curG : !curDone); if (cur) curDone = true;
        var rest = row.parts.filter(function (p) { return p !== ME && (byCard || p !== id); });
        var subText = byCard ? esc(MEMBERS[row.last[0]].name + ' · ' + row.last[1]) : cardLine(row);
        var sub = ((byCard || rest.length) ? participants(rest, 4) : '') + '<span class="t">' + subText + '</span>';
        h += '<button class="c-row hov' + (need ? ' need' : '') + '" data-act="open" data-g="' + esc(id) + '" data-id="' + row.id + '"' + (cur ? ' aria-current="page"' : '') + '>'
          + (need ? '<span class="c-dot"></span>' : '')
          + '<span class="c-main"><span class="c-title t2">' + esc(row.title) + '</span><span class="c-sub">' + sub + '<span class="mono" style="margin-left:auto;padding-left:6px">' + esc(row.when) + '</span></span></span>'
          + (row.status !== 'open' ? '<span class="ended">' + esc(T.ended) + '</span>' : '')
          + '</button>';
        (row.sessions || []).filter(function (s) { return s.run && (byCard || s.actor === id); }).forEach(function (s) {
          var sk = row.id + ':' + s.actor, scur = S.view === 'thread' && S.conv === row.id && S.pane === 'stream' && S.sess === sk;
          h += '<button class="s-row" data-act="sess" data-id="' + row.id + '" data-s="' + s.actor + '"' + (scur ? ' aria-current="true"' : '') + ' title="' + esc(T.openSession) + '">' + sessMark(s, 11)
            + '<span class="t">' + esc((byCard ? MEMBERS[s.actor].name + ' · ' : '') + s.name) + '</span><span class="where">' + esc(s.where) + '</span>'
            + '<span class="mono" style="margin-left:auto"' + (s.run ? ' data-tick="' + row.id + ':' + s.actor + '"' : '') + '>' + clock(s.sec) + '</span></button>';
        });
      });
      if (rows.length < g.rows.length) h += '<button class="more" data-act="more" data-key="' + key + '">' + esc(T.moreN(g.rows.length - rows.length)) + '</button>';
    }
    h += '</div>';
  });
  if (!cut.length) h += '<div class="mu" style="padding:10px 20px;font-size:12px">' + esc(filter === 'need' ? T.noneWaiting : T.noConvs) + '</div>';
  if (S.only) return { html: h, total: total };
  if (!sepDone) h += pinSep();
  if (moreG) return { html: h + '<div data-moreg="' + host + '" aria-label="' + esc(T.loadingMore) + '">' + SKEL_M + SKEL_M + SKEL_M + '</div>', needTotal: res.needTotal };
  if (!byCard) h += '<button class="addagent hov" data-act="addAgent">' + '<span class="av agent" style="background:none;border:1px dashed var(--line);color:var(--muted)">' + svg(I.plus, 13) + '</span><span>' + esc(T.addAgent) + '</span></button>';
  if (host !== 'page' && total > SIDE_CAP) h += '<button class="more" style="padding-left:20px" data-act="all">' + esc(byCard ? T.allCardsN(total) : T.allMembersN(total)) + '</button>';
  else if (host !== 'page') h += '<button class="more" style="padding-left:20px" data-act="all">' + esc(T.openAllPage) + '</button>';
  return { html: h, needTotal: res.needTotal };
}
function seg() {
  return '<span class="seg" role="group" aria-label="' + esc(T.groupBy) + '"><button data-act="mode" data-m="member" aria-pressed="' + (S.mode === 'member') + '">' + esc(T.byMember) + '</button><button data-act="mode" data-m="card" aria-pressed="' + (S.mode === 'card') + '">' + esc(T.byCard) + '</button></span>';
}
function block(host) {
  var t = tree(S.sideNeed ? 'need' : 'open', host);
  var need = (t.needTotal || S.sideNeed)
    ? '<button class="needbtn" data-act="sideNeed" aria-pressed="' + S.sideNeed + '" title="' + esc(S.sideNeed ? T.showAll : T.onlyWaiting) + '"><span class="nd"></span>' + esc(T.waitingChip(t.needTotal)) + '</button>' : '';
  return '<div class="blk"><span class="mu" style="flex-shrink:0">' + esc(T.convs) + '</span>' + need
    + '<span class="vsw" role="group" aria-label="' + esc(T.groupBy) + '" style="margin-left:auto">'
    + '<button data-act="mode" data-m="member" aria-pressed="' + (S.mode === 'member') + '" title="' + esc(T.byMember) + '" aria-label="' + esc(T.byMember) + '">' + svg(I.people, 14) + '</button>'
    + '<button data-act="mode" data-m="card" aria-pressed="' + (S.mode === 'card') + '" title="' + esc(T.byCard) + '" aria-label="' + esc(T.byCard) + '">' + svg(I.card, 14) + '</button></span>'
        /* with a tab strip the plus there opens a new conversation, so this one is drawn only without it (product ConversationTree) */
    + (isWeb() ? '<button class="ic" style="flex-shrink:0;width:24px;height:24px;margin-right:-4px" data-act="compose" data-to="" title="' + esc(T.newConv) + '" aria-label="' + esc(T.newConv) + '">' + svg(I.plus, 14) + '</button>' : '') + '</div>' + t.html;
}
/* one sidebar, four views switched in place: conversations, folders, pages, sessions. Nothing opens a second column. */
function viewBody(v, host) {
  if (v === 'tree') return treeBody();
  if (v === 'sess') return sessView();
  if (v === 'pages') return '<div class="scroll"><div class="pages">' + PAGES.map(function (p) { return navRow(p[0], IS[p[1]]); }).join('') + '</div>' + BLOCKS.map(sideBlock).join('') + '</div>';
  return '<div class="scroll">' + block(host) + '</div>';
}
function views() { return [['conv', T.vConv, 'chat'], ['tree', T.vTree, 'tree'], ['pages', T.vPages, 'grid'], ['sess', T.vSess, 'term']]; }
function viewIcon(v) { return v[0] === 'conv' ? I.chat : v[0] === 'sess' ? I2.term : IS[v[2]]; }
/* ---------- sessions (card 4bc39a0c, note ebe93e71 3): the rows come from sessions.js, this part only draws ---------- */
function sessList() { return SX.sessionRows(ROWS, MEMBERS, { me: ME, server: D.SERVER, cardOf: sessCard }); }
/* the card a session sits on: Alfred's days share one card; a conversation on no card of yours has its own, named like it */
function sessCard(row) { return row.day ? D.ALFRED_CARD : (row.shell || !row.card) ? row.title : row.card; }
function myAgents() { return Object.keys(MEMBERS).filter(function (k) { return MEMBERS[k].kind === 'agent' && MEMBERS[k].owner === ME; }).map(function (k) { return { id: k, name: MEMBERS[k].name }; }); }
/* a session row's clock: a machine session ticks by its key, a turn on the server by its conversation (row.turnSec) */
function tickKey(x) { return x.server ? 'srv:' + x.conv : x.key; }
function miniAv(id) { return '<span class="pp">' + avatar(id, false) + '</span>'; }
function sessLine(x) {
  var cur = S.view === 'thread' && S.conv === x.conv && S.pane === 'stream' && S.sess === x.key;
  return '<button class="sv-row hov" data-act="sess" data-id="' + esc(x.conv) + '" data-s="' + esc(x.actor) + '"' + (cur ? ' aria-current="true"' : '') + '>'
    + '<span class="sv-l1">' + (x.state === 'run' ? '<span class="spin" style="color:var(--live);display:flex">' + svg(I.ring, 12) + '</span>' : '<span class="idlem" style="display:flex">' + svg(I.circle, 12) + '</span>')
    + '<span class="t" style="flex:1">' + esc(x.name) + '</span>' + (x.state === 'run' ? '<span class="mono" data-tick="' + tickKey(x) + '">' + clock(x.sec) + '</span>' : '') + '</span>'
    + '<span class="sv-l2">' + miniAv(x.actor) + '<span style="flex-shrink:0">' + esc(MEMBERS[x.actor].name) + '</span>' + (x.card && x.card !== x.name ? '<span class="t">· ' + esc(x.card) + '</span>' : '')
    + '<span class="where" style="margin-left:auto">' + esc(x.where) + '</span></span></button>';
}
function sessView() {
  var list = sessList(), run = SX.runningOf(list), idle = list.filter(function (x) { return x.state === 'idle'; }), n = SX.workingAgents(list);
  var onPage = S.view === 'home' && S.page === D.PAGE_SESSIONS;
  return '<div class="scroll"><button class="sv-ov hov' + (onPage ? ' cur' : '') + '" data-act="page" data-p="' + esc(D.PAGE_SESSIONS) + '">' + svg(I.net, 15) + '<span style="flex:1;font-weight:500">' + esc(T.sv.overview) + '</span>' + (n ? '<span class="mu" style="font-size:11px">' + esc(T.sv.agentsWorking(n)) + '</span>' : '') + '</button>'
    + '<div class="sv-g"><span style="flex:1">' + esc(T.sv.running) + '</span><span class="mono">' + run.length + '</span></div>' + run.map(sessLine).join('')
    + (idle.length ? '<button class="sv-g' + (S.idleOpen ? ' open' : '') + '" data-act="idleOpen" aria-expanded="' + S.idleOpen + '"><span class="chev" style="display:flex">' + svg(I.chev, 11) + '</span><span style="flex:1">' + esc(T.sv.idle) + '</span><span class="mono">' + idle.length + '</span></button>' + (S.idleOpen ? idle.map(sessLine).join('') : '') : '')
    + '<button class="sv-end hov" data-act="nyi">' + svg(I.hist, 13) + esc(T.sv.ended) + '</button></div>';
}
/* folded on sessions: my agents that have a session now; green dot = working, faded = only on standby (note ebe93e71 10) */
function railSess() {
  var list = sessList(), seen = [];
  list.forEach(function (x) { if (seen.indexOf(x.actor) < 0) seen.push(x.actor); });
  return seen.map(function (id) { var r = SX.runningBy(list, id), tip = MEMBERS[id].name + T.sep + (r ? T.runN(r) : T.idle);
    return '<button class="rcell' + (r ? '' : ' faded') + '" data-act="peek" data-v="sess" aria-expanded="' + (S.peek === 'sess') + '" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + avatar(id, false) + (r ? '<span class="rlive"></span>' : '') + '</button>'; }).join('');
}
function railTip(name, g) { return name + (g.needN ? T.sep + T.waitN(g.needN) : '') + (g.workN ? T.sep + T.runN(g.workN) : ''); }
function sidebar() {
  var n = groupByMember(ROWS, 'open', S.read).needTotal;
  if (S.rail) {
    /* folded: the people themselves stand in the rail, so who waits on you and who is working shows without opening anything */
    var mg = groupByMember(ROWS, 'open', S.read, 'member').groups.filter(function (g) { return g.id !== SOLO; });
    var by = {}; mg.forEach(function (g) { by[g.id] = g; });
    var rp = S.pins.member.filter(function (id) { return by[id]; });
    var ord = orderOf(mg); ord = rp.concat(ord.filter(function (id) { return rp.indexOf(id) < 0; })); var RAIL_CAP = 6, cur = S.view === 'thread' ? curRow() : null;
    var people = ord.slice(0, RAIL_CAP).map(function (id) {
      var g = by[id], m = MEMBERS[id], here = cur && cur.parts.indexOf(id) >= 0;
      var tip = railTip(m.name, g);
      return '<button class="rcell' + (here ? ' here' : '') + '" data-act="peek" data-v="m:' + id + '" aria-expanded="' + (S.peek === 'm:' + id) + '" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + avatar(id, g.needN > 0) + (g.workN > 0 ? '<span class="rlive' + (g.needN > 0 ? ' top' : '') + '"></span>' : '') + '</button>' + (rp.length && rp[rp.length - 1] === id ? '<span class="rsep" style="width:14px;margin:1px 0"></span>' : '');
    }).join('');
    var rest = ord.length - Math.min(ord.length, RAIL_CAP);
    if (S.mode === 'card') {
      /* by card: a card is a bordered tile with the first two characters of its title; same dots, same bar */
      var cg = groupByMember(ROWS, 'open', S.read, 'card').groups, cby = {}; cg.forEach(function (g) { cby[g.id] = g; });
      var cord = orderOf(cg); rp = S.pins.card.filter(function (id) { return cby[id]; }); cord = rp.concat(cord.filter(function (id) { return rp.indexOf(id) < 0; }));
      people = cord.slice(0, RAIL_CAP).map(function (id) {
        var g = cby[id], here = cur && cardKey(cur) === id;
        var tip = railTip(g.title, g);
        return '<button class="rcell' + (here ? ' here' : '') + '" data-act="peek" data-v="c:' + esc(id) + '" aria-expanded="' + (S.peek === 'c:' + id) + '" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"><span class="ctile">' + esc(g.title.slice(0, 2)) + '</span>' + (g.needN > 0 ? '<span class="rlive need"></span>' : '') + (g.workN > 0 ? '<span class="rlive' + (g.needN > 0 ? ' top' : '') + '"></span>' : '') + '</button>' + (rp.length && rp[rp.length - 1] === id ? '<span class="rsep" style="width:14px;margin:1px 0"></span>' : '');
      }).join('');
      rest = cord.length - Math.min(cord.length, RAIL_CAP);
    }
    var byCardRail = S.mode === 'card';
    var peek = '';
    if (S.peek && S.peek.indexOf('c:') === 0) { var keepc = S.mode; S.mode = 'card'; S.only = S.peek.slice(2); peek = '<div class="scroll" style="padding-top:8px">' + tree('open', 'peek').html + '</div>'; S.only = null; S.mode = keepc; }
    else
    if (S.peek && S.peek.indexOf('m:') === 0) { var keep = S.mode; S.mode = 'member'; S.only = S.peek.slice(2); var pm = MEMBERS[S.only]; peek = '<div class="scroll" style="padding-top:8px">' + tree('open', 'peek').html + '</div>'
        + (pm.kind === 'agent' ? '<button class="newchat" data-act="chatNew" data-to="' + S.only + '">' + svg(I.plus, 13) + esc(T.chatWith(pm.name)) + (ctxNow() ? '<span class="mu" style="margin-left:auto;font-size:11px" class="t">' + esc(T.withCard(ctxNow())) + '</span>' : '') + '</button>' : ''); S.only = null; S.mode = keep; }
    else if (S.peek) peek = viewBody(S.peek, 'peek');
    var nowTip = byCardRail ? T.nowByCard : T.nowByMember;
    return '<div class="rail"><button class="cell" style="margin-top:4px;height:32px" data-act="rail" title="' + esc(T.expandSide) + '" aria-label="' + esc(T.expandSide) + '">' + svg(I.unfold, 17) + '</button>'
      + '<button class="cell" data-act="panel" data-k="search" title="' + esc(T.search) + '" aria-label="' + esc(T.search) + '">' + svg(I.search, 18) + '</button>'
      + '<button class="cell' + (S.note !== 'closed' ? ' on' : '') + '" data-act="note" data-tip="' + esc(T.quickNote) + '" aria-label="' + esc(T.quickNote) + '">' + svg(PEN, 18) + '</button>'
      + '<span class="rsep"></span>'
      /* the same four views as the expanded sidebar, same state; what stands below follows the view */
      + '<div class="rviews" role="tablist">' + views().map(function (v) { var on = S.sv === v[0]; return '<button role="tab" data-act="sv" data-v="' + v[0] + '" aria-selected="' + on + '" data-tip="' + esc(v[1]) + '" aria-label="' + esc(v[1]) + '">' + svg(viewIcon(v), 15) + '</button>'; }).join('') + '</div>'
      + '<span class="rsep"></span>'
      + (S.sv === 'conv' ? ''
      + '<button class="rmode" data-act="mode" data-m="' + (byCardRail ? 'member' : 'card') + '" title="' + esc(nowTip) + '" aria-label="' + esc(nowTip) + '"><span aria-pressed="' + !byCardRail + '">' + svg(I.people, 12) + '</span><span aria-pressed="' + byCardRail + '">' + svg(I.card, 12) + '</span></button>'
      + '<div class="rscroll">' + people
      + '<button class="cell" style="height:28px;font-size:11px" data-act="peek" data-v="conv" aria-expanded="' + (S.peek === 'conv') + '" title="' + esc(T.allConvs) + '" aria-label="' + esc(T.allConvs) + '">' + (rest > 0 ? '+' + rest : svg(I.chat, 16)) + '</button></div>'
      : S.sv === 'sess' ? '<div class="rscroll">' + railSess()
        + '<button class="cell" style="height:28px" data-act="page" data-p="' + esc(D.PAGE_SESSIONS) + '" data-tip="' + esc(T.sv.overview) + '" aria-label="' + esc(T.sv.overview) + '">' + svg(I.net, 16) + '</button></div>'
      : S.sv === 'tree' ? '<div class="rscroll">'
        + D.TREE_PINS.map(function (c) { return '<button class="rcell' + (S.view === 'home' && S.page === c ? ' here' : '') + '" data-act="page" data-p="' + esc(c) + '" data-tip="' + esc(T.pinnedPrefix(c)) + '" aria-label="' + esc(c) + '"><span class="ctile">' + esc(c.slice(0, 2)) + '</span></button>'; }).join('')
        + '<span class="rsep" style="width:14px;margin:1px 0"></span>'
        + TREE.map(function (f) { return '<button class="rcell" data-act="peek" data-v="tree" aria-expanded="' + (S.peek === 'tree') + '" data-tip="' + esc(T.folderPrefix(f.n)) + '" aria-label="' + esc(f.n) + '"><span class="ctile fold">' + esc(f.n.slice(0, 2)) + '</span></button>'; }).join('') + '</div>'
      : '<div class="rscroll">' + PAGES.map(function (p) { return '<button class="cell' + (S.view === 'home' && S.page === p[0] ? ' on' : '') + '" data-act="page" data-p="' + esc(p[0]) + '" data-tip="' + esc(p[0]) + '" aria-label="' + esc(p[0]) + '">' + svg(IS[p[1]], 18) + '</button>'; }).join('')
        + '<button class="cell" style="height:28px;font-size:11px" data-act="peek" data-v="pages" aria-expanded="' + (S.peek === 'pages') + '" data-tip="' + esc(T.allPagesBlocks) + '" aria-label="' + esc(T.allPagesBlocks) + '">' + esc(T.all) + '</button></div>')
      + '<span class="rmach" title="' + esc(T.machinesTip) + '" style="margin-top:auto;padding-bottom:4px"><span class="sdot run"></span><span class="sdot run"></span><span class="sdot"></span></span>'
      + '</div>'
      + (S.chat ? chatColumn() : '') + (S.peek ? '<div class="peek"><div class="peek-hd"><span class="t" style="flex:1">' + esc(S.peek === 'tree' ? T.vTree : S.peek === 'pages' ? T.vPages : S.peek === 'sess' ? T.vSess : T.vConv) + '</span><button class="dock" data-act="dock" title="' + esc(T.dockTip) + '">' + svg(I2.pin, 12) + esc(T.dock) + '</button></div>' + peek + '</div>' : '') + floatPanel().replace(/left:320px/, 'left:76px');
  }
  return '<div class="side"><div class="sgrip" title="' + esc(T.resizeTip) + '"></div><div class="brand" style="padding-left:16px;gap:8px"><span class="mark" role="img" aria-label="udctl" title="udctl"><svg class="mk" width="28" height="28" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="16" fill="var(--ink)"/><path d="M20 20V40C20 46.6 25.4 52 32 52C38.6 52 44 46.6 44 40V20" stroke="var(--bg)" stroke-width="8" stroke-linecap="round"/><circle cx="32" cy="34" r="4" fill="var(--bg)"/></svg></span>'
    + '<button class="ic' + (S.float === 'search' ? ' on' : '') + '" data-act="panel" data-k="search" title="' + esc(T.searchK) + '" aria-label="' + esc(T.search) + '">' + svg(I.search, 16) + '</button>'
    + '<button class="ic' + (S.note !== 'closed' ? ' on' : '') + '" data-act="note" title="' + esc(T.quickNote) + '" aria-label="' + esc(T.quickNote) + '">' + svg(PEN, 16) + '</button>'
    + '<button class="ic" data-act="rail" title="' + esc(T.foldSide) + '" aria-label="' + esc(T.foldSide) + '">' + svg(I.fold, 17) + '</button></div>'
    + (S.chat ? chatColumn().replace('<div class="chatcol">', '<div class="chatcol in">') : '<div class="vtabs" role="tablist">' + views().map(function (v) {
      var on = S.sv === v[0];
      /* the sessions tab carries its working count, green, while another view is open (product SidebarViewTabs) */
      var sn = v[0] === 'sess' && !on ? SX.runningOf(sessList()).length : 0;
      return '<span class="vtab-w' + (on ? ' on' : '') + '"><button class="vtab" role="tab" data-act="sv" data-v="' + v[0] + '" aria-selected="' + on + '" title="' + esc(v[1]) + '">' + svg(viewIcon(v), 14) + '<span class="vl">' + esc(v[1]) + '</span>' + (v[0] === 'conv' && n && !on ? '<span class="pill">' + n + '</span>' : '') + (sn ? '<span class="vlive"><span class="live"></span>' + sn + '</span>' : '') + '</button>'
        + '</span>'; }).join('') + '</div>'
    + viewBody(S.sv, 'side') + hintStrip() + machines()) + rowMenuHtml()
    + '<button class="acct hov" data-act="nyi">' + '<span class="av user" style="background:var(--hover);color:var(--ink);width:24px;height:24px;font-size:11px">' + esc(T.youShort) + '</span><span class="t" style="flex:1">demo@example.com</span>' + svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.300 21a1.900 1.900 0 0 0 3.400 0"/>', 14) + svg(IS.sliders, 14) + '</button>'
    /* note 4.7: the POC's footer line and its desktop/web toggle are gone; only "reset" stays, at the right end */
    + '<div class="foot" style="display:flex;gap:8px;align-items:center;justify-content:flex-end">' + footHtml() + '</div></div>' + floatPanel();
}
/* ---------- the rest of today's sidebar, carried over as it is ---------- */
var IS = { inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>', sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', tree: '<path d="M4 5h6l2 2h8v4H4zM9 15h11v4H9zM6 11v6h3"/>', kanban: '<rect x="4" y="4" width="4" height="14" rx="1"/><rect x="10" y="4" width="4" height="9" rx="1"/><rect x="16" y="4" width="4" height="12" rx="1"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', bank: '<path d="M4 10l8-5 8 5M6 10v8M10 10v8M14 10v8M18 10v8M4 20h16"/>', folder: '<path d="M4 6h6l2 2h8v10H4z"/>', bot: '<rect x="5" y="8" width="14" height="10" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01"/>', doc: '<path d="M6 4h9l4 4v12H6z"/><path d="M14 4v5h5"/>', file: '<path d="M6 4h9l4 4v12H6z"/>', pig: '<circle cx="12" cy="13" r="6"/><path d="M12 10v6M10 12h4"/>' };
function navRow(label, icon, trail, over) {
  var cur = S.view === 'home' && S.page === label;
  return '<button class="hov nv' + (cur ? ' cur' : '') + '" data-act="page" data-p="' + esc(label) + '"' + (cur ? ' aria-current="page"' : '') + '>' + (icon ? svg(icon) : '') + '<span class="t" style="flex:1">' + esc(label) + '</span>' + (trail ? '<span class="trail"' + (over ? ' style="color:#c2570c"' : '') + '>' + esc(trail) + '</span>' : '') + '</button>';
}
function sideBlock(b) {
  var open = !!S.blk[b.id];
  var h = '<div class="sb' + (open ? ' open' : '') + '"><div class="sb-hd"><button class="sb-t" data-act="blk" data-b="' + b.id + '" aria-expanded="' + open + '"><span class="chev">' + svg(I.chev, 11) + '</span>' + esc(b.label) + '</button>'
    + (b.action ? '<button class="sb-a" data-act="nyi">' + esc(b.action) + '</button>' : '') + '</div>';
  if (!open) return h + '</div>';
  if (b.groups) return h + b.groups.map(function (g) { return '<div class="sb-g">' + esc(g[0]) + '</div>' + g[1].map(function (p) { return navRow(p); }).join(''); }).join('') + '</div>';
  return h + b.rows.map(function (r) { return navRow(r[0], IS[b.icon], r[1], r[2]); }).join('') + '</div>';
}
function machines() {
  var list = D.MACHINES;
  var onN = list.filter(function (m) { return m[1] === 'on'; }).length, open = !!S.blk.mach;
  return '<div class="mach"><button class="mach-hd hov" data-act="blk" data-b="mach" aria-expanded="' + open + '" title="' + esc(list.map(function (m) { return m[0] + ' ' + (m[1] === 'on' ? T.online : T.offline); }).join(T.sep)) + '"><span>' + esc(T.machines) + '</span><span>' + esc(T.machinesOn(onN)) + '</span><span class="dots">'
    + list.map(function (m) { return '<span class="sdot' + (m[1] === 'on' ? ' run' : '') + '"></span>'; }).join('') + '</span></button>'
    + (open ? list.map(function (m) {
      return '<button class="hov nv" style="padding-top:4px;padding-bottom:4px" data-act="page" data-p="' + esc(PAGES[0][0]) + '"><span class="sdot' + (m[1] === 'on' ? ' run' : '') + '" style="width:8px;height:8px"></span><span class="t">' + esc(m[0]) + '</span><span class="' + (m[1] === 'on' ? 'where' : 'trail') + '" style="margin-left:0">' + esc(m[2]) + '</span></button>'; }).join('') : '') + '</div>';
}
/* the docked folder tree: cards live in folders by their path */
function treeRows(nodes, depth, path) {
  return nodes.map(function (nd) {
    var pad = 12 + depth * 16;
    if (nd.c) return '<button class="tr hov' + (S.page === nd.c && S.view === 'home' ? ' cur' : '') + '" style="padding-left:' + (pad + 16) + 'px" data-act="page" data-p="' + esc(nd.c) + '">' + svg(IS.doc, 13) + '<span class="t">' + esc(nd.c) + '</span></button>';
    var key = path + '/' + nd.n, open = S.fold[key] !== undefined ? S.fold[key] : depth === 0 && nd.open;
    return '<button class="tr hov' + (open ? ' open' : '') + '" style="padding-left:' + pad + 'px" data-act="fold" data-k="' + esc(key) + '" aria-expanded="' + open + '"><span class="chev" style="display:flex">' + svg(I.chev, 11) + '</span>' + svg(IS.folder, 13) + '<span class="t" style="flex:1">' + esc(nd.n) + '</span><span class="trail">' + nd.kids.length + '</span></button>'
      + (open ? treeRows(nd.kids, depth + 1, key) : '');
  }).join('');
}
function treeBody() {
  /* act: what a click does; the product's own actions that the demo does not carry say so (note 4.6) */
  var xi = function (t, d, act) { return '<button class="ic" title="' + esc(t) + '" aria-label="' + esc(t) + '"' + (act || ' data-act="nyi"') + '>' + svg(d, 14) + '</button>'; };
  /* the existing Explorer panel's own title row and its four actions stay as they are in the product */
  return '<div style="display:flex;align-items:center;gap:2px;padding:8px 8px 0 12px"><span style="flex:1;font-size:11px;letter-spacing:.06em;color:var(--muted)">EXPLORER</span>'
    + xi(T.locate, '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')
    + xi(T.graph, '<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 8.500l3 7.500M16 8.500l-3 7.500M8.500 7h7"/>')
    + xi(T.refresh, '<path d="M20 11a8 8 0 1 0-2.300 6.300"/><path d="M20 5v6h-6"/>')
    + xi(T.openFull, '<path d="M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', ' data-act="page" data-p="' + esc(T.vTree) + '"') + '</div>'
    + '<div style="padding:8px 12px 4px"><input id="xp-search" aria-label="' + esc(T.searchTree) + '" placeholder="' + esc(T.searchTree) + '" style="width:100%;box-sizing:border-box;height:28px;border:1px solid var(--line);border-radius:6px;padding:0 8px;background:var(--bg)"></div>'
    + '<div class="scroll"><div class="sb-g" style="padding-left:12px">' + esc(T.pinned) + '</div>' + D.TREE_PINS.map(function (c) { return '<button class="tr hov" style="padding-left:12px" data-act="page" data-p="' + esc(c) + '">' + svg(I2.pin, 13) + '<span class="t">' + esc(c) + '</span></button>'; }).join('')
    + '<div class="sb-g" style="padding-left:12px;padding-top:10px">' + esc(T.folders) + '</div>' + treeRows(TREE, 0, '')
    /* the Unfiled row (product ExplorerUnfiledRow.tsx): a thin line, then inbox icon, name, count; not a folder, as its hover says */
    + '<div class="unf-sep"></div><button class="tr hov unf" style="padding-left:12px" data-act="page" data-p="' + esc(T.unfiled) + '" title="' + esc(T.unfiledTip) + '">' + svg(IS.inbox, 14) + '<span class="t" style="flex:1">' + esc(T.unfiled) + '</span><span class="trail">6</span></button>'
    + '</div>';
}
var PEN = '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>';
/* quick note as the product has it today: a window docked at the bottom right, with minimize, maximize and close; the sidebar key toggles it */
function notePopup() {
  var min = S.note === 'min', max = S.noteMax && !min;
  return '<div class="qn' + (min ? ' min' : max ? ' max' : '') + '"><div class="qn-hd"' + (min ? ' data-act="noteOpen"' : '') + '><span class="t" style="flex:1;font-weight:500">' + esc(T.quickNote) + '</span>'
    + '<button class="ic" data-act="noteMin" title="' + esc(T.minimize) + '" aria-label="' + esc(T.minimize) + '">' + svg('<path d="M5 12h14"/>', 13) + '</button>'
    + '<button class="ic" data-act="noteMax" title="' + esc(max ? T.restore : T.maximize) + '" aria-label="' + esc(max ? T.restore : T.maximize) + '">' + svg(I2.max, 12) + '</button>'
    + '<button class="ic" data-act="noteClose" title="' + esc(T.close) + '" aria-label="' + esc(T.close) + '">' + svg(I2.x, 12) + '</button></div>'
    + (min ? '' : '<textarea id="qn-text" aria-label="' + esc(T.quickNote) + '" placeholder="' + esc(T.startWriting) + '">' + esc(S.noteText || '') + '</textarea>'
      + '<div class="qn-ft"><span>' + (S.noteText ? '<button class="lnk" data-act="noteClear" style="font-size:12px">' + esc(T.clear) + '</button>' : '') + '</span><button class="chip" aria-pressed="true" data-act="noteSave">' + esc(T.save) + '</button></div>') + '</div>';
}
function floatPanel() {
  if (S.float === 'search') return (S.note !== 'closed' ? notePopup() : '') + '<div class="fl" style="top:70px;left:320px;width:420px"><input id="search-input" aria-label="' + esc(T.search) + '" placeholder="' + esc(T.searchPh) + '" style="width:100%;box-sizing:border-box;height:38px;border:0;border-bottom:1px solid var(--line);padding:0 12px;background:transparent;outline:none">'
    + D.SEARCH_RESULTS.map(function (r) { return '<button class="tr hov" style="padding-left:12px;height:32px" data-act="page" data-p="' + esc(r) + '">' + svg(IS.doc, 13) + '<span class="t">' + esc(r) + '</span></button>'; }).join('') + '</div>';
  if (S.note !== 'closed') return notePopup();
  return '';
}
function backBtn() { return '<button class="ic back" data-act="backList" aria-label="' + esc(T.backToList) + '">' + svg(I.back, 18) + '</button>'; }
function main() {
  if (S.view === 'all') {
    var t = tree(S.pageFilter, 'page'), n = groupByMember(ROWS, 'open', S.read).needTotal;
    var chip = function (k, label) { return '<button class="chip" data-act="pf" data-f="' + k + '" aria-pressed="' + (S.pageFilter === k) + '">' + label + '</button>'; };
    return '<div class="band">' + backBtn() + '<h1>' + esc(T.convs) + '</h1></div>'
      + '<div class="chips">' + seg() + '<span style="width:1px;height:18px;background:var(--line);flex-shrink:0;margin:0 4px"></span>' + chip('open', esc(T.fOpen)) + chip('need', esc(T.fNeed) + ' <span class="mono">' + n + '</span>') + chip('all', esc(T.fAll)) + '</div>'
      + '<div class="allwrap">' + t.html + '</div>';
  }
  if (S.view === 'thread') return threadView();
  if (S.view === 'compose') return newTabPage();
  /* the sessions page is drawn above 760; below it the product has no overview, the demo says the page is empty (note 9) */
  if (S.page === D.PAGE_SESSIONS && !isWeb()) return sessionsPage();
  if (S.page === D.PAGE_AGENTS) {
    var mine = Object.keys(MEMBERS).filter(function (k) { return MEMBERS[k].kind === 'agent' && MEMBERS[k].owner === ME; });
    return '<div class="band"><h1>' + esc(D.PAGE_AGENTS) + '</h1></div><div class="page" style="position:relative"><div style="max-width:620px"><div style="display:flex;align-items:center;margin-bottom:6px"><h2 style="margin:0;flex:1">Agent</h2><button class="chip" data-act="addAgent">' + esc(T.newAgent) + '</button></div>'
      + mine.map(function (k) { return '<div class="nt" style="flex-direction:row;align-items:center;gap:10px">' + avatar(k, false) + '<span style="color:var(--ink)">' + esc(MEMBERS[k].name) + '</span></div>'; }).join('')
      + '<p style="margin-top:14px">' + esc(T.agentPageNote) + '</p></div>'
      + (S.newAgent ? '<form class="drawer" data-form="newAgent"><div style="display:flex;align-items:center"><b style="flex:1;font-size:14px">' + esc(T.newAgent) + '</b><button type="button" class="ic" data-act="addAgentClose" aria-label="' + esc(T.close) + '">' + svg(I2.x, 13) + '</button></div>'
        + '<label>' + esc(T.naName) + '<input id="na-name" autocomplete="off" placeholder="' + esc(T.naNamePh) + '"></label><label>' + esc(T.naPrinciples) + '<textarea rows="4" placeholder="' + esc(T.naPrinciplesPh) + '"></textarea></label>'
        + '<div class="mu" style="font-size:12px">' + esc(T.naOmitted) + '</div>'
        + '<button class="chip" aria-pressed="true" style="align-self:flex-start">' + esc(T.naCreate) + '</button></form>' : '') + '</div>'; }
  if (allCards()[S.page]) { var pc = cardOf(S.page);
    return '<div class="band"><h1>' + esc(S.page) + '</h1><span class="mu" style="font-size:12px">' + esc(T.cardLabel) + '</span></div><div class="page"><div class="cardbody" style="padding:0;max-width:680px;overflow:visible"><h2>' + esc(S.page) + '</h2>' + cardProps(S.page, pc, false) + '<p style="color:var(--ink)">' + esc(pc.desc) + '</p>'
      + cardNotes(pc)
      + '<p style="margin-top:14px">' + esc(T.cardPageTip) + '</p></div></div>'; }
  /* note 4.3: a page the demo does not draw says so in one line and offers the way back to a conversation */
  return '<div class="band">' + backBtn() + '<h1>' + esc(S.page) + '</h1></div><div class="page"><h2>' + esc(T.pageEmpty(S.page)) + '</h2>'
    + '<button class="chip" style="margin-top:8px" data-act="toConv">' + esc(T.backToConv) + '</button></div>';
}
/* ---------- the new-tab page (note ebe93e71 7; product components/conversations/new-tab/) ----------
   Every new tab is this page. A tile is always picked (Alfred unless the way in named an agent); the first message
   always opens with @ that agent, so the conversation sits under it. Sending turns this tab into the conversation. */
var MOD = /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘' : 'Ctrl';
function composeTo() { return S.to && MEMBERS[S.to] ? S.to : 'alfred'; }
function newTabPage() {
  var web = isWeb(), to = composeTo(), list = sessList();
  var tiles = myAgents().map(function (a) { return a.id; });
  /* someone else's agent, come in by the plus on its row: one more tile, saying whose */
  if (tiles.indexOf(to) < 0) tiles.push(to);
  var tile = function (id) { var m = MEMBERS[id], r = SX.runningBy(list, id);
    return '<button class="nt-tile" role="radio" aria-checked="' + (id === to) + '" data-act="ntPick" data-to="' + esc(id) + '">' + avatar(id, false)
      + '<span class="nt-tn"><span class="t">' + esc(m.name) + '</span>' + (m.owner !== ME ? '<span class="t mu" style="font-size:11px;font-weight:400">' + esc(T.owns(firstName(m.owner))) + '</span>' : '') + '</span>'
      + (r ? '<span class="nt-run" title="' + esc(T.nt.running(r)) + '"><span class="sdot run"></span>' + r + '</span>' : '') + '</button>'; };
  var cards = ((BLOCKS.filter(function (b) { return b.id === 'cards'; })[0] || {}).rows || []).map(function (r) { return r[0]; });
  var dest = function (p, icon) { var open = !web && ownerOf('p:' + p, curTab());
    return '<button class="nt-dest hov" data-act="ntGo" data-p="' + esc(p) + '">' + svg(icon, 14) + '<span class="t" style="flex:1">' + esc(p) + '</span>' + (open ? '<span class="mu" style="font-size:11px;flex-shrink:0">' + esc(T.nt.alreadyOpen) + '</span>' : '') + '</button>'; };
  var DI = [IS.folder, IS.cal, I.search, IS.bank];
  var h = (web ? '<div class="band">' + backBtn() + '<h1>' + esc(T.newConv) + '</h1></div>' : '') + '<div class="page nt-page"><div class="nt-col">'
    + '<span class="seg nt-seg" role="group" aria-label="' + esc(T.nt.mode) + '"><button data-act="ntMode" data-m="chat" aria-pressed="' + (S.ntMode !== 'note') + '">' + esc(T.nt.modeChat) + '</button><button data-act="ntMode" data-m="note" aria-pressed="' + (S.ntMode === 'note') + '">' + esc(T.nt.modeNote) + '</button></span>';
  if (S.ntMode === 'note') h += '<div class="box nt-note"><textarea id="nt-note" aria-label="' + esc(T.nt.modeNote) + '" placeholder="' + esc(T.nt.notePh) + '">' + esc(S.noteText || '') + '</textarea>'
    + '<div class="box-ft"><span>' + esc(T.nt.noteKeyHint(MOD)) + '</span><button type="button" class="chip" style="margin-left:auto" aria-pressed="true" data-act="ntSave">' + esc(T.nt.saveNote) + '</button></div></div>';
  else { var vt = SX.visibleTiles(tiles, to, S.ntMore);
    h += '<div class="nt-tiles" role="radiogroup" aria-label="' + esc(T.nt.agents) + '">' + vt.shown.map(tile).join('')
    /* past 8 tiles the rest fold behind "show all N" (product AgentTiles.tsx) */
    + (vt.foldable ? '<button class="nt-tile more" data-act="ntMore" aria-expanded="' + S.ntMore + '">' + svg(S.ntMore ? '<path d="M6 15l6-6 6 6"/>' : '<path d="M6 9l6 6 6-6"/>', 14) + '<span class="t">' + esc(S.ntMore ? T.nt.showFewer : T.nt.showAll(tiles.length)) + '</span></button>' : '')
    + '<button class="nt-tile add" data-act="addAgent">' + svg(I.plus, 14) + '<span class="t">' + esc(T.nt.addAgent) + '</span></button></div>'
    + '<form class="box nt-box" data-form="compose"><input id="compose-input" aria-label="' + esc(T.firstLine) + '" autocomplete="off" value="' + esc(S.ntDraft || '') + '" placeholder="' + esc(T.sayToEnter(MEMBERS[to].name)) + '">'
    + '<div class="box-ft"><span>' + esc(T.sendTo) + '</span><span class="rcp nt-to" aria-pressed="true">@' + esc(MEMBERS[to].name) + '</span><span style="margin-left:auto">' + esc(T.enterToSend) + '</span><button class="sendb" aria-label="' + esc(T.send) + '" title="' + esc(T.send) + '">' + svg(I2.up, 14) + '</button></div></form>'
    + '<div class="nt-hint">' + esc(web ? T.nt.hintPage : T.nt.hintTab) + '</div>'; }
  h += '<div class="nt-dests"><div><div class="nt-h">' + esc(T.nt.goTo) + '</div>' + D.NEW_TAB_PAGES.map(function (p, i) { return dest(p, DI[i]); }).join('') + '</div>'
    + '<div><div class="nt-h">' + esc(T.nt.recentCards) + '</div>' + cards.map(function (c) { return dest(c, IS.doc); }).join('') + '</div></div>';
  return h + '</div></div>';
}
/* picking another tile swaps the recipient in place: the box, what is typed in it and the caret stay (note 7) */
function ntPick(id) {
  S.to = id; curTab().st = snap();
  [].forEach.call(document.querySelectorAll('.nt-tile[data-to]'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-to') === id)); });
  var to = document.querySelector('.nt-to'); if (to) to.textContent = '@' + MEMBERS[id].name;
  var ci = document.getElementById('compose-input');
  if (ci) { ci.placeholder = T.sayToEnter(MEMBERS[id].name); var at = ci.value.length; ci.focus(); try { ci.setSelectionRange(at, at); } catch (_) { /* some input types refuse */ } }
}
/* a quick note becomes a card named after its first line, and this tab becomes that card's page; empty saves nothing */
function ntSave() {
  var lines = (S.noteText || '').split('\n'), title = (lines[0] || '').trim(); if (!title) return;
  var rest = lines.slice(1).join('\n').trim();
  if (!CARDS[title]) CARDS[title] = { status: 'todo', due: '', tags: [], desc: rest || T.defaultCardDesc, notes: [] };
  S.noteText = ''; S.note = 'closed'; go('home', { page: title });
}
function focusCompose() { if (!isWeb()) refocus(S.ntMode === 'note' ? 'nt-note' : 'compose-input'); }

/* ---------- the sessions page: only its overview (card 85aef998, note 407c83e2 section 2; product
   pages/workspaces-v2-page/overview/ SessionsOverview.tsx, BoardCanvas.tsx, lit-set.ts) ----------
   The board is drawn once per draw('main'); pointing at things only changes classes (ovPaint), zooming and panning
   only the board layer's transform (ovApply). S.ovView is null while the board is fitted, else the view the visitor
   zoomed or panned to, kept across redraws (a session starting or ending never snaps it back). */
function marks(kind) { return '<span class="mk-' + kind + '"></span>'; }
/* a frame head's short counts: words in Chinese, the two marks plus numbers in English */
function shortRun(n) { return T.ov.marks ? marks('run') + ' ' + n : T.ov.runShort(n); }
function shortIdle(n) { return T.ov.marks ? marks('idle') + ' ' + n : T.ov.idleShort(n); }
/* a long branch keeps both ends (product session-git.ts midCut) */
function midCut(text, n) { var c = Array.from(text); return c.length <= n ? text : c.slice(0, Math.ceil(n * 0.4) - 1).join('') + '…' + c.slice(c.length - Math.floor(n * 0.6)).join(''); }
function ovLinks() { return D.LINKS; }
var ovLay = null, ovList = [], ovHover = null;
/* a dispatch line's sending session is still there: a solid line; ended, dotted (product source_live) */
function ovLive(l) { return ovList.some(function (x) { return x.key === l.fromKey; }); }
function ovLinkOf(key) { return ovLay && ovLay.links.filter(function (l) { return l.key === key; })[0]; }
var BRANCH_IC = '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10M18 9c0 5-12 3-12 8"/>';
function sessionsPage() {
  var list = ovList = sessList(), agents = myAgents();
  var lay = ovLay = SX.layout(list, D.MACHINES, agents, { server: D.SERVER, me: ME, links: ovLinks(), restExpanded: S.ovRest, loneExpanded: S.ovLone });
  var g = lay.geometry, Z = SX.SIZES;
  var run = SX.runningOf(list).length, online = D.MACHINES.filter(function (m) { return m[1] === 'on'; }).length;
  var pos = function (x, y, w, h) { return 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px' + (h ? ';height:' + h + 'px' : ''); };
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  var h = '<div class="band"><h1>' + esc(T.ov.title) + '</h1><span class="seg" style="margin-left:auto" role="group">'
    + T.ov.views.map(function (v, i) { return '<button data-act="' + (i ? 'nyi' : 'ovView') + '" aria-pressed="' + !i + '">' + esc(v) + '</button>'; }).join('') + '</span></div>';
  h += '<div class="ov-page"><div class="ov-sum" title="' + esc(EMBED ? T.ov.boardTipEmbed : T.ov.boardTip) + '"><span class="ov-big">' + esc(T.ov.agentsWorking(SX.workingAgents(list))) + '</span><span class="mu">' + esc(T.ov.counts(run, list.length - run, online)) + '</span>'
    + (S.ovOnly ? '<button class="chip ov-only" aria-pressed="true" data-act="ovAll" title="' + esc(T.ov.showAll) + '">' + esc(T.ov.only(S.ovOnly.name)) + svg(I2.x, 11) + '</button>' : '') + '</div>';
  h += '<div class="ov-canvas' + (EMBED ? ' embed' : '') + '"><div class="ov-in" data-w="' + lay.width + '" data-h="' + lay.height + '" style="width:' + lay.width + 'px;height:' + lay.height + 'px">';
  /* column heads: each stays inside its own column; the machines note shows whole or not at all */
  var aL = g.agentX + 8, mL = g.frameX + 10, cL = g.cardX + 2;
  h += '<span class="ov-col" style="' + pos(aL, 8, mL - aL - 12) + '"><span class="t">' + esc(T.ov.colAgents) + '</span></span>'
    + '<span class="ov-col" style="' + pos(mL, 8, cL - mL - 12) + '"><span class="t">' + esc(T.ov.colMachines) + '</span><span class="ov-wrap"><span class="ov-sp"></span><span class="ov-nw">' + esc(' · ' + T.ov.colMachinesNote) + '</span></span></span>'
    + '<span class="ov-col" style="' + pos(cL, 8, g.cardW) + '"><span class="t">' + esc(T.ov.colCards) + '</span></span>';
  lay.frames.forEach(function (f) {
    var state = f.server ? T.ov.serverState : f.online ? T.ov.online : T.ov.offline, has = f.keys.length > 0;
    var counts = !f.online ? '' : has ? '<span class="ov-cnt" role="img" aria-label="' + esc(T.ov.frameCounts(f.running, f.idle)) + '">' + shortRun(f.running) + ' · ' + shortIdle(f.idle) + '</span>' : '<span class="ov-cnt">' + esc(T.ov.frameEmpty) + '</span>';
    /* when the head runs short the state goes first and whole (it wraps onto a line the box clips), then the name is cut */
    var head = '<span class="sdot' + (f.online ? ' run' : '') + '" style="width:8px;height:8px"></span><span class="t" style="font-weight:500">' + esc(f.name) + '</span><span class="ov-wrap"><span class="ov-sp"></span><span class="ov-nw mu">' + esc(state) + '</span></span>' + counts;
    var tip = f.name + ' · ' + state + '\n' + (f.server ? T.ov.serverFrameTip : T.ov.frameTip) + (has ? '\n' + T.ov.onlyMachineTip(f.name) : '');
    h += '<div class="ov-frame' + (f.server ? ' srv' : '') + (f.online ? '' : ' off') + '" style="' + pos(f.x, f.y, f.w, f.h) + '" data-ov="f:' + esc(f.key) + '" data-keys="' + esc(f.keys.join(' ')) + '">'
      + (has ? '<button class="ov-fh" data-act="ovOnly" data-k="f:' + esc(f.key) + '" data-name="' + esc(f.name) + '" title="' + esc(tip) + '">' + head + '</button>' : '<span class="ov-fh" title="' + esc(tip) + '">' + head + '</span>') + '</div>';
  });
  /* session lines: to threads always (three columns); an agent's to its sessions only while it or one is lit */
  h += '<svg class="ov-svg" width="' + lay.width + '" height="' + lay.height + '" aria-hidden="true">' + lay.edges.map(function (e) {
    return '<path d="' + SX.edgePath(e) + '" class="ov-e ' + e.kind + (e.side === 'agent' ? ' wire' : '') + '" data-e="' + (e.side === 'agent' ? 'a' : 'c') + '" data-s="' + esc(e.session) + '"'
      + (e.side === 'agent' ? ' data-agent="' + esc(e.agent) + '"' : ' data-t="' + esc(e.thread) + '"') + '/>';
  }).join('') + '</svg>';
  /* the dispatch lines between agents: a blue arrow toward the one taking the work, dotted once the sender's session
     ended; a 12px invisible twin to point at and click */
  if (lay.links.length) h += '<svg class="ov-svg ov-links" width="' + lay.width + '" height="' + lay.height + '">' + lay.links.map(function (l) {
    var live = ovLive(l.link);
    return '<g data-l="' + esc(l.key) + '"><path d="' + l.d + '" class="ov-ln' + (live ? '' : ' ended') + '"/>'
      + (l.head ? '<polygon class="ov-ah" points="' + SX.arrowPolygon(l.head, 1).map(function (p) { return r1(p.x) + ',' + r1(p.y); }).join(' ') + '" data-hi="' + SX.arrowPolygon(l.head, Z.ARROW_LIT_SCALE).map(function (p) { return r1(p.x) + ',' + r1(p.y); }).join(' ') + '"/>' : '')
      + '<path d="' + l.d + '" class="ov-lhit" data-act="ovLink" data-k="' + esc(l.key) + '" data-ov="l:' + esc(l.key) + '"><title>' + esc(T.ov.linkDispatchTip) + '</title></path></g>';
  }).join('') + '</svg>';
  if (lay.lone) h += '<span class="ov-lone" style="' + pos(g.agentX, lay.lone.y, g.agentW) + '">' + esc(T.ov.noLinks) + '</span>';
  /* an agent is its avatar and its name; the ring alone says whether it works (product AgentNode) */
  lay.agents.forEach(function (a) {
    var ring = a.r + Z.RING_GAP, w = Math.max(2 * ring, a.nameW);
    var counts = [a.running ? T.ov.agentRunning(a.running) : '', a.idle ? T.ov.agentIdle(a.idle) : ''].filter(Boolean).join(' · ');
    var tip = [a.name, counts].filter(Boolean).join(' · ') + '\n' + T.ov['ring' + a.ring.charAt(0).toUpperCase() + a.ring.slice(1)] + '\n' + T.ov.agentLinesTip + '\n' + T.ov.onlyAgentTip(a.name);
    h += '<button class="ov-agent r-' + a.ring + (a.lone ? ' lone' : '') + (a.running ? ' on' : '') + '" data-act="ovOnly" data-k="a:' + esc(a.id) + '" data-name="' + esc(a.name) + '" data-ov="a:' + esc(a.id) + '" style="' + pos(r1(a.x - w / 2), r1(a.y - ring), r1(w)) + '" title="' + esc(tip) + '">'
      + '<span class="ov-ring" style="width:' + 2 * ring + 'px;height:' + 2 * ring + 'px"><span class="ov-rm"></span><span class="ov-av" style="width:' + 2 * a.r + 'px;height:' + 2 * a.r + 'px">' + avatar(a.id, false) + '</span></span>'
      + '<span class="t ov-an" style="max-width:' + a.nameW + 'px">' + esc(a.name) + '</span></button>';
  });
  if (lay.lone && lay.lone.toggle) h += foldToggle(lay.lone.hidden, lay.agents.filter(function (a) { return a.lone; }).length + lay.lone.hidden, 'ovLone', 'ov-lone ov-fold', pos(g.agentX, lay.lone.toggleY, g.agentW, Z.LONE_TOGGLE_H));
  if (lay.rest.length) h += '<div class="ov-rest" style="' + pos(g.agentX, lay.restY, g.agentW) + '"><span class="t" style="height:' + Z.REST_LABEL_H + 'px;display:block">' + esc(T.ov.noSession) + '</span>'
    + lay.rest.map(function (a) { return '<span class="ov-rr" style="height:' + Z.REST_ROW_H + 'px">' + avatar(a.id, false) + '<span class="t">' + esc(a.name) + '</span></span>'; }).join('')
    + (lay.restToggle ? foldToggle(lay.restHidden, lay.rest.length + lay.restHidden, 'ovRest', 'ov-fold', 'height:' + Z.REST_ROW_H + 'px') : '') + '</div>';
  /* a session block: agent and CLI; status, a worktree's directory, the clock or how long it has been up; repository and branch */
  lay.blocks.forEach(function (b) { var x = b.row, on = x.state === 'run', name = MEMBERS[x.actor].name;
    var status = on ? T.ov.stRunning : T.ov.stAwaiting, upText = !on && x.up ? T.ov.up(x.up >= 60 ? T.ov.upHours(Math.floor(x.up / 60)) : T.ov.upMinutes(x.up)) : '';
    var tip = [name + ' · ' + status, x.repo ? (x.worktree ? T.ov.tipRepoWorktree(x.repo) : T.ov.tipRepo(x.repo)) : '', x.branch ? T.ov.tipBranch(x.branch) : '', upText, x.name].filter(Boolean).join('\n');
    h += '<button class="ov-block' + (on ? ' on' : '') + '" data-act="sess" data-id="' + esc(x.conv) + '" data-s="' + esc(x.actor) + '" data-ov="s:' + esc(b.key) + '" style="' + pos(b.x, b.y, g.blockW, Z.BLOCK_H) + '" title="' + esc(tip) + '">'
      + '<span class="ov-b1"><span class="t"' + (on ? ' style="font-weight:500"' : '') + '>' + esc(name) + '</span>' + (x.cli ? '<span class="ov-cli">' + esc(x.cli) + '</span>' : '') + '</span>'
      + '<span class="ov-b2"><span class="ov-sd' + (on ? ' run' : '') + '"></span><span>' + esc(status) + '</span>'
      + (x.cwd ? '<span class="t mono ov-cwd">' + esc((x.worktree ? T.ov.worktree + ' ' : '') + x.cwd) + '</span>' : '') + '<span style="flex:1"></span>'
      + (on ? '<span class="mono" data-tick="' + tickKey(x) + '">' + clock(x.sec) + '</span>' : upText ? '<span>' + esc(upText) + '</span>' : '') + '</span>'
      + (x.server ? '<span class="ov-b3" style="opacity:.6">' + esc(T.ov.serverNoDir) + '</span>'
        : x.repo ? '<span class="ov-b3 mono"><span class="ov-repo">' + esc(x.repo) + '</span>' + svg(BRANCH_IC, 10) + '<span class="t">' + esc(midCut(x.branch, 20)) + '</span></span>' : '<span class="ov-b3"></span>')
      + '</button>'; });
  /* a card group: its name (opens the card), then a row per thread a session sits in (opens that conversation) */
  lay.cards.forEach(function (c) {
    h += '<div class="ov-cgrp" data-ov="c:' + esc(c.title) + '" style="' + pos(c.x, c.top, g.cardW, c.h) + '">'
      + '<button class="ov-card" data-act="page" data-p="' + esc(c.title) + '" data-ov="c:' + esc(c.title) + '" style="height:' + Z.CARD_HEAD_H + 'px" title="' + esc(c.title + '\n' + T.ov.cardLinesTip) + '">' + svg(I.note, 14) + '<span class="t" style="flex:1;font-weight:500">' + esc(c.title) + '</span>'
      + (c.sessions > 1 ? '<span class="mono">' + esc(T.ov.cardSessions(c.sessions)) + '</span>' : '') + '</button>';
    c.threads.forEach(function (th) {
      var row = ROWS.filter(function (r) { return r.id === th.conv; })[0], ck = th.clockKey && ovList.filter(function (x) { return x.key === th.clockKey; })[0];
      var st = th.state === 'on' ? esc(T.ov.threadAnswering) + (ck ? ' <span data-tick="' + tickKey(ck) + '">' + clock(ck.sec) + '</span>' : '') : esc(th.state === 'you' ? T.ov.threadWaiting : (row && row.when) || '');
      h += '<button class="ov-th ' + th.state + '" data-act="ovThread" data-id="' + esc(th.conv) + '" data-ov="t:' + esc(th.conv) + '" style="top:' + (th.y - c.top - Z.THREAD_H / 2) + 'px;height:' + Z.THREAD_H + 'px;padding-left:' + (Z.THREAD_INDENT + 4) + 'px" title="' + esc([th.name, th.actors.map(function (id) { return MEMBERS[id].name; }).join(', '), T.ov.threadTip].join('\n')) + '">'
        + '<span class="ov-td"></span><span class="t" style="flex:1">' + esc(th.name) + '</span>'
        + '<span class="ov-tav">' + th.actors.slice(0, Z.MAX_THREAD_AVATARS).map(function (id) { return avatar(id, false); }).join('') + '</span>'
        + '<span class="ov-ts">' + st + '</span><span class="ov-te">' + esc(T.ov.threadEnter) + '</span></button>';
    });
    h += '</div>';
  });
  h += '<span class="ov-capw"></span>' + ovPopover() + '</div>';
  /* the zoom control (product BoardCanvas): − | NN% | +; the percentage goes back to the whole board */
  h += '<div class="ov-zoom"><button data-act="ovZoom" data-d="-1" title="' + esc(T.ov.zoomOut) + '" aria-label="' + esc(T.ov.zoomOut) + '">' + svg('<path d="M5 12h14"/>', 13) + '</button>'
    + '<button class="ov-pct" data-act="ovFit" title="' + esc(T.ov.zoomFit) + '">100%</button>'
    + '<button data-act="ovZoom" data-d="1" title="' + esc(T.ov.zoomIn) + '" aria-label="' + esc(T.ov.zoomIn) + '">' + svg(I.plus, 13) + '</button></div>';
  return h + '</div></div>';
}
function foldToggle(hidden, total, act, cls, style) {
  return '<button class="' + cls + '" data-act="' + act + '" aria-expanded="' + !hidden + '" style="' + style + '">' + svg(hidden ? '<path d="M6 9l6 6 6-6"/>' : '<path d="M6 15l6-6 6 6"/>', 14)
    + '<span class="t">' + esc(hidden ? T.nt.showAll(total) : T.nt.showFewer) + '</span></button>';
}
/* a clicked dispatch line's popover: who to whom, the card and where it was written, its words, and the two ways in */
function ovPopover() {
  var l = S.ovOnly && S.ovOnly.k.indexOf('l:') === 0 && ovLinkOf(S.ovOnly.k.slice(2));
  if (!l) return '';
  var at = l.mid, live = ovLive(l.link), W = 300;
  return '<div class="ov-pop" role="dialog" style="left:' + Math.max(8, Math.min(at.x - 40, ovLay.width - W - 8)) + 'px;top:' + (at.y + 14) + 'px;width:' + W + 'px">'
    + '<div class="mu" style="font-size:11px;margin-bottom:6px">' + esc(SX.capsuleText(l.link, live, Date.now(), T.ov) + ' · ' + T.ov.linkPair(MEMBERS[l.from].name, MEMBERS[l.to].name)) + '</div>'
    + '<div>' + esc(T.ov.popCard(l.link.card)) + '<span class="mu"> · ' + esc(T.ov.fromComment) + (live ? '' : ' · ' + esc(T.ov.popEnded)) + '</span></div>'
    + '<div class="ov-ex">' + esc(l.link.excerpt) + '</div>'
    + '<div style="display:flex;gap:8px;margin-top:8px"><button class="ov-pb fill" data-act="ovThread" data-id="' + esc(l.link.conv) + '">' + esc(T.ov.openThread) + '</button>'
    + '<button class="ov-pb" data-act="page" data-p="' + esc(l.link.card) + '">' + esc(T.ov.openCard) + '</button></div></div>';
}
/* What lights while one thing is pointed at or picked (product lit-set.ts). Ties: a session's line to its thread. */
function ovTarget() {
  if (ovHover) return ovHover;
  if (!S.ovOnly) return null;
  var k = S.ovOnly.k, id = k.slice(2);
  if (k.indexOf('a:') === 0) return { kind: 'agent', id: id };
  if (k.indexOf('l:') === 0) return { kind: 'link', id: id };
  var f = ovLay && ovLay.frames.filter(function (x) { return x.key === id; })[0];
  return { kind: 'frame', keys: f ? f.keys : [] };
}
function ovLitSet(t) {
  if (!t || !ovLay) return null;
  var s = { agents: {}, sessions: {}, cards: {}, links: {}, threads: {}, wires: null }, rows = ovList, links = ovLay.links;
  var listener = function (key) { s.sessions[key] = 1; rows.forEach(function (r) { if (r.key === key) s.agents[r.actor] = 1; }); };
  var sessionOn = function (key) { listener(key); rows.forEach(function (r) { if (r.key === key) { s.cards[r.card] = 1; s.threads[r.conv] = 1; } }); };
  var linkOn = function (l) { s.links[l.key] = 1; s.agents[l.from] = 1; s.agents[l.to] = 1; };
  if (t.kind === 'agent') {
    s.agents[t.id] = 1; rows.forEach(function (r) { if (r.actor === t.id) sessionOn(r.key); });
    links.forEach(function (l) { if (l.from === t.id || l.to === t.id) linkOn(l); }); s.wires = t.id;
  } else if (t.kind === 'session') {
    sessionOn(t.id); links.forEach(function (l) { if (l.link.fromKey === t.id || l.link.toKey === t.id) linkOn(l); });
    s.wires = (rows.filter(function (r) { return r.key === t.id; })[0] || {}).actor || null;
  } else if (t.kind === 'card') {
    s.cards[t.id] = 1; rows.forEach(function (r) { if (r.card === t.id) { listener(r.key); s.threads[r.conv] = 1; } });
  } else if (t.kind === 'link') {
    var l = ovLinkOf(t.id); if (!l) return null;
    linkOn(l); s.sessions[l.link.fromKey] = 1; s.sessions[l.link.toKey] = 1; s.cards[l.link.card] = 1; s.threads[l.link.conv] = 1;
  } else if (t.kind === 'thread') {
    s.threads[t.id] = 1; rows.forEach(function (r) { if (r.conv === t.id) { listener(r.key); s.cards[r.card] = 1; } });
    links.forEach(function (l) { if (l.link.conv === t.id) linkOn(l); });
  } else if (t.kind === 'frame') t.keys.forEach(sessionOn);
  return s;
}
/* lights what the target reaches and fades the rest to 0.15, without a redraw; the hovered or picked line gets its capsule */
var ovPainted = null;
function ovPaint() {
  var box = document.querySelector('#main .ov-in'); if (!box) return;
  var t = ovTarget(), sig = JSON.stringify(t) + (S.ovOnly ? S.ovOnly.k : '');
  if (sig === ovPainted) return; ovPainted = sig;
  var lit = ovLitSet(t), has = function (set, k) { return !lit || !!set[k]; };
  [].forEach.call(box.querySelectorAll('[data-ov]'), function (el) {
    var v = el.getAttribute('data-ov'), k = v.slice(2), kind = v.charAt(0), on = true;
    if (kind === 'a') on = has(lit && lit.agents, k);
    else if (kind === 's') on = has(lit && lit.sessions, k);
    else if (kind === 'c') on = has(lit && lit.cards, k);
    else if (kind === 't') { var cg = el.closest('.ov-cgrp'); on = !lit || !lit.cards[cg.getAttribute('data-ov').slice(2)] || !!lit.threads[k]; }
    else if (kind === 'f') on = !lit || el.getAttribute('data-keys').split(' ').some(function (x) { return lit.sessions[x]; });
    else if (kind === 'l') return;
    el.classList.toggle('dim', !on);
  });
  [].forEach.call(box.querySelectorAll('.ov-e'), function (el) {
    var s = el.getAttribute('data-s');
    if (el.getAttribute('data-e') === 'a') { el.classList.toggle('show', !!lit && lit.wires === el.getAttribute('data-agent')); return; }
    el.classList.toggle('dim', !!lit && !(lit.sessions[s] && lit.threads[el.getAttribute('data-t')]));
  });
  [].forEach.call(box.querySelectorAll('.ov-links g'), function (g) {
    var k = g.getAttribute('data-l'), on = !!lit && !!lit.links[k], ah = g.querySelector('.ov-ah');
    g.classList.toggle('hi', on); g.classList.toggle('dim', !!lit && !on);
    if (ah) { if (!ah.getAttribute('data-lo')) ah.setAttribute('data-lo', ah.getAttribute('points')); ah.setAttribute('points', on ? ah.getAttribute('data-hi') : ah.getAttribute('data-lo')); }
  });
  [].forEach.call(box.querySelectorAll('.ov-lone, .ov-rest'), function (el) { el.classList.toggle('dim', !!lit); });
  /* the capsule: at the hovered line's middle, or the picked one's */
  var capKey = t && t.kind === 'link' ? t.id : null, cw = box.querySelector('.ov-capw'), l = capKey && ovLinkOf(capKey);
  cw.innerHTML = l ? '<button class="ov-cap" data-act="ovLink" data-k="' + esc(l.key) + '" data-ov="l:' + esc(l.key) + '" title="' + esc(T.ov.linkDispatchTip) + '" style="left:' + l.mid.x + 'px;top:' + l.mid.y + 'px">' + esc(SX.capsuleText(l.link, ovLive(l.link), Date.now(), T.ov)) + '</button>' : '';
}
function ovLight(target) { ovHover = target; ovPaint(); }
/* the board layer's transform: fitted (S.ovView null) or where the visitor put it, clamped to this window */
function ovSize() {
  var cv = document.querySelector('#main .ov-canvas'), box = cv && cv.querySelector('.ov-in');
  return box ? { cv: cv, box: box, board: { width: +box.getAttribute('data-w'), height: +box.getAttribute('data-h') }, vp: { width: cv.clientWidth, height: cv.clientHeight } } : null;
}
function ovViewNow(m) { return S.ovView ? SX.clampView(S.ovView, m.board, m.vp) : EMBED ? SX.embedStartView(m.board, m.vp) : SX.fitView(m.board, m.vp); }
/* the percentage key and a double click on blank space: the whole board, embedded or not */
function ovWhole() { var m = ovSize(); if (!m) return; S.ovView = SX.fitView(m.board, m.vp); ovApply(); }
function ovApply() {
  var m = ovSize(); if (!m) return;
  var v = ovViewNow(m);
  /* embedded: no wheel listener at all, or WebKit keeps the homepage from scrolling under the board (note 407c83e2,
     second correction); zoom by the two keys, pan by dragging, Ctrl + wheel is the browser's */
  if (!EMBED && !m.cv.ovWheel) { m.cv.ovWheel = true; m.cv.addEventListener('wheel', ovWheel, { passive: false }); }
  m.box.style.transform = 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + v.z + ')';
  var p = m.cv.parentElement.querySelector('.ov-pct'); if (p) p.textContent = Math.round(v.z * 100) + '%';
  ovPainted = null; ovPaint();
}
function ovZoom(factor, at) {
  var m = ovSize(); if (!m) return;
  S.ovView = SX.zoomAt(ovViewNow(m), factor, at || { x: m.vp.width / 2, y: m.vp.height / 2 }, m.board, m.vp); ovApply();
}
function ovPan(dx, dy) { var m = ovSize(); if (!m) return; S.ovView = SX.panBy(ovViewNow(m), dx, dy, m.board, m.vp); ovApply(); }
function onSessionsPage() { return S.view === 'home' && S.page === D.PAGE_SESSIONS && !isWeb(); }
/* a session started or ended while the page shows: redraw it; the view lives in S, so a zoomed board stays put */
function refreshOverview() {
  if (!onSessionsPage()) return;
  var pg = document.querySelector('#main .ov-page'), top = pg ? pg.scrollTop : 0;
  draw('main');
  pg = document.querySelector('#main .ov-page'); if (pg) pg.scrollTop = top;
}
/* Wheel: with Ctrl or Cmd it zooms at the pointer, as in the product. Without, it pans in a whole window; embedded in
   the homepage (embed=1) it is left alone, so the homepage scrolls on under the pointer (note 407c83e2 section 2).
   On the canvas element only, never the document: in WebKit a non-passive wheel listener on the iframe's document
   kept the homepage from scrolling under any part of the demo, even with no preventDefault (measured, card 85aef998). */
function ovWheel(e) {
  var cv = e.currentTarget, r = cv.getBoundingClientRect();
  if (e.ctrlKey || e.metaKey) { e.preventDefault(); ovZoom(Math.pow(2, -e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.002)), { x: e.clientX - r.left, y: e.clientY - r.top }); return; }
  if (EMBED) return;
  e.preventDefault();
  var k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? cv.clientHeight : 1;
  ovPan(-e.deltaX * k, -e.deltaY * k);
}
/* dragging blank space pans; a double click on blank space goes back to the whole board */
var OV_HIT = 'a, button, input, textarea, .ov-pop, .ov-lhit', ovDrag = null, ovDragged = false;
document.addEventListener('pointerdown', function (e) {
  var cv = e.target.closest && e.target.closest('.ov-canvas');
  if (!cv || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest(OV_HIT)) return;
  ovDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; ovDragged = false; cv.classList.add('grab');
});
document.addEventListener('pointermove', function (e) {
  if (!ovDrag || ovDrag.id !== e.pointerId) return;
  var dx = e.clientX - ovDrag.x, dy = e.clientY - ovDrag.y;
  ovDrag.moved += Math.abs(dx) + Math.abs(dy); ovDrag.x = e.clientX; ovDrag.y = e.clientY;
  if (ovDrag.moved > 3) { ovDragged = true; ovPan(dx, dy); }
});
['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function (e) {
  if (!ovDrag || ovDrag.id !== e.pointerId) return;
  ovDrag = null; var cv = document.querySelector('.ov-canvas.grab'); if (cv) cv.classList.remove('grab');
}); });
document.addEventListener('dblclick', function (e) {
  if (!e.target.closest || !e.target.closest('.ov-canvas') || e.target.closest(OV_HIT)) return;
  ovWhole();
});
/* the four view tabs: if they do not fit with words, the unselected ones keep only their icon (product SidebarViewTabs, by measuring) */
function fitVtabs() {
  var v = document.querySelector('.side .vtabs'); if (!v) return;
  v.classList.remove('tight');
  /* a tab whose words spill out of it counts as not fitting, as does the strip itself overflowing */
  var spill = [].some.call(v.querySelectorAll('.vtab'), function (b) { return b.scrollWidth > b.clientWidth + 1; });
  if (spill || v.scrollWidth > v.clientWidth + 1) v.classList.add('tight');
}
/* The card head (product card-head/CardHeadRow.tsx, card b4f54d50): under the title, a status button with a menu of the
   seven statuses (current ticked), one pill per tag with a remove cross, then "+ Tag" turning into a small input.
   Every change lands at once in the fabricated CARDS, as the product updates first (reset rebuilds them). The
   deadline is not on this row: the card pane shows it read-only on a line of its own (product TaskPaneContent.tsx),
   the card page not at all (the product has it in the properties block, which the demo does not draw). */
var ST_ORDER = ['todo', 'in-progress', 'pending', 'stale', 'done', 'archived', ''];
var ST_ICON = { 'todo': ['<circle cx="12" cy="12" r="9"/>', '#94a3b8'], 'in-progress': ['<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#3b82f6'],
  'pending': ['<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>', '#f59e0b'], 'stale': ['<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M12 8v4M12 16h.01"/>', '#ef4444'],
  'done': ['<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#10b981'], 'archived': ['<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>', '#6b7280'],
  '': ['<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>', '#8b5cf6'] };
function stIcon(st) { var i = ST_ICON[st] || ST_ICON.todo; return '<span class="st-ic" style="color:' + i[1] + '">' + svg(i[0], 14) + '</span>'; }
function cardProps(title, c, withDue) {
  var k = esc(title), st = c.status || '';
  var h = '<div class="chead"><span style="position:relative;display:inline-flex"><button type="button" class="cpill" data-act="stMenu" data-c="' + k + '" aria-expanded="' + (S.stMenu === title) + '" aria-label="' + esc(T.changeStatus(T.status[st])) + '">' + stIcon(st) + '<span>' + esc(T.status[st]) + '</span></button>'
    + (S.stMenu === title ? '<span class="menu stmenu">' + ST_ORDER.map(function (v) { return (v === '' ? '<hr>' : '') + '<button type="button" data-act="stSet" data-c="' + k + '" data-v="' + v + '">' + stIcon(v) + '<span style="flex:1">' + esc(T.status[v]) + '</span>' + (v === st ? svg(I.check, 13) : '') + '</button>'; }).join('') + '</span>' : '') + '</span>'
    + c.tags.map(function (t) { return '<span class="cpill ctag"><span class="t">' + esc(t) + '</span><button type="button" class="ctag-x" data-act="tagDel" data-c="' + k + '" data-t="' + esc(t) + '" title="' + esc(T.removeTag(t)) + '" aria-label="' + esc(T.removeTag(t)) + '">' + svg(I2.x, 10) + '</button></span>'; }).join('')
    + (S.tagAdd === title ? '<form class="ctag-in" data-form="tag" data-c="' + k + '"><input id="tag-input" autocomplete="off" aria-label="' + esc(T.addTagPh) + '" placeholder="' + esc(T.addTagPh) + '"></form>'
      : '<button type="button" class="ctag-add" data-act="tagAdd" data-c="' + k + '">' + svg(I.plus, 12) + esc(T.addTag) + '</button>') + '</div>';
  if (withDue && c.due) h += '<div class="cdue">' + esc(T.due(c.due)) + '</div>';
  return h;
}
/* a card head change redraws only the card it is on: in a conversation, the pane (the reply box keeps what is typed) */
function redrawCard() {
  var p = S.view === 'thread' && S.pane === 'card' && document.querySelector('#main .pane');
  if (p) p.innerHTML = cardPane(curRow()); else draw('main');
  if (S.tagAdd) refocus('tag-input');
}
function cardNotes(c) {
  return c.notes.length ? '<div><div class="mu" style="font-size:11px;margin-bottom:4px">' + esc(T.notes) + '</div>' + c.notes.map(function (n) { return '<div class="nt"><span style="font-size:11px" class="mu">' + esc(n[0] + ' · ' + n[1]) + '</span><span>' + esc(n[2]) + '</span></div>'; }).join('') + '</div>' : '';
}
function keepScroll(fn) {
  var q = ['.side .scroll', '.peek .scroll', '.allwrap'], tops = q.map(function (x) { var e = document.querySelector(x); return e ? e.scrollTop : 0; });
  fn(); q.forEach(function (x, i) { var e = document.querySelector(x); if (e && tops[i]) e.scrollTop = tops[i]; });
}
var moreTimer = null;
function watchMore() {
  var e = document.querySelector('[data-moreg]'); if (!e || moreTimer || typeof IntersectionObserver === 'undefined') return;
  var io = new IntersectionObserver(function (en) { if (!en[0].isIntersecting || moreTimer) return; io.disconnect(); var hst = e.getAttribute('data-moreg');
    moreTimer = setTimeout(function () { moreTimer = null; S.gpage[hst] = (S.gpage[hst] || 1) + 1; keepScroll(function () { draw(S.view === 'all' ? undefined : 'side'); }); }, 700); });
  io.observe(e);
}
function draw(what) { drawNow(what); watchMore(); }
function drawNow(what) {
  var app = document.getElementById('app');
  if (!app.firstChild) app.innerHTML = '<div id="side" style="display:contents"></div><div class="main" id="main"></div>';
  app.className = 'app' + (S.view !== 'home' ? ' show-main' : '');
  /* starting tabs (note ebe93e71 6): today, the sessions page second (selected, note 8dc0db37 2), the export conversation, the settings card */
  if (!S.tabs.length) S.tabs = [{ id: 1, st: stFor('thread', { conv: 'a-today' }) }, { id: 2, st: stFor('home', { page: D.PAGE_SESSIONS }) }, { id: 3, st: stFor('thread', { conv: 'export' }) }, { id: 4, st: stFor('home', { page: D.TAB3_PAGE }) }];
  curTab().st = snap();
  /* one conversation in one place: the tab now shows the conversation the column holds, so the column closes */
  if (S.chat && S.view === 'thread' && S.conv === S.chat.id) { S.chat = null; what = undefined; }
  if (what !== 'main') { document.getElementById('side').innerHTML = sidebar(); fitVtabs(); var cm = document.querySelector('.chatcol .msgs'); if (cm) cm.scrollTop = cm.scrollHeight; }
  if (what !== 'side') { document.getElementById('main').innerHTML = tabStrip() + main(); ovPainted = null; ovHover = null; ovApply(); var te = document.getElementById('term'); if (te) te.scrollTop = te.scrollHeight; var ms = document.querySelector('.msgs'); if (ms) { if (S.scrolledFor !== S.conv) { S.scrolledFor = S.conv; S.msgTop = 1e9; } ms.scrollTop = S.msgTop; ms.addEventListener('scroll', function () { S.msgTop = ms.scrollTop; }); } }
}

/* ---------- conversation page: thread column + one pushed pane ---------- */
var I2 = { term: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', pin: '<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', max: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5H5V6h5"/>', clip: '<path d="M20 11l-8 8a5 5 0 0 1-7-7l8-8a3.500 3.500 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>' };
function sessOf(key) { if (!key) return null; var p = key.split(':'); var row = ROWS.filter(function (r) { return r.id === p[0]; })[0]; var s = row && (row.sessions || []).filter(function (x) { return x.actor === p[1]; })[0]; return s || null; }
function curRow() { return ROWS.filter(function (r) { return r.id === S.conv; })[0]; }
function defaultSess(row) { var ss = row.sessions || []; var run = ss.filter(function (x) { return x.run; })[0] || ss.filter(function (x) { return x.idle; })[0] || ss[0]; return run ? row.id + ':' + run.actor : null; }
function streamOf(key) {
  var st = STREAMS[key]; if (st && st.shown === undefined) st.shown = st.start || (st.lines || []).length; return st || null;
}
/* a terminal line in the data may wrap parts in <dim>, <ok>, <err> or <you> (what the visitor typed into it) */
function lineHtml(l) { return esc(l).replace(/&lt;(dim|ok|err|you)&gt;/g, '<span class="$1">').replace(/&lt;\/(dim|ok|err|you)&gt;/g, '</span>'); }
function termHtml(st, s) {
  var h = st.lines.slice(0, st.shown).map(lineHtml).join('\n');
  return h + (s.run ? '\n<span class="cur"></span>' : '');
}
/* one more line at the end of the open terminal, if it is this session's: appended, never rewritten (5.5) */
function termAppend(key, html) {
  if (!(S.view === 'thread' && S.pane === 'stream' && S.sess === key)) return;
  var el = document.getElementById('term'), s = sessOf(key); if (!el || !s) return;
  var stick = el.scrollHeight - el.scrollTop - el.clientHeight < 30, cur = el.querySelector('.cur');
  if (cur) { var pv = cur.previousSibling; if (pv && pv.nodeType === 3 && /\n$/.test(pv.nodeValue)) pv.nodeValue = pv.nodeValue.slice(0, -1); cur.remove(); }
  el.insertAdjacentHTML('beforeend', (el.textContent ? '\n' : '') + html + (s.run ? '\n<span class="cur"></span>' : ''));
  if (stick) el.scrollTop = el.scrollHeight;
}
/* the POC's idle sessions write one more line every few seconds; a session a script drives (st.script) is written by the script */
var tickN = 0;
function tickStream() {
  tickN += 1; if (tickN % 3) return;
  Object.keys(STREAMS).forEach(function (k) { var st = STREAMS[k], s = sessOf(k); if (st.kind === 'term' && !st.script && s && s.run) { streamOf(k); if (st.shown < st.lines.length) { st.shown += 1; termAppend(k, lineHtml(st.lines[st.shown - 1])); } } });
}
/* kept once made, so the card head's changes to a card the data does not hold stay until reset */
function cardOf(title) { return CARDS[title] || (CARDS[title] = { status: 'in-progress', due: '', tags: [], desc: T.defaultCardDesc, notes: [] }); }
function suggestionFor(row) { return row.id === 'export' && !S.dismissed[row.id] && S.paneCard !== D.SUGGEST_CARD ? D.SUGGEST_CARD : null; }
/* a card link inside a message is written [[card:Title]] in the data, in both languages */
function bodyHtml(text) {
  return esc(text).replace(/\[\[card:(.+?)\]\]/g, function (_, c) { return '<button class="cardlink" data-act="card" data-c="' + c + '">' + c + '</button>'; });
}
function streamPane(row) {
  var ss = row.sessions || [], s = sessOf(S.sess), st = streamOf(S.sess);
  var h = '<div class="pane-hd">' + svg(I2.term, 14) + '<span style="margin-right:auto">' + esc(T.session) + '</span>'
    + '<button class="ic" data-act="paneFull" title="' + esc(S.full ? T.unexpand : T.expand) + '" aria-label="' + esc(S.full ? T.unexpand : T.expand) + '">' + svg(I2.max, 13) + '</button>'
    + '<button class="ic" data-act="paneClose" title="' + esc(T.close) + '" aria-label="' + esc(T.close) + '">' + svg(I2.x, 13) + '</button></div>';
  if (!s) {
    /* no session: an agent answering from the server (Alfred and the others in engine.js mode 'turn') shows its turn here */
    var tn = row.turn, who = tn ? MEMBERS[tn.who].name : row.answering ? MEMBERS[row.answering].name : null;
    return h + '<div class="log"><div><div class="lbl">' + esc(who ? T.thisTurn(who) : T.thisConv) + '</div><div class="think">' + esc(who ? T.turnPending : T.noSession) + '</div></div>' + (tn ? tn.items.map(logItemHtml).join('') : '') + '</div>';
  }
  if (ss.length > 1) h += '<div class="tabs" role="tablist">' + ss.map(function (x) { var k = row.id + ':' + x.actor; return '<button class="tab" role="tab" data-act="tab" data-k="' + k + '" aria-selected="' + (k === S.sess) + '"><span class="sdot' + (x.run ? ' run' : x.idle ? ' idle' : '') + '"></span>' + esc(MEMBERS[x.actor].name) + '</button>'; }).join('') + '</div>';
  h += '<div class="meta"><span style="color:var(--ink)">' + esc(MEMBERS[s.actor].name + ' · ' + s.name) + '</span><span>·</span><span>' + esc(s.where) + '</span><span>·</span><span' + (s.run ? ' data-tick="' + S.sess + '"' : '') + '>' + clock(s.sec) + '</span><span>·</span><span>' + esc(sessWord(s)) + '</span></div>';
  if (st && st.kind === 'term') {
    h += '<div class="term" id="term">' + termHtml(st, s) + '</div>';
    h += (s.run || s.idle) ? '<form class="ctl" data-form="term"><input id="term-input" aria-label="' + esc(T.termAria) + '" autocomplete="off" placeholder="' + esc(T.termPh) + '">' + (s.run ? '<button type="button" class="btn" data-act="stop">' + esc(T.stop) + '</button>' : '') + '</form>'
      : '<div class="ctl mu" style="font-size:12px">' + esc(T.sessionEnded) + '</div>';
  } else if (st) {
    h += '<div class="log">' + st.items.map(logItemHtml).join('') + '</div>';
  }
  return h;
}
function logItemHtml(it) {
  if (it[0] === 'think') return '<div><div class="lbl">' + esc(T.lblThink) + '</div><div class="think">' + esc(it[1]) + '</div></div>';
  if (it[0] === 'tool') return '<details class="tool"><summary>' + svg(I.chev, 11) + '<span class="mono" style="color:var(--ink)">' + esc(it[1]) + '</span><span class="mu">' + esc(T.toolCalled) + '</span></summary><pre>' + esc(it[2]).replace(/\\n/g, '\n') + '</pre></details>';
  if (it[0] === 'text') return '<div><div class="lbl">' + esc(T.lblAnswer) + '</div><div>' + esc(it[1].replace(/\[\[card:(.+?)\]\]/g, '$1')) + '</div></div>';
  return '<div class="mu" style="font-size:11px">' + esc(it[1]) + '</div>';
}
function cardPane(row) {
  var title = S.paneCard, c = cardOf(title), sug = suggestionFor(row);
  var h = '<div class="pane-hd">' + svg(I.card, 14) + '<span class="t" style="color:var(--ink);font-weight:500;margin-right:auto">' + esc(title) + '</span>'
    + '<button class="ic" data-act="nyi" title="' + esc(T.fullPage) + '" aria-label="' + esc(T.fullPage) + '">' + svg(I2.ext, 13) + '</button>'
    + '<button class="ic" data-act="paneFull" title="' + esc(S.full ? T.unexpand : T.expand) + '" aria-label="' + esc(S.full ? T.unexpand : T.expand) + '">' + svg(I2.max, 13) + '</button>'
    + '<button class="ic" data-act="paneClose" title="' + esc(T.close) + '" aria-label="' + esc(T.close) + '">' + svg(I2.x, 13) + '</button></div>';
  if (sug) h += '<div class="notice"><span class="t" style="flex:1">' + esc(T.mentioned(sug)) + '</span><button class="link" data-act="card" data-c="' + esc(sug) + '">' + esc(T.switchTo) + '</button><button data-act="dismiss">' + esc(T.ignore) + '</button></div>';
  h += '<div class="cardbody"><h2>' + esc(title) + '</h2>' + cardProps(title, c, true) + '<p>' + esc(c.desc) + '</p>' + cardNotes(c);
  return h + '</div><div class="pane-ft"><span style="flex:1">' + esc(T.paneFoot) + '</span><button class="link" data-act="nyi">' + esc(T.fullPage) + '</button></div>';
}
/* The conversation page is drawn from these pieces so that a reply arriving can patch them one at a time
   (patch* below) instead of redrawing the main area: the reply box, with what the visitor is typing, its
   caret and an open IME candidate window, is never rebuilt while a script runs (design note 5.5). */
function threadMsgs(row) { var base = row.msgs; return { base: base, all: base.concat(row.sent || []) }; }
function headerHtml(row) {
  var others = row.parts.filter(function (p) { return p !== ME; });
  var cardT = row.day ? '' : row.card, ss = row.sessions || [];
  var runN = ss.filter(function (x) { return x.run; }).length;
  var hasAgent = others.some(function (p) { return MEMBERS[p].kind === 'agent'; });
  return '<div class="hd">' + backBtn() + '<div style="min-width:0;flex:1"><h1 class="t">' + esc(row.title) + (S.pinned[row.id] ? ' <span class="mu" style="font-size:11px;font-weight:400">' + esc(T.pinnedTag) + '</span>' : '') + '</h1><div class="hd-sub">'
    + participants(others, S.pane ? 3 : 6, 'md', row.id)
    + (cardT ? '<button class="cardbtn" data-act="card" data-c="' + esc(cardT) + '" aria-pressed="' + (S.pane === 'card' && S.paneCard === cardT) + '" title="' + esc(T.openCardRight) + '">' + svg(I.card, 12) + '<span class="t">' + esc(cardT) + '</span></button>' : '')
    + '</div></div>'
    + (row.answering ? '<button class="hbtn" data-act="stop" title="' + esc(T.stopTip(MEMBERS[row.answering].name)) + '">' + esc(T.stop) + '</button>' : '')
    + (hasAgent ? '<button class="hbtn' + (runN ? ' live-on' : '') + '" data-act="stream" aria-pressed="' + (S.pane === 'stream') + '" title="' + esc(runN ? ss.filter(function (x) { return x.run; }).map(function (x) { return MEMBERS[x.actor].name + ' · ' + x.name; }).join(T.semi) + T.clickToSee : T.seeSession) + '">' + (runN ? '<span class="live"></span>' : svg(I2.term, 14)) + esc(T.session) + (runN ? '<span class="runn">' + esc(T.runN(runN)) + '</span>' : ss.length ? '<span class="runn" style="color:var(--muted)">' + ss.length + '</span>' : '') + '</button>' : '')
    + '<button class="ic" data-act="resolve" title="' + esc(row.status === 'open' ? T.resolve : T.reopen) + '" aria-label="' + esc(T.resolve) + '" style="' + (row.status !== 'open' ? 'color:var(--ink);background:var(--hover)' : '') + '">' + svg(I.check, 15) + '</button>'
    + '<span style="position:relative;display:flex"><button class="ic" data-act="menu" aria-expanded="' + S.menu + '" title="' + esc(T.more) + '" aria-label="' + esc(T.more) + '">' + svg(I2.more, 15) + '</button>'
    /* note 4.6: every menu entry the demo does not carry answers with the one-line notice instead of closing silently */
    + (S.menu ? '<span class="menu"><button data-act="pin">' + esc(S.pinned[row.id] ? T.unpin : T.pin) + '</button>' + T.menu.map(function (grp) { return grp.map(function (x) { return '<button data-act="nyi">' + esc(x) + '</button>'; }).join(''); }).join('<hr>') + '<hr><button data-act="resolve">' + esc(T.resolveAll) + '</button></span>' : '')
    + '</span></div>';
}
/* message i of the conversation; m = [who, text] or, for a reply a script wrote, [who, text, scriptName] */
function msgHtml(row, i, arrive) {
  var M = threadMsgs(row), msgs = M.all, base = M.base, m = msgs[i], mm = MEMBERS[m[0]], ss = row.sessions || [];
  var today = daysBack(agoDate(row.ago)) === 0, isSent = i >= base.length;
  /* earlier messages three minutes apart, the last one at the row's own time */
  var tm = isSent ? T.justNow : (today ? hhmm(agoDate(row.ago + (base.length - 1 - i) * 3)) : '');
  var cont = i > 0 && msgs[i - 1][0] === m[0] && !(i === 1 && ss.length);
  var cls = 'msg' + (cont ? ' cont' : '') + (arrive ? ' arrive' : ''), sc = m[2] ? ' data-script="' + esc(m[2]) + '"' : '';
  if (m[0] === ME) return '<div class="' + cls + ' mine"><span class="tm">' + esc(tm) + '</span><span class="body">' + bodyHtml(m[1]) + '</span></div>';
  return '<div class="' + cls + '"' + sc + '><span class="gut">' + (cont ? '' : avatar(m[0], false)) + '</span><span class="mc">' + (cont ? '' : '<span class="who">' + esc(mm.name) + '<span class="tm">' + esc(tm) + '</span></span>') + '<span class="body">' + bodyHtml(m[1]) + '</span></span></div>';
}
function sessBlockHtml(row) {
  var ss = row.sessions || [];
  return ss.length ? '<div class="sess" aria-label="' + esc(T.sessionsHere) + '">' + ss.map(function (x) { var k = row.id + ':' + x.actor;
    return '<button data-act="sess" data-id="' + row.id + '" data-s="' + x.actor + '"' + (S.pane === 'stream' && S.sess === k ? ' aria-current="true"' : '') + '>' + sessMark(x, 12) + '<span class="t">' + esc(T.openedSession(MEMBERS[x.actor].name, x.name)) + '</span><span class="where">' + esc(x.where) + '</span><span class="mono" style="margin-left:auto"' + (x.run ? ' data-tick="' + k + '"' : '') + '>' + clock(x.sec) + '</span><span class="mu" style="font-size:11px;flex-shrink:0">' + esc(T.view) + '</span></button>'; }).join('') + '</div>' : '';
}
/* the conversation's own suggestions before the visitor has said anything (5.4): only Alfred's "today" */
function suggests(row) { return row.id === 'a-today' && !(row.sent || []).length ? L.S.suggest : null; }
/* everything after the last message: answering line, option buttons, suggestions, the teammates-do-not-reply line */
function tailHtml(row) {
  var h = '';
  if (row.answering) h += '<div class="pend">' + avatarSm(row.answering) + '<span class="live"></span><span>' + esc(T.answering(MEMBERS[row.answering].name)) + '</span><button class="link" data-act="stream">' + esc(T.view) + '</button><button class="link" data-act="stop">' + esc(T.stop) + '</button></div>';
  if (row.choices && !S.picked[row.id]) h += '<div class="opts">' + row.choices.map(function (c, i) { return '<button class="opt" data-act="pick" data-i="' + i + '">' + esc(c[0]) + (c[1] ? '<span class="mu" style="font-size:11px">' + esc(T.recommended) + '</span>' : '') + '</button>'; }).join('') + '</div>';
  var sg = suggests(row);
  if (sg) h += '<div class="opts sugg">' + sg.map(function (x, i) { return '<button class="opt" data-act="suggest" data-i="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>';
  if (row.peopleNote) h += '<div class="pnote">' + esc(L.S.peopleNote) + '</div>';
  return h;
}
function threadView() {
  var row = curRow();
  var others = row.parts.filter(function (p) { return p !== ME; });
  var msgs = threadMsgs(row).all;
  var h = '<div class="conv' + (S.pane ? ' has-pane' : '') + '">';
  if (!(S.pane && S.full)) {
    h += '<div class="col">' + headerHtml(row) + '<div class="msgs">';
    h += '<div class="day">' + esc(dayLabel(agoDate(row.ago))) + '</div>';
    msgs.forEach(function (m, i) { h += msgHtml(row, i); if (i === 0) h += sessBlockHtml(row); });
    h += tailHtml(row);
    var agents = others.filter(function (p) { return MEMBERS[p].kind === 'agent'; });
    h += '</div><form class="reply" data-form="reply"><div class="box"><input id="reply-input" aria-label="' + esc(T.reply) + '" autocomplete="off" placeholder="' + esc(T.reply) + '" style="width:100%;box-sizing:border-box;height:42px;padding:0 12px">'
      + '<div class="box-ft">' + sendToHtml(row)
      + '<button type="button" style="margin-left:auto" class="ic" data-act="nyi" title="' + esc(T.attach) + '" aria-label="' + esc(T.attach) + '">' + svg(I2.clip, 14) + '</button><span>' + esc(T.enterToSend) + '</span><button class="sendb" aria-label="' + esc(T.send) + '" title="' + esc(T.send) + '">' + svg(I2.up, 14) + '</button></div></div></form></div>';
  }
  if (S.pane) h += '<div class="pane' + (S.full ? ' full' : '') + '">' + (S.pane === 'stream' ? streamPane(row) : cardPane(row)) + '</div>';
  return h + '</div>';
}
/* ---------- the "Send to" row under the reply box (product ThreadReplyComposer.tsx, send-to-mentions.ts; card 2f67cb40) ----------
   It decides who gets THIS message only and never changes a subscription (the header's unsubscribe stays that, S.mute).
   Collapsed by default to one line saying who the next message goes to; opened, one @ pill per subscribed agent.
   S.sendOff[conv] = the agents switched off for the next message; a send clears it and folds the row back. */
function sendToAgents(row) { return row.parts.filter(function (p) { return p !== ME && MEMBERS[p].kind === 'agent'; }); }
function sendToState(row) {
  var opts = sendToAgents(row).filter(function (p) { return !S.mute[row.id + ':' + p]; }), off = S.sendOff[row.id] || [];
  var on = opts.filter(function (p) { return off.indexOf(p) < 0; });
  return { opts: opts, on: on, kind: !opts.length ? 'allMuted' : on.length === opts.length ? 'all' : on.length ? 'some' : 'none' };
}
function sendToLine(st) {
  if (st.kind === 'all') return T.st.all;
  if (st.kind !== 'some') return st.kind === 'none' ? T.st.none : T.st.allMuted;
  var names = st.on.map(function (p) { return MEMBERS[p].name; }), joined = names.slice(0, 2).join(T.st.sep);
  return T.st.names(names.length > 2 ? T.st.more(joined, names.length) : joined);
}
var CHEV_R = '<path d="M9 6l6 6-6 6"/>';
function sendToHtml(row) {
  if (!sendToAgents(row).length) return '<span class="sendto">' + esc(T.noAgentHere) + '</span>';
  var st = sendToState(row);
  if (!S.sendOpen[row.id]) return '<span class="sendto"><button type="button" class="st-sum" data-act="sendOpen" aria-expanded="false" title="' + esc(T.st.summaryTip) + '">' + esc(sendToLine(st)) + svg(CHEV_R, 12) + '</button></span>';
  return '<span class="sendto"><button type="button" class="st-sum" data-act="sendOpen" aria-expanded="true">' + esc(st.kind === 'all' ? T.st.lead : st.kind === 'some' ? T.st.some : st.kind === 'none' ? T.st.none : T.st.allMuted) + '<span class="st-down">' + svg(CHEV_R, 12) + '</span></button>'
    + st.opts.map(function (p) { return '<button type="button" class="rcp" data-act="rcp" data-p="' + p + '" aria-pressed="' + (st.on.indexOf(p) >= 0) + '" title="' + esc(T.st.toggle) + '">@' + esc(MEMBERS[p].name) + '</button>'; }).join('') + '</span>';
}
/* swapped in place: the reply box beside it keeps what is typed, its caret and an open IME window */
function patchSendTo(row) { var el = shows(row) && document.querySelector('#main .reply .sendto'); if (el) el.outerHTML = sendToHtml(row); }
function avatarSm(id) { return '<span class="pp">' + avatar(id, false) + '</span>'; }

/* ---------- chatting while the main area shows something else ---------- */
function allCards() { var out = {}; (function walk(n) { n.forEach(function (x) { if (x.c) out[x.c] = 1; else walk(x.kids); }); })(TREE); Object.keys(CARDS).forEach(function (k) { out[k] = 1; }); return out; }
/* what the main area is showing, when it is something a message can point at */
function ctxNow() { return S.view === 'home' && allCards()[S.page] ? S.page : null; }
function curChatRow() { return ROWS.filter(function (r) { return r.id === S.chat.id; })[0]; }
function chatColumn() {
  var c = S.chat, row = c.id ? curChatRow() : null, to = c.to ? MEMBERS[c.to] : null, ctx = c.card || null, nowCard = ctxNow();
  var others = row ? row.parts.filter(function (p) { return p !== ME; }) : [c.to];
  var h = '<div class="chatcol"><div class="pane-hd" style="height:44px;gap:6px;color:var(--ink)"><button class="ic" data-act="chatBack" title="' + esc(T.backToConvs) + '" aria-label="' + esc(T.backToConvs) + '">' + svg(I.back, 15) + '</button>'
    + participants(others, 3) + '<span class="t" style="flex:1;font-weight:500">' + esc(row ? row.title : T.newChatWith(to.name)) + '</span>'
    + '<button class="ic" data-act="chatExpand" title="' + esc(T.openInMain) + '" aria-label="' + esc(T.openInMain) + '">' + svg(I2.max, 13) + '</button>'
    + '<button class="ic" data-act="chatClose" title="' + esc(T.collapseEsc) + '" aria-label="' + esc(T.collapse) + '">' + svg(I2.x, 13) + '</button></div><div class="msgs" style="padding:14px 14px">';
  if (row) {
    var msgs = row.msgs.slice().concat(row.sent || []);
    msgs.forEach(function (m, i) {
      var mm = MEMBERS[m[0]], cont = i > 0 && msgs[i - 1][0] === m[0];
      if (m[0] === ME) h += '<div class="msg mine' + (cont ? ' cont' : '') + '" style="max-width:88%"><span class="body">' + bodyHtml(m[1]) + '</span></div>';
      else h += '<div class="msg' + (cont ? ' cont' : '') + '"><span class="gut">' + (cont ? '' : avatar(m[0], false)) + '</span><span class="mc">' + (cont ? '' : '<span class="who">' + esc(mm.name) + '</span>') + '<span class="body">' + bodyHtml(m[1]) + '</span></span></div>';
    });
    /* a question waiting on you can be answered here: the same option buttons as on the full page */
    if (row.choices && !S.picked[row.id]) h += '<div class="opts" style="padding-left:38px">' + row.choices.map(function (c, i) { return '<button class="opt" data-act="pick" data-id="' + row.id + '" data-i="' + i + '">' + esc(c[0]) + (c[1] ? '<span class="mu" style="font-size:11px">' + esc(T.recommended) + '</span>' : '') + '</button>'; }).join('') + '</div>';
    if (row.answering) h += '<div class="pend" style="padding-left:38px"><span class="live"></span><span>' + esc(T.answering(MEMBERS[row.answering].name)) + '</span></div>';
    if (row.peopleNote) h += '<div class="pnote">' + esc(L.S.peopleNote) + '</div>';
    /* sessions are one line here; the session pane itself only opens in the main area */
    var ss = row.sessions || [];
    if (ss.length) { var rn = ss.filter(function (x) { return x.run; }), fs = rn[0] || ss.filter(function (x) { return x.idle; })[0] || ss[0];
      h += '<button class="sessline" data-act="sess" data-id="' + row.id + '" data-s="' + fs.actor + '">' + (rn.length ? '<span class="live"></span>' : svg(I2.term, 12)) + '<span class="t" style="flex:1">' + esc(rn.length ? T.sessRunning(rn.length) : ss.some(function (x) { return x.idle; }) ? T.sessIdle(ss.filter(function (x) { return x.idle; }).length) : T.sessEnded(ss.length)) + '</span><span class="mu">' + esc(T.seeInMain) + '</span></button>'; }
  } else h += '<div class="mu" style="font-size:12px;margin:auto 0 0">' + esc(T.chatFirst + (ctx ? T.chatCtxNote(ctx) : '')) + '</div>';
  h += '</div><form class="reply" style="padding:8px 12px 12px" data-form="chat"><div class="box">'
    + (ctx ? '<div style="padding:8px 10px 0"><button type="button" class="ctxchip" data-act="chatCtx" aria-pressed="' + c.ctx + '" title="' + esc(c.ctx ? T.ctxOff : T.ctxOn) + '">' + svg(I.card, 12) + '<span class="t">' + esc(c.ctx ? T.withCard(ctx) : T.withoutCard) + '</span>' + (c.ctx ? svg(I2.x, 11) : '') + '</button>' + (nowCard && nowCard !== ctx ? '<button type="button" class="lnk" style="font-size:11px;margin-left:8px" data-act="chatSwap">' + esc(T.swapTo(nowCard)) + '</button>' : '') + '</div>' : (nowCard ? '<div style="padding:8px 10px 0"><button type="button" class="lnk" style="font-size:11px" data-act="chatSwap">' + esc(T.withCard(nowCard)) + '</button></div>' : ''))
    + '<input id="chat-input" aria-label="' + esc(T.say) + '" autocomplete="off" placeholder="' + esc(row ? T.replyEnter : T.sayToEnter(to.name)) + '" style="width:100%;box-sizing:border-box;height:40px;padding:0 12px"></div></form></div>';
  return h;
}

/* ---------- actions ---------- */
/* ---------- window tabs (desktop only): a tab is the main area's path; the sidebar belongs to the window ---------- */
var TKEYS = ['view', 'page', 'conv', 'to', 'pane', 'sess', 'paneCard', 'full'];
function snap() { var o = {}; TKEYS.forEach(function (k) { o[k] = S[k]; }); return o; }
function load(st) { TKEYS.forEach(function (k) { S[k] = st[k]; }); S.menu = false; }
function tabKey(st) { return st.view === 'thread' ? 't:' + st.conv : st.view === 'home' ? 'p:' + st.page : st.view === 'compose' ? 'n' : st.view; }
function tabTitle(st) { if (st.view === 'thread') { var r = ROWS.filter(function (x) { return x.id === st.conv; })[0]; return r ? r.title : T.conv; } return st.view === 'all' ? T.allConvs : st.view === 'compose' ? T.newConv : st.page; }
function tabIcon(st) { return st.view === 'home' ? (allCards()[st.page] ? I.card : IS.grid) : I.chat; }
function curTab() { return S.tabs.filter(function (t) { return t.id === S.tabId; })[0]; }
function ownerOf(key, except) { return S.tabs.filter(function (t) { return t !== except && tabKey(t.st) === key; })[0]; }
function stFor(view, extra) { var st = { view: view, page: S.page, conv: null, to: null, pane: null, sess: null, paneCard: null, full: false }; for (var k in (extra || {})) if (TKEYS.indexOf(k) >= 0) st[k] = extra[k]; return st; }
/* Cmd/Ctrl or middle click: a background tab; a path that is already open gets no second tab */
function openBg(view, extra) { var st = stFor(view, extra); if (isWeb() || ownerOf(tabKey(st), null)) { S.flash = (ownerOf(tabKey(st), null) || {}).id; draw('main'); S.flash = null; return; } S.tabs.push({ id: ++S.tabSeq, st: st }); S.flash = S.tabSeq; draw('main'); S.flash = null; }
function tabStrip() {
  if (isWeb()) return '';
  return '<div class="tabs" role="tablist"><span class="thist"><button class="ic" disabled title="' + esc(T.backTab) + '" aria-label="' + esc(T.back) + '">' + svg(I.back, 14) + '</button><button class="ic" disabled title="' + esc(T.forward) + '" aria-label="' + esc(T.forward) + '" style="transform:scaleX(-1)">' + svg(I.back, 14) + '</button></span>' + S.tabs.map(function (t) {
    var on = t.id === S.tabId;
    return '<span class="wtab' + (on ? ' on' : '') + (S.flash === t.id ? ' flash' : '') + '"><button class="wtab-b" role="tab" aria-selected="' + on + '" data-act="wtab" data-id="' + t.id + '" title="' + esc(tabTitle(t.st)) + '">' + svg(tabIcon(t.st), 13) + '<span class="t">' + esc(tabTitle(t.st)) + '</span></button>'
      + (S.tabs.length > 1 ? '<button class="wtab-x" data-act="wclose" data-id="' + t.id + '" title="' + esc(T.closeTab) + '" aria-label="' + esc(T.closeTab) + '">' + svg(I2.x, 11) + '</button>' : '') + '</span>';
  }).join('') + '<button class="ic" style="margin-left:4px" data-act="wnew" title="' + esc(T.newTab) + '" aria-label="' + esc(T.newTab) + '">' + svg(I.plus, 14) + '</button></div>';
}
function go(view, extra) {
  var cur = curTab(), before = snap();
  S.view = view; S.peek = false; if (view === 'compose') S.ntMode = 'chat'; /* every way in starts on Chat */
  for (var k in (extra || {})) S[k] = extra[k];
  /* the path is the tab's identity: going to a path another tab already shows focuses that tab, this one stays where it was */
  var owner = isWeb() ? null : ownerOf(tabKey(snap()), cur);
  if (owner) { cur.st = before; S.tabId = owner.id; load(owner.st); for (var k2 in (extra || {})) S[k2] = extra[k2]; }
  draw();
}
/* note 4.6: anything the demo does not carry answers a click with one line beside it, gone after two seconds */
var nyiTimer = null;
function nyi(el) {
  var t = document.getElementById('nyi'); if (!t) { t = document.createElement('div'); t.id = 'nyi'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  var r = el.getBoundingClientRect(); t.textContent = T.nyi; t.style.display = 'block';
  var w = t.offsetWidth, x = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)), y = r.bottom + 6 + 28 > window.innerHeight ? r.top - 34 : r.bottom + 6;
  t.style.left = x + 'px'; t.style.top = y + 'px';
  clearTimeout(nyiTimer); nyiTimer = setTimeout(function () { t.style.display = 'none'; }, 2000);
}
var longPressed = 0; /* a long press opened the row menu: swallow the click that follows the finger lifting */
document.addEventListener('click', onClick);
document.addEventListener('auxclick', onClick);
function onClick(e) {
  if (longPressed && Date.now() - longPressed < 700) { e.preventDefault(); e.stopPropagation(); return; }
  if (e.target.closest('#side')) S.sideUsed = true; /* lets hintStrip() show from this click's redraw on */
  var el = e.target.closest('[data-act]');
  if (S.rowMenu && !(el && /^row/.test(el.getAttribute('data-act')))) { S.rowMenu = null; draw('side'); if (!el) return; }
  if (!el && (S.stMenu || (S.tagAdd && !e.target.closest('.ctag-in')))) { S.stMenu = null; S.tagAdd = null; redrawCard(); return; }
  if (!el && S.ovOnly && S.ovOnly.k.indexOf('l:') === 0 && e.target.closest('.ov-canvas') && !e.target.closest('.ov-pop')) { if (!ovDragged) { S.ovOnly = null; draw('main'); } ovDragged = false; return; }
  if (!el) { var ppx = e.target.closest('.hd .pp'); if (ppx) { ppx.classList.toggle('demo'); return; } if (S.peek && !e.target.closest('.peek')) { S.peek = false; draw('side'); } if (S.menu) { S.menu = false; draw('main'); } if (S.float && !e.target.closest('.fl')) { S.float = null; draw('side'); } return; }
  var a = el.getAttribute('data-act');
  if ((S.stMenu && a !== 'stMenu' && a !== 'stSet') || (S.tagAdd && a !== 'tagAdd')) { S.stMenu = null; S.tagAdd = null; redrawCard(); }
  var mod = e.metaKey || e.ctrlKey || e.button === 1;
  if (mod && (a === 'open' || a === 'page' || a === 'sess' || a === 'all')) {
    e.preventDefault();
    if (a === 'open' || a === 'sess') openBg('thread', { conv: el.getAttribute('data-id') });
    else if (a === 'page') openBg('home', { page: el.getAttribute('data-p') });
    else openBg('all');
    return;
  }
  if (e.button === 1) return;
  if (a === 'nyi') { var inMenu = el.closest('.menu'); nyi(el); if (inMenu) { S.menu = false; draw('main'); } }
  else if (a === 'reset') resetDemo();
  else if (a === 'tourPlay') tourPlay();
  else if (a === 'toConv') go('thread', { conv: S.conv || 'a-today', pane: null, full: false });
  else if (a === 'wtab') { S.tabId = +el.getAttribute('data-id'); load(curTab().st); S.peek = false; draw(); }
  else if (a === 'wclose') { var wid = +el.getAttribute('data-id'), wi = S.tabs.map(function (t) { return t.id; }).indexOf(wid); S.tabs.splice(wi, 1); if (wid === S.tabId) { var nx = S.tabs[wi] || S.tabs[wi - 1]; S.tabId = nx.id; load(nx.st); } draw(); }
  /* the plus opens a new-conversation tab; while one has not sent its first message, pressing again returns to it */
  else if (a === 'wnew') { var ntab = ownerOf('n', null); S.ntMode = 'chat'; S.peek = false;
    if (ntab) { S.tabId = ntab.id; load(ntab.st); } else { S.tabs.push({ id: ++S.tabSeq, st: stFor('compose', { to: null }) }); S.tabId = S.tabSeq; load(curTab().st); }
    draw(); focusCompose(); }
  else if (a === 'ntPick') ntPick(el.getAttribute('data-to'));
  else if (a === 'ntMode') { var ci0 = document.getElementById('compose-input'); if (ci0) S.ntDraft = ci0.value; S.ntMode = el.getAttribute('data-m'); draw('main'); focusCompose(); }
  else if (a === 'ntSave') ntSave();
  else if (a === 'ntGo') { var gp = el.getAttribute('data-p'), ctab = curTab(), gown = isWeb() ? null : ownerOf('p:' + gp, ctab);
    /* already open in another tab: go there and drop this unused new tab */
    if (gown) { S.tabs.splice(S.tabs.indexOf(ctab), 1); S.tabId = gown.id; load(gown.st); draw(); } else go('home', { page: gp }); }
  else if (a === 'ovOnly') { var ok2 = el.getAttribute('data-k'); S.ovOnly = S.ovOnly && S.ovOnly.k === ok2 ? null : { k: ok2, name: el.getAttribute('data-name') }; draw('main'); }
  else if (a === 'ovAll') { S.ovOnly = null; draw('main'); }
  /* a dispatch line or its capsule: picked, its popover opens (product LinkPopover) */
  else if (a === 'ovLink') { var lk2 = el.getAttribute('data-k'), ll = ovLinkOf(lk2); if (ll) { S.ovOnly = { k: 'l:' + lk2, name: T.ov.linkPair(MEMBERS[ll.from].name, MEMBERS[ll.to].name) }; draw('main'); } }
  /* a thread row, or the popover's "open thread": into that conversation (whole window: the caret goes to its reply box) */
  else if (a === 'ovThread') { var tid = el.getAttribute('data-id'); S.read[tid] = true; go('thread', { conv: tid, pane: null, full: false, menu: false, chat: null }); if (!EMBED) refocus('reply-input'); }
  else if (a === 'ovZoom') { var zm = ovSize(); if (zm) ovZoom(SX.stepFactor(ovViewNow(zm).z, +el.getAttribute('data-d'))); }
  else if (a === 'ovFit') ovWhole();
  else if (a === 'ovRest') { S.ovRest = !S.ovRest; draw('main'); }
  else if (a === 'ovLone') { S.ovLone = !S.ovLone; draw('main'); }
  else if (a === 'ovView') { /* the overview is the view already shown */ }
  else if (a === 'note') { S.note = S.note === 'open' ? 'min' : 'open'; draw('side'); }
  else if (a === 'noteOpen') { S.note = 'open'; draw('side'); }
  else if (a === 'noteMin') { S.note = 'min'; e.stopPropagation(); draw('side'); }
  else if (a === 'noteMax') { S.noteMax = !S.noteMax; S.note = 'open'; draw('side'); }
  else if (a === 'noteClose') { S.note = 'closed'; S.noteMax = false; draw('side'); }
  else if (a === 'noteClear') { S.noteText = ''; draw('side'); }
  else if (a === 'noteSave') { S.noteText = ''; S.note = 'closed'; S.noteMax = false; draw('side'); }
  else if (a === 'addAgent') { S.newAgent = true; S.float = null; go('home', { page: D.PAGE_AGENTS }); }
  else if (a === 'addAgentClose') { S.newAgent = false; draw('main'); }
  else if (a === 'hintOk') { S.hints[el.getAttribute('data-h')] = false; draw('side'); }
  else if (a === 'rowPin') { var rg = S.rowMenu.gid, pl = S.pins[S.mode], at = pl.indexOf(rg); if (at >= 0) pl.splice(at, 1); else pl.push(rg); S.hints.pin = false; S.rowMenu = null; draw(); }
  else if (a === 'rowNew') { var rn = S.rowMenu.gid; S.rowMenu = null; go('compose', { to: rn }); focusCompose(); }
  else if (a === 'toggle') { var k = el.getAttribute('data-key'); S.open[k] = el.getAttribute('aria-expanded') !== 'true';
    /* the first time a row opens, its conversations are fetched: two grey lines stand in for them */
    if (S.open[k] && !S.got[k]) { S.ldg[k] = true; setTimeout(function () { delete S.ldg[k]; S.got[k] = true; keepScroll(function () { draw(S.view === 'all' ? undefined : 'side'); }); }, 600); }
    keepScroll(function () { draw(S.view === 'all' ? undefined : 'side'); }); }
  else if (a === 'more') { S.more[el.getAttribute('data-key')] = true; draw('side'); }
  else if (a === 'open') { var id = el.getAttribute('data-id'); S.read[id] = true; S.curG = el.getAttribute('data-g');
    /* folded, and the main area is not a conversation: the conversation opens in a column beside the rail and the main area stays */
    if (S.view === 'home') { var orow = ROWS.filter(function (r) { return r.id === id; })[0]; S.chat = { id: id, to: null, card: ctxNow(), ctx: !!ctxNow() && orow.card !== ctxNow() }; S.peek = false; draw(); }
    else go('thread', { conv: id, pane: null, full: false, menu: false, chat: null }); }
  else if (a === 'chatNew') { S.chat = { id: null, to: el.getAttribute('data-to'), card: ctxNow(), ctx: !!ctxNow() }; S.peek = false; draw('side'); }
  else if (a === 'chatClose') { S.chat = null; draw('side'); }
  else if (a === 'chatBack' && !S.rail) { S.chat = null; draw('side'); }
  else if (a === 'chatBack') { var cb = S.chat, who = cb.to || curChatRow().parts.filter(function (p) { return p !== ME; })[0]; S.chat = null; S.peek = S.mode === 'card' && cb.id ? 'c:' + cardKey(ROWS.filter(function (r) { return r.id === cb.id; })[0]) : who ? 'm:' + who : 'conv'; draw('side'); }
  else if (a === 'chatExpand') { var ce = S.chat; if (ce.id) go('thread', { conv: ce.id, pane: null, chat: null }); else go('compose', { to: ce.to, chat: null }); }
  else if (a === 'chatCtx') { S.chat.ctx = !S.chat.ctx; draw('side'); }
  else if (a === 'chatSwap') { S.chat.card = ctxNow(); S.chat.ctx = true; draw('side'); }
  else if (a === 'sess') { var sid = el.getAttribute('data-id'); S.read[sid] = true; go('thread', { conv: sid, pane: 'stream', sess: sid + ':' + el.getAttribute('data-s'), full: false, menu: false }); }
  else if (a === 'stream') { var on = S.pane === 'stream'; S.pane = on ? null : 'stream'; S.full = false; if (!on) S.sess = defaultSess(curRow()); S.menu = false; draw(); }
  else if (a === 'tab') { S.sess = el.getAttribute('data-k'); draw(); }
  else if (a === 'card') { var ct = el.getAttribute('data-c') || curRow().card || D.ALFRED_CARD; var same = S.pane === 'card' && S.paneCard === ct; S.pane = same ? null : 'card'; S.paneCard = ct; S.full = false; S.menu = false; draw(); }
  else if (a === 'paneClose') { S.pane = null; S.full = false; draw(); }
  else if (a === 'paneFull') { S.full = !S.full; draw('main'); }
  else if (a === 'menu') { S.menu = !S.menu; draw('main'); }
  else if (a === 'pin') { S.pinned[S.conv] = !S.pinned[S.conv]; S.menu = false; draw('main'); }
  else if (a === 'resolve') { var rr = curRow(); rr.status = rr.status === 'open' ? 'resolved' : 'open'; S.menu = false; draw(); }
  else if (a === 'stop') stopRow(curRow());
  else if (a === 'dismiss') { S.dismissed[S.conv] = true; draw('main'); }
  else if (a === 'mute') { var mk = el.getAttribute('data-k'); S.mute[mk] = !S.mute[mk]; e.stopPropagation(); draw('main'); }
  else if (a === 'rcp') { var rp3 = el.getAttribute('data-p'), off3 = (S.sendOff[S.conv] || []).slice(), at3 = off3.indexOf(rp3);
    if (at3 >= 0) off3.splice(at3, 1); else off3.push(rp3); S.sendOff[S.conv] = off3; patchSendTo(curRow()); }
  else if (a === 'sendOpen') { S.sendOpen[S.conv] = !S.sendOpen[S.conv]; patchSendTo(curRow()); }
  else if (a === 'stMenu') { var sm = el.getAttribute('data-c'); S.stMenu = S.stMenu === sm ? null : sm; S.tagAdd = null; redrawCard(); }
  else if (a === 'stSet') { cardOf(el.getAttribute('data-c')).status = el.getAttribute('data-v'); S.stMenu = null; redrawCard(); }
  else if (a === 'tagDel') { var tc = cardOf(el.getAttribute('data-c')), tt = el.getAttribute('data-t'); tc.tags = tc.tags.filter(function (x) { return x !== tt; }); redrawCard(); }
  else if (a === 'tagAdd') { S.tagAdd = el.getAttribute('data-c'); S.stMenu = null; redrawCard(); }
  else if (a === 'ntMore') { S.ntMore = !S.ntMore; draw('main'); }
  else if (a === 'compose') { go('compose', { to: el.getAttribute('data-to') || null }); focusCompose(); }
  else if (a === 'sideNeed') { S.sideNeed = !S.sideNeed; refreshOrder(); draw('side'); }
  else if (a === 'pf') { S.pageFilter = el.getAttribute('data-f'); refreshOrder(); draw(); }
  else if (a === 'mode') { S.mode = el.getAttribute('data-m'); S.hints.card = false; S.peek = false; refreshOrder(); draw(); }
  else if (a === 'all') go('all');
  else if (a === 'home') go('home');
  else if (a === 'page') { var kp = el.closest('.peek') ? S.peek : false; S.float = null; go('home', { page: el.getAttribute('data-p') });
    /* picked from the flyout beside the rail: the flyout stays, so several cards can be opened in a row; a click outside closes it */
    if (kp) { S.peek = kp; draw('side'); } }
  else if (a === 'dock') { var dk = S.peek; S.rail = false; S.peek = false; S.hints.rail = false;
    if (dk === 'tree' || dk === 'pages' || dk === 'conv' || dk === 'sess') S.sv = dk;
    else { S.sv = 'conv'; S.mode = dk.charAt(0) === 'c' ? 'card' : 'member'; refreshOrder(); S.open['side:' + dk.slice(2)] = true; }
    draw(); }
  else if (a === 'idleOpen') { S.idleOpen = !S.idleOpen; keepScroll(function () { draw('side'); }); }
  else if (a === 'blk') { var bk = el.getAttribute('data-b'); S.blk[bk] = !S.blk[bk]; draw('side'); }
  else if (a === 'fold') { var fk = el.getAttribute('data-k'); S.fold[fk] = el.getAttribute('aria-expanded') !== 'true'; draw('side'); }
  else if (a === 'panel') { var pk = el.getAttribute('data-k'); S.float = S.float === pk ? null : pk; draw('side'); }
  else if (a === 'backList') go('home');
  else if (a === 'rail') { S.rail = !S.rail; S.hints.rail = false; S.peek = false; draw('side'); }
  else if (a === 'peek') { var pv = el.getAttribute('data-v'); S.peek = S.peek === pv ? false : pv; draw('side'); }
  else if (a === 'sv') { var nv = el.getAttribute('data-v');
    /* on the rail, choosing any of the three views also opens it beside the rail; a second click closes it */
    S.peek = S.rail && !(S.sv === nv && S.peek === nv) ? nv : false; S.sv = nv; draw('side'); }
  else if (a === 'pick') {
    /* an option leads to its own script: [label, recommended, script] from engine.js, or ROW_GO for the two conversations the data starts with */
    var pid = el.getAttribute('data-id') || S.conv, row = ROWS.filter(function (r) { return r.id === pid; })[0], pi = +el.getAttribute('data-i'), ch = row.choices[pi];
    send(row, ch[0], ch[2] || (E.ROW_GO[row.id] || [])[pi]);
  }
  /* only a visitor's own click puts the caret in the box: the auto tour clicks this too, and must never pull focus into the iframe */
  else if (a === 'suggest') { send(curRow(), L.S.suggest[+el.getAttribute('data-i')]); if (HOVER.matches && e.isTrusted) refocus('reply-input'); }
}
/* ---------- replies: engine.js decides what happens, this part puts it on the screen ---------- */
var E = window.DemoEngine;
var RUNS = {}, SPAWN = 0; /* RUNS: conversation id -> the script running in it (one at a time per conversation) */
var HOVER = window.matchMedia('(hover:hover)');
/* a sent message: your line appears, then whoever answers runs a script. Who answers is read before the
   message clears "waiting on you", so the agent that asked is the one that answers. */
function send(row, text, choice, only) {
  var agent = E.responder(row, MEMBERS, ME);
  /* only: the agents this message goes to (Send to); the one that would answer, if left out, gives way to the first still on */
  if (only && agent && only.indexOf(agent) < 0) agent = only[0] || null;
  if (agent && row.answering !== agent) row.turnSec = 0; /* a new turn on the server: its clock starts again */
  row.sent = (row.sent || []).concat([[ME, text]]); row.needBy = null;
  row.last = [ME, text]; row.ago = 0; row.when = T.justNow;
  S.picked[row.id] = true;
  if (agent) row.answering = agent; else if (!only) row.peopleNote = true;
  if (shows(row)) S.msgTop = 1e9; /* your own send always goes to the bottom, wherever you had scrolled */
  draw(); /* the visitor's own action: the new bubble and the emptied box; nothing redraws the main area after this */
  if (agent) startScript(row, agent, text, choice);
}
function startScript(row, who, text, choice) {
  if (RUNS[row.id]) RUNS[row.id].cancel();
  var m = MEMBERS[who];
  var kind = who === 'alfred' ? 'alfred' : m.fresh ? 'newAgent' : 'agent';
  var name = E.pickScript(L.lang, { kind: kind, agent: who, choice: choice }, text, row.used || []);
  if (!name) return;
  row.used = (row.used || []).concat([name]);
  row.scriptOf = row.scriptOf || {}; row.scriptOf[who] = name; /* a session it opens takes D.BRANCHES[name] */
  if (row.answering !== who) row.turnSec = 0;
  row.answering = who;
  var run = RUNS[row.id] = E.schedule(E.expand(name, { S: L.S, text: text, who: who, name: m.name }), function (st) { applyStep(row, st); if (run.done && RUNS[row.id] === run) delete RUNS[row.id]; });
}
function stopRow(row) {
  if (RUNS[row.id]) { RUNS[row.id].cancel(); delete RUNS[row.id]; }
  row.answering = null; (row.sessions || []).forEach(function (x) { x.run = false; });
  followTail(row, function () { patchHeader(row); patchSess(row); patchTail(row); }); rebuildPane(row); refreshSide();
}
function shows(row) { return S.view === 'thread' && S.conv === row.id; }
function liveStream(key, kind) {
  var st = STREAMS[key];
  if (!st || st.kind !== kind) st = STREAMS[key] = kind === 'term' ? { kind: 'term', lines: [], shown: 0 } : { kind: 'log', items: [] };
  /* from here the script writes this terminal: the idle lines not shown yet are dropped, never shown out of order */
  if (kind === 'term') { streamOf(key); st.lines = st.lines.slice(0, st.shown); }
  st.script = true; return st;
}
/* one step of a running script (engine.js expand() lists the types): change the data, then patch only what shows it */
function applyStep(row, st) { followTail(row, function () { patchStep(row, st); }); }
/* The list follows its end unless the visitor scrolled up. Read once, before any patch of the step: the session
   block and the header change heights too, and asking after one of them would read as "scrolled up". */
function followTail(row, patch) {
  var ms = shows(row) && liveMsgs(), stick = ms && nearBottom(ms);
  patch();
  if (stick && ms.isConnected) ms.scrollTop = S.msgTop = ms.scrollHeight;
}
function patchStep(row, st) {
  var key = row.id + ':' + st.who, s;
  if (st.type === 'pend') {
    row.answering = st.who; row.turnMode = st.mode; /* only a 'turn' counts as a session on the server (sessions.js) */
    if (st.mode === 'turn') { row.turn = { who: st.who, items: [] }; if (paneOn(row) && !sessOf(S.sess)) rebuildPane(row); }
    patchHeader(row); patchTail(row);
  } else if (st.type === 'session.start') {
    row.sessions = row.sessions || [];
    s = row.sessions.filter(function (x) { return x.actor === st.who; })[0];
    if (!s) row.sessions.push(s = { actor: st.who, where: st.where, run: true, sec: 0, name: row.title, branch: D.BRANCHES[(row.scriptOf || {})[st.who]] || '' });
    else { if (!s.run) s.sec = 0; s.run = true; s.idle = false; }
    liveStream(key, st.kind);
    if (paneOn(row) && !sessOf(S.sess)) S.sess = key;
    patchHeader(row); patchSess(row); rebuildPane(row);
  } else if (st.type === 'term') {
    var ts = liveStream(key, 'term'); ts.lines.push(st.line); ts.shown = ts.lines.length; termAppend(key, lineHtml(st.line)); return;
  } else if (st.type === 'log') {
    s = sessOf(key);
    var items = s && s.run && STREAMS[key] && STREAMS[key].kind === 'log' ? STREAMS[key].items : (row.turn || (row.turn = { who: st.who, items: [] })).items;
    items.push(st.item);
    if (paneOn(row) && (S.sess === key || (!sessOf(S.sess) && items === row.turn.items))) { var lg = document.querySelector('#main .pane .log'); if (lg) { lg.insertAdjacentHTML('beforeend', logItemHtml(st.item)); lg.scrollTop = lg.scrollHeight; } }
    return;
  } else if (st.type === 'card.create') {
    if (!CARDS[st.title]) CARDS[st.title] = { status: 'todo', due: '', tags: [], desc: st.desc, notes: [] }; return;
  } else if (st.type === 'spawn') {
    /* B: the agent gets a conversation of its own, under its name in the sidebar, and works there */
    var nid = 'spawn-' + (++SPAWN);
    var nrow = R(nid, st.title, st.title, 'me', ['me', st.who, 'alfred'], 0, ['alfred', st.first], { msgs: [['alfred', st.first]], when: T.justNow });
    ROWS.unshift(nrow); startScript(nrow, st.who, st.text, st.script);
    /* the overview's line from Alfred to that agent (note 407c83e2 section 2): one per pair, renewed with this dispatch */
    D.LINKS = D.LINKS.filter(function (l) { return !(l.from === row.answering && l.to === st.who); }).concat([{ from: row.answering || 'alfred', to: st.who, card: st.title, conv: nid,
      fromKey: row.id + ':' + (row.answering || 'alfred'), toKey: nid + ':' + st.who, excerpt: st.first, at: Date.now() }]);
  } else if (st.type === 'session.end') {
    s = sessOf(key); if (s) s.run = false;
    patchHeader(row); patchSess(row); rebuildPane(row);
  } else if (st.type === 'reply') {
    row.answering = null;
    row.sent = (row.sent || []).concat([[st.who, st.text, st.script]]); row.last = [st.who, st.text]; row.ago = 0; row.when = T.justNow;
    if (st.choices) { row.choices = st.choices.map(function (c) { return [c.label, c.rec, c.go]; }); S.picked[row.id] = false; row.needBy = st.who; }
    patchHeader(row); patchTail(row); appendMsg(row);
  }
  refreshSide();
}
function paneOn(row) { return shows(row) && S.pane === 'stream'; }
function liveMsgs() { return document.querySelector('#main .col .msgs'); }
function nearBottom(el) { return el.scrollHeight - el.scrollTop - el.clientHeight < 60; }
function patchHeader(row) { var hd = shows(row) && document.querySelector('#main .col > .hd'); if (hd) hd.outerHTML = headerHtml(row); }
function patchSess(row) {
  var ms = shows(row) && liveMsgs(); if (!ms) return;
  var old = ms.querySelector(':scope > .sess'), html = sessBlockHtml(row);
  if (old) old.outerHTML = html; else { var first = ms.querySelector(':scope > .msg'); if (first && html) first.insertAdjacentHTML('afterend', html); }
}
function patchTail(row) {
  var ms = shows(row) && liveMsgs(); if (!ms) return;
  [].forEach.call(ms.querySelectorAll(':scope > .pend, :scope > .opts, :scope > .pnote'), function (x) { x.remove(); });
  ms.insertAdjacentHTML('beforeend', tailHtml(row));
}
/* the newest message, inserted before the tail; it fades in unless the visitor asked for less motion (CSS) */
function appendMsg(row) {
  var ms = shows(row) && liveMsgs(); if (!ms) return;
  var html = msgHtml(row, threadMsgs(row).all.length - 1, true), tail = ms.querySelector(':scope > .pend, :scope > .opts, :scope > .pnote');
  if (tail) tail.insertAdjacentHTML('beforebegin', html); else ms.insertAdjacentHTML('beforeend', html);
}
/* the session pane holds an input only while a terminal runs; it is rebuilt only when nobody is typing in it */
function rebuildPane(row) {
  var p = paneOn(row) && document.querySelector('#main .pane'); if (!p) return;
  var a = document.activeElement;
  if (a && p.contains(a) && a.tagName === 'INPUT') {
    var meta = p.querySelector('.meta'), tmp = document.createElement('div'); tmp.innerHTML = streamPane(row);
    var nm = tmp.querySelector('.meta'); if (meta && nm) meta.replaceWith(nm);
    return;
  }
  p.innerHTML = streamPane(row);
  var te = document.getElementById('term'); if (te) te.scrollTop = te.scrollHeight;
}
/* the sidebar is redrawn whole (it has no reply box); if the visitor is typing in one of its inputs
   (side chat, search, folder filter) only the parts without an input are swapped */
function refreshSide() {
  refreshOverview();
  var a = document.activeElement, side = document.getElementById('side');
  if (!(a && side.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName))) { keepScroll(function () { draw('side'); }); return; }
  var tmp = document.createElement('div'); tmp.innerHTML = sidebar();
  ['.scroll', '.chatcol .msgs', '.rscroll'].forEach(function (q) {
    var now = side.querySelectorAll(q), next = tmp.querySelectorAll(q);
    if (now.length !== next.length) return;
    for (var i = 0; i < now.length; i++) {
      if (now[i].contains(a)) continue;
      var top = now[i].scrollTop; now[i].replaceWith(next[i]); next[i].scrollTop = q === '.chatcol .msgs' ? next[i].scrollHeight : top;
    }
  });
}
/* after a message goes out, the cursor goes back to the box it was typed in (note 4.8) */
function refocus(id) { var el = document.getElementById(id); if (el) el.focus(); }
/* Chinese and Japanese IMEs confirm a candidate with Enter. Chrome marks that keydown isComposing; Safari ends the
   composition first and reports keyCode 229. Either way the form's implicit submit that may follow is not a send. */
var imeEnterAt = 0;
document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) imeEnterAt = Date.now(); }, true);
document.addEventListener('submit', function (e) {
  e.preventDefault();
  if (Date.now() - imeEnterAt < 100) return;
  var f = e.target.getAttribute('data-form'), input = e.target.querySelector('input'), text = input.value.trim();
  if (!text) return;
  if (f === 'term') {
    /* typed straight into a running terminal: echoed, then one fixed line (5.3); appended, the pane is not redrawn */
    var tk = S.sess, ss = sessOf(tk); if (!ss || !ss.run) return;
    input.value = '';
    E.schedule(E.termEcho(text, L.S), function (st) { var ts = liveStream(tk, 'term'), ln = st.type === 'term.you' ? '<you>> ' + st.text + '</you>' : st.line; ts.lines.push(ln); ts.shown = ts.lines.length; termAppend(tk, lineHtml(ln)); });
    return;
  }
  if (f === 'newAgent') {
    var nm = (document.getElementById('na-name').value || '').trim() || text; if (!nm) return;
    var nk = 'a' + Date.now(); MEMBERS[nk] = { name: nm, kind: 'agent', owner: ME, fresh: true, hue: 30 + Math.floor(Math.random() * 300) }; /* fresh: engine.js answers it with the new-agent script */
    S.newAgent = false; go('compose', { to: nk }); return;
  }
  if (f === 'chat') {
    var ctx = S.chat.ctx ? S.chat.card : null, body = text + (ctx ? ' [[card:' + ctx + ']]' : '');
    if (S.chat.id) { var cr = curChatRow(); S.chat.ctx = false; send(cr, body); refocus('chat-input'); return; }
    var nid = 'new-' + Date.now(), nto = S.chat.to;
    var nrow = R(nid, E.clip(text, 24, '...'), null, 'me', ['me', nto], 0, [ME, text], { shell: true, answering: nto, msgs: [[ME, body]], when: T.justNow });
    if (!CARDS[nrow.title]) CARDS[nrow.title] = { status: 'todo', due: '', tags: [], desc: text, notes: [] };
    ROWS.unshift(nrow); S.chat = { id: nid, to: null, ctx: false, card: S.chat.card }; draw(); refocus('chat-input'); startScript(nrow, nto, text); return;
  }
  if (f === 'tag') { var tgc = cardOf(e.target.getAttribute('data-c')); if (tgc.tags.indexOf(text) < 0) tgc.tags = tgc.tags.concat([text]); input.value = ''; S.tagAdd = null; redrawCard(); return; }
  if (f === 'reply') {
    /* Send to: with someone switched off, the agents still on are named in front of the text and only they hear it;
       with all on, the text goes as typed (product sendToOutgoing). Then the row is back to all, folded. */
    var rr = curRow(), sst = sendToState(rr), out = sst.kind === 'all' || sst.kind === 'allMuted' ? text : sst.on.map(function (p) { return '@' + MEMBERS[p].name + ' '; }).join('') + text;
    S.sendOff[rr.id] = []; S.sendOpen[rr.id] = false;
    send(rr, out, null, sst.kind === 'all' || sst.kind === 'allMuted' ? null : sst.on); refocus('reply-input'); return;
  }
  /* the new-tab page (note 7): always addressed to the picked agent, which is a member and the group it sits under;
     the conversation gets a card of its own, named like it, so the overview's card opens a page */
  var to = composeTo(), id = 'new-' + Date.now(), ttl = E.clip(text, 24, '...');
  var row = R(id, ttl, ttl, 'me', ['me', to], 0, [ME, text], { answering: to, turnSec: 0, msgs: [[ME, '@' + MEMBERS[to].name + ' ' + text]], when: T.justNow });
  if (!CARDS[ttl]) CARDS[ttl] = { status: 'todo', due: '', tags: [], desc: text, notes: [] };
  ROWS.unshift(row); S.ntDraft = '';
  var gk = S.mode === 'card' ? cardKey(row) : to; S.open['side:' + gk] = true; S.open['peek:' + gk] = true;
  if (S.order.indexOf(gk) < 0) S.order.unshift(gk);
  go('thread', { conv: id }); refocus('reply-input'); startScript(row, to, text);
});
/* ---------- finding things: one hint at a time, at the place it is about, gone once used or dismissed ---------- */
/* note 7.3: at 760 and below there is no drag (touch) and no rail (single column), so those two hints never show */
function hintStrip() {
  /* not on the starting screen: the strip would push the rows waiting on you out of the first screen (card 053adfb3) */
  if (!S.sideUsed || S.sv !== 'conv') return '';
  var hnt = T.hints.filter(function (x) { return S.hints[x[0]] && !(isWeb() && (x[0] === 'pin' || x[0] === 'rail')); })[0]; if (!hnt) return '';
  return '<div class="hint"><span style="flex:1">' + esc(hnt[1]) + '</span><button class="lnk" data-act="hintOk" data-h="' + hnt[0] + '">' + esc(T.gotIt) + '</button></div>';
}
function rowMenuHtml() {
  var rm = S.rowMenu; if (!rm) return '';
  var pinned = S.pins[S.mode].indexOf(rm.gid) >= 0, m = MEMBERS[rm.gid];
  return '<span class="menu rowmenu" style="position:fixed;left:' + rm.x + 'px;top:' + rm.y + 'px;right:auto"><button data-act="rowPin">' + esc(pinned ? T.unpin : T.pin) + '</button>'
    + (m && m.kind === 'agent' ? '<button data-act="rowNew">' + esc(T.newWith(m.name)) + '</button>' : '') + '</span>';
}
function openRowMenu(target, x, y) {
  var g = target.closest && target.closest('.side [data-gid]'); if (!g || !target.closest('.m-row')) return false;
  S.rowMenu = { gid: g.getAttribute('data-gid'), x: Math.min(x, 110), y: y }; draw('side'); return true;
}
document.addEventListener('contextmenu', function (e) { if (openRowMenu(e.target, e.clientX, e.clientY)) e.preventDefault(); });
/* note 7.3: HTML drag and drop never fires on touch screens, so a long press on a member row opens the same pin menu */
var lp = null;
document.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'mouse' || !(e.target.closest && e.target.closest('.side .m-row'))) return;
  var t = e.target, x = e.clientX, y = e.clientY;
  lp = { x: x, y: y, timer: setTimeout(function () { lp = null; if (openRowMenu(t, x, y)) { longPressed = Date.now(); tourUser(); } }, 500) };
});
function cancelLp(e) { if (!lp) return; if (e.type === 'pointermove' && Math.abs(e.clientX - lp.x) + Math.abs(e.clientY - lp.y) < 10) return; clearTimeout(lp.timer); lp = null; }
['pointerup', 'pointercancel', 'pointermove'].forEach(function (ev) { document.addEventListener(ev, cancelLp); });
/* ---------- drag a member row or a card row to pin it ---------- */
function dropPin(mode, id, target) {
  var p = S.pins[mode].filter(function (x) { return x !== id; });
  if (target.drop === 'end') p.push(id);
  else if (target.pin) p.splice(p.indexOf(target.gid), 0, id);
  /* dropped on a row below the line: no longer pinned */
  S.pins[mode] = p; S.hints.pin = false;
}
function dropTargetOf(el) { var t = el.closest && el.closest('[data-gid],[data-drop]'); return t ? { el: t, gid: t.getAttribute('data-gid'), pin: t.getAttribute('data-pin') === '1', drop: t.getAttribute('data-drop') } : null; }
function clearDropAt() { [].forEach.call(document.querySelectorAll('.dropat'), function (x) { x.classList.remove('dropat'); }); }
document.addEventListener('dragstart', function (e) {
  var r = e.target.closest && e.target.closest('.m-row[draggable]'); if (!r) return;
  S.drag = r.parentNode.getAttribute('data-gid'); r.parentNode.classList.add('dragsrc'); document.getElementById('app').classList.add('dragging');
  if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', S.drag); }
});
document.addEventListener('dragover', function (e) { if (!S.drag) return; var t = dropTargetOf(e.target); if (!t) return; e.preventDefault(); if (!t.el.classList.contains('dropat')) { clearDropAt(); if (t.drop || t.pin) t.el.classList.add('dropat'); } });
document.addEventListener('drop', function (e) { if (!S.drag) return; var t = dropTargetOf(e.target); if (!t) return; e.preventDefault(); dropPin(S.mode, S.drag, t); });
document.addEventListener('dragend', function () { if (!S.drag) return; S.drag = null; document.getElementById('app').classList.remove('dragging'); draw(); });
document.addEventListener('input', function (e) { if (e.target.id === 'nt-note') { S.noteText = e.target.value; return; } if (e.target.id === 'compose-input') { S.ntDraft = e.target.value; return; } if (e.target.id === 'qn-text') { var had = !!S.noteText; S.noteText = e.target.value; if (had !== !!S.noteText) { var p = e.target.selectionStart; draw('side'); var n = document.getElementById('qn-text'); n.focus(); n.setSelectionRange(p, p); } } });
document.addEventListener('mousedown', function (e) {
  if (!e.target.classList || !e.target.classList.contains('sgrip')) return;
  e.preventDefault(); var app = document.getElementById('app'), grip = e.target; grip.classList.add('on');
  function mv(ev) { S.sw = Math.max(240, Math.min(560, Math.min(ev.clientX, window.innerWidth - 400))); app.style.setProperty('--sw', S.sw + 'px'); fitVtabs(); }
  function up() { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); var g = document.querySelector('.sgrip'); if (g) g.classList.remove('on'); refreshOverview(); }
  document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
});
document.addEventListener('mouseover', function (e) {
  if (e.target.closest) {
    var ovt = e.target.closest('.ov-in') && e.target.closest('[data-ov]'), ov = ovt ? ovt.getAttribute('data-ov') : '';
    var kinds = { a: 'agent', s: 'session', c: 'card', t: 'thread', l: 'link' };
    ovLight(ov && kinds[ov.charAt(0)] ? { kind: kinds[ov.charAt(0)], id: ov.slice(2) } : ov.charAt(0) === 'f' ? { kind: 'frame', keys: ovt.getAttribute('data-keys').split(' ').filter(Boolean) } : null);
  }
  var t = e.target.closest && e.target.closest('[data-tip]'), tip = document.getElementById('tip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip); }
  if (!t) { tip.style.display = 'none'; return; }
  var r = t.getBoundingClientRect(); tip.textContent = t.getAttribute('data-tip'); tip.style.display = 'block'; tip.style.left = (r.right + 8) + 'px'; tip.style.top = (r.top + r.height / 2 - 12) + 'px';
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.chat) { S.chat = null; draw('side'); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.ovOnly && onSessionsPage()) { S.ovOnly = null; draw('main'); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (S.stMenu || S.tagAdd)) { S.stMenu = null; S.tagAdd = null; redrawCard(); } });
/* in the new-tab quick note Enter is a new line; Cmd/Ctrl+Enter saves (product NewTabQuickNote) */
document.addEventListener('keydown', function (e) { if (e.target.id === 'nt-note' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); ntSave(); } });
/* crossing 760 switches between desktop (tabs) and web (no tabs) drawing; a running tour restarts on the other table */
if (NARROW.addEventListener) NARROW.addEventListener('change', function () { if (tour.st.s === 'run') { resetDemo(); tourGo(); } else draw(); });
/* the board's width follows the main area; the view tabs re-measure */
var resizeTimer = null;
window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { fitVtabs(); refreshOverview(); }, 120); });
setInterval(function () {
  ROWS.forEach(function (r) { (r.sessions || []).forEach(function (s) { if (s.run) s.sec += 1; }); if (r.answering) r.turnSec = (r.turnSec || 0) + 1; });
  document.querySelectorAll('[data-tick]').forEach(function (el) {
    var p = el.getAttribute('data-tick').split(':');
    if (p[0] === 'srv') { var tr = ROWS.filter(function (r) { return r.id === p[1]; })[0]; if (tr) el.textContent = clock(tr.turnSec || 0); return; }
    var row = ROWS.filter(function (r) { return r.id === p[0]; })[0];
    var s = row && (row.sessions || []).filter(function (x) { return x.actor === p[1]; })[0];
    if (s) el.textContent = clock(s.sec);
  });
  tickStream();
}, 1000);
/* ---------- the auto tour (card 4d34dcff, note 8dc0db37 5-8): tour.js decides what state, this part clicks ----------
   Each step is a real click on the element a visitor would click (el.click(), so it goes through onClick); pointing is
   a dispatched mouseover, which the overview's lighting delegate reads like a real one. Hard rules, because the demo is
   a same-origin iframe in the homepage: never scrollIntoView (it scrolls the homepage too) and never focus() (the
   homepage's keyboard scrolling would stop). A target clipped by its own scroll box is revealed by setting that box's
   scrollTop/scrollLeft. Starts by itself only with embed=1 and no reduced motion; any real click, key, drag or menu
   stops it for good (the footer's "replay" restarts it). Mouse moves, wheel and swipes do not count. */
var TOUR = window.DemoTour;
var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; /* read once at load (note 8) */
var TENV = { embed: EMBED, reduced: REDUCED };
var tour = { st: TOUR.initial(), timers: [], misses: 0, hidden: false, out: false };
var BOOTED = 0; /* when the page first booted: a reset adds the seconds since to every running clock, so none jumps back */
function resetDemo() {
  /* scripts still in flight (a reply due in two seconds) would land in the rebuilt data: cancel them first */
  Object.keys(RUNS).forEach(function (k) { RUNS[k].cancel(); delete RUNS[k]; });
  var age = BOOTED ? Math.round((Date.now() - BOOTED) / 1000) : 0;
  boot();
  ROWS.forEach(function (r) { (r.sessions || []).forEach(function (x) { if (x.run) x.sec += age; }); if (r.answering) r.turnSec = (r.turnSec || 0) + age; });
  document.getElementById('app').innerHTML = ''; draw();
}
function footHtml() {
  var s = tour.st.s, lbl = s === 'stop' ? T.tour.replay : s === 'idle' && REDUCED ? T.tour.play : null;
  return (lbl ? '<button class="lnk" style="font-size:11px;flex-shrink:0" data-act="tourPlay">' + esc(lbl) + '</button>' : '')
    + '<button class="lnk" style="font-size:11px;flex-shrink:0" data-act="reset">' + esc(T.reset) + '</button>';
}
function tourFoot() { var f = document.querySelector('.side .foot'); if (f) f.innerHTML = footHtml(); }
function tourLater(ms, fn) { tour.timers.push(setTimeout(fn, ms)); }
function tourClear() { tour.timers.forEach(clearTimeout); tour.timers = []; }
function tourSet(ev) { tour.st = TOUR.next(tour.st, ev, TENV); }
function tourInit() {
  BOOTED = Date.now();
  var onUser = function (e) {
    if (!e.isTrusted || (tour.st.s !== 'run' && tour.st.s !== 'pause')) return;
    if (e.target.closest && e.target.closest('[data-act="tourPlay"]')) return;
    tourUser();
  };
  ['click', 'auxclick', 'keydown', 'dragstart', 'contextmenu'].forEach(function (t) { document.addEventListener(t, onUser, true); });
  document.addEventListener('visibilitychange', function () { tour.hidden = document.hidden; tourSeen(); });
  /* inside an iframe the implicit root is the top-level viewport: under 40% of the demo on screen counts as not seen */
  if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver(function (en) { var x = en[en.length - 1]; tour.out = !(x.isIntersecting && x.intersectionRatio >= 0.4); tourSeen(); }, { threshold: [0, 0.4] }).observe(document.getElementById('app'));
  tourSet('start'); tourFoot();
  if (tour.st.s === 'run') tourStep();
}
function tourSeen() {
  var vis = !tour.hidden && !tour.out;
  if (!vis && tour.st.s === 'run') { tourSet('hide'); tourClear(); tourCursor(null); }
  else if (vis && tour.st.s === 'pause') { tourSet('show'); tourStep(); } /* again from the start of the step it was on */
}
function tourUser() { tourSet('user'); tourClear(); tourCursor(null); tourFoot(); }
function tourPlay() { tourClear(); tourCursor(null); tourSet('play'); resetDemo(); tourStep(); }
/* crossing 760 while running: the caller has reset; go round the other table from its first step */
function tourGo() { tourClear(); tourCursor(null); tour.misses = 0; tour.st = { s: 'run', step: 0, loop: tour.st.loop, once: tour.st.once }; tourStep(); }
function tourStep() {
  tourClear();
  var s = (isWeb() ? TOUR.NARROW : TOUR.WIDE)[tour.st.step];
  if (!s) { tourLoopEnd(); return; }
  var lead = tour.st.step ? 0 : REDUCED ? 500 : tour.st.loop ? TOUR.LEAD_NEXT : TOUR.LEAD_FIRST, move = REDUCED ? 0 : s.move;
  tourLater(lead, function () {
    var el = tourFind(s.sel);
    /* not there or not on screen: skip the step; two skips in a row end the loop early (the run went off script) */
    if (!el) { tour.misses += 1; if (tour.misses >= 2) tourLoopEnd(); else tourNext(); return; }
    tour.misses = 0;
    tourCursor(el, move);
    tourLater(move, function () {
      if (!el.isConnected) el = tourFind(s.sel) || el;
      el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, view: window }));
      if (s.hold == null) { tourLater(s.stay, tourNext); return; }
      tourLater(s.hold, function () {
        var t = el.isConnected ? el : tourFind(s.sel);
        if (t) { tourRipple(); t.click(); }
        tourLater(s.stay, tourNext);
      });
    });
  });
}
function tourNext() { tourSet('next'); tourStep(); }
function tourLoopEnd() {
  tourClear(); tour.misses = 0; tourSet('loop');
  /* the one loop the play button gave under reduced motion: it stays where it ended, no reset */
  if (tour.st.s !== 'run') { tourCursor(null); tourFoot(); return; }
  resetDemo(); tourStep();
}
/* the first visible match (several .back exist, only one is shown), revealed inside its own scroll boxes, on screen */
function tourFind(sel) {
  var el = [].filter.call(document.querySelectorAll(sel), function (x) { return x.getClientRects().length; })[0];
  if (!el) return null;
  tourReveal(el);
  var r = el.getBoundingClientRect();
  return r.width && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth ? el : null;
}
function tourReveal(el) {
  for (var p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    var cs = getComputedStyle(p), r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
    if (/auto|scroll/.test(cs.overflowY) && p.scrollHeight > p.clientHeight) {
      if (r.top < pr.top) p.scrollTop -= pr.top - r.top + 8; else if (r.bottom > pr.bottom) p.scrollTop += r.bottom - pr.bottom + 8;
    }
    if (/auto|scroll/.test(cs.overflowX) && p.scrollWidth > p.clientWidth) {
      if (r.left < pr.left) p.scrollLeft -= pr.left - r.left + 8; else if (r.right > pr.right) p.scrollLeft += r.right - pr.right + 8;
    }
  }
}
/* the fake pointer: an arrow above 760, a translucent fingertip below; its label says who is clicking (note 6) */
function tourCursor(el, move) {
  var c = document.getElementById('tour-cur');
  if (!el) { if (c) c.remove(); return; }
  var r = el.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), web = isWeb();
  if (!c) {
    c = document.createElement('div'); c.id = 'tour-cur'; c.setAttribute('aria-hidden', 'true'); c.className = web ? 'touch' : '';
    c.innerHTML = (web ? '<span class="tc-dot"></span>' : '<svg class="tc-arrow" width="18" height="22" viewBox="0 0 18 22"><path d="M1 1l15 12h-7l4 8-3 1.5-4-8L1 19z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>')
      + '<span class="tc-lbl">' + esc(web ? T.tour.labelTouch : T.tour.label) + '</span>';
    document.body.appendChild(c);
    /* it appears a little below and right of the first target, then glides in */
    c.style.transform = 'translate(' + (x + 60) + 'px,' + (y + 70) + 'px)'; void c.offsetWidth;
  }
  c.style.transitionDuration = move + 'ms';
  c.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  c.classList.toggle('flip', x > window.innerWidth - 230);
}
function tourRipple() {
  var c = document.getElementById('tour-cur'); if (!c || REDUCED) return;
  var rp = document.createElement('span'); rp.className = 'tc-rip'; c.appendChild(rp);
  setTimeout(function () { rp.remove(); }, 300);
}
/* app.html inserts the scripts from <head>, so the body may not be parsed yet */
function start() { boot(); document.title = T.docTitle; draw(); tourInit(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
