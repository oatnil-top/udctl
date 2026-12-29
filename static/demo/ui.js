/* udctl homepage demo: the drawing and interaction layer.
   Forked from the conversation-sidebar POC, artifact T7hd3kAx9DW8DmLzj2GjhE version 1796580012-b502
   (design note 4423e209 on card 60710dbb). Changes after the fork never come over by themselves.

   Files (all under static/demo/, no library, no bundler, nothing loaded from anywhere else):
     app.html      picks the language, sets data-theme, loads the files below in order
     data.zh.js    window.DEMO = { T: interface text, data(now, H): the fabricated workspace }  (Chinese)
     data.en.js    the same shape, the same stories rewritten in English (not a line-by-line translation)
     engine.js     what happens after a message is sent; W2 puts the replies there
     sessions.js   the sidebar's session rows and the overview board, pure (card 4bc39a0c)
     agents.js     the sidebar's agent list and the title switcher, pure (card 20659489)
     tabs.js       the tab strip's widths, what stands outside it, a tab's short name, pure (card 20659489)
     tour.js       the auto tour's step tables and state machine, pure (card 4d34dcff); executed near the end of this file
     ui.js         this file: state, drawing, events. Holds no user-facing text of its own: every
                   visible string comes from T, every row/card/member from D, so a stray Chinese line
                   in the English demo is a bug here (scripts/demo-tests/demo-check.mjs looks for it).
   Nothing is stored: no cookie, no localStorage; reload = reset, and the footer "reset" rebuilds in memory. */
