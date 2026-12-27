/* udctl homepage demo: the sidebar's agent list and the title switcher, as pure functions (card 20659489).
   Mirrors the product v0.212.0 (ud-all-in-one): components/sidebar/agent-rows.ts (one agent, one row, the order),
   components/conversations/current-agent.ts (whose a conversation is), agent-target.ts (where a click on an agent goes),
   agent-switch.ts (what the title of a conversation lists).
   A row here is a conversation of the data: { id, parts, ago (minutes), status, needBy, direct }.
   w (the workspace) = { rows, members, me, runners(row): the agents at work in it }.
   No DOM. ui.js draws what these return; scripts/demo-tests/agents.test.mjs checks them under node. */
(function (root) {
'use strict';

/* the row of the conversations without an agent */
var NONE = 'none';
var WEEK = 7 * 24 * 60;

function isAgent(w, id) { return !!w.members[id] && w.members[id].kind === 'agent'; }
function agentsIn(w, row) { return row.parts.filter(function (p) { return isAgent(w, p); }); }
function waits(row) { return !!row.needBy && row.status === 'open'; }
/* whose a conversation is when nobody opened it from an agent: the one waiting on you, else the first taking part */
function agentOf(w, row) { var a = agentsIn(w, row); return a.indexOf(row.needBy) >= 0 ? row.needBy : a[0] || NONE; }
function isUnder(w, row, id) { return id === NONE ? !agentsIn(w, row).length : row.parts.indexOf(id) >= 0; }
/* waiting on you and counted under this agent: each waiting conversation is under exactly one row */
function waitsFor(w, row, id) { return waits(row) && agentOf(w, row) === id; }
/* a chat for good (Alfred's) is never a conversation of the lists */
function threads(w) { return w.rows.filter(function (r) { return !r.direct; }); }
function latest(rows) { return rows.slice().sort(function (a, b) { return a.ago - b.ago; }); }

/* every agent once: yours, and a colleague's that takes part in one of your conversations. Alfred first, then the
   pinned (newest pin first), those waiting on you, the last activity; never spoken to come last; last of all the row
   of the conversations without an agent. pins: agent ids, newest first */
function agentRows(w, pins) {
  var ids = Object.keys(w.members).filter(function (id) {
    return isAgent(w, id) && (w.members[id].owner === w.me || w.rows.some(function (r) { return r.parts.indexOf(id) >= 0; }));
  });
  var rowOf = function (id) {
    var direct = w.rows.filter(function (r) { return r.direct && r.parts.indexOf(id) >= 0; })[0];
    var own = threads(w).filter(function (r) { return isUnder(w, r, id); });
    var last = direct || latest(own)[0] || null;
    return { id: id, last: last, ago: last ? last.ago : Infinity, direct: !!direct,
      needs: own.filter(function (r) { return waitsFor(w, r, id); }).length,
      running: (direct ? [direct] : []).concat(own).filter(function (r) { var x = w.runners(r); return id === NONE ? x.length > 0 : x.indexOf(id) >= 0; }).length,
      pinned: pins.indexOf(id) >= 0 };
  };
  var pin = function (r) { return r.pinned ? pins.indexOf(r.id) : Infinity; };
  var by = function (a, b) { return a === b ? 0 : a < b ? -1 : 1; };
  var rows = ids.map(rowOf).sort(function (a, b) {
    return (b.direct - a.direct) || by(pin(a), pin(b)) || ((b.needs > 0) - (a.needs > 0)) || by(a.ago, b.ago);
  });
  var none = rowOf(NONE);
  return none.last ? rows.concat([none]) : rows;
}

/* where a click on an agent goes: his one chat; else the conversation waiting on you; else the latest, ended ones
   included; else a new conversation with it (without an agent: the page of all conversations) */
function target(w, id) {
  var direct = w.rows.filter(function (r) { return r.direct && r.parts.indexOf(id) >= 0; })[0];
  if (direct) return { conv: direct.id };
  var own = latest(threads(w).filter(function (r) { return isUnder(w, r, id); }));
  var c = own.filter(function (r) { return waitsFor(w, r, id); })[0] || own[0];
  return c ? { conv: c.id } : id === NONE ? { all: true } : { compose: id };
}

/* what the title lists: pinned, waiting, then a week's activity or at work; the rest folded by month, newest first.
   pins: conversation ids. monthOf(row): 'YYYY-MM' */
function switchList(w, id, pins, monthOf) {
  var own = latest(threads(w).filter(function (r) { return isUnder(w, r, id); }));
  var pinned = pins.map(function (p) { return own.filter(function (r) { return r.id === p; })[0]; }).filter(Boolean);
  var rest = own.filter(function (r) { return pinned.indexOf(r) < 0; });
  var waiting = rest.filter(function (r) { return waitsFor(w, r, id); });
  var others = rest.filter(function (r) { return waiting.indexOf(r) < 0; });
  var recent = function (r) { var x = w.runners(r); return x.indexOf(id) >= 0 || (id === NONE && x.length > 0) || (r.status === 'open' && r.ago < WEEK); };
  var months = [];
  others.filter(function (r) { return !recent(r); }).forEach(function (r) {
    var k = monthOf(r), m = months.filter(function (x) { return x.key === k; })[0];
    if (m) m.rows.push(r); else months.push({ key: k, rows: [r] });
  });
  return { top: pinned.concat(waiting, others.filter(recent)), months: months, all: own,
    waiting: own.filter(function (r) { return waitsFor(w, r, id); }) };
}

/* the title's search: every word of it in the title or the card's name */
function findIn(rows, q) {
  var words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(function (r) { var t = (r.title + ' ' + (r.card || '')).toLowerCase(); return words.every(function (x) { return t.indexOf(x) >= 0; }); });
}
/* the search box is there only when there is more than a glance to look through */
var SEARCH_OVER = 8;

var DemoAgents = { NONE: NONE, SEARCH_OVER: SEARCH_OVER, agentOf: agentOf, isUnder: isUnder, waitsFor: waitsFor, agentRows: agentRows, target: target, switchList: switchList, findIn: findIn };
root.DemoAgents = DemoAgents;
if (typeof module === 'object' && module.exports) module.exports = DemoAgents;
})(typeof window !== 'undefined' ? window : globalThis);
