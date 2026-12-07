/* udctl homepage demo: what happens after a message is sent (design note 4423e209 section 5, card a2f9b03c W2).
   Three things live here, none of them touches the DOM:
     SCRIPTS      the script table: per script its length, how the work shows (terminal, turn log on a server
                  session, or a turn with no session), and what it leaves behind (a card, a spawned conversation,
                  option buttons and where each option leads). The words are not here: each language file holds
                  them under DEMO.S.scripts[name], so this file stays language-neutral.
     pickScript   pure: (lang, ctx, text, used) -> script name, or null when nobody answers (5.3).
     expand       pure: (name, ctx) -> the timed steps of one script; schedule() runs them, cancellable.
   ui.js owns the screen: it applies each step through its own callback and never redraws the main area while
   a script runs (5.5). Classic script (not an ES module) so the demo also runs from file://; the CommonJS
   export lets node --test (scripts/demo-tests/) require it without a browser. */
(function (root) {
'use strict';

/* Keywords, both languages whatever the interface language (5.3). Latin words are matched on word
   boundaries so "this" is not "hi" and "prefix" is not "fix". Order of the checks is in pickScript. */
var KW = {
  remind: /提醒|待办|别忘|\bremind|\bto-?do\b/i,
  note: /记|\bnote\b/i,
  bug: /修|bug|报错|挂了|崩溃|\bfix|\bbroken\b|\bcrash|\berror|\bfail/i,
  money: /花了|报销|买了|\d\s*(元|块)|[$¥￥]\s*\d|\bspent\b|\bpaid\b|\bexpense/i,
  status: /进度|怎么样了|在做什么|在干活|谁在|\bstatus\b|\bprogress\b|\bupdate\b|\bworking\b/i,
  hello: /你好|您好|能做什么|会做什么|\b(hi|hello|hey|help)\b|what can you do/i
};
var MONEY_CAT = [
  ['transport', /打车|机票|地铁|高铁|火车|taxi|uber|flight|train|\bbus\b/i],
  ['subs', /订阅|会员|subscription/i],
  ['dining', /吃|饭|咖啡|餐|外卖|lunch|dinner|breakfast|coffee|food|meal/i]
];
/* what is left in each budget line before this expense; subscriptions are already over, as the sidebar shows (104%) */
var LEFT_BEFORE = { dining: 920, transport: 650, subs: -12, other: 800 };

/* The built-in agents with two scripts each, used in turn (5.3). The quote helper (Leo's agent) follows the same rule. */
var AGENTS = ['dev', 'tester', 'arch', 'rel', 'docs', 'infra', 'blog', 'quote'];
var F_ROTA = ['F1', 'F2', 'F3'];

/* mode: 'term' = a session on a machine, a terminal writes a line every 800 ms (dev, designer);
         'log'  = a session on a server, its turn log grows an item every 1100 ms (tester);
         'turn' = no session row, the turn log in the session pane grows every 1100 ms (Alfred, release, docs, ops,
                  writer, the quote helper, agents the visitor creates).
   ms: when the reply lands, 3500..9000 (5.2). card: the reply creates a card named after the first 20 characters (clip).
   spawn: another agent gets a new conversation of its own and runs `script` there (B: dev).
   go: one script per option button; a script with options leaves the conversation waiting on the visitor.
   rec: index of the option drawn as recommended. Only where an agent asks with a lean of its own (B-dev, arch-1);
   E's three paths and F2's open question recommend nothing (design ruling 656da911 item 5). */
var SCRIPTS = {
  A: { mode: 'turn', ms: 3600, card: true },
  B: { mode: 'turn', ms: 4200, card: true, spawn: { at: 1500, who: 'dev', script: 'B-dev' } },
  C: { mode: 'turn', ms: 4400 },
  D: { mode: 'turn', ms: 3800 },
  E: { mode: 'turn', ms: 3500, go: ['A', 'B', 'C'] },
  F1: { mode: 'turn', ms: 3500 },
  F2: { mode: 'turn', ms: 3600, go: ['F2-dev', 'F2-keep'] },
  F3: { mode: 'turn', ms: 3800, card: true },
  'F2-dev': { mode: 'turn', ms: 3500 },
  'F2-keep': { mode: 'turn', ms: 3500 },
  'B-dev': { mode: 'term', ms: 7500, go: ['B-dev-one', 'B-dev-both'], rec: 0 },
  'B-dev-one': { mode: 'term', ms: 5200 },
  'B-dev-both': { mode: 'term', ms: 6000 },
  'dev-1': { mode: 'term', ms: 6400 },
  'dev-2': { mode: 'term', ms: 5600 },
  'tester-1': { mode: 'log', ms: 5800 },
  'tester-2': { mode: 'log', ms: 4800 },
  'arch-1': { mode: 'term', ms: 5200, go: ['arch-1-a', 'arch-1-b'], rec: 0 },
  'arch-1-a': { mode: 'term', ms: 4200 },
  'arch-1-b': { mode: 'term', ms: 4200 },
  'arch-2': { mode: 'term', ms: 6000 },
  'rel-1': { mode: 'turn', ms: 4000 }, 'rel-2': { mode: 'turn', ms: 4400 },
  'docs-1': { mode: 'turn', ms: 4000 }, 'docs-2': { mode: 'turn', ms: 3800 },
  'infra-1': { mode: 'turn', ms: 4400 }, 'infra-2': { mode: 'turn', ms: 3800 },
  'blog-1': { mode: 'turn', ms: 4400 }, 'blog-2': { mode: 'turn', ms: 3800 },
  'quote-1': { mode: 'turn', ms: 4400 }, 'quote-2': { mode: 'turn', ms: 3800 },
  /* the two conversations that start with options waiting (export, settings): what each option leads to */
  'export-flag': { mode: 'term', ms: 4400 },
  'export-all': { mode: 'term', ms: 4400 },
  'settings-own': { mode: 'term', ms: 4200 },
  'settings-merge': { mode: 'term', ms: 4200 },
  'new-hello': { mode: 'turn', ms: 3500 }
};
var ROW_GO = { export: ['export-flag', 'export-all'], settings: ['settings-own', 'settings-merge'] };
var TERM_ECHO_MS = 600; /* typed straight into a running terminal: "> text" now, the fixed acknowledgement after this */

function last(a) { return a && a.length ? a[a.length - 1] : null; }
function chars(s) { return Array.from(String(s || '').trim()); }
/* A card title, conversation name or quote made from what the visitor typed: at most n characters. Latin text is cut
   between words and marked with an ellipsis; text with CJK in the kept part is cut at n exactly, followed by cjkTail.
   Used by vars() below and by ui.js for the name of a new conversation. */
function clip(s, n, cjkTail) {
  var c = chars(s);
  if (c.length <= n) return c.join('');
  var cut = c.slice(0, n).join('');
  if (/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/.test(cut)) return cut + (cjkTail || '');
  /* the next character is part of the same word: drop the half word, unless it is the only one */
  if (!/\s/.test(c[n])) cut = cut.replace(/\s+\S*$/, '');
  return cut.replace(/[\s,;:.!?-]+$/, '') + '…';
}

/* ctx.kind: 'alfred' | 'agent' (ctx.agent = member id) | 'newAgent' | 'people' (no agent here: nobody answers);
   ctx.choice: the script an option button leads to, which wins over everything else.
   used: script names already run in this conversation, oldest first. */
function pickScript(lang, ctx, text, used) {
  used = used || [];
  if (ctx.choice) return ctx.choice;
  if (ctx.kind === 'people') return null;
  var prev = last(used);
  if (ctx.kind === 'agent') {
    if (AGENTS.indexOf(ctx.agent) < 0) return nextF(used);
    var a = ctx.agent + '-1', b = ctx.agent + '-2';
    return prev === a ? b : a;
  }
  if (ctx.kind === 'newAgent') return used.length ? nextF(used) : 'new-hello';
  var t = String(text || ''), pick;
  if (KW.remind.test(t)) pick = 'A';
  else if (KW.bug.test(t)) pick = 'B';
  else if (KW.money.test(t)) pick = 'D';
  else if (KW.note.test(t)) pick = 'A';
  else if (KW.status.test(t)) pick = 'C';
  else if (KW.hello.test(t) || chars(t).length < 4) pick = 'E';
  /* the script just used is never used twice in a row: a repeat falls through to the catch-all */
  if (!pick || pick === prev) pick = nextF(used);
  return pick;
}
/* the catch-all takes its three scripts in turn; the next one is never the one just used */
function nextF(used) {
  var lastF = null;
  for (var i = used.length - 1; i >= 0; i--) if (F_ROTA.indexOf(used[i]) >= 0) { lastF = used[i]; break; }
  return F_ROTA[(F_ROTA.indexOf(lastF) + 1) % F_ROTA.length];
}

/* the values a script's words may use: {text} {q20} {q40} {name} {amount} {cat} {left} */
function vars(text, ctx) {
  var S = ctx.S, t = String(text || '').trim(), v = { text: t, q20: clip(t, 20), q40: clip(t, 40), name: ctx.name || '' };
  var num = t.match(/\d+(?:\.\d+)?/), amount = num ? parseFloat(num[0]) : 0;
  var sym = /\$/.test(t) ? '$' : /[¥￥元块]/.test(t) ? '¥' : null;
  var cat = 'other';
  for (var i = 0; i < MONEY_CAT.length; i++) if (MONEY_CAT[i][1].test(t)) { cat = MONEY_CAT[i][0]; break; }
  var left = Math.round((LEFT_BEFORE[cat] - amount) * 100) / 100;
  if (S.money) { v.amount = S.money.fmt(amount, sym); v.cat = S.money.cats[cat]; v.left = left >= 0 ? S.money.left(left, sym) : S.money.over(-left, sym); }
  return v;
}
function fill(s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }); }

