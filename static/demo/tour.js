/* udctl homepage demo: the auto tour (card 4d34dcff, design note 8dc0db37 sections 3, 4, 7, 8).
   Pure, no DOM, like engine.js and sessions.js; ui.js executes it (finds the element, moves the fake pointer,
   dispatches mouseover, calls click()). Three things live here:
     WIDE, NARROW  the two step tables (above / at-or-below 760). A step is a real click a visitor could make:
                   sel = the element, move = pointer glide ms, hold = ms resting on it before click() (null = only
                   point at it, never click), stay = ms after. send/arrive mark the two steps whose distance must
                   beat dev's spawned session onto the board (tour.test.mjs reads engine.js SCRIPTS for that).
     timeline      table -> absolute times of each step within one loop, and the loop's length.
     next          the state machine (state, event, env) -> state. ui.js owns timers; this decides only what state.
   Changing a dwell time: edit the table here, then npm run test:demo. */
(function (root) {
'use strict';

var LEAD_FIRST = 4000, LEAD_NEXT = 3000; /* stillness before the first step: first loop / every later loop */

var WIDE = [
  { sel: '.ov-agent[data-k="a:dev"]', move: 700, hold: null, stay: 2200 },             /* dev's two lines light up */
  { sel: '.ov-block[data-id="drag"]', move: 600, hold: 900, stay: 5200 },               /* into a running session: terminal writes */
  { sel: '.wtab-b[data-id="1"]', move: 700, hold: 300, stay: 2000 },                    /* tab "today": Alfred and three suggestions */
  { sel: '.opt[data-act="suggest"][data-i="1"]', move: 700, hold: 400, stay: 1100, send: true }, /* "import breaks at line 200" */
  /* back on the board before dev's block grows. Not tab 2 as note 8dc0db37 3 had it: opening the block in step 2 made
     tab 2 that conversation (a tab is its path), so the sidebar's overview row is the way back */
  { sel: '.sv-ov', move: 600, hold: 100, stay: 1500, arrive: true },
  { sel: '.ov-block[data-id^="spawn-"]', move: 600, hold: null, stay: 6900 }            /* the new block runs, then ends */
];
/* 390: the same story through the sidebar's session list; dev's new row is already there when the list comes back */
var NARROW = [
  { sel: '[data-act="idleOpen"]', move: 600, hold: 0, stay: 2200 },
  { sel: '.sv-row[data-id="drag"]', move: 600, hold: 0, stay: 5000 },
  { sel: '[data-act="paneClose"]', move: 600, hold: 0, stay: 1800 },
  { sel: '.back', move: 500, hold: 0, stay: 800 },
  { sel: '.vtab[data-v="conv"]', move: 500, hold: 0, stay: 1500 },
  /* at 760 and below a row tapped from the list opens the side chat column (no suggestions there, behaviour of card
     4bc39a0c, kept); its expand key opens the conversation itself. One step more than note 8dc0db37 4 */
  { sel: '.c-row[data-id="a-today"]', move: 600, hold: 0, stay: 1000 },
  { sel: '[data-act="chatExpand"]', move: 500, hold: 0, stay: 1000 },
  { sel: '.opt[data-act="suggest"][data-i="1"]', move: 600, hold: 0, stay: 1100, send: true },
  { sel: '.back', move: 500, hold: 0, stay: 300 },
  { sel: '.vtab[data-v="sess"]', move: 500, hold: 0, stay: 8500, arrive: true }
];

/* per step: start (glide begins), click (null for a point-only step), end; total = the loop's length */
function timeline(table, lead) {
  var t = lead, steps = table.map(function (s) {
    var start = t, click = s.hold == null ? null : start + s.move + s.hold;
    t = start + s.move + (s.hold || 0) + s.stay;
    return { start: start, click: click, end: t };
  });
  return { steps: steps, total: t };
}

/* s: 'idle' (not started) | 'run' | 'pause' | 'stop'. step: index into the table. loop: loops finished.
   once: started by the play button with reduced motion, so one loop and stop.
   env: { embed: inside the homepage iframe, reduced: prefers-reduced-motion at load }.
   Events: start (page loaded), user (a real click/key/drag/menu), hide, show, next (step done), loop (loop done), play (button). */
function initial() { return { s: 'idle', step: 0, loop: 0, once: false }; }
function next(st, ev, env) {
  var o = { s: st.s, step: st.step, loop: st.loop, once: st.once };
  if (ev === 'user') { o.s = 'stop'; return o; }                 /* from anywhere, for good: only the play button leaves it */
  if (ev === 'play') return st.s === 'run' || st.s === 'pause' ? o : { s: 'run', step: 0, loop: 0, once: !!env.reduced };
  if (ev === 'start') return st.s === 'idle' && env.embed && !env.reduced ? { s: 'run', step: 0, loop: 0, once: false } : o;
  if (ev === 'hide' && st.s === 'run') o.s = 'pause';
  else if (ev === 'show' && st.s === 'pause') o.s = 'run';
  else if (ev === 'next' && st.s === 'run') o.step += 1;
  else if (ev === 'loop' && st.s === 'run') { o.step = 0; o.loop += 1; if (st.once) o.s = 'stop'; }
  return o;
}

var DemoTour = { WIDE: WIDE, NARROW: NARROW, LEAD_FIRST: LEAD_FIRST, LEAD_NEXT: LEAD_NEXT, timeline: timeline, initial: initial, next: next };
root.DemoTour = DemoTour;
if (typeof module === 'object' && module.exports) module.exports = DemoTour;
})(typeof window !== 'undefined' ? window : globalThis);