(function () {
'use strict';
var L = window.DEMO, T = L.T;
var SX = window.DemoSessions; /* sessions.js: sidebar session rows and the overview board, pure (card 4bc39a0c) */
var TB = window.DemoTabs; /* tabs.js: the tab strip's widths and counts, pure (card 20659489) */
var AG = window.DemoAgents; /* agents.js: the agent list and the title switcher, pure (card 20659489) */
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
  return { note: 'closed', noteMax: false, noteText: '', hints: { rail: true }, sideUsed: false, newAgent: false, pins: [], apins: [], swOpen: false, swMonths: {}, swQ: '', swRead: AG.PAGE, swEnded: false, swBusy: 0, tlist: null, mute: { 'export:tester': true }, sendOff: {}, sendOpen: {}, stMenu: null, tagAdd: null, ntMore: false, tabs: [], tabId: 2, tabSeq: 2,
    /* sessions open as tabs after the page tabs, by key (conversation:agent); stab = the one showing; swins = moved into a small
       window; ask = the one whose closing is being asked about; tmenu = a session tab's right-click menu */
    stabs: D.SESSION_TABS.slice(), stab: null, swins: [], ask: null, tmenu: null, quick: false, mob: false, sessOpen: false, ovOnly: null, ovView: null, ovFull: false, ovRest: false, ovLone: false, ntMode: 'chat', flash: null, sv: 'conv', page: D.PAGE_SESSIONS, blk: { boards: true }, fold: {}, float: null, pane: null, sess: null, paneCard: null, full: false, menu: false, dismissed: {}, read: {}, sideNeed: false, pageFilter: 'open', rail: false, peek: false,
    /* starting screen (card 20659489): the sessions overview in tab 2, the sidebar on conversations with its sessions
       row folded; at 760 and below the same state shows only the sidebar (the product has no overview there).
       conv stays 'alfred' for "back to a conversation" */
    view: 'home', conv: 'alfred', under: null, to: null, order: [], picked: {} };
}
function boot() {
  NOW = new Date();
  D = L.data(NOW, H, R);
  MEMBERS = D.MEMBERS; ROWS = D.ROWS; STREAMS = D.STREAMS; CARDS = D.CARDS; TREE = D.TREE; PAGES = D.PAGES; BLOCKS = D.BLOCKS;
  /* a session has no name of its own: it shows the title of the thread it is on */
  ROWS.forEach(function (r) { (r.sessions || []).forEach(function (x) { x.name = r.title; }); });
  var sw = S && S.sw; S = initialState(); S.sw = sw; /* the width the visitor dragged outlives a reset */
  refreshOrder();
}
/* desktop (tabs) above 760, web (no tabs, saves 36px) at 760 and below; replaces the POC's footer toggle (note 4.2) */
var NARROW = window.matchMedia('(max-width:760px)');
function isWeb() { return NARROW.matches; }

function firstName(id) { return MEMBERS[id].name.split(' ')[0]; }
/* waiting on you ends when you answer, pick an option or end the conversation; opening it does not end it */
function needsMe(row) { return !!row.needBy && row.status === 'open'; }
function passes(row, filter) {
  if (filter === 'all') return true;
  if (row.status !== 'open') return false;
  return filter === 'need' ? needsMe(row) : true;
}
/* ---------- drawing ---------- */
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function svg(d, w) { return '<svg aria-hidden="true" width="' + (w || 15) + '" height="' + (w || 15) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
var I = { card: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M7.500 10h9M7.500 14h5"/>', plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="M9 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', note: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h6"/>', files: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 4v16"/>', chat: '<path d="M5 5h14v10H10l-5 4z"/>', fold: '<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>', unfold: '<path d="M13 6l6 6-6 6M5 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>', check: '<path d="M5 12l5 5 9-10"/>', ring: '<path d="M12 3a9 9 0 1 0 9 9"/>', circle: '<circle cx="12" cy="12" r="8"/>', net: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/>', hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>' };
/* mark: the border of an agent in the sidebar, the rail and the overview (AG.agentMark). One drawn while the green ones breathe
   joins them where they are (breathe() below) */
function avatar(id, mark) {
  var m = MEMBERS[id], dark = m.hue === 0;
  var st = dark ? 'background:var(--ink);color:var(--bg)' : 'background:hsl(' + m.hue + ' 70% 88%);color:hsl(' + m.hue + ' 60% 26%)';
  return '<span class="av ' + (m.kind === 'agent' ? 'agent' : 'user') + (mark ? ' ' + mark : '') + '" style="' + st + breathAt(mark) + '">' + esc(m.name.charAt(0).toUpperCase()) + '</span>';
}
/* a working agent's green border breathes once every 5 seconds, all of them together by the clock: a class on <html> starts one
   2 s breath and is taken off after it, so nothing animates in between (product agent-breath.ts). Never with reduced motion or hidden */
var BEAT_EVERY = 5000, BEAT_FOR = 2050, beatT0 = 0;
function breathAt(mark) { return mark === 'working' && beatT0 ? ';--bd:-' + (Date.now() - beatT0) + 'ms' : ''; }
function breathe() {
  setTimeout(function () {
    breathe();
    if (document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.querySelector('.av.working')) return;
    beatT0 = Date.now(); document.documentElement.classList.add('agent-beat');
    setTimeout(function () {
      beatT0 = 0; document.documentElement.classList.remove('agent-beat');
      [].forEach.call(document.querySelectorAll('.av.working'), function (x) { x.style.removeProperty('--bd'); });
    }, BEAT_FOR);
  }, BEAT_EVERY - Date.now() % BEAT_EVERY);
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
function clock(sec) { var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
/* a session's mark in every list: spinning ring = working, hollow circle = on standby (grey; yellow when it stopped at a choice
   or permission box), tick = ended (sessions.js state) */
function asks(s) { return !!s && !s.run && !!s.idle && !!s.ask; }
/* an agent with a session open and none of them needed above it: the grey border (AG.agentMark's third answer) */
function standbyOf(id) { return sessList().some(function (x) { return x.actor === id && x.state === 'idle'; }); }
function sessMark(s, n) { var st = SX.state(s); return st === 'run' ? '<span class="spin" style="color:var(--live);display:flex">' + svg(I.ring, n) + '</span>' : st === 'idle' ? '<span class="idlem' + (asks(s) ? ' pick' : '') + '" style="display:flex">' + svg(I.circle, n) + '</span>' : svg(I.check, n); }
function sessWord(s) { var st = SX.state(s); return st === 'run' ? T.running : st === 'idle' ? (asks(s) ? T.ask : T.idle) : T.ended; }
/* ---------- the page of all conversations: flat, one row per conversation (card 20659489; product ThreadList.tsx, ThreadRow.tsx) ---------- */
/* Alfred's chat (row.direct) is not in it: his row in the agent list is the way there */
function threads() { return ROWS.filter(function (r) { return !r.direct; }); }
function runners(row) {
  var out = (row.sessions || []).filter(function (s) { return s.run; }).map(function (s) { return s.actor; });
  if (row.answering && out.indexOf(row.answering) < 0) out.push(row.answering);
  return row.status === 'open' ? out : [];
}
function othersOf(row) { return row.parts.filter(function (p) { return p !== ME; }); }
/* what waits on you: conversations, and sessions of your agents stopped at a box, each conversation once (card f452a540) */
function askingIn(r) { return (r.sessions || []).filter(function (s) { return asks(s) && MEMBERS[s.actor] && MEMBERS[s.actor].owner === ME; }).map(function (s) { return s.actor; }); }
function needTotal() { return ROWS.filter(function (r) { return (!r.direct && needsMe(r)) || askingIn(r).length > 0; }).length; }
/* waiting on you first, then the latest activity. Frozen in S.order so the row you just read does not jump under the
   pointer: it is taken again only on entering the view or switching the filter; a conversation born since goes on top */
function refreshOrder() { S.order = threads().sort(function (a, b) { return (needsMe(b) - needsMe(a)) || (a.ago - b.ago); }).map(function (r) { return r.id; }); }
function listOf(filter) {
  var at = function (r) { return S.order.indexOf(r.id); };
  var rows = threads().filter(function (r) { return passes(r, filter); }).sort(function (a, b) { return at(a) - at(b); });
  return { pinned: S.pins.map(function (id) { return rows.filter(function (r) { return r.id === id; })[0]; }).filter(function (r) { return r && r.status === 'open'; }),
    rest: rows.filter(function (r) { return S.pins.indexOf(r.id) < 0 || r.status !== 'open'; }) };
}
function threadRow(row, avMax) {
  var need = needsMe(row), run = runners(row), cur = S.view === 'thread' && S.conv === row.id, pinned = S.pins.indexOf(row.id) >= 0 && row.status === 'open', others = othersOf(row);
  var pinTip = pinned ? T.row.unpin(row.title) : T.row.pin(row.title);
  var words = need || run.length ? '' : others.length ? T.row.last(MEMBERS[row.last[0]].name, row.last[1]) : row.last[1];
  return '<div class="th hov' + (pinned ? ' pinned' : '') + '" data-row="' + esc(row.id) + '"><button class="th-b' + (need ? ' need' : '') + '" data-act="open" data-id="' + esc(row.id) + '"' + (cur ? ' aria-current="page"' : '') + '>'
    + (need ? '<span class="c-dot"></span>' : '')
    + '<span class="c-main"><span class="c-title t2">' + esc(row.title) + '</span><span class="c-sub">' + (others.length ? participants(others, avMax) : '')
    + (need ? '<span class="th-need">' + esc(T.row.waiting) + '</span>' : '')
    + (run.length ? '<span class="live"></span><span class="t th-run">' + esc(run.length === 1 ? T.row.running(MEMBERS[run[0]].name) : T.row.runningN(run.length)) + '</span>' : '')
    + (words ? '<span class="t">' + esc(words) + '</span>' : '')
    + '<span class="mono" style="margin-left:auto;padding-left:6px">' + esc(row.when) + '</span></span>'
    + '<span class="c-sub th-card">' + (row.card && !row.shell ? svg(IS.file, 11) : '') + '<span class="t">' + esc(row.card && !row.shell ? row.card : T.noCard) + '</span></span></span>'
    + (row.status !== 'open' ? '<span class="ended">' + esc(T.ended) + '</span>' : '') + '</button>'
    + (row.status === 'open' ? '<button class="th-pin" data-act="rowPin" data-id="' + esc(row.id) + '" aria-pressed="' + pinned + '" title="' + esc(pinTip) + '" aria-label="' + esc(pinTip) + '">' + svg(I2.pin, 13) + '</button>' : '') + '</div>';
}
/* pinned rows, a thin line when there is something on both sides of it, the rest */
function threadRows(filter, avMax) {
  var l = listOf(filter), draw1 = function (r) { return threadRow(r, avMax); };
  if (!l.pinned.length && !l.rest.length) return '<div class="mu" style="padding:10px 20px;font-size:12px">' + esc(filter === 'need' ? T.noneWaiting : T.noConvs) + '</div>';
  return l.pinned.map(draw1).join('') + (l.pinned.length && l.rest.length ? '<div class="th-line"></div>' : '') + l.rest.map(draw1).join('');
}
/* ---------- the agent list (card 20659489; product components/sidebar/AgentList.tsx, agent-rows.ts): one agent, one row ---------- */
function waitedIn(r, id) { var s = (r.sessions || []).filter(function (x) { return x.actor === id && asks(x); })[0]; return s ? s.waited || 0 : 0; }
function W() { return { rows: ROWS, members: MEMBERS, me: ME, runners: runners, asking: askingIn, waited: waitedIn }; }
function agentName(id) { return id === AG.NONE ? T.al.none : MEMBERS[id].name; }
var USERS = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.870M16 3.130a4 4 0 0 1 0 7.750"/>';
/* an agents row's avatar with its border; the row without an agent has a round one */
function agentAv(r) { var m = AG.agentMark(r, false, standbyOf(r.id)); return r.id === AG.NONE ? '<span class="av user noag' + (m ? ' ' + m : '') + '" style="' + breathAt(m) + '">' + svg(USERS, 15) + '</span>' : avatar(r.id, m); }
/* whose conversation the main area shows: the agent it was opened from, else the conversation's own */
function curAgent() {
  if (S.view === 'compose') return S.to;
  if (S.view !== 'thread') return null;
  var r = curRow(); return S.under && AG.isUnder(W(), r, S.under) ? S.under : AG.agentOf(W(), r);
}
/* the row writes one thing: stopped at a box first, since that session cannot go on; the hover lists both */
function convWords(r) { return !r.needs ? '' : r.needs === 1 ? T.row.waiting : T.al.waitingMany(r.needs); }
function needWords(r) { return r.asks ? (r.asks > 1 ? T.al.asksMany(r.asks) : T.al.asks) : convWords(r); }
function needTip(r) { return [r.asks ? T.al.asksTip(r.asks) : '', convWords(r)].filter(Boolean).join(T.sep); }
/* the last thing said, by whom when it was not this agent; its description when nothing was */
function lastWords(r) {
  if (!r.last) return MEMBERS[r.id].desc || T.al.never;
  var who = r.last.last[0], text = r.last.last[1];
  return who === r.id ? text : who === ME ? T.chat.mine(text) : T.al.said(MEMBERS[who].name, text);
}
function agentRow(r, cur) {
  var m = MEMBERS[r.id], none = r.id === AG.NONE, need = needWords(r), here = cur === r.id, name = agentName(r.id), pinTip = r.pinned ? T.row.unpin(name) : T.row.pin(name);
  return '<div class="al-r' + (r.pinned ? ' pinned' : '') + '"><button class="al-b' + (need ? ' need' : '') + '" data-act="agent" data-id="' + esc(r.id) + '"' + (here ? ' aria-current="page"' : '') + '>'
    + agentAv(r)
    + '<span class="c-main"><span class="al-1"><span class="t al-n">' + esc(name) + '</span>' + (!none && m.owner !== ME ? '<span class="t al-o">' + esc(T.owns(firstName(m.owner))) + '</span>' : '')
    + '<span class="mono al-t">' + esc(r.last ? r.last.when : '') + '</span></span>'
    + '<span class="c-sub">' + (need ? '<span class="al-need">' + esc(need) + '</span>' : '')
    + (r.running ? '<span class="al-run">' + esc(r.running > 1 ? T.al.runningMany(r.running) : T.al.running) + '</span>' : '')
    + '<span class="t al-w">' + esc(lastWords(r)) + '</span></span></span></button>'
    + (none ? '' : '<button class="al-pin" data-act="agentPin" data-id="' + esc(r.id) + '" aria-pressed="' + r.pinned + '" title="' + esc(pinTip) + '" aria-label="' + esc(pinTip) + '">' + svg(I2.pin, 13) + '</button>') + '</div>';
}
function agentList() {
  var rows = AG.agentRows(W(), S.apins), n = needTotal(), cur = curAgent(), shown = S.sideNeed ? rows.filter(function (r) { return r.needs || r.asks; }) : rows;
  return '<div class="blk"><span class="mu" style="flex-shrink:0">' + esc(T.al.title) + '</span>'
    + (n || S.sideNeed ? '<button class="needbtn" data-act="sideNeed" aria-pressed="' + S.sideNeed + '" title="' + esc(S.sideNeed ? T.showAll : T.al.onlyWaiting) + '"><span class="nd"></span>' + esc(T.waitingChip(n)) + '</button>' : '')
    + '<button class="al-all" data-act="page" data-p="' + esc(D.PAGE_AGENTS) + '" title="' + esc(T.al.openPage) + '"><span class="t">' + esc(T.al.all(myAgents().length)) + '</span>' + svg(I.chev, 11) + '</button>'
    /* with a tab strip the plus there opens a new conversation, so this one is drawn only without it */
    + (isWeb() ? '<button class="ic al-new" data-act="compose" data-to="" title="' + esc(T.newConv) + '" aria-label="' + esc(T.newConv) + '">' + svg(I.plus, 14) + '</button>' : '') + '</div>'
    + shown.map(function (r) { return agentRow(r, cur); }).join('')
    + (S.sideNeed ? (shown.length ? '' : '<div class="mu" style="padding:10px 20px;font-size:12px">' + esc(T.al.noneWaiting) + '</div>')
      : '<button class="al-add" data-act="addAgent"><span class="av agent add">' + svg(I.plus, 13) + '</span>' + esc(T.al.add) + '</button><button class="more" style="padding-left:20px" data-act="all">' + esc(T.openAllPage) + '</button>');
}
/* where a click on an agent goes, as arguments of go() / openBg() */
function agentDest(id) {
  var t = AG.target(W(), id);
  /* stopped at a box: that conversation with its terminal open beside it, where the box is; nothing takes the caret, the
     terminal is only shown (a click, a new tab and the rail all come through here) */
  if (t.sess) { S.read[t.conv] = true; return ['thread', { conv: t.conv, under: id, pane: 'stream', sess: t.sess, full: false, menu: false }]; }
  return t.conv ? ['thread', { conv: t.conv, under: id, pane: null, full: false, menu: false }] : t.compose ? ['compose', { to: t.compose }] : ['all'];
}
/* one row; opened, it lists the sessions in place. Folded again on every load (product SessionsFold.tsx) */
function sessFold() {
  var list = sessList(), run = SX.runningOf(list), idle = list.filter(function (x) { return x.state === 'idle'; });
  var group = function (name, xs) { return xs.length ? '<div class="sv-g"><span style="flex:1">' + esc(name) + '</span><span class="mono">' + xs.length + '</span></div>' + xs.map(sessLine).join('') : ''; };
  return '<div class="sf"><button class="sf-b hov" data-act="sessOpen" aria-expanded="' + S.sessOpen + '" title="' + esc(S.sessOpen ? T.foldRow.close : T.foldRow.open) + '">' + (run.length ? '<span class="live"></span>' : '<span class="idlem" style="display:flex">' + svg(I.circle, 10) + '</span>')
    + '<span class="t">' + esc(T.foldRow.running(run.length)) + ' · ' + esc(T.foldRow.idle(idle.length)) + '</span><span class="chev">' + svg(I.chev, 11) + '</span></button>'
    + '<button class="sf-ov sv-ov hov" data-act="page" data-p="' + esc(D.PAGE_SESSIONS) + '" title="' + esc(T.foldRow.overviewTip) + '">' + svg(I.net, 13) + esc(T.foldRow.overview) + '</button></div>'
    + (S.sessOpen ? '<div class="sf-l">' + group(T.sv.running, run) + group(T.sv.idle, idle) + '<button class="sv-end hov" data-act="nyi">' + svg(I.hist, 13) + esc(T.sv.ended) + '</button></div>' : '');
}
/* one sidebar, three views switched in place: conversations, folders, pages. Nothing opens a second column. */
function viewBody(v) {
  if (v === 'tree') return treeBody();
  if (v === 'pages') return '<div class="scroll" data-v="pages"><div class="pages">' + PAGES.map(function (p) { return navRow(p[0], IS[p[1]]); }).join('') + '</div>' + BLOCKS.map(sideBlock).join('') + '</div>';
  return '<div class="scroll" data-v="conv">' + sessFold() + agentList() + '</div>';
}
function views() { return [['conv', T.vConv, 'chat'], ['tree', T.vTree, 'tree'], ['pages', T.vPages, 'grid']]; }
function viewIcon(v) { return v[0] === 'conv' ? I.chat : IS[v[2]]; }
/* ---------- sessions (card 4bc39a0c, note ebe93e71 3): the rows come from sessions.js, this part only draws ---------- */
function sessList() { return SX.sessionRows(ROWS, MEMBERS, { me: ME, mac: L.S.where.mac, cardOf: sessCard }); }
/* the card a session sits on: Alfred's chat sits on his ledger; a conversation on no card of yours has its own, named like it */
function sessCard(row) { return row.direct ? D.ALFRED_CARD : (row.shell || !row.card) ? row.title : row.card; }
function myAgents() { return Object.keys(MEMBERS).filter(function (k) { return MEMBERS[k].kind === 'agent' && MEMBERS[k].owner === ME; }).map(function (k) { return { id: k, name: MEMBERS[k].name }; }); }
/* a session row's clock: a session ticks by its key, a turn without a session object by its conversation (row.turnSec) */
function tickKey(x) { return x.turn ? 'turn:' + x.conv : x.key; }
function miniAv(id) { return '<span class="pp">' + avatar(id, false) + '</span>'; }
function sessLine(x) {
  var cur = S.view === 'thread' && S.conv === x.conv && (x.turn || (S.pane === 'stream' && S.sess === x.key));
  return '<button class="sv-row hov" data-act="sess" data-id="' + esc(x.conv) + '" data-s="' + esc(x.actor) + '"' + (cur ? ' aria-current="true"' : '') + '>'
    + '<span class="sv-l1">' + (x.state === 'run' ? '<span class="spin" style="color:var(--live);display:flex">' + svg(I.ring, 12) + '</span>' : '<span class="idlem' + (x.ask ? ' pick' : '') + '" style="display:flex"' + (x.ask ? ' title="' + esc(T.ask) + '"' : '') + '>' + svg(I.circle, 12) + '</span>')
    + '<span class="t" style="flex:1">' + esc(x.name) + '</span>' + (x.state === 'run' ? '<span class="mono" data-tick="' + tickKey(x) + '">' + clock(x.sec) + '</span>' : '') + '</span>'
    + '<span class="sv-l2">' + miniAv(x.actor) + '<span style="flex-shrink:0">' + esc(MEMBERS[x.actor].name) + '</span>' + (x.card && x.card !== x.name ? '<span class="t">· ' + esc(x.card) + '</span>' : '')
    + '<span class="where" style="margin-left:auto">' + esc(x.where) + '</span></span></button>';
}
/* ---------- the rail (folded sidebar): the agent list's rows as cells, in its order, each going where its row goes ---------- */
function railConv() {
  var run = SX.runningOf(sessList()).length, cur = curAgent();
  var cell = function (act, body, tip, on) { return '<button class="cell' + (on ? ' on' : '') + '" style="height:32px" ' + act + ' data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + body + '</button>'; };
  return '<div class="rscroll">' + AG.agentRows(W(), S.apins).map(function (r) {
    var need = needTip(r), tip = [agentName(r.id), need, r.running ? T.runN(r.running) : '', AG.agentMark(r, false, standbyOf(r.id)) === 'standby' ? T.idle : ''].filter(Boolean).join(T.sep);
    return '<button class="rcell' + (cur === r.id ? ' here' : '') + '" data-act="agent" data-id="' + esc(r.id) + '" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + agentAv(r) + '</button>';
  }).join('')
    + cell('data-act="page" data-p="' + esc(D.PAGE_AGENTS) + '"', svg(IS.bot, 16), T.al.page, S.view === 'home' && S.page === D.PAGE_AGENTS)
    + cell('data-act="page" data-p="' + esc(D.PAGE_SESSIONS) + '"', svg('<path d="M3 12h4l3 8 4-16 3 8h4"/>', 16) + (run ? '<span class="rlive top"></span>' : ''), T.foldRow.railTip(run), S.view === 'home' && S.page === D.PAGE_SESSIONS) + '</div>';
}
function sidebar() {
  if (S.rail) {
    var pk = S.peek;
    return '<div class="rail"><button class="cell" style="margin-top:4px;height:32px" data-act="rail" title="' + esc(T.expandSide) + '" aria-label="' + esc(T.expandSide) + '">' + svg(I.unfold, 17) + '</button>'
      + '<button class="cell' + (S.quick ? ' on' : '') + '" data-act="quick" data-tip="' + esc(T.aq.title) + '" aria-label="' + esc(T.aq.title) + '">' + svg(SPARK, 18) + '</button>'
      + '<button class="cell" data-act="panel" data-k="search" title="' + esc(T.search) + '" aria-label="' + esc(T.search) + '">' + svg(I.search, 18) + '</button>'
      + '<button class="cell' + (S.note !== 'closed' ? ' on' : '') + '" data-act="note" data-tip="' + esc(T.quickNote) + '" aria-label="' + esc(T.quickNote) + '">' + svg(PEN, 18) + '</button>'
      + '<span class="rsep"></span>'
      /* the same views as the expanded sidebar, same state; what stands below follows the view */
      + '<div class="rviews" role="tablist">' + views().map(function (v) { var on = S.sv === v[0]; return '<button role="tab" data-act="sv" data-v="' + v[0] + '" aria-selected="' + on + '" data-tip="' + esc(v[1]) + '" aria-label="' + esc(v[1]) + '">' + svg(viewIcon(v), 15) + '</button>'; }).join('') + '</div>'
      + '<span class="rsep"></span>'
      + (S.sv === 'conv' ? railConv()
      : S.sv === 'tree' ? '<div class="rscroll">'
        + D.TREE_PINS.map(function (c) { return '<button class="rcell' + (S.view === 'home' && S.page === c ? ' here' : '') + '" data-act="page" data-p="' + esc(c) + '" data-tip="' + esc(T.pinnedPrefix(c)) + '" aria-label="' + esc(c) + '"><span class="ctile">' + esc(c.slice(0, 2)) + '</span></button>'; }).join('')
        + '<span class="rsep" style="width:14px;margin:1px 0"></span>'
        + TREE.map(function (f) { return '<button class="rcell" data-act="peek" data-v="tree" aria-expanded="' + (S.peek === 'tree') + '" data-tip="' + esc(T.folderPrefix(f.n)) + '" aria-label="' + esc(f.n) + '"><span class="ctile fold">' + esc(f.n.slice(0, 2)) + '</span></button>'; }).join('') + '</div>'
      : '<div class="rscroll">' + PAGES.map(function (p) { return '<button class="cell' + (S.view === 'home' && S.page === p[0] ? ' on' : '') + '" data-act="page" data-p="' + esc(p[0]) + '" data-tip="' + esc(p[0]) + '" aria-label="' + esc(p[0]) + '">' + svg(IS[p[1]], 18) + '</button>'; }).join('')
        + '<button class="cell" style="height:28px;font-size:11px" data-act="peek" data-v="pages" aria-expanded="' + (S.peek === 'pages') + '" data-tip="' + esc(T.allPagesBlocks) + '" aria-label="' + esc(T.allPagesBlocks) + '">' + esc(T.all) + '</button></div>')
      + '<span class="rmach" title="' + esc(T.machinesTip) + '" style="margin-top:auto;padding-bottom:4px"><span class="sdot run"></span><span class="sdot run"></span><span class="sdot"></span></span>'
      + '</div>'
      + (S.peek ? '<div class="peek"><div class="peek-hd"><span class="t" style="flex:1">' + esc(pk === 'tree' ? T.vTree : pk === 'pages' ? T.vPages : T.vConv) + '</span><button class="dock" data-act="dock" title="' + esc(T.dockTip) + '">' + svg(I2.pin, 12) + esc(T.dock) + '</button></div>' + viewBody(pk) + '</div>' : '') + floatPanel().replace(/left:320px/, 'left:76px');
  }
  return '<div class="side"><div class="sgrip" title="' + esc(T.resizeTip) + '"></div><div class="brand" style="padding-left:16px;gap:8px"><span class="mark" role="img" aria-label="udctl" title="udctl"><svg class="mk" width="28" height="28" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="16" fill="var(--ink)"/><path d="M20 20V40C20 46.6 25.4 52 32 52C38.6 52 44 46.6 44 40V20" stroke="var(--bg)" stroke-width="8" stroke-linecap="round"/><circle cx="32" cy="34" r="4" fill="var(--bg)"/></svg></span>'
    + '<button class="ic' + (S.quick ? ' on' : '') + '" data-act="quick" title="' + esc(T.aq.title) + '" aria-label="' + esc(T.aq.title) + '">' + svg(SPARK, 16) + '</button>'
    + '<button class="ic' + (S.float === 'search' ? ' on' : '') + '" data-act="panel" data-k="search" title="' + esc(T.searchK) + '" aria-label="' + esc(T.search) + '">' + svg(I.search, 16) + '</button>'
    + '<button class="ic' + (S.note !== 'closed' ? ' on' : '') + '" data-act="note" title="' + esc(T.quickNote) + '" aria-label="' + esc(T.quickNote) + '">' + svg(PEN, 16) + '</button>'
    + '<button class="ic" data-act="rail" title="' + esc(T.foldSide) + '" aria-label="' + esc(T.foldSide) + '">' + svg(I.fold, 17) + '</button></div>'
    + '<div class="vtabs" role="tablist">' + views().map(function (v) {
      var on = S.sv === v[0];
      /* while another view is open the conversations tab carries what is running, then what waits on you (product SidebarViewTabs) */
      var away = v[0] === 'conv' && !on, sn = away ? SX.runningOf(sessList()).length : 0, n = away ? needTotal() : 0;
      return '<span class="vtab-w' + (on ? ' on' : '') + '"><button class="vtab" role="tab" data-act="sv" data-v="' + v[0] + '" aria-selected="' + on + '" title="' + esc(v[1]) + '">' + svg(viewIcon(v), 14) + '<span class="vl">' + esc(v[1]) + '</span>' + (sn ? '<span class="vlive" title="' + esc(T.runN(sn)) + '"><span class="live"></span>' + sn + '</span>' : '') + (n ? '<span class="pill" title="' + esc(T.waitN(n)) + '">' + n + '</span>' : '') + '</button>'
        + '</span>'; }).join('') + '</div>'
    + viewBody(S.sv) + hintBox('rail') + machines()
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
var SPARK = '<path d="M10 4l1.700 5.300L17 11l-5.300 1.700L10 18l-1.700-5.300L3 11l5.300-1.700z"/><path d="M18 4v4M20 6h-4M5 18v2M6 19H4"/>';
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
  if (stabOn()) return sessPage(S.stab, false);
  if (S.view === 'all') {
    var n = needTotal();
    var chip = function (k, label) { return '<button class="chip" data-act="pf" data-f="' + k + '" aria-pressed="' + (S.pageFilter === k) + '">' + label + '</button>'; };
    return '<div class="band">' + backBtn() + '<h1>' + esc(T.vConv) + '</h1></div>'
      + '<div class="chips">' + chip('open', esc(T.fOpen)) + chip('need', esc(T.fNeed) + ' <span class="mono">' + n + '</span>') + chip('all', esc(T.fAll)) + '</div>'
      + '<div class="allwrap">' + threadRows(S.pageFilter, 6) + '</div>';
  }
  if (S.view === 'thread') return threadView();
  if (S.view === 'compose') return newTabPage();
  /* the sessions page: the three-column board above 760, the same things top to bottom at 760 and below (card 531b6277;
     the product has no overview there yet) */
  if (S.page === D.PAGE_SESSIONS) return sessionsPage();
  if (S.page === D.PAGE_AGENTS) {
    var mine = Object.keys(MEMBERS).filter(function (k) { return MEMBERS[k].kind === 'agent' && MEMBERS[k].owner === ME; });
    return '<div class="band">' + backBtn() + '<h1>' + esc(D.PAGE_AGENTS) + '</h1></div><div class="page" style="position:relative"><div style="max-width:620px"><div style="display:flex;align-items:center;margin-bottom:6px"><h2 style="margin:0;flex:1">Agent</h2><button class="chip" data-act="addAgent">' + esc(T.newAgent) + '</button></div>'
      + mine.map(function (k) { return '<div class="nt" style="flex-direction:row;align-items:center;gap:10px">' + avatar(k, false) + '<span style="color:var(--ink)">' + esc(MEMBERS[k].name) + '</span></div>'; }).join('')
      + '<p style="margin-top:14px">' + esc(T.agentPageNote) + '</p></div>'
      + (S.newAgent ? '<form class="drawer" data-form="newAgent"><div style="display:flex;align-items:center"><b style="flex:1;font-size:14px">' + esc(T.newAgent) + '</b><button type="button" class="ic" data-act="addAgentClose" aria-label="' + esc(T.close) + '">' + svg(I2.x, 13) + '</button></div>'
        + '<label>' + esc(T.naName) + '<input id="na-name" autocomplete="off" placeholder="' + esc(T.naNamePh) + '"></label><label>' + esc(T.naPrinciples) + '<textarea rows="4" placeholder="' + esc(T.naPrinciplesPh) + '"></textarea></label>'
        + '<div class="mu" style="font-size:12px">' + esc(T.naOmitted) + '</div>'
        + '<button class="chip" aria-pressed="true" style="align-self:flex-start">' + esc(T.naCreate) + '</button></form>' : '') + '</div>'; }
  if (allCards()[S.page]) { var pc = cardOf(S.page);
    return '<div class="band">' + backBtn() + '<h1>' + esc(S.page) + '</h1><span class="mu" style="font-size:12px">' + esc(T.cardLabel) + '</span></div><div class="page"><div class="cardbody" style="padding:0;max-width:680px;overflow:visible"><h2>' + esc(S.page) + '</h2>' + cardProps(S.page, pc, false) + '<p style="color:var(--ink)">' + esc(pc.desc) + '</p>'
      + cardNotes(pc) + '</div></div>'; }
  /* note 4.3: a page the demo does not draw says so in one line and offers the way back to a conversation */
  return '<div class="band">' + backBtn() + '<h1>' + esc(S.page) + '</h1></div><div class="page"><h2>' + esc(T.pageEmpty(S.page)) + '</h2>'
    + '<button class="chip" style="margin-top:8px" data-act="toConv">' + esc(T.backToConv) + '</button></div>';
}
/* ---------- the new-tab page (note ebe93e71 7; product components/conversations/new-tab/) ----------
   Every new tab is this page. A tile is always picked (Alfred unless the way in named an agent); the first message
   always opens with @ that agent, so the conversation sits under it. Sending turns this tab into the conversation;
   what is written to Alfred here goes into his one chat instead (product useSendToAgentChat). */
var MOD = /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘' : 'Ctrl';
function composeTo() { return S.to && MEMBERS[S.to] ? S.to : 'alfred'; }
function newTabPage() {
  var web = isWeb(), to = composeTo(), list = sessList();
  var tiles = SX.runningFirst(myAgents(), list).map(function (a) { return a.id; });
  /* someone else's agent, come in by the plus on its row: one more tile, saying whose */
  if (tiles.indexOf(to) < 0) tiles.push(to);
  var tile = function (id) { var m = MEMBERS[id], r = SX.runningBy(list, id);
    return '<button class="nt-tile" role="radio" aria-checked="' + (id === to) + '" data-act="ntPick" data-to="' + esc(id) + '">' + avatar(id, false)
      + '<span class="nt-tn"><span class="t">' + esc(m.name) + '</span><span class="t nt-d">' + esc(m.owner !== ME ? T.owns(firstName(m.owner)) : m.desc || '') + '</span></span>'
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
  var list = ovList = sessList(), agents = myAgents(), tall = isWeb();
  var lo = { server: D.SERVER, me: ME, links: ovLinks(), restExpanded: S.ovRest, loneExpanded: S.ovLone, width: document.documentElement.clientWidth };
  /* at phone width: no columns, no zoom; the page scrolls down (sessions.js layoutTall) */
  var lay = ovLay = tall ? SX.layoutTall(list, D.MACHINES, agents, lo) : SX.layout(list, D.MACHINES, agents, lo);
  var g = lay.geometry, Z = lay.sizes || SX.SIZES;
  /* the borders say what the sidebar's say: same rows, same rule */
  var arows = AG.agentRows(W(), S.apins), markOf = function (id, atWork) { return AG.agentMark(arows.filter(function (r) { return r.id === id; })[0], atWork, standbyOf(id)); };
  var run = SX.runningOf(list).length, online = D.MACHINES.filter(function (m) { return m[1] === 'on'; }).length;
  var pos = function (x, y, w, h) { return 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px' + (h ? ';height:' + h + 'px' : ''); };
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  var h = '<div class="band' + (tall ? ' ov-band' : '') + '">' + (tall ? backBtn() : '') + '<h1>' + esc(T.ov.title) + '</h1><span class="seg" style="margin-left:auto" role="group">'
    + T.ov.views.map(function (v, i) { return '<button data-act="' + (i ? 'nyi' : 'ovView') + '" aria-pressed="' + !i + '">' + esc(v) + '</button>'; }).join('') + '</span></div>';
  h += '<div class="ov-page' + (tall ? ' tall' : '') + '"><div class="ov-sum" title="' + esc(EMBED ? T.ov.boardTipEmbed : T.ov.boardTip) + '"><span class="ov-big">' + esc(T.ov.agentsWorking(SX.workingAgents(list))) + '</span><span class="mu">' + esc(T.ov.counts(run, list.length - run, online)) + '</span>'
    + (S.ovOnly ? '<button class="chip ov-only" aria-pressed="true" data-act="ovAll" title="' + esc(T.ov.showAll) + '">' + esc(T.ov.only(S.ovOnly.name)) + svg(I2.x, 11) + '</button>' : '') + '</div>';
  h += '<div class="ov-canvas' + (tall ? ' tall' : (EMBED ? ' embed' : '') + (S.ovFull ? ' full' : '')) + '"><div class="ov-in" data-w="' + lay.width + '" data-h="' + lay.height + '" style="width:' + lay.width + 'px;height:' + lay.height + 'px">';
  /* column heads: each stays inside its own column; the machines note shows whole or not at all */
  var aL = g.agentX + 8, mL = g.frameX + 10, cL = g.cardX + 2;
  if (tall) { var lb = lay.labels;
    h += '<span class="ov-col" style="' + pos(lb.agents.x, lb.agents.y, g.agentW) + '"><span class="t">' + esc(T.ov.colAgents) + '</span></span>'
      + '<span class="ov-col" style="' + pos(lb.machines.x, lb.machines.y, g.frameW - 4) + '"><span class="t">' + esc(T.ov.colMachines) + '</span><span class="ov-wrap"><span class="ov-sp"></span><span class="ov-nw">' + esc(' · ' + T.ov.colMachinesNote) + '</span></span></span>';
  } else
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
    return '<path d="' + (e.d || SX.edgePath(e)) + '" class="ov-e ' + e.kind + (e.side === 'agent' ? ' wire' : '') + '" data-e="' + (e.side === 'agent' ? 'a' : 'c') + '" data-s="' + esc(e.session) + '"'
      + (e.side === 'agent' ? ' data-agent="' + esc(e.agent) + '"' : ' data-t="' + esc(e.thread) + '"') + '/>';
  }).join('') + '</svg>';
  /* the dispatch lines between agents: a blue arrow toward the one taking the work, dotted once the sender's session
     ended; a 12px invisible twin to point at and click */
  if (lay.links.length) h += '<svg class="ov-svg ov-links" width="' + lay.width + '" height="' + lay.height + '">' + lay.links.filter(function (l) { return !l.row; }).map(function (l) {
    var live = ovLive(l.link);
    return '<g data-l="' + esc(l.key) + '"><path d="' + l.d + '" class="ov-ln' + (live ? '' : ' ended') + '"/>'
      + (l.head ? '<polygon class="ov-ah" points="' + SX.arrowPolygon(l.head, 1).map(function (p) { return r1(p.x) + ',' + r1(p.y); }).join(' ') + '" data-hi="' + SX.arrowPolygon(l.head, Z.ARROW_LIT_SCALE).map(function (p) { return r1(p.x) + ',' + r1(p.y); }).join(' ') + '"/>' : '')
      + '<path d="' + l.d + '" class="ov-lhit" data-act="ovLink" data-k="' + esc(l.key) + '" data-ov="l:' + esc(l.key) + '"><title>' + esc(T.ov.linkDispatchTip) + '</title></path></g>';
  }).join('') + '</svg>';
  /* phone width: a dispatch line with an end the graph has no room for is a row, who to whom; a tap opens what a line's does */
  lay.links.filter(function (l) { return l.row; }).forEach(function (l) {
    h += '<button class="ov-lrow" data-act="ovLink" data-k="' + esc(l.key) + '" data-l="' + esc(l.key) + '" style="' + pos(l.row.x, l.row.y, l.row.w, l.row.h) + '">' + avatar(l.from, false) + avatar(l.to, false) + '<span class="t">' + esc(T.ov.linkPair(MEMBERS[l.from].name, MEMBERS[l.to].name)) + '</span>'
      + '<span class="ov-lcap">' + esc(SX.capsuleText(l.link, ovLive(l.link), Date.now(), T.ov)) + '</span></button>';
  });
  if (lay.lone) h += '<span class="ov-lone" style="' + pos(g.agentX, lay.lone.y, g.agentW) + '">' + esc(T.ov.noLinks) + '</span>';
  /* an agent is its avatar and its name; the border alone says how it is: yellow, green or grey; a faded dashed ring when its sessions are over (product AgentNode) */
  lay.agents.forEach(function (a) {
    var mark = markOf(a.id, a.ring === 'working'), tipOf = mark || a.ring, ring = a.r + Z.RING_GAP, w = Math.max(2 * ring, a.nameW);
    var counts = [a.running ? T.ov.agentRunning(a.running) : '', a.idle ? T.ov.agentIdle(a.idle) : ''].filter(Boolean).join(' · ');
    var tip = [a.name, counts].filter(Boolean).join(' · ') + '\n' + T.ov['ring' + tipOf.charAt(0).toUpperCase() + tipOf.slice(1)] + '\n' + T.ov.agentLinesTip + '\n' + T.ov.onlyAgentTip(a.name);
    h += '<button class="ov-agent' + (mark ? ' m-' + mark : ' r-' + a.ring) + (a.ring === 'working' ? ' busy' : '') + (a.lone ? ' lone' : '') + (a.running ? ' on' : '') + '" data-act="ovOnly" data-k="a:' + esc(a.id) + '" data-name="' + esc(a.name) + '" data-ov="a:' + esc(a.id) + '" style="' + pos(r1(a.x - w / 2), r1(a.y - ring), r1(w)) + '" title="' + esc(tip) + '">'
      + '<span class="ov-ring" style="width:' + 2 * ring + 'px;height:' + 2 * ring + 'px"><span class="ov-rm' + (a.you ? ' you' : '') + '"></span><span class="ov-av" style="width:' + 2 * a.r + 'px;height:' + 2 * a.r + 'px">' + avatar(a.id, mark) + '</span></span>'
      + '<span class="t ov-an" style="max-width:' + a.nameW + 'px">' + esc(a.name) + '</span></button>';
  });
  if (lay.lone && lay.lone.toggle) h += foldToggle(lay.lone.hidden, lay.agents.filter(function (a) { return a.lone; }).length + lay.lone.hidden, 'ovLone', 'ov-lone ov-fold', pos(g.agentX, lay.lone.toggleY, g.agentW, Z.LONE_TOGGLE_H));
  if (tall && lay.rest.length) h += '<div class="ov-rest" style="' + pos(g.agentX, lay.restY, g.agentW) + '"><span class="t" style="height:' + Z.REST_LABEL_H + 'px;display:block">' + esc(T.ov.noSession) + '</span>'
    + lay.rest.map(function (a) { var m = markOf(a.id); return '<span class="ov-rr' + (m ? ' marked' : '') + '" style="' + pos(a.x - g.agentX, a.y - lay.restY, a.w, Z.REST_ROW_H) + '">' + avatar(a.id, m) + '<span class="t">' + esc(a.name) + '</span></span>'; }).join('')
    + (lay.restToggle ? foldToggle(lay.restHidden, lay.rest.length + lay.restHidden, 'ovRest', 'ov-fold', pos(0, lay.restToggleY - lay.restY, g.agentW, Z.REST_ROW_H)) : '') + '</div>';
  else if (lay.rest.length) h += '<div class="ov-rest" style="' + pos(g.agentX, lay.restY, g.agentW) + '"><span class="t" style="height:' + Z.REST_LABEL_H + 'px;display:block">' + esc(T.ov.noSession) + '</span>'
    + lay.rest.map(function (a) { var m = markOf(a.id); return '<span class="ov-rr' + (m ? ' marked' : '') + '" style="height:' + Z.REST_ROW_H + 'px">' + avatar(a.id, m) + '<span class="t">' + esc(a.name) + '</span></span>'; }).join('')
    + (lay.restToggle ? foldToggle(lay.restHidden, lay.rest.length + lay.restHidden, 'ovRest', 'ov-fold', 'height:' + Z.REST_ROW_H + 'px') : '') + '</div>';
  /* a session block: agent and CLI; status, a worktree's directory, the clock or how long it has been up; repository and branch */
  lay.blocks.forEach(function (b) { var x = b.row, on = x.state === 'run', name = MEMBERS[x.actor].name;
    var status = on ? T.ov.stRunning : x.ask ? T.ov.stAsk : T.ov.stAwaiting, upText = !on && x.up ? T.ov.up(x.up >= 60 ? T.ov.upHours(Math.floor(x.up / 60)) : T.ov.upMinutes(x.up)) : '';
    var tip = [name + ' · ' + status, x.repo ? (x.worktree ? T.ov.tipRepoWorktree(x.repo) : T.ov.tipRepo(x.repo)) : '', x.branch ? T.ov.tipBranch(x.branch) : '', upText, x.name].filter(Boolean).join('\n');
    h += '<button class="ov-block' + (on ? ' on' : '') + '" data-act="sess" data-id="' + esc(x.conv) + '" data-s="' + esc(x.actor) + '" data-ov="s:' + esc(b.key) + '" style="' + pos(b.x, b.y, g.blockW, Z.BLOCK_H) + '" title="' + esc(tip) + '">'
      + '<span class="ov-b1"><span class="t"' + (on ? ' style="font-weight:500"' : '') + '>' + esc(name) + '</span>' + (x.cli ? '<span class="ov-cli">' + esc(x.cli) + '</span>' : '') + '</span>'
      + '<span class="ov-b2"><span class="ov-sd' + (on ? ' run' : x.ask ? ' pick' : '') + '"></span><span>' + esc(status) + '</span>'
      + (x.cwd ? '<span class="t mono ov-cwd">' + esc((x.worktree ? T.ov.worktree + ' ' : '') + x.cwd) + '</span>' : '') + '<span style="flex:1"></span>'
      + (on ? '<span class="mono" data-tick="' + tickKey(x) + '">' + clock(x.sec) + '</span>' : upText ? '<span>' + esc(upText) + '</span>' : '') + '</span>'
      + (x.repo ? '<span class="ov-b3 mono"><span class="ov-repo">' + esc(x.repo) + '</span>' + svg(BRANCH_IC, 10) + '<span class="t">' + esc(midCut(x.branch, 20)) + '</span></span>'
        /* no git there: the directory the session started in (product BlockGitLine) */
        : '<span class="ov-b3 mono">' + (x.dir ? svg(IS.folder, 10) + '<span class="t">' + esc(x.dir) + '</span>' : '') + '</span>')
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
  if (tall) return h + '</div></div>';
  /* the zoom control (product BoardCanvas): − | NN% | + | fullscreen; the percentage goes back to the whole board */
  h += '<div class="ov-zoom"><button data-act="ovZoom" data-d="-1" title="' + esc(T.ov.zoomOut) + '" aria-label="' + esc(T.ov.zoomOut) + '">' + svg('<path d="M5 12h14"/>', 13) + '</button>'
    + '<button class="ov-pct" data-act="ovFit" title="' + esc(T.ov.zoomFit) + '">100%</button>'
    + '<button data-act="ovZoom" data-d="1" title="' + esc(T.ov.zoomIn) + '" aria-label="' + esc(T.ov.zoomIn) + '">' + svg(I.plus, 13) + '</button>'
    + '<button data-act="ovFull" title="' + esc(S.ovFull ? T.ov.unfull : T.ov.full) + '" aria-label="' + esc(S.ovFull ? T.ov.unfull : T.ov.full) + '">' + svg(S.ovFull ? MIN_IC : MAX_IC, 13) + '</button></div>';
  return h + '</div></div>';
}
var MAX_IC = '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', MIN_IC = '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>';
/* Fullscreen: the board always fills this page (class `full`), and the page asks for the whole screen. A page inside an
   iframe that may not have it is refused, and the board still fills the demo's own frame. It is the document that asks,
   not the board: a redraw replaces the board, and a replaced element drops out of fullscreen. */
function ovFullSet(on) { if (S.ovFull === on) return; S.ovFull = on; S.ovView = null; if (document.querySelector('.ov-canvas')) draw('main'); }
function ovFullToggle() {
  if (S.ovFull) return ovFullLeave();
  ovFullSet(true);
  var el = document.documentElement, asked = null;
  try { asked = el.requestFullscreen && el.requestFullscreen(); } catch (_) { /* refused: the frame is filled already */ }
  if (asked && asked.catch) asked.catch(function () { /* the same */ });
}
function ovFullLeave() { if (document.fullscreenElement) document.exitFullscreen(); ovFullSet(false); }
document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) ovFullSet(false); });
function foldToggle(hidden, total, act, cls, style) {
  return '<button class="' + cls + '" data-act="' + act + '" aria-expanded="' + !hidden + '" style="' + style + '">' + svg(hidden ? '<path d="M6 9l6 6 6-6"/>' : '<path d="M6 15l6-6 6 6"/>', 14)
    + '<span class="t">' + esc(hidden ? T.nt.showAll(total) : T.nt.showFewer) + '</span></button>';
}
/* a clicked dispatch line's popover: who to whom, the card and where it was written, its words, and the two ways in */
function ovPopover() {
  var l = S.ovOnly && S.ovOnly.k.indexOf('l:') === 0 && ovLinkOf(S.ovOnly.k.slice(2));
  if (!l) return '';
  var at = l.mid, live = ovLive(l.link), W = 300;
  if (ovLay.tall) W = Math.min(W, ovLay.width - 16);
  return '<div class="ov-pop" role="dialog" style="left:' + Math.max(8, Math.min(at.x - 40, ovLay.width - W - 8)) + 'px;top:' + (at.y + 14) + 'px;width:' + W + 'px">'
    + '<div class="mu" style="font-size:' + (ovLay.tall ? 12 : 11) + 'px;margin-bottom:6px">' + esc(SX.capsuleText(l.link, live, Date.now(), T.ov) + ' · ' + T.ov.linkPair(MEMBERS[l.from].name, MEMBERS[l.to].name)) + '</div>'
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
  [].forEach.call(box.querySelectorAll('.ov-lrow'), function (el) { var on = !!lit && !!lit.links[el.getAttribute('data-l')]; el.classList.toggle('hi', on); el.classList.toggle('dim', !!lit && !on); });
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
function ovViewNow(m) { return S.ovView ? SX.clampView(S.ovView, m.board, m.vp) : EMBED && !S.ovFull ? SX.embedStartView(m.board, m.vp) : SX.fitView(m.board, m.vp); }
/* the percentage key and a double click on blank space: the whole board, embedded or not */
function ovWhole() { var m = ovSize(); if (!m || ovLay.tall) return; S.ovView = SX.fitView(m.board, m.vp); ovApply(); }
function ovApply() {
  var m = ovSize(); if (!m) return;
  if (ovLay && ovLay.tall) { ovPainted = null; ovPaint(); return; } /* phone width: the page scrolls, nothing is zoomed or panned */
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
function onSessionsPage() { return !stabOn() && S.view === 'home' && S.page === D.PAGE_SESSIONS; }
/* a session started or ended while the page shows: redraw it; the view lives in S, so a zoomed board stays put */
function refreshOverview() { if (onSessionsPage()) ovRedraw(); }
/* redraw the board where it is: at phone width the page has been scrolled, and a tap must not send it back to the top */
function ovRedraw() {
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
  if (!cv || cv.classList.contains('tall') || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest(OV_HIT)) return;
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
/* the view tabs: if they do not fit with words, the unselected ones keep only their icon (product SidebarViewTabs, by measuring) */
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
  var p = !stabOn() && S.view === 'thread' && S.pane === 'card' && document.querySelector('#main .pane');
  if (p) p.innerHTML = cardPane(curRow()); else draw('main');
  if (S.tagAdd) refocus('tag-input');
}
function cardNotes(c) {
  return c.notes.length ? '<div><div class="mu" style="font-size:11px;margin-bottom:4px">' + esc(T.notes) + '</div>' + c.notes.map(function (n) { return '<div class="nt"><span style="font-size:11px" class="mu">' + esc(n[0] + ' · ' + n[1]) + '</span><span>' + esc(n[2]) + '</span></div>'; }).join('') + '</div>' : '';
}
function keepScroll(fn) {
  var q = ['.side .scroll', '.peek .scroll', '.rscroll', '.allwrap'], tops = q.map(function (x) { var e = document.querySelector(x); return e ? e.scrollTop : 0; });
  fn(); q.forEach(function (x, i) { var e = document.querySelector(x); if (e && tops[i]) e.scrollTop = tops[i]; });
}
function draw(what) {
  var app = document.getElementById('app');
  if (!app.firstChild) { app.innerHTML = '<div id="side" style="display:contents"></div><div class="main" id="main"></div><div id="wins"></div><div id="quick"></div><div id="tlist"></div><div id="pop"></div>'; drawWins(); watchMain(); }
  /* leaving the overview leaves its fullscreen too */
  if (S.ovFull && !onSessionsPage()) { S.ovFull = false; if (document.fullscreenElement) document.exitFullscreen(); }
  /* on a phone the main area is a screen of its own: a conversation, or a page tapped in the sidebar (S.mob) */
  app.className = 'app' + (S.view !== 'home' || S.mob ? ' show-main' : '');
  /* starting page tabs: Alfred's chat, then the sessions page (selected, note 8dc0db37 2); the open sessions stand after them */
  if (!S.tabs.length) S.tabs = [{ id: 1, st: stFor('thread', { conv: 'alfred' }) }, { id: 2, st: stFor('home', { page: D.PAGE_SESSIONS }) }];
  curTab().st = snap();
  if (what !== 'main') { var sc = document.querySelector('.side .scroll'), top = sc ? sc.scrollTop : 0, sv = sc && sc.getAttribute('data-v'); document.getElementById('side').innerHTML = sidebar(); sc = document.querySelector('.side .scroll'); if (sc && top && sc.getAttribute('data-v') === sv) sc.scrollTop = top; fitVtabs(); }
  if (what !== 'side') { var sl = stripLeft(); document.getElementById('main').innerHTML = tabStrip() + main(); stripShow(sl); ovPainted = null; ovHover = null; ovApply(); termsDown(document.getElementById('main')); var ms = document.querySelector('#main .msgs'); if (ms) { if (S.scrolledFor !== S.conv) { S.scrolledFor = S.conv; S.msgTop = 1e9; } ms.scrollTop = S.msgTop; ms.addEventListener('scroll', function () { S.msgTop = ms.scrollTop; dayPill(ms); }); } }
}
function termsDown(box) { [].forEach.call(box.querySelectorAll('.term'), function (t) { t.scrollTop = t.scrollHeight; }); }

/* ---------- conversation page: thread column + one pushed pane ---------- */
var I2 = { term: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>', pin: '<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', max: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5H5V6h5"/>', clip: '<path d="M20 11l-8 8a5 5 0 0 1-7-7l8-8a3.500 3.500 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>' };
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
/* one more line at the end of every open terminal of this session (the pane, its tab, its window): appended, never rewritten (5.5) */
function termAppend(key, html) {
  var s = sessOf(key); if (!s) return;
  [].forEach.call(document.querySelectorAll('.term'), function (el) {
    if (el.getAttribute('data-term') !== key) return;
    var stick = el.scrollHeight - el.scrollTop - el.clientHeight < 30, cur = el.querySelector('.cur');
    if (cur) { var pv = cur.previousSibling; if (pv && pv.nodeType === 3 && /\n$/.test(pv.nodeValue)) pv.nodeValue = pv.nodeValue.slice(0, -1); cur.remove(); }
    el.insertAdjacentHTML('beforeend', (el.textContent ? '\n' : '') + html + (s.run ? '\n<span class="cur"></span>' : ''));
    if (stick) el.scrollTop = el.scrollHeight;
  });
}
/* the POC's idle sessions write one more line every few seconds; a session a script drives (st.script) is written by the script */
var tickN = 0;
function tickStream() {
  tickN += 1; if (tickN % 3) return;
  Object.keys(STREAMS).forEach(function (k) { var st = STREAMS[k], s = sessOf(k); if (!st.script && s && s.run) { streamOf(k); if (st.shown < st.lines.length) { st.shown += 1; termAppend(k, lineHtml(st.lines[st.shown - 1])); } } });
}
/* kept once made, so the card head's changes to a card the data does not hold stay until reset */
function cardOf(title) { return CARDS[title] || (CARDS[title] = { status: 'in-progress', due: '', tags: [], desc: T.defaultCardDesc, notes: [] }); }
function suggestionFor(row) { return row.id === 'export' && !S.dismissed[row.id] && S.paneCard !== D.SUGGEST_CARD ? D.SUGGEST_CARD : null; }
/* a card link inside a message is written [[card:Title]] in the data, in both languages */
function bodyHtml(text) {
  return esc(text).replace(/\[\[card:(.+?)\]\]/g, function (_, c) { return '<button class="cardlink" data-act="card" data-c="' + c + '">' + c + '</button>'; });
}
/* under a terminal: a line to type into it, or that it has ended */
/* a session stopped at a permission box shows the box where its input is; an answer ends the stop: the border, the dot, the word
   and the count all go back together, since each of them reads s.ask (card f452a540) */
function boxWords(s) { return s.box.opts || [T.boxNo, T.boxYes]; } /* a permission box: deny, allow; a choice box brings its own two */
function pickBox(key, s) {
  return '<div class="ctl pickbox" role="group" aria-label="' + esc(T.boxAria) + '"><span class="sdot pick"></span><span class="t" style="margin-right:auto">' + esc(s.box.text) + '</span>'
    + '<button type="button" class="btn" data-act="pickNo" data-k="' + esc(key) + '">' + esc(boxWords(s)[0]) + '</button><button type="button" class="btn pri" data-act="pickYes" data-k="' + esc(key) + '">' + esc(boxWords(s)[1]) + '</button></div>';
}
function pick(key, yes) {
  var s = sessOf(key); if (!s || !asks(s) || !s.box) return;
  var ts = liveStream(key); ['<you>> ' + boxWords(s)[yes ? 1 : 0] + '</you>', yes ? s.box.yes : s.box.no].forEach(function (ln) { ts.lines.push(ln); }); ts.shown = ts.lines.length;
  s.ask = false; draw(); drawWins();
}
function termCtl(key, id) {
  var s = sessOf(key);
  if (asks(s) && s.box) return pickBox(key, s);
  return s.run || s.idle ? '<form class="ctl" data-form="term" data-k="' + esc(key) + '"><input' + (id ? ' id="' + id + '"' : '') + ' aria-label="' + esc(T.termAria) + '" autocomplete="off" placeholder="' + esc(T.termPh) + '">' + (s.run ? '<button type="button" class="btn" data-act="stop" data-id="' + esc(key.split(':')[0]) + '">' + esc(T.stop) + '</button>' : '') + '</form>'
    : '<div class="ctl mu" style="font-size:12px">' + esc(T.sessionEnded) + '</div>';
}
function streamPane(row) {
  var ss = row.sessions || [], s = sessOf(S.sess), st = streamOf(S.sess);
  var h = '<div class="pane-hd">' + svg(I2.term, 14) + '<span style="margin-right:auto">' + esc(T.session) + '</span>'
    + '<button class="ic" data-act="paneFull" title="' + esc(S.full ? T.unexpand : T.expand) + '" aria-label="' + esc(S.full ? T.unexpand : T.expand) + '">' + svg(I2.max, 13) + '</button>'
    + '<button class="ic" data-act="paneClose" title="' + esc(T.close) + '" aria-label="' + esc(T.close) + '">' + svg(I2.x, 13) + '</button></div>';
  if (!s) {
    /* no session yet: the agent has only just been asked, or has done nothing here */
    var who = row.answering ? MEMBERS[row.answering].name : null;
    return h + '<div class="log"><div><div class="lbl">' + esc(who ? T.thisTurn(who) : T.thisConv) + '</div><div class="think">' + esc(who ? T.turnPending : T.noSession) + '</div></div></div>';
  }
  if (ss.length > 1) h += '<div class="tabs" role="tablist">' + ss.map(function (x) { var k = row.id + ':' + x.actor; return '<button class="tab" role="tab" data-act="tab" data-k="' + k + '" aria-selected="' + (k === S.sess) + '"><span class="sdot' + (x.run ? ' run' : asks(x) ? ' pick' : x.idle ? ' idle' : '') + '"></span>' + esc(MEMBERS[x.actor].name) + '</button>'; }).join('') + '</div>';
  h += '<div class="meta"><span style="color:var(--ink)">' + esc(MEMBERS[s.actor].name + ' · ' + s.name) + '</span><span>·</span><span>' + esc(s.where) + '</span><span>·</span><span' + (s.run ? ' data-tick="' + S.sess + '"' : '') + '>' + clock(s.sec) + '</span><span>·</span><span>' + esc(sessWord(s)) + '</span></div>';
  h += '<div class="term" id="term" data-term="' + esc(S.sess) + '">' + (st ? termHtml(st, s) : '') + '</div>' + termCtl(S.sess, 'term-input');
  return h;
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
  if (row.direct) return chatHeader(row);
  var others = row.parts.filter(function (p) { return p !== ME; });
  var cardT = row.card, ss = row.sessions || [], who = curAgent(), sw = switchOf(who), next = sw.waiting.filter(function (r) { return r !== row; });
  var runN = ss.filter(function (x) { return x.run; }).length;
  var canOpen = others.some(mineAgent), pinned = S.pins.indexOf(row.id) >= 0;
  /* the product gives these up one by one as the header narrows (headerFit); here the column's width decides, in the stylesheet */
  return '<div class="hd">' + backBtn() + '<div style="min-width:0;flex:1"><h1>' + switchTitle(row.title, sw.all.length > 1, next.length) + (pinned ? '<span class="mu" style="font-size:11px;font-weight:400;flex-shrink:0">' + esc(T.pinnedTag) + '</span>' : '') + '</h1><div class="hd-sub">'
    + participants(others, S.pane ? 3 : 6, 'md', row.id) + (who !== AG.NONE ? '<span class="t hd-ag">' + esc(agentName(who)) + '</span>' : '')
    + (cardT ? '<button class="cardbtn" data-act="card" data-c="' + esc(cardT) + '" aria-pressed="' + (S.pane === 'card' && S.paneCard === cardT) + '" title="' + esc(T.openCardRight) + '">' + svg(I.card, 12) + '<span class="t">' + esc(cardT) + '</span></button>' : '')
    + '</div></div>'
    + (next.length ? '<button class="hbtn hd-wait" data-act="open" data-id="' + esc(next[0].id) + '" data-under="' + esc(who) + '" title="' + esc(T.sw.goTo(next[0].title)) + '"><span class="nd"></span>' + esc(T.sw.waitingMore(next.length)) + '</button>' : '')
    + (who !== AG.NONE ? '<button class="hbtn hd-new" data-act="compose" data-to="' + esc(who) + '" title="' + esc(T.sw.newWith(agentName(who))) + '" aria-label="' + esc(T.sw.newWith(agentName(who))) + '">' + svg(I.plus, 14) + '<span class="hl">' + esc(T.newConv) + '</span></button>' : '')
    + (row.answering ? '<button class="hbtn" data-act="stop" title="' + esc(T.stopTip(MEMBERS[row.answering].name)) + '">' + esc(T.stop) + '</button>' : '')
    + (canOpen ? '<button class="hbtn' + (runN ? ' live-on' : '') + '" data-act="stream" aria-pressed="' + (S.pane === 'stream') + '" title="' + esc(runN ? ss.filter(function (x) { return x.run; }).map(function (x) { return MEMBERS[x.actor].name + ' · ' + x.name; }).join(T.semi) + T.clickToSee : T.seeSession) + '">' + (runN ? '<span class="live"></span>' : svg(I2.term, 14)) + '<span class="hs">' + esc(T.session) + '</span>' + (runN ? '<span class="runn"><span class="hs">' + esc(T.runN(runN)) + '</span><span class="hn">' + runN + '</span></span>' : ss.length ? '<span class="runn" style="color:var(--muted)">' + ss.length + '</span>' : '') + '</button>' : '')
    + '<button class="ic hd-end" data-act="resolve" title="' + esc(row.status === 'open' ? T.resolve : T.reopen) + '" aria-label="' + esc(row.status === 'open' ? T.resolve : T.reopen) + '" style="' + (row.status !== 'open' ? 'color:var(--ink);background:var(--hover)' : '') + '">' + svg(I.check, 15) + '</button>'
    + '<span style="position:relative;display:flex"><button class="ic" data-act="menu" aria-expanded="' + S.menu + '" title="' + esc(T.more) + '" aria-label="' + esc(T.more) + '">' + svg(I2.more, 15) + '</button>'
    /* note 4.6: every menu entry the demo does not carry answers with the one-line notice instead of closing silently */
    + (S.menu ? '<span class="menu"><button data-act="pin">' + esc(pinned ? T.unpin : T.pin) + '</button><button class="m-end" data-act="resolve">' + esc(row.status === 'open' ? T.resolve : T.reopen) + '</button>' + T.menu.map(function (grp) { return grp.map(function (x) { return '<button data-act="nyi">' + esc(x) + '</button>'; }).join(''); }).join('<hr>') + '<hr><button data-act="resolve">' + esc(T.resolveAll) + '</button></span>' : '')
    + '</span></div>';
}
/* ---------- the title switcher (product AgentSwitch.tsx, agent-switch.ts): the title lists this agent's conversations ----------
   Plain text while there is nothing to change to. The list stands beside the header, not in it: a script redraws the header. */
function monthOf(row) { var d = agoDate(row.ago); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
function swOpts() { return { pins: S.pins, monthOf: monthOf, read: S.swRead, current: S.conv }; }
function switchOf(id) { return AG.switchList(W(), id, swOpts()); }
function switchTitle(title, more, waiting) {
  if (!more) return '<span class="t" title="' + esc(title) + '">' + esc(title) + '</span>';
  return '<button class="sw-b" data-act="sw" aria-expanded="' + S.swOpen + '" title="' + esc(title + '\n' + T.sw.hint) + '"><span class="t">' + esc(title) + '</span>' + svg('<path d="M6 9l6 6 6-6"/>', 14) + (waiting ? '<span class="nd sw-dot" title="' + esc(T.sw.waitingMore(waiting)) + '"></span>' : '') + '</button>';
}
function switchRow(r, id, found) {
  var need = AG.waitsFor(W(), r, id), run = runners(r), on = id === AG.NONE ? run.length : run.indexOf(id) >= 0, others = othersOf(r).filter(function (p) { return p !== id; });
  return '<button class="sw-r" data-act="open" data-id="' + esc(r.id) + '" data-under="' + esc(id) + '"' + (r.id === S.conv ? ' aria-current="page"' : '') + '><span class="c-main"><span class="t' + (need ? ' b' : '') + '">' + esc(r.title) + '</span>'
    + (r.card && !r.shell && r.card !== r.title ? '<span class="t sw-c">' + esc(r.card) + '</span>' : '') + '</span>'
    + (others.length ? '<span class="pp"><span class="pp-avs">' + others.slice(0, 3).map(function (p) { return avatar(p, false); }).join('') + (others.length > 3 ? '<span class="pp-more">+' + (others.length - 3) + '</span>' : '') + '</span></span>' : '')
    + (found && r.status !== 'open' ? '<span class="ended" style="margin:0">' + esc(T.ended) + '</span>' : '')
    + (need ? '<span class="al-need">' + esc(T.row.waiting) + '</span>' : '') + (on ? '<span class="live" title="' + esc(T.al.running) + '"></span>' : '')
    + (S.pins.indexOf(r.id) >= 0 ? '<span class="sw-p" title="' + esc(T.pinnedTag) + '">' + svg(I2.pin, 11) + '</span>' : '') + '<span class="mono">' + esc(r.when) + '</span></button>';
}
function switchRows() {
  var id = curAgent(), l = switchOf(id), one = function (r) { return switchRow(r, id); }, q = S.swQ.trim();
  if (q) { var hit = AG.findIn(l.all, q); return hit.length ? hit.map(function (r) { return switchRow(r, id, true); }).join('') : '<p class="mu" role="status" style="margin:0;padding:12px 20px;font-size:12px">' + esc(T.sw.none(q)) + '</p>'; }
  var fold = function (act, k, open, label) { return '<button class="sw-m" data-act="' + act + '" data-k="' + k + '" aria-expanded="' + open + '"><span class="chev">' + svg(I.chev, 11) + '</span>' + esc(label) + '</button>'; };
  /* the counts wait for the last page: until then the oldest month and the ended ones are not whole. The ended ones are the bottom
     row while folded, with the open conversation under it if it is one of them; unfolded, what is read further goes under them */
  var older = l.complete ? '' : '<button class="sw-m sw-o" data-act="swOlder" data-k="older"' + (S.swBusy ? ' aria-disabled="true"' : '') + '>' + esc(S.swBusy ? T.sw.loading : T.sw.older) + '</button>';
  return (curRow().direct ? '<button class="sw-r" data-act="swShut" aria-current="page"><span class="t">' + esc(T.chat.section) + '</span></button>' : id === 'alfred' ? '<button class="sw-r" data-act="agent" data-id="alfred"><span class="t">' + esc(T.chat.section) + '</span></button>' : '')
    + l.top.map(one).join('') + l.months.map(function (m) { var open = !!S.swMonths[m.key];
      return fold('swMonth', m.key, open, T.sw.month(agoDate(m.rows[0].ago), l.complete ? m.rows.length : 0, NOW)) + (open ? m.rows.map(one).join('') : ''); }).join('')
    + (S.swEnded ? '' : older)
    + (l.ended.length ? fold('swEnded', 'ended', S.swEnded, T.sw.ended(l.complete ? l.ended.length : 0)) + (S.swEnded ? l.ended : l.openEnded ? [l.openEnded] : []).map(one).join('') : '')
    + (S.swEnded ? older : '');
}
/* what the server would take to answer, then the next page. Asked for by the button it also unfolds the month it begins in; reached by
   scrolling (the listener below) it only adds, so nothing moves under the pointer (product AgentSwitch.tsx) */
function swOlder(byScroll) {
  if (S.swBusy) return;
  var st = S, id = curAgent(); S.swBusy = setTimeout(function () {
    st.swBusy = 0; if (S !== st || !S.swOpen) return;
    var more = byScroll ? { read: S.swRead + AG.PAGE } : AG.readOlder(W(), id, swOpts(), S.swEnded); S.swRead = more.read;
    if (more.first) S.swMonths[monthOf(more.first)] = true;
    var had = (document.activeElement || document.body).getAttribute('data-k') === 'older'; swList();
    /* the last page takes the row away: the focus goes to what it brought */
    if (had && !document.querySelector('#main .sw-o')) { var to = document.querySelector(more.first ? '.sw-r[data-id="' + more.first.id + '"]' : '.sw-m[data-k="ended"]'); if (to) to.focus(); }
  }, 450); swList();
}
function switchPanel() {
  var id = curAgent();
  return '<div class="sw" role="dialog" aria-label="' + esc(id === AG.NONE ? agentName(id) : T.sw.label(agentName(id))) + '">'
    + (switchOf(id).all.length > AG.SEARCH_OVER ? '<div class="sw-s"><input id="sw-q" autocomplete="off" aria-label="' + esc(T.sw.search) + '" placeholder="' + esc(T.sw.search) + '" value="' + esc(S.swQ) + '"></div>' : '')
    + '<div class="sw-l">' + switchRows() + '</div></div>';
}
/* opened and shut in place: the reply box beside it keeps what is typed */
function swSet(open) {
  S.swOpen = open; S.swQ = ''; S.swRead = AG.PAGE; S.swEnded = false; clearTimeout(S.swBusy); S.swBusy = 0;
  var col = document.querySelector('#main .col'), old = col && col.querySelector('.sw'), key = col && col.querySelector('.sw-b'); if (!col) return;
  if (old) old.remove();
  if (open) {
    S.swMonths = {}; switchOf(curAgent()).months.forEach(function (m) { if (m.rows.some(function (r) { return r.id === S.conv; })) S.swMonths[m.key] = true; });
    col.insertAdjacentHTML('beforeend', switchPanel());
  }
  if (key) key.setAttribute('aria-expanded', String(open));
}
function swList() { var l = document.querySelector('#main .sw-l'); if (l) { var a = l.contains(document.activeElement) && document.activeElement, k = a && a.getAttribute('data-k'), top = l.scrollTop; l.innerHTML = switchRows(); l.scrollTop = top; if (k) { var b = l.querySelector('[data-k="' + k + '"]'); if (b) b.focus(); } } }
/* an agent of yours: its sessions are yours to open; someone else's (the quote helper) only replies here */
function mineAgent(p) { return MEMBERS[p].kind === 'agent' && MEMBERS[p].owner === ME; }
/* ---------- Alfred's chat (row.direct; card 20659489, product components/conversations/agent-chat/) ----------
   One conversation for good: no card, sessions, end or stop. Its three keys open panels the demo does not carry. Once he also
   takes part in conversations on cards, his name lists them (product ChatName). */
function chatHeader(row) {
  var who = othersOf(row)[0], name = MEMBERS[who].name;
  var key = function (cls, label, body) { return '<button class="' + cls + '" data-act="nyi" title="' + esc(label) + '" aria-label="' + esc(label) + '">' + body + '</button>'; };
  return '<div class="hd dhd">' + backBtn() + avatar(who, false) + '<div style="min-width:0;flex:1"><h1>' + switchTitle(name, switchOf(who).all.length > 0, 0) + '</h1><div class="hd-sub"><span class="t">' + (row.answering ? '<span class="live"></span> ' : '') + esc(row.answering ? T.chat.busy : T.chat.online) + '<span class="wide-only">' + esc(' · ' + T.chat.only) + '</span></span></div></div>'
    + key('dbtn', T.chat.find, svg(I.search, 14) + '<span class="wide-only">' + esc(T.chat.find) + '</span>') + key('dbtn', T.chat.carries, esc(T.chat.carries)) + key('ic', T.chat.more, svg(I2.more, 15)) + '</div>';
}
/* the day of the topmost message, over the list, while it scrolls (the product has no separators between days) */
var pillTimer = null;
function dayPill(ms) {
  var p = document.querySelector('#main .dpill'); if (!p) return;
  var top = ms.getBoundingClientRect().top, m = [].filter.call(ms.querySelectorAll('[data-day]'), function (x) { return x.getBoundingClientRect().bottom > top; })[0]; if (!m) return;
  p.textContent = m.getAttribute('data-day'); p.classList.add('on');
  clearTimeout(pillTimer); pillTimer = setTimeout(function () { p.classList.remove('on'); }, 1200);
}
/* message i of the conversation; m = [who, text], for a reply a script wrote [who, text, scriptName],
   in Alfred's chat, which runs over several days, [who, text, minutes ago] */
function msgHtml(row, i, arrive) {
  var M = threadMsgs(row), msgs = M.all, base = M.base, m = msgs[i], mm = MEMBERS[m[0]], ss = row.sessions || [];
  var today = daysBack(agoDate(row.ago)) === 0, isSent = i >= base.length;
  /* earlier messages three minutes apart, the last one at the row's own time */
  var at = typeof m[2] === 'number' ? agoDate(m[2]) : NOW, day = row.direct ? ' data-day="' + esc(dayLabel(at)) + '"' : '';
  var tm = isSent ? T.justNow : row.direct ? (m[0] === ME ? dayLabel(at) + ' ' : '') + hhmm(at) : (today ? hhmm(agoDate(row.ago + (base.length - 1 - i) * 3)) : '');
  var cont = i > 0 && msgs[i - 1][0] === m[0] && !(i === 1 && ss.length);
  var cls = 'msg' + (cont ? ' cont' : '') + (arrive ? ' arrive' : ''), sc = typeof m[2] === 'string' ? ' data-script="' + esc(m[2]) + '"' : '';
  if (m[0] === ME) return '<div class="' + cls + ' mine"' + day + '><span class="tm">' + esc(tm) + '</span><span class="body">' + bodyHtml(m[1]) + '</span></div>';
  return '<div class="' + cls + '"' + sc + day + '><span class="gut">' + (cont ? '' : avatar(m[0], false)) + '</span><span class="mc">' + (cont ? '' : '<span class="who">' + esc(mm.name) + '<span class="tm">' + esc(tm) + '</span></span>') + '<span class="body">' + bodyHtml(m[1]) + '</span></span></div>';
}
function sessBlockHtml(row) {
  var ss = row.sessions || [];
  return ss.length ? '<div class="sess" aria-label="' + esc(T.sessionsHere) + '">' + ss.map(function (x) { var k = row.id + ':' + x.actor;
    return '<button data-act="sess" data-id="' + row.id + '" data-s="' + x.actor + '"' + (S.pane === 'stream' && S.sess === k ? ' aria-current="true"' : '') + '>' + sessMark(x, 12) + '<span class="t">' + esc(T.openedSession(MEMBERS[x.actor].name, x.name)) + '</span><span class="where">' + esc(x.where) + '</span><span class="mono" style="margin-left:auto"' + (x.run ? ' data-tick="' + k + '"' : '') + '>' + clock(x.sec) + '</span><span class="mu" style="font-size:11px;flex-shrink:0">' + esc(T.view) + '</span></button>'; }).join('') + '</div>' : '';
}
/* the conversation's own suggestions before the visitor has said anything (5.4): only Alfred's chat */
function suggests(row) { return row.direct && !(row.sent || []).length ? L.S.suggest : null; }
/* everything after the last message: answering line, option buttons, suggestions, the teammates-do-not-reply line */
function tailHtml(row) {
  var h = '';
  if (row.answering && row.direct) h += '<div class="pend"><span class="live"></span><span>' + esc(T.chat.answering) + '</span></div>';
  else if (row.answering) h += '<div class="pend">' + avatarSm(row.answering) + '<span class="live"></span><span>' + esc(T.answering(MEMBERS[row.answering].name)) + '</span>' + (mineAgent(row.answering) ? '<button class="link" data-act="stream">' + esc(T.view) + '</button>' : '') + '<button class="link" data-act="stop">' + esc(T.stop) + '</button></div>';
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
    h += '<div class="col' + (row.direct ? ' dchat' : '') + '">' + headerHtml(row) + (row.direct ? '<span class="dpill"></span>' : '') + '<div class="msgs">';
    h += row.direct ? '<div class="day">' + esc(T.chat.since(dayLabel(agoDate(row.msgs[0][2])))) + '</div>' : '<div class="day">' + esc(dayLabel(agoDate(row.ago))) + '</div>';
    msgs.forEach(function (m, i) { h += msgHtml(row, i); if (i === 0) h += sessBlockHtml(row); });
    h += tailHtml(row);
    var name = MEMBERS[others[0] || ME].name, ph = row.direct ? T.chat.ph(name) : T.reply;
    h += '</div>' + (row.direct ? '<div class="dban" role="status"' + (row.answering ? '' : ' hidden') + '><div><span class="live"></span><span>' + esc(T.chat.banner) + '</span></div></div>' : '') + '<form class="reply" data-form="reply"><div class="box"><input id="reply-input" aria-label="' + esc(ph) + '" autocomplete="off" placeholder="' + esc(ph) + '" style="width:100%;box-sizing:border-box;height:42px;padding:0 12px">'
      + '<div class="box-ft">' + (row.direct ? '<span>' + esc(T.chat.direct(name)) + '</span>' : sendToHtml(row))
      + '<button type="button" style="margin-left:auto" class="ic" data-act="nyi" title="' + esc(T.attach) + '" aria-label="' + esc(T.attach) + '">' + svg(I2.clip, 14) + '</button><span>' + esc(T.enterToSend) + '</span><button class="sendb" aria-label="' + esc(T.send) + '" title="' + esc(T.send) + '">' + svg(I2.up, 14) + '</button></div></div></form>' + (S.swOpen ? switchPanel() : '') + '</div>';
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

/* every card a page can show */
function allCards() { var out = {}; (function walk(n) { n.forEach(function (x) { if (x.c) out[x.c] = 1; else walk(x.kids); }); })(TREE); Object.keys(CARDS).forEach(function (k) { out[k] = 1; }); return out; }
/* ---------- actions ---------- */
/* ---------- window tabs (desktop only): a tab is the main area's path; the sidebar belongs to the window ---------- */
var TKEYS = ['view', 'page', 'conv', 'under', 'to', 'pane', 'sess', 'paneCard', 'full'];
function snap() { var o = {}; TKEYS.forEach(function (k) { o[k] = S[k]; }); return o; }
function load(st) { TKEYS.forEach(function (k) { S[k] = st[k]; }); S.menu = false; S.swOpen = false; }
function tabKey(st) { return st.view === 'thread' ? 't:' + st.conv : st.view === 'home' ? 'p:' + st.page : st.view === 'compose' ? 'n' : st.view; }
function tabTitle(st) { if (st.view === 'thread') { var r = ROWS.filter(function (x) { return x.id === st.conv; })[0]; return r ? r.title : T.conv; } return st.view === 'all' ? T.allConvs : st.view === 'compose' ? T.newConv : st.page; }
function tabIcon(st) { return st.view === 'home' ? (allCards()[st.page] ? I.card : IS.grid) : I.chat; }
function curTab() { return S.tabs.filter(function (t) { return t.id === S.tabId; })[0]; }
function ownerOf(key, except) { return S.tabs.filter(function (t) { return t !== except && tabKey(t.st) === key; })[0]; }
function stFor(view, extra) { var st = { view: view, page: S.page, conv: null, under: null, to: null, pane: null, sess: null, paneCard: null, full: false }; for (var k in (extra || {})) if (TKEYS.indexOf(k) >= 0) st[k] = extra[k]; return st; }
/* Cmd/Ctrl or middle click: a background tab; a path that is already open gets no second tab */
function openBg(view, extra) { var st = stFor(view, extra); if (isWeb() || ownerOf(tabKey(st), null)) { S.flash = (ownerOf(tabKey(st), null) || {}).id; draw('main'); S.flash = null; return; } S.tabs.push({ id: ++S.tabSeq, st: st }); S.flash = S.tabSeq; draw('main'); S.flash = null; }
function tabStrip() {
  if (isWeb()) return '';
  return '<div class="tabs" role="tablist"><span class="thist"><button class="ic" disabled title="' + esc(T.backTab) + '" aria-label="' + esc(T.back) + '">' + svg(I.back, 14) + '</button><button class="ic" disabled title="' + esc(T.forward) + '" aria-label="' + esc(T.forward) + '" style="transform:scaleX(-1)">' + svg(I.back, 14) + '</button></span><div class="tabs-w"><span class="tabs-s">' + S.tabs.map(function (t) {
    var on = !stabOn() && t.id === S.tabId;
    return '<span class="wtab' + (on ? ' on' : '') + (S.flash === t.id ? ' flash' : '') + '"><button class="wtab-b" role="tab" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-act="wtab" data-id="' + t.id + '" title="' + esc(tabTitle(t.st)) + '">' + svg(tabIcon(t.st), 13) + '<span class="t">' + esc(TB.shortTitle(tabTitle(t.st))) + '</span></button>'
      + (S.tabs.length > 1 ? '<button class="wtab-x"' + (on ? '' : ' tabindex="-1"') + ' data-act="wclose" data-id="' + t.id + '" title="' + esc(T.closeTab) + '" aria-label="' + esc(T.closeTab) + '">' + svg(I2.x, 11) + '</button>' : '') + '</span>';
  }).join('') + S.stabs.map(sessTab).join('') + '</span><button class="tk l" data-act="tk" data-k="l" aria-haspopup="dialog" hidden></button><button class="tk r" data-act="tk" data-k="r" aria-haspopup="dialog" hidden></button></div><button class="ic tabs-new" data-act="wnew" title="' + esc(T.newTab) + '" aria-label="' + esc(T.newTab) + '">' + svg(I.plus, 14) + '</button></div>';
}
/* ---------- a session as a tab of this window, or as a small window of its own (card 20659489; product tabs/SessionTabItem.tsx,
   pages/workspace-page/): marked as its row everywhere: a ring while it works, yellow while it is stopped at a choice or permission box, else grey ---------- */
function stabOn() { return !!S.stab && !isWeb(); }
function rowOfKey(k) { return ROWS.filter(function (r) { return r.id === k.split(':')[0]; })[0]; }
function sessTitle(k) { var s = sessOf(k); return (asks(s) ? T.tab.waiting + ' · ' : '') + s.name + ' · ' + MEMBERS[s.actor].name; }
function stabMark(k) { var st = SX.state(sessOf(k)); return st === 'run' ? '<span class="spin" style="color:var(--live);display:flex">' + svg(I.ring, 12) + '</span>' : '<span class="stab-m ' + st + (asks(sessOf(k)) ? ' pick' : '') + '"></span>'; }
function sessTab(k) {
  var s = sessOf(k), on = stabOn() && S.stab === k;
  return '<span class="wtab stab' + (on ? ' on' : '') + '" data-k="' + esc(k) + '"><button class="wtab-b" role="tab" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-act="stab" data-k="' + esc(k) + '" title="' + esc(sessTitle(k)) + '">'
    + '<span class="stab-i">' + stabMark(k) + '</span><span class="t">' + esc(TB.shortTitle(s.name)) + '</span></button>'
    + '<button class="wtab-x"' + (on ? '' : ' tabindex="-1"') + ' data-act="sclose" data-k="' + esc(k) + '" title="' + esc(T.closeTab) + '" aria-label="' + esc(T.closeTab) + '">' + svg(I2.x, 11) + '</button></span>';
}
/* ---------- more tabs than fit (product card 520dd9e8, mockup #many-tabs): all of one width, never under 124; then the strip
   scrolls, a number at each edge says how many stand outside there, and opens the list of them. tabs.js has the arithmetic. ---------- */
function stripEl() { return document.querySelector('#main > .tabs .tabs-s'); }
function stripLeft() { var s = stripEl(); return s ? s.scrollLeft : 0; }
function tabW() { var s = stripEl(); return s && s.firstChild ? s.firstChild.offsetWidth : 0; }
function stripKey() { return stabOn() ? S.stab : '#' + S.tabId; }
/* after the strip is drawn: where it stood; the open tab clear of the numbers when it is another one than before, or was in view
   before tabs came or went beside it. Scrolled away from, it stays away */
var stripWas = null, stripSeen = true;
function stripShow(left) {
  var s = stripEl(); if (!s) { stripWas = null; drawTlist(); return; }
  fitTabs(true); s.scrollLeft = left;
  s.addEventListener('scroll', tabKeys);
  stripWheel();
  if (stripWas !== stripKey()) { stripWas = stripKey(); stripTo(tabOn(s)); } else stripKeep(s);
  tabKeys();
}
/* is tab i counted among those in view */
function tabIn(s, i) { var n = s.children.length, o = TB.outside(s.scrollLeft, s.clientWidth, tabW(), n); return i >= o.left && i < n - o.right; }
function stripKeep(s) { if (stripSeen && !tabIn(s, tabOn(s))) stripTo(tabOn(s)); }
/* the wheel scrolls the strip sideways. A listener that may hold the wheel back keeps the homepage from scrolling in Safari even
   when it lets the event through, so it is one only while the strip has somewhere to go: with no tabs outside, or after a turn that
   moved nothing, it only listens, and the homepage scrolls. On this element, never on the document */
var wheelEnd = false;
function stripWheel() {
  var s = stripEl(); if (!s) return;
  var hold = s.scrollWidth - s.clientWidth > 1 && !wheelEnd, box = s.parentElement;
  if (box.wheelHold === hold) return; box.wheelHold = hold;
  box.removeEventListener('wheel', onStripWheel); box.addEventListener('wheel', onStripWheel, { passive: !hold });
}
function onStripWheel(e) {
  var s = stripEl(); if (!s || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  var x = s.scrollLeft; s.scrollLeft += e.deltaY * (e.deltaMode ? 16 : 1);
  wheelEnd = s.scrollLeft === x; if (!wheelEnd && s.parentElement.wheelHold) e.preventDefault();
  stripWheel();
}
function tabOn(s) { return [].indexOf.call(s.children, s.querySelector('.wtab.on')); }
function stripTo(i) { var s = stripEl(); if (s && i >= 0) s.scrollLeft = TB.reveal(s.scrollLeft, s.clientWidth, tabW(), s.children.length, i); }
/* a tab about to close on the left of what is in view: the rest must stand still */
function stripDrop(i) { var s = stripEl(), w = tabW(); if (s && s.scrollLeft > 0 && i * w + w / 2 < s.scrollLeft + TB.EDGE) s.scrollLeft -= w; }
function fitTabs(quiet) {
  var s = stripEl(); if (!s) return;
  var bar = s.closest('.tabs'), px = function (el) { var c = getComputedStyle(el); return el.offsetWidth + parseFloat(c.marginLeft) + parseFloat(c.marginRight); }, c = getComputedStyle(bar);
  var room = bar.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - px(bar.querySelector('.thist')) - px(bar.querySelector('.tabs-new'));
  s.style.setProperty('--tw', TB.tabWidth(room, s.children.length) + 'px'); stripWheel();
  if (!quiet) { stripKeep(s); tabKeys(); }
}
/* the main area's width follows the window, the sidebar's grip and the rail */
function watchMain() { if (typeof ResizeObserver !== 'undefined') new ResizeObserver(function () { fitTabs(); }).observe(document.getElementById('main')); }
/* the tabs outside on one side, in order: { page: tab } or { sess: key } */
function tabsAt(side) {
  var s = stripEl(); if (!s) return [];
  var all = S.tabs.map(function (t) { return { page: t }; }).concat(S.stabs.map(function (k) { return { sess: k }; })), o = TB.outside(s.scrollLeft, s.clientWidth, tabW(), all.length);
  return side === 'l' ? all.slice(0, o.left) : all.slice(all.length - o.right);
}
function tabWaits(x) { return !!x.sess && asks(sessOf(x.sess)); }
function tabKeys() {
  var s = stripEl(); if (s) stripSeen = tabIn(s, tabOn(s));
  ['l', 'r'].forEach(function (side) {
    var k = document.querySelector('#main .tk.' + side), xs = tabsAt(side); if (!k) return;
    var waits = xs.some(tabWaits), say = T.tab.outside(side, xs.length, waits);
    k.hidden = !xs.length; k.title = say; k.setAttribute('aria-label', say); k.setAttribute('aria-expanded', String(S.tlist === side));
    k.innerHTML = xs.length + svg('<path d="M6 9l6 6 6-6"/>', 11) + (waits ? '<i></i>' : '');
  });
  drawTlist();
}
/* the list of one side: names in full, each can be closed; it stays while you close, and goes when nothing is left outside there */
function drawTlist() {
  var box = document.getElementById('tlist'), k = S.tlist && document.querySelector('#main .tk.' + S.tlist), xs = k ? tabsAt(S.tlist) : []; if (!box) return;
  if (!xs.length) { S.tlist = null; if (box.firstChild) box.innerHTML = ''; return; }
  var old = box.firstChild, top = old ? old.scrollTop : 0, a = document.activeElement, at = old && old.contains(a) ? [].indexOf.call(old.children, a.closest('.tl-r')) : -1;
  box.innerHTML = '<div class="tl" role="dialog" aria-label="' + esc(k.title) + '">' + xs.map(function (x) {
    var name = x.sess ? sessOf(x.sess).name : tabTitle(x.page.st), ref = x.sess ? ' data-k="' + esc(x.sess) + '"' : ' data-id="' + x.page.id + '"';
    return '<div class="tl-r"><button class="tl-b" data-act="' + (x.sess ? 'stab' : 'wtab') + '"' + ref + '><span class="stab-i">' + (x.sess ? stabMark(x.sess) : svg(tabIcon(x.page.st), 13)) + '</span><span class="tl-n">' + esc(name) + '</span></button>'
      + (x.sess || S.tabs.length > 1 ? '<button class="ic tl-x" tabindex="-1" data-act="' + (x.sess ? 'sclose' : 'wclose') + '"' + ref + ' title="' + esc(T.closeTab) + '" aria-label="' + esc(T.tab.close(name)) + '">' + svg(I2.x, 12) + '</button>' : '') + '</div>'; }).join('') + '</div>';
  var el = box.firstChild, b = k.getBoundingClientRect();
  el.style.top = b.bottom + 4 + 'px'; el.style.maxHeight = Math.min(480, window.innerHeight - b.bottom - 12) + 'px';
  el.style.left = Math.max(8, Math.min(window.innerWidth - el.offsetWidth - 8, S.tlist === 'l' ? b.left : b.right - el.offsetWidth)) + 'px';
  el.scrollTop = top; if (at >= 0) tlFocus(at);
}
/* the list is scrolled by hand: letting the focus do it could move the homepage as well */
function tlFocus(i) {
  var xs = document.querySelectorAll('.tl-b'), el = xs[Math.max(0, Math.min(xs.length - 1, i))], box = document.querySelector('.tl'); if (!el) return;
  el.focus({ preventScroll: true });
  var a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollTop += Math.min(0, a.top - b.top) + Math.max(0, a.bottom - b.bottom);
}
function tlSet(side, back) { var was = S.tlist; S.tlist = side; tabKeys(); if (back && was) { var k = document.querySelector('#main .tk.' + was); if (k) k.focus(); } }
/* a session started, stopped or ended: its mark in the strip, and what stands under its terminal in a tab or a window */
function patchSessPages(k) {
  var strip = document.querySelector('#main > .tabs'), left = stripLeft();
  if (strip) {
    var a = strip.contains(document.activeElement) && document.activeElement, q = a && a.getAttribute('data-act') && '#main > .tabs [data-act="' + a.getAttribute('data-act') + '"]' + ['data-id', 'data-k'].map(function (x) { return a.hasAttribute(x) ? '[' + x + '="' + a.getAttribute(x) + '"]' : ''; }).join('');
    strip.outerHTML = tabStrip(); stripShow(left);
    var b = q && document.querySelector(q); if (b) b.focus({ preventScroll: true });
  }
  [].forEach.call(document.querySelectorAll('.sp'), function (p) {
    if (p.getAttribute('data-k') !== k) return;
    var t = p.querySelector('.term'), c = p.querySelector('.ctl'), st = streamOf(k);
    if (t && st) { t.innerHTML = termHtml(st, sessOf(k)); t.scrollTop = t.scrollHeight; }
    if (c && !c.contains(document.activeElement)) c.outerHTML = termCtl(k);
  });
}
/* an invented short number for the card, the same every time */
function shortId(text) { var h = 2166136261; for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
/* the session's page: a bar with the card and where the page stands, the card on the left, the terminal on the right */
function sessPage(k, win) {
  var title = sessCard(rowOfKey(k)), c = cardOf(title), stream = streamOf(k), s = sessOf(k), st = c.status || '';
  var key = function (label, d) { return '<button class="ic" data-act="nyi" title="' + esc(label) + '" aria-label="' + esc(label) + '">' + svg(d, 13) + '</button>'; };
  return '<div class="sp" data-k="' + esc(k) + '"><div class="sp-top">' + stIcon(st) + '<span class="sp-n"><span class="t">' + esc(title) + '</span><span class="sp-id">' + shortId(title) + '</span></span>'
    + key(T.tab.switchTask, '<path d="M8 4L4 8l4 4M4 8h16M16 12l4 4-4 4M20 16H4"/>') + key(T.tab.board, IS.kanban) + key(T.tab.mainWindow, I2.ext) + key(T.refresh, '<path d="M20 11a8 8 0 1 0-2.300 6.300"/><path d="M20 5v6h-6"/>')
    + '<button class="hbtn sp-place" data-act="splace" data-k="' + esc(k) + '">' + svg(win ? '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>' : '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.500h.01M10 6.500h.01"/>', 14) + esc(win ? T.tab.toTab : T.tab.toWindow) + '</button></div>'
    + '<div class="sp-b"><div class="sp-c"><h2>' + esc(title) + '</h2><div class="chead"><span class="cpill">' + stIcon(st) + '<span>' + esc(T.status[st]) + '</span></span>' + c.tags.map(function (t) { return '<span class="cpill"><span class="t">' + esc(t) + '</span></span>'; }).join('') + '</div><p>' + esc(c.desc) + '</p>' + cardNotes(c) + '</div>'
    + '<div class="sp-t"><div class="term" data-term="' + esc(k) + '">' + (stream ? termHtml(stream, s) : '') + '</div>' + termCtl(k) + '</div></div></div>';
}
/* the small windows: drawn on their own, so nothing else that redraws touches what is typed in one */
function drawWins() {
  var box = document.getElementById('wins'); if (!box) return;
  box.innerHTML = S.swins.map(function (w) {
    return '<div class="swin" data-k="' + esc(w.k) + '" style="left:' + w.x + 'px;top:' + w.y + 'px"><div class="swin-t"><button class="swin-x" data-act="sclose" data-k="' + esc(w.k) + '" title="' + esc(T.close) + '" aria-label="' + esc(T.close) + '">' + svg(I2.x, 9) + '</button><span class="t">' + esc(sessTitle(w.k)) + '</span></div>' + sessPage(w.k, true) + '</div>';
  }).join('');
  termsDown(box);
}
function dropSess(k) {
  var at = S.stabs.indexOf(k);
  if (at >= 0) { stripDrop(S.tabs.length + at); S.stabs.splice(at, 1); }
  S.swins = S.swins.filter(function (w) { return w.k !== k; });
  if (S.stab === k) S.stab = S.stabs[at] || S.stabs[at - 1] || null; /* the neighbour, else back to the page tab */
}
/* from a tab to a small window over this one, and back; the page is the same session either way */
function placeSess(k) {
  if (S.swins.some(function (w) { return w.k === k; })) { dropSess(k); S.stabs.push(k); S.stab = k; }
  else { dropSess(k); var n = S.swins.length, a = document.getElementById('app'); S.swins.push({ k: k, x: Math.max(12, Math.round(a.clientWidth * 0.3)) + n * 26, y: 74 + n * 26 }); }
  draw('main'); drawWins();
}
/* closing a session that has not finished stops it, so it is asked first (product main/index.js confirmEndSession) */
function closeSess(k) { if (SX.state(sessOf(k)) === 'ended') endSess(k); else { S.ask = k; drawPop(); } }
function endSess(k) {
  var row = rowOfKey(k), s = sessOf(k); S.ask = null; drawPop();
  if (s.run && row.answering === s.actor) { if (RUNS[row.id]) { RUNS[row.id].cancel(); delete RUNS[row.id]; } row.answering = null; }
  s.run = s.idle = s.ask = false; dropSess(k); draw(); drawWins();
}
/* what stands over everything: a session tab's right-click menu, or the question before a session is ended */
function drawPop() {
  var box = document.getElementById('pop'), m = S.tmenu; if (!box) return;
  box.innerHTML = m ? '<div class="menu tmenu" role="menu" style="left:' + m.x + 'px;top:' + m.y + 'px"><button role="menuitem" data-act="splace" data-k="' + esc(m.k) + '">' + esc(T.tab.newWindow) + '</button><button role="menuitem" data-act="sclose" data-k="' + esc(m.k) + '">' + esc(T.closeTab) + '</button></div>'
    : S.ask ? '<div class="veil"><div class="ask" role="alertdialog" aria-label="' + esc(T.tab.askTitle) + '"><b>' + esc(T.tab.askTitle) + '</b><p>' + esc(T.tab.askText(sessOf(S.ask).name)) + '</p><div><button class="btn" data-act="askNo">' + esc(T.tab.askNo) + '</button><button class="btn fill" data-act="askEnd">' + esc(T.tab.askEnd) + '</button></div></div></div>' : '';
}
document.addEventListener('contextmenu', function (e) {
  var t = e.target.closest && e.target.closest('.stab'); if (!t) return;
  e.preventDefault(); S.tmenu = { k: t.getAttribute('data-k'), x: Math.min(e.clientX, window.innerWidth - 170), y: e.clientY }; drawPop();
});
/* a small window moves by its title bar, kept inside the demo */
var swDrag = null;
document.addEventListener('pointerdown', function (e) {
  var b = e.button === 0 && e.target.closest && !e.target.closest('button') && e.target.closest('.swin-t'); if (!b) return;
  var el = b.parentElement, w = S.swins.filter(function (x) { return x.k === el.getAttribute('data-k'); })[0];
  swDrag = { el: el, w: w, dx: e.clientX - w.x, dy: e.clientY - w.y }; e.preventDefault();
});
document.addEventListener('pointermove', function (e) {
  if (!swDrag) return;
  var a = document.getElementById('app'), d = swDrag;
  d.w.x = Math.max(0, Math.min(a.clientWidth - 120, e.clientX - d.dx)); d.w.y = Math.max(0, Math.min(a.clientHeight - 60, e.clientY - d.dy));
  d.el.style.left = d.w.x + 'px'; d.el.style.top = d.w.y + 'px';
});
['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { swDrag = null; }); });
/* ---------- the small window for one line to Alfred (product sidebar/SidebarAskAlfred.tsx, alfred/AlfredQuickInput.tsx): his one chat,
   today's part of it. Only its list is redrawn while he answers, never its box. ---------- */
function alfredRow() { return ROWS.filter(function (r) { return r.direct; })[0]; }
function quickMsgs() {
  var row = alfredRow(), base = row.msgs.length, all = threadMsgs(row).all, h = '', prev = null;
  all.forEach(function (m, i) {
    if (i < base && daysBack(agoDate(m[2])) !== 0) return;
    h += '<div class="aq-i' + (prev === m[0] ? ' cont' : '') + '">' + (prev === m[0] ? '' : '<span class="aq-w">' + avatar(m[0], false) + '<b>' + esc(MEMBERS[m[0]].name) + '</b><span class="mono">' + esc(i < base ? hhmm(agoDate(m[2])) : T.justNow) + '</span></span>') + '<span class="body">' + bodyHtml(m[1]) + '</span></div>'; prev = m[0];
  });
  if (row.answering) h += '<div class="aq-i"><span class="aq-w">' + avatar(row.answering, false) + '<b>' + esc(MEMBERS[row.answering].name) + '</b><span class="live"></span><span class="mono" data-tick="turn:' + row.id + '">' + clock(row.turnSec || 0) + '</span></span></div>';
  if (row.choices && !S.picked[row.id]) h += '<div class="opts" style="padding-left:25px">' + row.choices.map(function (c, i) { return '<button class="opt" data-act="pick" data-id="' + row.id + '" data-i="' + i + '">' + esc(c[0]) + '</button>'; }).join('') + '</div>';
  return h || '<div class="mu" style="padding:24px 0;text-align:center;font-size:12px">' + esc(T.aq.empty) + '</div>';
}
function drawQuick() {
  var box = document.getElementById('quick'), row = alfredRow(); if (!box) return;
  box.innerHTML = !S.quick ? '' : '<div class="aq" role="dialog" aria-label="' + esc(T.aq.title) + '"><div class="aq-h">' + avatar('alfred', false) + '<b>' + esc(row.title) + '</b><span class="mu">' + esc(T.chat.online) + '</span><button class="lnk" data-act="quickFull">' + esc(T.aq.open) + '</button></div>'
    + '<div class="aq-m">' + quickMsgs() + '</div><form class="aq-f" data-form="quick"><input id="aq-input" autocomplete="off" aria-label="' + esc(T.aq.ph) + '" placeholder="' + esc(T.aq.ph) + '"><button class="sendb" aria-label="' + esc(T.send) + '" title="' + esc(T.send) + '">' + svg(I2.up, 14) + '</button></form></div>';
  quickDown();
}
function quickDown() { var m = document.querySelector('.aq-m'); if (m) m.scrollTop = m.scrollHeight; }
function patchQuick() { var m = document.querySelector('.aq-m'); if (m) { m.innerHTML = quickMsgs(); quickDown(); } }
function quickSet(on) { S.quick = on; drawQuick(); [].forEach.call(document.querySelectorAll('[data-act="quick"]'), function (b) { b.classList.toggle('on', on); }); }
function go(view, extra) {
  var cur = curTab(), before = snap();
  S.view = view; S.peek = false; S.stab = null; S.swOpen = false; S.under = null; if (view === 'compose') S.ntMode = 'chat'; /* every way in starts on Chat */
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
document.addEventListener('click', onClick);
document.addEventListener('auxclick', onClick);
function togglePin(id) { var at = S.pins.indexOf(id); if (at >= 0) S.pins.splice(at, 1); else S.pins.push(id); }
function onClick(e) {
  if (e.button === 2) return; /* the right button opens a menu, it never clicks */
  if (e.target.closest('#side')) S.sideUsed = true; /* lets hintBox() show from this click's redraw on */
  var el = e.target.closest('[data-act]');
  if (S.tmenu) { S.tmenu = null; drawPop(); if (!el) return; }
  if (S.swOpen && !e.target.closest('.sw, .sw-b')) swSet(false);
  if (S.tlist && !e.target.closest('.tl-x, .tk, .veil')) tlSet(null);
  if (S.quick && !e.target.closest('.aq') && !(el && /^quick/.test(el.getAttribute('data-act')))) quickSet(false);
  if (!el && (S.stMenu || (S.tagAdd && !e.target.closest('.ctag-in')))) { S.stMenu = null; S.tagAdd = null; redrawCard(); return; }
  if (!el && S.ovOnly && S.ovOnly.k.indexOf('l:') === 0 && e.target.closest('.ov-canvas') && !e.target.closest('.ov-pop')) { if (!ovDragged) { S.ovOnly = null; ovRedraw(); } ovDragged = false; return; }
  if (!el) { var ppx = e.target.closest('.hd .pp'); if (ppx) { ppx.classList.toggle('demo'); return; } if (S.peek && !e.target.closest('.peek')) { S.peek = false; draw('side'); } if (S.menu) { S.menu = false; draw('main'); } if (S.float && !e.target.closest('.fl')) { S.float = null; draw('side'); } return; }
  var a = el.getAttribute('data-act');
  if ((S.stMenu && a !== 'stMenu' && a !== 'stSet') || (S.tagAdd && a !== 'tagAdd')) { S.stMenu = null; S.tagAdd = null; redrawCard(); }
  var mod = e.metaKey || e.ctrlKey || e.button === 1;
  if (mod && (a === 'open' || a === 'page' || a === 'sess' || a === 'all' || a === 'agent')) {
    e.preventDefault();
    if (a === 'agent') openBg.apply(null, agentDest(el.getAttribute('data-id')));
    else if (a === 'open' || a === 'sess') openBg('thread', { conv: el.getAttribute('data-id'), under: el.getAttribute('data-under') });
    else if (a === 'page') openBg('home', { page: el.getAttribute('data-p') });
    else openBg('all');
    return;
  }
  if (e.button === 1) { if (a === 'stab') { e.preventDefault(); closeSess(el.getAttribute('data-k')); } return; }
  if (a === 'nyi') { var inMenu = el.closest('.menu'); nyi(el); if (inMenu) { S.menu = false; draw('main'); } }
  else if (a === 'reset') resetDemo();
  else if (a === 'tourPlay') tourPlay();
  else if (a === 'toConv') go('thread', { conv: S.conv || 'alfred', pane: null, full: false });
  else if (a === 'wtab') { curTab().st = snap(); S.stab = null; S.tabId = +el.getAttribute('data-id'); load(curTab().st); S.peek = false; draw(); }
  else if (a === 'stab') { S.stab = el.getAttribute('data-k'); S.peek = false; draw(); }
  else if (a === 'tk') { var side = el.getAttribute('data-k'); tlSet(S.tlist === side ? null : side); if (S.tlist && e.isTrusted && !e.detail) tlFocus(0); }
  else if (a === 'splace') placeSess(el.getAttribute('data-k'));
  else if (a === 'sclose') closeSess(el.getAttribute('data-k'));
  else if (a === 'askNo') { S.ask = null; drawPop(); }
  else if (a === 'askEnd') endSess(S.ask);
  else if (a === 'pickYes' || a === 'pickNo') pick(el.getAttribute('data-k'), a === 'pickYes');
  else if (a === 'wclose') { var wid = +el.getAttribute('data-id'), wi = S.tabs.map(function (t) { return t.id; }).indexOf(wid); stripDrop(wi); S.tabs.splice(wi, 1); if (wid === S.tabId) { var nx = S.tabs[wi] || S.tabs[wi - 1]; S.tabId = nx.id; load(nx.st); } draw(); }
  /* the plus opens a new-conversation tab; while one has not sent its first message, pressing again returns to it */
  else if (a === 'wnew') { var ntab = ownerOf('n', null); S.ntMode = 'chat'; S.peek = false; S.stab = null;
    if (ntab) { S.tabId = ntab.id; load(ntab.st); } else { S.tabs.push({ id: ++S.tabSeq, st: stFor('compose', { to: null }) }); S.tabId = S.tabSeq; load(curTab().st); }
    draw(); focusCompose(); }
  else if (a === 'ntPick') ntPick(el.getAttribute('data-to'));
  else if (a === 'ntMode') { var ci0 = document.getElementById('compose-input'); if (ci0) S.ntDraft = ci0.value; S.ntMode = el.getAttribute('data-m'); draw('main'); focusCompose(); }
  else if (a === 'ntSave') ntSave();
  else if (a === 'ntGo') { var gp = el.getAttribute('data-p'), ctab = curTab(), gown = isWeb() ? null : ownerOf('p:' + gp, ctab);
    /* already open in another tab: go there and drop this unused new tab */
    if (gown) { S.tabs.splice(S.tabs.indexOf(ctab), 1); S.tabId = gown.id; load(gown.st); draw(); } else go('home', { page: gp }); }
  else if (a === 'ovOnly') { var ok2 = el.getAttribute('data-k'); S.ovOnly = S.ovOnly && S.ovOnly.k === ok2 ? null : { k: ok2, name: el.getAttribute('data-name') }; ovRedraw(); }
  else if (a === 'ovAll') { S.ovOnly = null; ovRedraw(); }
  /* a dispatch line or its capsule: picked, its popover opens (product LinkPopover) */
  else if (a === 'ovLink') { var lk2 = el.getAttribute('data-k'), ll = ovLinkOf(lk2); if (ll) { S.ovOnly = { k: 'l:' + lk2, name: T.ov.linkPair(MEMBERS[ll.from].name, MEMBERS[ll.to].name) }; ovRedraw(); } }
  /* a thread row, or the popover's "open thread": into that conversation (whole window: the caret goes to its reply box) */
  else if (a === 'ovThread') { var tid = el.getAttribute('data-id'); S.read[tid] = true; go('thread', { conv: tid, pane: null, full: false, menu: false }); if (!EMBED) refocus('reply-input'); }
  else if (a === 'ovZoom') { var zm = ovSize(); if (zm) ovZoom(SX.stepFactor(ovViewNow(zm).z, +el.getAttribute('data-d'))); }
  else if (a === 'ovFit') ovWhole();
  else if (a === 'ovFull') ovFullToggle();
  else if (a === 'ovRest') { S.ovRest = !S.ovRest; ovRedraw(); }
  else if (a === 'ovLone') { S.ovLone = !S.ovLone; ovRedraw(); }
  else if (a === 'ovView') { /* the overview is the view already shown */ }
  else if (a === 'note') { S.note = S.note === 'open' ? 'min' : 'open'; draw('side'); }
  else if (a === 'noteOpen') { S.note = 'open'; draw('side'); }
  else if (a === 'noteMin') { S.note = 'min'; e.stopPropagation(); draw('side'); }
  else if (a === 'noteMax') { S.noteMax = !S.noteMax; S.note = 'open'; draw('side'); }
  else if (a === 'noteClose') { S.note = 'closed'; S.noteMax = false; draw('side'); }
  else if (a === 'noteClear') { S.noteText = ''; draw('side'); }
  else if (a === 'noteSave') { S.noteText = ''; S.note = 'closed'; S.noteMax = false; draw('side'); }
  else if (a === 'addAgent') { S.newAgent = true; S.float = null; S.mob = true; go('home', { page: D.PAGE_AGENTS }); }
  else if (a === 'addAgentClose') { S.newAgent = false; draw('main'); }
  else if (a === 'hintOk') { S.hints[el.getAttribute('data-h')] = false; draw('side'); }
  /* the list stays where it is; the pin does not reorder what is under the pointer beyond moving this one row */
  else if (a === 'rowPin') { togglePin(el.getAttribute('data-id')); keepScroll(function () { draw(S.view === 'all' ? undefined : 'side'); }); }
  else if (a === 'sessOpen') { S.sessOpen = !S.sessOpen; keepScroll(function () { draw('side'); }); }
  else if (a === 'open') { var id = el.getAttribute('data-id'); S.read[id] = true;
    go('thread', { conv: id, under: el.getAttribute('data-under'), pane: null, full: false, menu: false }); }
  else if (a === 'agent') { var dest = agentDest(el.getAttribute('data-id')); go.apply(null, dest); if (dest[0] === 'compose') focusCompose(); }
  else if (a === 'agentPin') { var pa = el.getAttribute('data-id'), pi2 = S.apins.indexOf(pa); if (pi2 >= 0) S.apins.splice(pi2, 1); else S.apins.unshift(pa); draw('side'); }
  /* the caret goes to the search box, or to the open conversation so the arrow keys walk the list; never by the tour's click */
  else if (a === 'sw') { swSet(!S.swOpen); var sf = S.swOpen && e.isTrusted && !isWeb() && (document.getElementById('sw-q') || document.querySelector('.sw-r[aria-current]') || document.querySelector('.sw-r')); if (sf) sf.focus({ preventScroll: true }); }
  else if (a === 'swShut') swSet(false);
  else if (a === 'swEnded') { S.swEnded = !S.swEnded; swList(); }
  else if (a === 'swOlder') swOlder();
  else if (a === 'swMonth') { var mk2 = el.getAttribute('data-k'); S.swMonths[mk2] = !S.swMonths[mk2]; swList(); }
  else if (a === 'quick') { quickSet(!S.quick); if (S.quick && e.isTrusted) refocus('aq-input'); }
  else if (a === 'quickFull') { quickSet(false); go('thread', { conv: alfredRow().id, pane: null, full: false }); }
  else if (a === 'sess') { var sid = el.getAttribute('data-id'); S.read[sid] = true; var chat = sid === 'alfred'; /* his chat has no session pane */
    go('thread', { conv: sid, pane: chat ? null : 'stream', sess: chat ? null : sid + ':' + el.getAttribute('data-s'), full: false, menu: false }); }
  else if (a === 'stream') { var on = S.pane === 'stream'; S.pane = on ? null : 'stream'; S.full = false; if (!on) S.sess = defaultSess(curRow()); S.menu = false; draw(); }
  else if (a === 'tab') { S.sess = el.getAttribute('data-k'); draw(); }
  else if (a === 'card') { var ct = el.getAttribute('data-c') || curRow().card || D.ALFRED_CARD; var same = S.pane === 'card' && S.paneCard === ct; S.pane = same ? null : 'card'; S.paneCard = ct; S.full = false; S.menu = false; draw(); }
  else if (a === 'paneClose') { S.pane = null; S.full = false; draw(); }
  else if (a === 'paneFull') { S.full = !S.full; draw('main'); }
  else if (a === 'menu') { S.menu = !S.menu; draw('main'); }
  else if (a === 'pin') { togglePin(S.conv); S.menu = false; draw(); }
  else if (a === 'resolve') { var rr = curRow(); rr.status = rr.status === 'open' ? 'resolved' : 'open'; S.menu = false; draw(); }
  else if (a === 'stop') stopRow(el.getAttribute('data-id') ? rowOfKey(el.getAttribute('data-id')) : curRow());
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
  else if (a === 'sideNeed') { S.sideNeed = !S.sideNeed; draw('side'); }
  else if (a === 'pf') { S.pageFilter = el.getAttribute('data-f'); refreshOrder(); draw(); }
  else if (a === 'all') go('all');
  else if (a === 'home') go('home');
  else if (a === 'page') { var kp = el.closest('.peek') ? S.peek : false; S.float = null; S.mob = true; go('home', { page: el.getAttribute('data-p') });
    /* picked from the flyout beside the rail: the flyout stays, so several cards can be opened in a row; a click outside closes it */
    if (kp) { S.peek = kp; draw('side'); } }
  else if (a === 'dock') { var dk = S.peek; S.rail = false; S.peek = false; S.hints.rail = false;
    S.sv = dk; refreshOrder();
    draw(); }
  else if (a === 'blk') { var bk = el.getAttribute('data-b'); S.blk[bk] = !S.blk[bk]; draw('side'); }
  else if (a === 'fold') { var fk = el.getAttribute('data-k'); S.fold[fk] = el.getAttribute('aria-expanded') !== 'true'; draw('side'); }
  else if (a === 'panel') { var pk = el.getAttribute('data-k'); S.float = S.float === pk ? null : pk; draw('side'); }
  else if (a === 'backList') { S.mob = false; go('home'); }
  else if (a === 'rail') { S.rail = !S.rail; S.hints.rail = false; S.peek = false; draw('side'); }
  else if (a === 'peek') { var pv = el.getAttribute('data-v'); S.peek = S.peek === pv ? false : pv; draw('side'); }
  else if (a === 'sv') { var nv = el.getAttribute('data-v');
    /* on the rail, choosing any of the three views also opens it beside the rail; a second click closes it */
    S.peek = S.rail && !(S.sv === nv && S.peek === nv) ? nv : false; if (nv === 'conv' && S.sv !== nv) refreshOrder(); S.sv = nv; draw('side'); }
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
  if (agent && row.answering !== agent) row.turnSec = 0; /* a new turn: its clock starts again */
  row.sent = (row.sent || []).concat([[ME, text]]); row.needBy = null;
  row.last = [ME, text]; row.ago = 0; row.when = T.justNow;
  S.picked[row.id] = true;
  if (agent) row.answering = agent; else if (!only) row.peopleNote = true;
  if (S.conv === row.id) S.msgTop = 1e9; /* your own send always goes to the bottom, wherever you had scrolled */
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
  followTail(row, function () { patchHeader(row); patchSess(row); patchTail(row); }); rebuildPane(row); (row.sessions || []).forEach(function (x) { patchSessPages(row.id + ':' + x.actor); }); refreshSide();
}
function shows(row) { return !stabOn() && S.view === 'thread' && S.conv === row.id; }
function liveStream(key) {
  /* from here the script writes this terminal: the idle lines not shown yet are dropped, never shown out of order */
  var st = streamOf(key) || (STREAMS[key] = { lines: [], shown: 0 });
  st.lines = st.lines.slice(0, st.shown); st.script = true; return st;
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
    row.answering = st.who; row.turnMode = st.mode; /* only a 'turn' has no session object, and sessions.js makes its row */
    if (paneOn(row) && !sessOf(S.sess)) rebuildPane(row);
    patchHeader(row); patchTail(row);
  } else if (st.type === 'session.start') {
    row.sessions = row.sessions || [];
    s = row.sessions.filter(function (x) { return x.actor === st.who; })[0];
    if (!s) row.sessions.push(s = { actor: st.who, where: st.where, run: true, sec: 0, name: row.title, branch: D.BRANCHES[(row.scriptOf || {})[st.who]] || '' });
    else { if (!s.run) s.sec = 0; s.run = true; s.idle = false; s.ask = false; }
    liveStream(key);
    if (paneOn(row) && !sessOf(S.sess)) S.sess = key;
    patchHeader(row); patchSess(row); rebuildPane(row); patchSessPages(key);
  } else if (st.type === 'term') {
    var ts = liveStream(key); ts.lines.push(st.line); ts.shown = ts.lines.length; termAppend(key, lineHtml(st.line)); return;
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
    patchHeader(row); patchSess(row); rebuildPane(row); patchSessPages(key);
  } else if (st.type === 'reply') {
    row.answering = null;
    row.sent = (row.sent || []).concat([[st.who, st.text, st.script]]); row.last = [st.who, st.text]; row.ago = 0; row.when = T.justNow;
    if (st.choices) { row.choices = st.choices.map(function (c) { return [c.label, c.rec, c.go]; }); S.picked[row.id] = false; row.needBy = st.who; }
    patchHeader(row); patchTail(row); appendMsg(row);
  }
  if (row.direct) patchQuick();
  if (S.swOpen && !S.swQ) swList();
  /* the open conversation's title and waiting count follow what happens in the others */
  if (S.view === 'thread' && !shows(row)) patchHeader(curRow());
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
  var ban = document.querySelector('#main .dban'); if (ban) ban.hidden = !row.answering;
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
   (search, folder filter) only the parts without an input are swapped */
function refreshSide() {
  refreshOverview();
  var a = document.activeElement, side = document.getElementById('side');
  if (!(a && side.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName))) { keepScroll(function () { draw('side'); }); return; }
  var tmp = document.createElement('div'); tmp.innerHTML = sidebar();
  ['.scroll', '.rscroll'].forEach(function (q) {
    var now = side.querySelectorAll(q), next = tmp.querySelectorAll(q);
    if (now.length !== next.length) return;
    for (var i = 0; i < now.length; i++) {
      if (now[i].contains(a)) continue;
      var top = now[i].scrollTop; now[i].replaceWith(next[i]); next[i].scrollTop = top;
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
    var tk = e.target.getAttribute('data-k'), ss = sessOf(tk); if (!ss || !(ss.run || ss.idle)) return;
    input.value = '';
    E.schedule(E.termEcho(text, L.S), function (st) { var ts = liveStream(tk), ln = st.type === 'term.you' ? '<you>> ' + st.text + '</you>' : st.line; ts.lines.push(ln); ts.shown = ts.lines.length; termAppend(tk, lineHtml(ln)); });
    return;
  }
  if (f === 'newAgent') {
    var nm = (document.getElementById('na-name').value || '').trim() || text; if (!nm) return;
    var nk = 'a' + Date.now(); MEMBERS[nk] = { name: nm, kind: 'agent', owner: ME, fresh: true, cli: 'claude·opus', dir: '~', desc: (e.target.querySelector('textarea').value || '').trim(), hue: 30 + Math.floor(Math.random() * 300) }; /* fresh: engine.js answers it with the new-agent script */
    S.newAgent = false; go('compose', { to: nk }); return;
  }
  if (f === 'quick') { input.value = ''; send(alfredRow(), text); refocus('aq-input'); return; }
  if (f === 'tag') { var tgc = cardOf(e.target.getAttribute('data-c')); if (tgc.tags.indexOf(text) < 0) tgc.tags = tgc.tags.concat([text]); input.value = ''; S.tagAdd = null; redrawCard(); return; }
  if (f === 'reply') {
    /* Send to: with someone switched off, the agents still on are named in front of the text and only they hear it;
       with all on, the text goes as typed (product sendToOutgoing). Then the row is back to all, folded. */
    var rr = curRow(), sst = sendToState(rr), out = sst.kind === 'all' || sst.kind === 'allMuted' ? text : sst.on.map(function (p) { return '@' + MEMBERS[p].name + ' '; }).join('') + text;
    S.sendOff[rr.id] = []; S.sendOpen[rr.id] = false;
    send(rr, out, null, sst.kind === 'all' || sst.kind === 'allMuted' ? null : sst.on); refocus('reply-input'); return;
  }
  /* the new-tab page (note 7): always addressed to the picked agent, which takes part in it;
     the conversation gets a card of its own, named like it, so the overview's card opens a page */
  var to = composeTo();
  if (MEMBERS[to].direct) {
    /* his chat may be open in another tab: go there and drop this unused new tab, as picking an open page does */
    var chat = ROWS.filter(function (r) { return r.id === to; })[0], here = curTab(), own = isWeb() ? null : ownerOf('t:' + to, here);
    S.ntDraft = '';
    if (own) { S.stab = null; S.tabs.splice(S.tabs.indexOf(here), 1); S.tabId = own.id; load(own.st); S.peek = false; } else go('thread', { conv: to });
    send(chat, text); refocus('reply-input'); return;
  }
  var id = 'new-' + Date.now(), ttl = E.clip(text, 24, '...');
  var row = R(id, ttl, ttl, 'me', ['me', to], 0, [ME, text], { answering: to, turnSec: 0, msgs: [[ME, '@' + MEMBERS[to].name + ' ' + text]], when: T.justNow });
  if (!CARDS[ttl]) CARDS[ttl] = { status: 'todo', due: '', tags: [], desc: text, notes: [] };
  ROWS.unshift(row); S.ntDraft = '';
  go('thread', { conv: id }); refocus('reply-input'); startScript(row, to, text);
});
/* ---------- the one hint left (product nav.sidebarView.hints.rail): gone once used or dismissed ---------- */
function hintBox(kind) {
  /* not on the starting screen: it would push the conversations out of the first screen (card 053adfb3); no rail at 760 and
     below, so nothing about it there */
  if (!S.sideUsed || S.sv !== 'conv' || !S.hints[kind] || isWeb()) return '';
  return '<div class="hint"><span style="flex:1">' + esc(T.hints[kind]) + '</span><button class="lnk" data-act="hintOk" data-h="' + kind + '">' + esc(T.gotIt) + '</button></div>';
}
document.addEventListener('input', function (e) { if (e.target.id === 'sw-q') { S.swQ = e.target.value; swList(); return; } if (e.target.id === 'nt-note') { S.noteText = e.target.value; return; } if (e.target.id === 'compose-input') { S.ntDraft = e.target.value; return; } if (e.target.id === 'qn-text') { var had = !!S.noteText; S.noteText = e.target.value; if (had !== !!S.noteText) { var p = e.target.selectionStart; draw('side'); var n = document.getElementById('qn-text'); n.focus(); n.setSelectionRange(p, p); } } });
document.addEventListener('mousedown', function (e) {
  if (!e.target.classList || !e.target.classList.contains('sgrip')) return;
  e.preventDefault(); var app = document.getElementById('app'), grip = e.target; grip.classList.add('on');
  function mv(ev) { S.sw = Math.max(240, Math.min(560, Math.min(ev.clientX, window.innerWidth - 400))); app.style.setProperty('--sw', S.sw + 'px'); fitVtabs(); }
  function up() { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); var g = document.querySelector('.sgrip'); if (g) g.classList.remove('on'); refreshOverview(); }
  document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
});
/* a finger does not hover: the mouseover a tap leaves behind would keep its target lit after the tap that takes the pick
   off (card 531b6277). Only at 760 and below: on the wide board a tap lights as it always did. The tour's own mouseover
   is not a tap and still lights */
var ovTouch = false;
document.addEventListener('pointerdown', function (e) { ovTouch = e.pointerType === 'touch'; }, true);
document.addEventListener('mouseover', function (e) {
  if (e.target.closest && !(ovTouch && e.isTrusted && isWeb())) {
    var ovt = e.target.closest('.ov-in') && e.target.closest('[data-ov]'), ov = ovt ? ovt.getAttribute('data-ov') : '';
    var kinds = { a: 'agent', s: 'session', c: 'card', t: 'thread', l: 'link' };
    ovLight(ov && kinds[ov.charAt(0)] ? { kind: kinds[ov.charAt(0)], id: ov.slice(2) } : ov.charAt(0) === 'f' ? { kind: 'frame', keys: ovt.getAttribute('data-keys').split(' ').filter(Boolean) } : null);
  }
  var t = e.target.closest && e.target.closest('[data-tip]'), tip = document.getElementById('tip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip); }
  if (!t) { tip.style.display = 'none'; return; }
  var r = t.getBoundingClientRect(); tip.textContent = t.getAttribute('data-tip'); tip.style.display = 'block'; tip.style.left = (r.right + 8) + 'px'; tip.style.top = (r.top + r.height / 2 - 12) + 'px';
});
/* Esc: the topmost thing goes, one at a time */
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (S.tmenu || S.ask) { S.tmenu = null; S.ask = null; drawPop(); }
  else if (S.tlist) tlSet(null, true);
  else if (S.quick) quickSet(false);
  else if (S.swOpen) { swSet(false); var k = document.querySelector('#main .sw-b'); if (k) k.focus(); }
});
/* in the title's list the up and down keys walk the search box, the rows and the months; Enter in the box opens the first found */
document.addEventListener('keydown', function (e) {
  var box = e.target.closest && e.target.closest('.sw'); if (!box || e.isComposing) return;
  if (e.key === 'Enter' && e.target.id === 'sw-q') { var one = S.swQ.trim() && box.querySelector('.sw-r'); if (one) { e.preventDefault(); one.click(); } return; }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  var xs = [].slice.call(box.querySelectorAll('input, .sw-r, .sw-m')), at = xs.indexOf(e.target), nx = xs[Math.max(0, Math.min(xs.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))];
  if (nx) nx.focus();
});
document.addEventListener('scroll', function (e) { var l = e.target; if (S && S.swOpen && !S.swBusy && l.classList && l.classList.contains('sw-l') && l.scrollTop > 0 && l.scrollTop + l.clientHeight >= l.scrollHeight - 2 && l.querySelector('.sw-o')) swOlder(true); }, true);
/* on the tabs the left and right keys move the focus, Enter opens; in the list of those outside up and down do, Delete closes one */
document.addEventListener('keydown', function (e) {
  var tab = e.target.closest && e.target.closest('.wtab'), row = e.target.closest && e.target.closest('.tl-r');
  if (tab && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    var nt = e.key === 'ArrowRight' ? tab.nextSibling : tab.previousSibling; e.preventDefault();
    if (nt) { nt.firstChild.focus({ preventScroll: true }); stripTo([].indexOf.call(nt.parentElement.children, nt)); }
  } else if (row && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); tlFocus([].indexOf.call(row.parentElement.children, row) + (e.key === 'ArrowDown' ? 1 : -1)); }
  else if (row && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); var x = row.querySelector('.tl-x'); if (x) x.click(); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.ovOnly && onSessionsPage()) { S.ovOnly = null; ovRedraw(); } });
/* where the whole screen was refused the browser does not leave it on Esc, so the demo does */
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.ovFull && !document.fullscreenElement) ovFullSet(false); });
/* on the all-conversations page the up and down keys walk the rows (product AllConversations) */
document.addEventListener('keydown', function (e) {
  if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || !e.target.closest || !e.target.closest('.allwrap')) return;
  var rows = [].slice.call(document.querySelectorAll('.allwrap .th-b')), at = rows.indexOf(document.activeElement), nx = rows[at + (e.key === 'ArrowDown' ? 1 : -1)];
  if (at >= 0 && nx) { e.preventDefault(); nx.focus(); }
});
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
    if (p[0] === 'turn') { var tr = ROWS.filter(function (r) { return r.id === p[1]; })[0]; if (tr) el.textContent = clock(tr.turnSec || 0); return; }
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
function start() { boot(); document.title = T.docTitle; draw(); breathe(); tourInit(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
