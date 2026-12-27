// tabs.js of the homepage demo: how wide a tab is, how many stand outside the strip, the name it shows (card 20659489),
// after the product's tab overflow (card 520dd9e8). Run: npm run test:demo
import test from 'node:test';
import assert from 'node:assert/strict';
import { tabs as TB, workspace } from './load.mjs';

test('a tab is as wide as there is room for, from 180 down to 124 and never under', () => {
  assert.equal(TB.tabWidth(900, 5), 180);
  assert.equal(TB.tabWidth(2000, 5), 180);
  assert.equal(TB.tabWidth(800, 6), 133);
  assert.equal(TB.tabWidth(800, 15), 124);
  assert.equal(TB.tabWidth(0, 3), 124);
});

test('left, in view and right always add up; a tab is outside when its middle is past the edge or under the number', () => {
  const view = 620, w = 124, n = 15, max = n * w - view;
  assert.deepEqual(TB.outside(0, 744, w, 6), { left: 0, right: 0 }, 'all fit: no number');
  assert.deepEqual(TB.outside(0, view, w, n), { left: 0, right: 10 }, 'four whole ones and most of the fifth');
  assert.deepEqual(TB.outside(max, view, w, n), { left: 10, right: 0 });
  for (let x = 0; x <= max; x += 7) {
    const o = TB.outside(x, view, w, n);
    assert.ok(o.left >= 0 && o.right >= 0 && o.left + o.right < n, `at ${x}: ${JSON.stringify(o)}`);
    assert.equal(o.left > 0, x > 18, `a number on the left at ${x}`);
  }
});

test('a tab brought into view stands clear of both numbers, and nothing moves when it already does', () => {
  const view = 620, w = 124, n = 15;
  for (let i = 0; i < n; i++) for (const from of [0, 300, n * w - view]) {
    const x = TB.reveal(from, view, w, n, i), o = TB.outside(x, view, w, n);
    assert.ok(i >= o.left && i < n - o.right, `tab ${i} from ${from}`);
    assert.ok(i * w >= x + (x > 0 ? TB.EDGE : 0) && (i + 1) * w <= x + view - (x < n * w - view ? TB.EDGE : 0), `tab ${i} from ${from} partly covered at ${x}`);
    assert.equal(TB.reveal(x, view, w, n, i), x);
  }
});

test('the name without the kind of work it starts with', () => {
  assert.equal(TB.shortTitle('bug: 导出按钮在窄屏上被遮住'), '导出按钮在窄屏上被遮住');
  assert.equal(TB.shortTitle('UI 设计：设置页重排'), '设置页重排');
  assert.equal(TB.shortTitle('[ios] fix(sync): resume'), 'resume');
  assert.equal(TB.shortTitle('bug:'), 'bug:', 'never empty');
  assert.equal(TB.shortTitle('https://udctl.com'), 'https://udctl.com');
  assert.equal(TB.shortTitle('Quote, third version'), 'Quote, third version');
});

for (const lang of ['zh', 'en']) test(`${lang}: a session open from the start has such a name, so its tab shows the rule`, () => {
  const { D } = workspace(lang);
  const names = D.SESSION_TABS.map((k) => D.ROWS.find((r) => r.id === k.split(':')[0]).title);
  assert.ok(names.some((n) => TB.shortTitle(n) !== n), names.join(' | '));
});