/* One script as timed steps (ms from the visitor's send). Step types, applied by ui.js:
     pend {who, mode}                   "who is answering" appears, the sidebar row counts it as running
     session.start {who, where, kind}   a session row starts its clock (term: machine, log: server)
     term {who, line} / log {who, item} the process, one line or one turn-log item at a time
     card.create {title, desc}          a card the reply can link to
     spawn {who, script, title, first}  a new conversation with another agent, which then runs `script`
     session.end {who}                  the session row turns into a tick and a total time
     reply {who, text, choices, script} the answer lands whole; "answering" ends; options leave it waiting on you
   ctx: { S: DEMO.S of the interface language, text: what the visitor sent, who: the answering agent, name: its name } */
function expand(name, ctx) {
  var def = SCRIPTS[name], words = ctx.S.scripts[name];
  if (!def || !words) throw new Error('no script ' + name);
  var who = ctx.who, v = vars(ctx.text, ctx), steps = [];
  var add = function (at, step) { step.at = at; steps.push(step); };
  add(0, { type: 'pend', who: who, mode: def.mode });
  if (def.mode !== 'turn') add(600, { type: 'session.start', who: who, kind: def.mode, where: ctx.S.where[def.mode === 'term' ? 'mac' : 'server'] });
  var gap = def.mode === 'term' ? 800 : 1100;
  (words.process || []).forEach(function (p, i) {
    var at = 600 + i * gap;
    if (def.mode === 'term') add(at, { type: 'term', who: who, line: fill(p, v) });
    else add(at, { type: 'log', who: who, item: p.map(function (x) { return fill(x, v); }) });
  });
  if (def.card) add(Math.min(1200, def.ms - 100), { type: 'card.create', title: v.q20, desc: v.text });
  if (def.spawn) add(def.spawn.at, { type: 'spawn', who: def.spawn.who, script: def.spawn.script, title: v.q20, first: fill(words.handoff, v), text: v.text });
  var reply = fill(words.reply, v);
  if (def.mode !== 'term') add(def.ms, { type: 'log', who: who, item: ['text', reply] });
  if (def.mode !== 'turn') add(def.ms, { type: 'session.end', who: who });
  var choices = def.go ? (words.choices || []).map(function (c, i) { return { label: fill(c, v), go: def.go[i], rec: i === def.rec }; }) : null;
  add(def.ms, { type: 'reply', who: who, text: reply, choices: choices, script: name });
  /* stable: steps at the same moment keep the order they were added in */
  return steps.map(function (s, i) { return [s, i]; }).sort(function (a, b) { return (a[0].at - b[0].at) || (a[1] - b[1]); }).map(function (x) { return x[0]; });
}
/* typed straight into a running terminal (5.3): the echo, then one fixed line */
function termEcho(text, S) {
  return [{ at: 0, type: 'term.you', text: String(text) }, { at: TERM_ECHO_MS, type: 'term', line: S.termAck }];
}

