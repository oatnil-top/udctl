/* udctl homepage demo: the tab strip's arithmetic, as pure functions (card 20659489), after the product's tab overflow
   (card 520dd9e8, mockup #many-tabs). Page tabs and session tabs are one row of the same width: never under MIN, then the
   strip scrolls, and what stands outside is a number at that edge. No DOM; ui.js measures and draws.
   scripts/demo-tests/tabs.test.mjs checks them under node. */
(function (root) {
'use strict';
var MIN = 124, MAX = 180, EDGE = 44; /* EDGE: the width of a number, which lies over the end of the strip */

/* room: px for all the tabs together */
function tabWidth(room, count) { return Math.max(MIN, Math.min(MAX, Math.floor(room / Math.max(1, count)))); }
/* how many stand outside on each side: past the edge, or with their middle under the number there */
function outside(left, view, w, count) {
  var max = count * w - view, l = 0, r = 0;
  for (var i = 0; i < count; i++) {
    var mid = i * w + w / 2;
    if (left > 0 && mid < left + EDGE) l += 1;
    else if (left < max - 1 && mid > left + view - EDGE) r += 1;
  }
  return { left: l, right: r };
}
/* where the strip scrolls to so that tab i stands clear of both numbers; where it is, when it already does */
function reveal(left, view, w, count, i) {
  var max = Math.max(0, count * w - view), a = i * w, b = a + w;
  if (b > left + view - (left < max ? EDGE : 0)) left = b - view + EDGE;
  if (a < left + (left > 0 ? EDGE : 0)) left = a - EDGE;
  return Math.max(0, Math.min(max, left));
}
/* what a tab shows: the name without the kind of work it starts with ("bug: ", "[ios] ", "UI 设计："), which many tabs share */
var KIND = /^(?:\[[^\]]{1,16}\]|[A-Za-z][\w-]*(?:\([^)]{1,12}\))?(?: ?[\u4e00-\u9fff]{1,2})?[:：](?!\/\/))\s*/;
function shortTitle(t) { var m = KIND.exec(t); return m && m[0].length < t.length ? shortTitle(t.slice(m[0].length)) : t; }

var DemoTabs = { MIN: MIN, MAX: MAX, EDGE: EDGE, tabWidth: tabWidth, outside: outside, reveal: reveal, shortTitle: shortTitle };
root.DemoTabs = DemoTabs;
if (typeof module === 'object' && module.exports) module.exports = DemoTabs;
})(typeof window !== 'undefined' ? window : globalThis);