/* Runs steps at their times; cancel() drops every step not yet run (the "stop" button, 5.2).
   timers is injectable so tests can run a script without waiting. */
function schedule(steps, apply, timers) {
  var set = (timers && timers.setTimeout) || setTimeout, clear = (timers && timers.clearTimeout) || clearTimeout;
  var ids = [], run = { done: false, cancelled: false };
  var left = steps.length;
  steps.forEach(function (s) {
    ids.push(set(function () { if (run.cancelled) return; left -= 1; if (!left) run.done = true; apply(s); }, s.at));
  });
  run.cancel = function () { run.cancelled = true; ids.forEach(clear); };
  return run;
}

/* the POC's rule for who answers, plus one: a conversation with only you in it is answered by Alfred,
   as the new-conversation screen says ("nobody picked yet: Alfred answers"). send() clears needBy first. */
function responder(row, members, me) {
  if (row.needBy && members[row.needBy].kind === 'agent') return row.needBy;
  var others = row.parts.filter(function (p) { return p !== me; });
  var agent = others.filter(function (p) { return members[p].kind === 'agent'; })[0];
  return agent || (others.length ? null : 'alfred');
}

var DemoEngine = { SCRIPTS: SCRIPTS, ROW_GO: ROW_GO, AGENTS: AGENTS, pickScript: pickScript, expand: expand, termEcho: termEcho, schedule: schedule, responder: responder, vars: vars, clip: clip };
root.DemoEngine = DemoEngine;
if (typeof module === 'object' && module.exports) module.exports = DemoEngine;
})(typeof window !== 'undefined' ? window : globalThis);
