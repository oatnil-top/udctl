#!/usr/bin/env node
// Browser check for the homepage demo (static/demo/, card cdc90dea W1 acceptance 3, 4, 5, 6, 7, 9; screens of card 4bc39a0c).
// Serves the demo directory at /demo/ on a free localhost port, drives it with Playwright's
// Chromium, and fails (exit 1) on any of:
//   - lang=en: a CJK character anywhere a visitor can read it (text, title, aria-label,
//     placeholder, data-tip, the 4.6 notice) on any screen walked, except the name 周岚 (6.2)
//   - lang=zh|en with the clock moved to a later month: a hard-coded December date (4.5)
//   - a request for anything outside /demo/ (8), a console error or page error
//   - a clickable button that does nothing: no data-act, not a submit, not disabled (4.6)
//   - text saying the data is invented or the replies prepared (criterion 9, note 4.9)
//   - 390 wide: not starting on the sidebar's conversations, back button not returning to the list,
//     input font under 16px, a pin shown on a row that is not pinned, sideways overflow, the title's list off the screen (card 20659489)
//   - the agents' green borders not breathing together every 5 s, or breathing with reduced motion (card 20659489)
//   - 360, 390 and 430 wide (card 531b6277): the overview not reached from the first screen, not drawn top to bottom, wider
//     than the screen, a session, thread, agent or line missing, any text under 12px, a line over text, an agent a finger
//     cannot hit, a tap on an agent not lighting its own and dimming the rest (or the page jumping, or the light staying
//     after the second tap), the line's words not fitting the screen
//   - "reset" not returning to the starting screen (the sessions overview in tab 2, card 4d34dcff)
//   - the auto tour (embed=1, card 4d34dcff note 8dc0db37 9): not moving by itself within 12 s at 1440 and 390, moving
//     focus off <body>, going on after a real click, no "replay" after it; with reduced motion moving by itself, no
//     "play", or the play key not giving exactly one loop
// Usage: node scripts/demo-tests/demo-check.mjs [demo-dir]   (default: static/demo; build/demo works too); DEMO_LANG=zh|en runs one language,
//   so the two can run side by side
// Outside static/, so it is never published. Screens it walks are listed in WALK below.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.resolve(process.argv[2] || path.join(root, 'static/demo'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const f = u.pathname.startsWith('/demo/') && path.join(dir, path.basename(u.pathname));
  if (!f || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': (TYPES[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/demo/app.html`;

const failures = [];
const fail = (where, msg) => failures.push(`[${where}] ${msg}`);
const CJK = /[㐀-鿿　-〿＀-￯]/;
// the name, and its first character on her avatar; the corner brackets round a card title, which the product's own
// English copies (common.json workspaceViewer.overview.popCard "Card 「{{title}}」", card 85aef998)
const CJK_ALLOWED = ['周岚', '周', '「', '」'];
const BANNED = /演示数据|全部虚构|预先写好|虚构|made up|fictional|scripted|pre-written/i;

// everything a visitor can read on the current screen
async function readable(page) {
  return page.evaluate(() => {
    const out = [document.title, document.body.innerText];
    document.querySelectorAll('[title],[aria-label],[placeholder],[data-tip]').forEach((el) => {
      ['title', 'aria-label', 'placeholder', 'data-tip'].forEach((a) => { const v = el.getAttribute(a); if (v) out.push(v); });
    });
    return out.join('\n');
  });
}
async function deadButtons(page) {
  return page.evaluate(() => [...document.querySelectorAll('button')].filter((b) =>
    !b.closest('[data-act]') && !b.disabled && !(b.form && b.type === 'submit') && b.offsetParent !== null
  ).map((b) => (b.getAttribute('aria-label') || b.textContent || b.outerHTML.slice(0, 80)).trim()));
}
// expand every match of sel one at a time: a click redraws the list, so handles taken before it go stale
async function openAll(page, sel, wait = 120) {
  for (let i = 0; i < 60; i++) {
    const el = page.locator(sel).first();
    if (!(await el.count())) return;
    await el.click();
    await page.waitForTimeout(wait);
  }
}
// a click that finds nothing, or fails, does not stop the walk (later screens are still read) but is counted: the ok
// line reports how many, and DEMO_CHECK_VERBOSE lists them, so "all screens ok" cannot hide skipped steps (card 4d34dcff)
const missed = [];
async function click(page, sel, opts = {}) {
  const el = page.locator(sel).first();
  if (!(await el.count())) { missed.push(sel); return false; }
  if (await el.click(opts).then(() => false, () => true)) missed.push(sel);
  await page.waitForTimeout(opts.wait ?? 120);
  return true;
}

// the screens of acceptance 2, in order; each step leaves the page on a screen that is then read
const WALK = [
  ['start', (p) => expect(p, () => { const b = document.querySelector('.sf-ov'); return b.scrollWidth <= b.clientWidth + 1 && b.offsetHeight === 28; }, 'the overview key whole while the overview shows')],
  ['sidebar: folders', (p) => click(p, '.vtab[data-v="tree"]')],
  ['sidebar: folders expanded', (p) => openAll(p, '.tr[aria-expanded="false"]')],
  ['sidebar: pages', (p) => click(p, '.vtab[data-v="pages"]')],
  ['sidebar: pages blocks open', (p) => openAll(p, '.sb-t[aria-expanded="false"]')],
  ['sidebar: machines open', (p) => click(p, '.mach-hd')],
  // card 20659489: on another view the conversations tab carries what runs and what waits on you
  ['sidebar: badges on the conversations tab', (p) => expect(p, () => { const t = document.querySelector('.vtab[data-v="conv"]'); return document.querySelectorAll('.vtab').length === 3 && t.querySelector('.vlive').textContent === '4' && t.querySelector('.pill').textContent === '4'; }, 'three tabs, 4 running, 4 waiting (tester stopped at a box counts, card f452a540)')],
  ['sidebar: conversations', async (p) => { await click(p, '.vtab[data-v="conv"]'); await expect(p, () => !document.querySelector('.vlive') && [...document.querySelectorAll('.side .al-b')].map((b) => b.dataset.id).join() === 'alfred,dev,tester,arch,quote,rel,docs,infra,blog,none' && !document.querySelector('.side .th-b, .ags'), 'one row per agent, Alfred first, the ones without an agent last'); }],
  // card 357da259's rule: yellow waits on you, green works, one rule for the list, the overview and the rail; agents square, no dots
  ['borders: sidebar and overview', (p) => expect(p, () => {
    const of = (q, k) => [...document.querySelectorAll(q)].map((e) => [k(e), (e.querySelector('.av').className.match(/waiting|working/) || [''])[0]]).filter((x) => x[1]).join(' ');
    const sq = [...document.querySelectorAll('.av.agent')].every((a) => getComputedStyle(a).borderRadius === '25%'), none = document.querySelector('.al-b[data-id="none"] .av');
    return of('.side .al-b', (e) => e.dataset.id) === 'alfred,working dev,waiting tester,waiting arch,waiting none,waiting' && of('.ov-agent', (e) => e.dataset.k) === 'a:alfred,working a:dev,waiting a:tester,waiting a:arch,waiting'
      && sq && getComputedStyle(none).borderRadius === '50%' && getComputedStyle(none, '::after').borderRadius === '50%' && !document.querySelector('.al-b .c-dot, .al-b .live, .av .dot');
  }, 'the same borders in both, squares, no dots')],
  ['sidebar: sessions row open', async (p) => { await click(p, '.sf-b'); await expect(p, () => document.querySelectorAll('.sf-l .sv-row').length === 7, 'four running and three standby sessions'); }],
  ['sidebar: an agent pinned', async (p) => {
    await click(p, '.al-pin[data-id="blog"]');
    await expect(p, () => [...document.querySelectorAll('.side .al-b')].slice(0, 3).map((b) => b.dataset.id).join() === 'alfred,blog,dev', 'writer right after Alfred');
    await click(p, '.al-pin[data-id="blog"]');
    await expect(p, () => [...document.querySelectorAll('.side .al-b')][1].dataset.id === 'dev', 'unpinned');
  }],
  ['sidebar: only who waits', async (p) => { await click(p, '.needbtn'); await expect(p, () => [...document.querySelectorAll('.side .al-b')].map((b) => b.dataset.id).join() === 'dev,tester,arch,none', 'four rows, each with a yellow border'); await click(p, '.needbtn'); }],
  ['sessions overview', (p) => click(p, '.sv-ov')],
  ['sessions overview: only dev', async (p) => { await click(p, '.ov-agent[data-k="a:dev"]'); await expect(p, () => document.querySelectorAll('.ov-e.wire.show').length === 2, "dev's two lines to its sessions drawn"); }],
  // card 85aef998: a dispatch line's popover, then the zoom control and back to the whole board
  ['sessions overview: dispatch popover', async (p) => {
    await click(p, '[data-act="ovAll"]');
    await p.evaluate(() => document.querySelector('.ov-lhit[data-k="alfred>dev"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await expect(p, () => { const q = document.querySelector('.ov-pop'); return !!q && !!q.querySelector('[data-act="ovThread"]') && !!q.querySelector('[data-act="page"]'); }, 'popover with open thread and open card');
  }],
  ['sessions overview: zoomed in', async (p) => {
    await click(p, '[data-act="ovAll"]');
    const z0 = await p.textContent('.ov-pct');
    await click(p, '[data-act="ovZoom"][data-d="1"]'); await click(p, '[data-act="ovZoom"][data-d="1"]');
    const z1 = await p.textContent('.ov-pct');
    if (parseInt(z1, 10) <= parseInt(z0, 10)) throw new Error(`zoom ${z0} -> ${z1}`);
  }],
  ['sessions overview: back to the whole board', async (p) => {
    await click(p, '.ov-pct');
    await expect(p, () => { const cv = document.querySelector('.ov-canvas').getBoundingClientRect(), b = document.querySelector('.ov-in').getBoundingClientRect(); return b.left >= cv.left && b.right <= cv.right + 0.5 && b.top >= cv.top && b.bottom <= cv.bottom + 0.5; }, 'whole board inside the canvas');
  }],
  // the key asks for the whole screen; granted or not, the board fills the page, and the key gives it back
  ['sessions overview: fullscreen', async (p) => { await click(p, '[data-act="ovFull"]', { wait: 400 }); await expect(p, () => { const r = document.querySelector('.ov-canvas').getBoundingClientRect(); return r.left === 0 && r.top === 0 && r.width === innerWidth && r.height === innerHeight; }, 'the board fills the page'); }],
  ['sessions overview: fullscreen left', async (p) => { await click(p, '[data-act="ovFull"]', { wait: 400 }); await expect(p, () => !document.fullscreenElement && document.querySelector('.ov-canvas').getBoundingClientRect().left > 200, 'the board is back in its place'); }],
  ['rail', async (p) => { await click(p, '[data-act="rail"]'); await expect(p, () => [...document.querySelectorAll('.rscroll .rcell')].map((b) => b.dataset.id).join() === 'alfred,dev,tester,arch,quote,rel,docs,infra,blog,none' && document.querySelectorAll('.rscroll .cell').length === 2 && /dev.*(1|等你回|Waiting).*2/.test(document.querySelector('.rcell[data-id="dev"]').dataset.tip), 'the same ten, in the same order, then the Agent page and the overview'); await expect(p, () => [...document.querySelectorAll('.rcell .av.waiting, .rcell .av.working')].length === 5 && !document.querySelector('.rcell .rlive'), 'five borders, no dots on agents'); }],
  ['rail: an agent', async (p) => { await click(p, '.rcell[data-id="arch"]'); await expect(p, () => document.querySelector('.rcell.here').dataset.id === 'arch' && !!document.querySelector('#main .msgs') && !document.querySelector('.peek'), "designer's conversation, no flyout"); }],
  ['rail folders flyout', (p) => click(p, '.rviews [data-v="tree"]')],
  ['rail pages flyout', (p) => click(p, '.rviews [data-v="pages"]')],
  ['rail conversations flyout', async (p) => { await click(p, 'body', { position: { x: 1400, y: 300 } }); /* an empty spot: the bottom right now holds designer's box, opened by the step before (card e4b6dbec) */ await click(p, '.rviews [data-v="conv"]'); await expect(p, () => document.querySelectorAll('.peek .al-b').length === 10, 'the whole list in the flyout'); }],
  ['rail back to sidebar', async (p) => { await click(p, '[data-act="rail"]'); await click(p, '.vtab[data-v="conv"]'); }],
  ['conversation: export', async (p) => { await click(p, '.al-b[data-id="dev"]'); await expect(p, () => document.querySelector('.al-b[aria-current]').dataset.id === 'dev' && !document.querySelector('.hd-wait'), 'dev is the current row, nothing else of dev waits'); }],
  // card 20659489: the title is the way between one agent's conversations
  ['title: the list', async (p) => { await click(p, '.sw-b'); await expect(p, () => [...document.querySelectorAll('.sw-r')].map((b) => b.dataset.id).join() === 'export,drag,export2' && document.querySelectorAll('.sw-m').length > 2 && document.activeElement.id === 'sw-q' && document.querySelector('.sw').getBoundingClientRect().top >= document.querySelector('#main .hd-sub').getBoundingClientRect().bottom, 'three rows, folded months, the caret in the search box, the header not covered'); }],
  ['title: a month unfolded', async (p) => { await click(p, '.sw-m'); await expect(p, () => document.querySelector('.sw-m').getAttribute('aria-expanded') === 'true' && document.querySelectorAll('.sw-r').length > 3, 'its conversations listed'); }],
  // cards 3224b982 and dd33d0a9: the ended ones behind the bottom row, earlier ones a page at a time
  ['title: the ended ones folded', (p) => expect(p, () => { const m = [...document.querySelectorAll('.sw-l > *')], e = m.at(-1), o = m.at(-2); return e.dataset.k === 'ended' && e.getAttribute('aria-expanded') === 'false' && !/\d/.test(e.textContent) && o.dataset.k === 'older' && !document.querySelector('.sw-r[data-id="dev-old"]'); }, '"Ended" last, without a count yet, "load earlier" above it')],
  ['title: earlier ones', async (p) => {
    const rows = () => p.evaluate(() => document.querySelectorAll('.sw-r').length); let n = await rows(), clicks = 0;
    while (await p.locator('.sw-o').count()) { await p.click('.sw-o'); await expect(p, () => document.querySelector('.sw-o').getAttribute('aria-disabled') === 'true', 'it says it is loading'); await p.waitForTimeout(600); const n1 = await rows(); if (n1 <= n) throw new Error(`nothing new on screen: ${n} -> ${n1}`); n = n1; clicks += 1; if (clicks > 5) break; }
    if (clicks !== 2) throw new Error(`${clicks} clicks to the end, not 2`);
    await expect(p, () => /5/.test(document.querySelector('.sw-m[data-k="ended"]').textContent) && !!document.activeElement.closest('.sw'), 'the end: five ended, the focus still in the list');
  }],
  ['title: read on by scrolling', async (p) => {
    await click(p, '.sw-b'); await click(p, '.sw-b'); await expect(p, () => !!document.querySelector('.sw-o'), 'opened anew: back to the first page');
    // a low window makes the list longer than its box; from then on only the scrollbar is moved, nothing is pressed
    await p.setViewportSize({ width: 1440, height: 420 }); const toEnd = () => p.evaluate(() => { const l = document.querySelector('.sw-l'); l.scrollTop = l.scrollHeight; return l.scrollTop; });
    for (let i = 0; i < 2; i++) { if (!(await toEnd())) throw new Error('the list does not scroll'); await p.waitForTimeout(700); }
    await p.setViewportSize({ width: 1440, height: 900 });
    await expect(p, () => !document.querySelector('.sw-o') && /5/.test(document.querySelector('.sw-m[data-k="ended"]').textContent), 'all pages read without a click');
  }],
  ['title: the ended ones unfolded', async (p) => { await click(p, '.sw-m[data-k="ended"]'); await expect(p, () => { const xs = [...document.querySelectorAll('.sw-l > *')]; return xs.length - 1 - xs.findIndex((x) => x.dataset.k === 'ended') === 5; }, 'five rows under it'); }],
  ['title: an ended one opened', async (p) => { await click(p, '.sw-r[data-id="dev-old"]'); await click(p, '.sw-b'); await expect(p, () => { const c = document.querySelector('.sw-r[aria-current]'); return c.dataset.id === 'dev-old' && c.previousSibling.dataset.k === 'ended' && c.previousSibling.getAttribute('aria-expanded') === 'false'; }, 'folded again, the open one still under it'); await click(p, '.sw-r[data-id="export"]'); await click(p, '.sw-b'); }],
  ['title: an ended one found', async (p) => { await p.fill('#sw-q', 'login'); if (!(await p.locator('.sw-r .ended').count())) await p.fill('#sw-q', '登录'); await expect(p, () => /已结束|Ended/.test(document.querySelector('.sw-r[data-id="dev-old"] .ended').textContent), 'marked as ended'); await p.fill('#sw-q', ''); }],
  ['title: searched', async (p) => { await p.fill('#sw-q', 'csv zz'); await expect(p, () => !!document.querySelector('.sw-l [role="status"]'), 'nothing found'); await p.fill('#sw-q', '2'); await p.fill('#sw-q', ''); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await expect(p, () => document.activeElement.dataset.id === 'drag', 'the down key walks the rows'); }],
  ['title: switched', async (p) => { await p.keyboard.press('Enter'); await p.waitForTimeout(120); await expect(p, () => !document.querySelector('.sw') && /拖拽|dragged/.test(document.querySelector('#main .hd h1').textContent) && document.querySelector('.al-b[aria-current]').dataset.id === 'dev' && !!document.querySelector('.hd-wait'), 'the drag conversation, one more of dev waiting'); }],
  ['title: to the one waiting', async (p) => { await click(p, '.hd-wait'); await expect(p, () => !document.querySelector('.hd-wait') && document.querySelectorAll('#main .opts .opt').length === 2, 'the export question'); await click(p, '.sw-b'); await p.keyboard.press('Escape'); await expect(p, () => !document.querySelector('.sw'), 'Esc closes the list'); }],
  // card e4b6dbec: tester is stopped at a permission box, so its row goes to that session, the terminal open beside the conversation
  ["opened from tester's row", async (p) => { await click(p, '.al-b[data-id="tester"]'); await expect(p, () => document.querySelector('.al-b[aria-current]').dataset.id === 'tester' && document.querySelector('.hd-ag').textContent === 'tester' && /登录页|Login page/.test(document.querySelector('#main .hd h1').textContent) && document.querySelector('.term').dataset.term === 'login-reg:tester' && !!document.querySelector('[data-act="pickYes"]') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName), 'the conversation with its box, the terminal open, the caret taken by nothing'); await click(p, '.al-b[data-id="dev"]'); }],
  ['without an agent', async (p) => { await click(p, '.al-b[data-id="none"]'); await expect(p, () => !document.querySelector('.hd-new, .hbtn[data-act="stream"]') && !!document.querySelector('.sw-b'), 'no new-conversation key, no session key, a list'); await click(p, '.al-b[data-id="dev"]'); }],
  // card 85aef998: "Send to" opened (tester is unsubscribed, so only dev is offered), then dev switched off and on again
  ['send to: opened', async (p) => { await click(p, '.reply .st-sum'); await expect(p, () => [...document.querySelectorAll('.reply .sendto .rcp')].map((b) => b.dataset.p).join() === 'dev', 'only dev offered'); }],
  ['send to: dev off', async (p) => { await click(p, '.reply .rcp[data-p="dev"]'); await expect(p, () => document.querySelector('.reply .rcp[data-p="dev"]').getAttribute('aria-pressed') === 'false', 'dev switched off'); await click(p, '.reply .rcp[data-p="dev"]'); }],
  ['session pane', (p) => click(p, '.hbtn[data-act="stream"]')],
  ['session pane: second tab', (p) => click(p, '.tab[data-act="tab"]:nth-child(2)')],
  ['session pane full', (p) => click(p, '[data-act="paneFull"]')],
  ['card pane', async (p) => { await click(p, '[data-act="paneClose"]'); await click(p, '.cardbtn'); }],
  // card 85aef998: the card head changed in place (product CardHeadRow.tsx): status menu of seven, a tag added and removed
  ['card pane: status menu', async (p) => { await click(p, '.pane [data-act="stMenu"]'); await expect(p, () => document.querySelectorAll('.stmenu [data-act="stSet"]').length === 7, 'seven statuses'); }],
  ['card pane: status changed', async (p) => { await click(p, '.stmenu [data-v="pending"]'); await expect(p, () => !document.querySelector('.stmenu') && /等待中|Pending/.test(document.querySelector('.pane [data-act="stMenu"]').textContent), 'status now pending'); }],
  ['card pane: tag added', async (p) => { await click(p, '.pane [data-act="tagAdd"]'); await p.fill('#tag-input', 'qa'); await p.press('#tag-input', 'Enter'); await expect(p, () => !!document.querySelector('.pane .ctag-x[data-t="qa"]') && !document.getElementById('tag-input'), 'tag qa on the card'); }],
  ['card pane: tag removed', async (p) => { await click(p, '.pane .ctag-x[data-t="qa"]'); await expect(p, () => !document.querySelector('.pane .ctag-x[data-t="qa"]'), 'tag qa gone'); }],
  ['participants popover', (p) => p.hover('.hd .pp').catch(() => {})],
  ['more menu', (p) => click(p, '[data-act="menu"]')],
  ['not-wired notice', (p) => click(p, '.menu [data-act="nyi"]', { wait: 200 })],
  ['conversation with a running session', async (p) => { await click(p, '.sw-b'); await click(p, '.sw-r[data-id="drag"]'); }],
  ['an ended session', async (p) => { await click(p, '.al-b[data-id="dev"]'); await click(p, '.sess button:nth-child(2)'); await expect(p, () => document.getElementById('term').textContent.includes('38 passed'), "tester's terminal"); }],
  ["someone else's agent", async (p) => { await click(p, '.al-b[data-id="quote"]'); await expect(p, () => !document.querySelector('.hbtn[data-act="stream"]') && /Leo/.test(document.querySelector('.al-b[data-id="quote"] .al-o').textContent), 'no session key, "Leo\'s" on the row'); }],
  // Alfred's one chat: from his row, no session, card, stop or end; three keys that say they are not in the demo
  ["Alfred's chat", async (p) => { await click(p, '.al-b[data-id="alfred"]'); await expect(p, () => document.querySelectorAll('#main .dhd [data-act="nyi"]').length === 3 && !document.querySelector('#main .hd [data-act="stop"], #main .hd [data-act="stream"], #main .hd [data-act="resolve"]') && document.querySelectorAll('.sugg .opt').length === 3 && document.querySelectorAll('#main .msg').length === 10, 'ten messages, three suggestions, three keys'); }],
  ["Alfred's chat: not in the demo", (p) => click(p, '#main .dhd [data-act="nyi"]', { wait: 200 })],
  ["Alfred's chat: the day while scrolling", async (p) => { await p.evaluate(() => { document.querySelector('#main .msgs').scrollTop = 0; }); await p.waitForTimeout(120); await expect(p, () => { const q = document.querySelector('.dpill'), m = document.querySelector('#main .msgs'); return m.scrollHeight <= m.clientHeight || (q.classList.contains('on') && !!q.textContent); }, 'the day pill'); }],
  // card 20659489: sessions as tabs, in windows, and what closing one asks
  ['session tab', async (p) => { await click(p, '.stab .wtab-b'); await expect(p, () => document.querySelectorAll('.wtab.stab').length === 3 && document.querySelectorAll('.stab .spin').length === 2 && document.querySelectorAll('.stab-m.idle').length === 1 && document.querySelector('.wtab.on').dataset.k === 'export:dev' && document.querySelector('.sp .term').textContent.includes('412') && !!document.querySelector('.sp-c h2'), 'two rings, one waiting mark; card left, terminal right'); }],
  ['session tab: a line typed into it', async (p) => { await p.fill('.sp .ctl input', 'status?'); await p.press('.sp .ctl input', 'Enter'); await p.waitForTimeout(120); await expect(p, () => document.querySelector('.sp .term').textContent.includes('status?'), 'the line in the terminal'); }],
  ['session tab: menu', async (p) => { await p.click('.stab[data-k="settings:arch"]', { button: 'right' }); await p.waitForTimeout(80); await expect(p, () => document.querySelectorAll('.tmenu button').length === 2 && document.querySelector('.wtab.on').dataset.k === 'export:dev', 'two entries, the tab not opened'); }],
  ['session in a window', async (p) => { await click(p, '.tmenu button'); await expect(p, () => !document.querySelector('.tmenu') && document.querySelectorAll('.wtab.stab').length === 2 && document.querySelector('.swin').dataset.k === 'settings:arch' && /放回标签页|Back to a tab/.test(document.querySelector('.swin .sp-place').textContent), 'a small window, two tabs left'); }],
  ['session in a window: moved', async (p) => { const a = await p.locator('.swin').boundingBox(); await p.mouse.move(a.x + 300, a.y + 12); await p.mouse.down(); await p.mouse.move(a.x + 240, a.y + 72, { steps: 4 }); await p.mouse.up(); const b = await p.locator('.swin').boundingBox(); if (Math.round(a.x - b.x) !== 60 || Math.round(b.y - a.y) !== 60) throw new Error(`moved ${a.x - b.x}, ${b.y - a.y}`); }],
  ['session back in a tab', async (p) => { await click(p, '.swin .sp-place'); await expect(p, () => !document.querySelector('.swin') && document.querySelector('.wtab.on').dataset.k === 'settings:arch', 'its tab again, in front'); }],
  ['closing a session asks', async (p) => { await p.click('.stab[data-k="empty:arch"]', { button: 'middle' }); await expect(p, () => !!document.querySelector('.ask [data-act="askEnd"]'), 'the question'); await click(p, '[data-act="askNo"]'); await expect(p, () => !document.querySelector('.ask') && document.querySelectorAll('.wtab.stab').length === 3, 'kept'); }],
  ['a session ended', async (p) => { const n = () => p.evaluate(() => parseInt(document.querySelector('.sf-b .t').textContent, 10)); const n0 = await n(); await p.hover('.stab[data-k="empty:arch"]'); await click(p, '.stab[data-k="empty:arch"] .wtab-x'); await click(p, '[data-act="askEnd"]'); await expect(p, () => document.querySelectorAll('.wtab.stab').length === 2, 'its tab gone'); if ((await n()) !== n0 - 1) throw new Error(`running ${n0} -> ${await n()}`); }],
  // card 520dd9e8: more tabs than fit. Cmd/Ctrl+click opens each card and page of the sidebar in a tab of its own
  ['many tabs', async (p) => {
    await click(p, '.vtab[data-v="tree"]'); await openAll(p, '.tr[aria-expanded="false"]');
    const cards = p.locator('.tr[data-act="page"]'); for (let i = 0; i < await cards.count(); i++) await cards.nth(i).click({ modifiers: ['ControlOrMeta'] });
    await click(p, '.vtab[data-v="pages"]'); const pages = p.locator('.pages .nv'); for (let i = 0; i < await pages.count(); i++) await pages.nth(i).click({ modifiers: ['ControlOrMeta'] });
    await expect(p, () => { const t = [...document.querySelectorAll('.wtab')], n = (k) => { const e = document.querySelector('.tk.' + k); return e.hidden ? 0 : parseInt(e.textContent, 10); }, s = document.querySelector('.tabs-s').getBoundingClientRect(), on = document.querySelector('.wtab.on').getBoundingClientRect();
      return t.length > 12 && t.every((x) => x.offsetWidth === 124) && n('l') + n('r') > 0 && n('l') + n('r') < t.length && on.left >= s.left - 1 && on.right <= s.right + 1 && !!document.querySelector('.tabs-new').offsetWidth; }, 'all 124 wide, a number, the open one in view, the plus still there');
    await expect(p, () => { const b = document.querySelector('.stab[data-k="settings:arch"] .wtab-b'); return /[:：]/.test(b.title) && !/[:：]/.test(b.textContent); }, 'the short name on the tab, the whole one on hover');
  }],
  ['many tabs: the wheel', async (p) => {
    await p.evaluate(() => { document.querySelector('.tabs-s').scrollLeft = 0; }); await p.waitForTimeout(80);
    await expect(p, () => document.querySelector('.tk.l').hidden && !!document.querySelector('.tk.r i'), 'at the left end: no number there, the amber dot on the right');
    const b = await p.locator('.tabs-w').boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + 18); await p.mouse.wheel(0, 300); await p.waitForTimeout(120);
    await expect(p, () => document.querySelector('.tabs-s').scrollLeft === 300 && !document.querySelector('.tk.l').hidden, 'scrolled 300 sideways');
  }],
  ['many tabs: the list', async (p) => {
    await p.evaluate(() => { document.querySelector('.tabs-s').scrollLeft = 0; }); await p.waitForTimeout(80); await click(p, '.tk.r');
    await expect(p, () => document.querySelectorAll('.tl-r').length === parseInt(document.querySelector('.tk.r').textContent, 10) && /[:：]/.test(document.querySelector('.tl-b[data-k="settings:arch"]').textContent) && document.querySelector('.tl').getBoundingClientRect().right <= innerWidth, 'one row for each, whole names');
    const n = await p.locator('.tl-r').count(); await click(p, '.tl-x[data-act="wclose"]'); await expect(p, () => !!document.querySelector('.tl'), 'still open after closing one'); if (await p.locator('.tl-r').count() !== n - 1) throw new Error('not one row fewer');
    await click(p, '.tl-x[data-act="sclose"]'); await expect(p, () => !!document.querySelector('.ask') && !!document.querySelector('.tl'), 'a session asks first'); await click(p, '[data-act="askNo"]');
  }],
  ['many tabs: by keyboard', async (p) => {
    await p.keyboard.press('Escape'); await expect(p, () => !document.querySelector('.tl') && document.activeElement.classList.contains('tk'), 'Esc back to the number'); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowDown');
    await expect(p, () => document.activeElement === document.querySelectorAll('.tl-b')[1], 'the second row'); const n = await p.locator('.wtab').count(); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Delete'); await p.waitForTimeout(80);
    if (await p.locator('.wtab').count() !== n - 1) throw new Error('Delete closed nothing');
    await p.focus('.wtab.on .wtab-b'); for (let i = 0; i < 20; i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(80);
    await expect(p, () => document.activeElement.parentElement === document.querySelector('.tabs-s').lastChild && document.querySelector('.tk.r').hidden, 'the right key walks to the last tab');
  }],
  ['many tabs: picked from the list', async (p) => { await click(p, '.tk.l'); const id = await p.getAttribute('.tl-b[data-act="wtab"] >> nth=2', 'data-id'); await click(p, '.tl-b[data-act="wtab"] >> nth=2'); await expect(p, () => !document.querySelector('.tl'), 'the list gone'); const on = await p.getAttribute('.wtab.on .wtab-b', 'data-id'); if (on !== id) throw new Error(`tab ${on}, not ${id}`); }],
  ['many tabs: closing on the left moves nothing', async (p) => {
    await p.evaluate(() => { document.querySelector('.tabs-s').scrollLeft = 250; }); await p.waitForTimeout(80); const at = () => p.evaluate(() => document.querySelector('.stab').getBoundingClientRect().left), x = await at();
    await click(p, '.tk.l'); await click(p, '.tl-x[data-act="wclose"] >> nth=1'); if (Math.abs((await at()) - x) > 1) throw new Error(`moved ${x} -> ${await at()}`); await p.keyboard.press('Escape');
    for (let i = 0; i < 20 && await p.locator('.wtab:not(.stab)').count() > 2; i++) { const t = p.locator('.wtab:not(.stab) .wtab-b').nth(1); await t.hover(); await p.locator('.wtab:not(.stab) .wtab-x').nth(1).click(); }
    await click(p, '.vtab[data-v="conv"]'); await expect(p, () => document.querySelectorAll('.wtab').length === 4 && document.querySelector('.tk.l').hidden && document.querySelector('.tk.r').hidden && document.querySelector('.wtab').offsetWidth === 180, 'four tabs, wide again, no numbers');
  }],
  ['back to a page tab', async (p) => { await click(p, '.wtab-b[data-id="1"]'); await expect(p, () => !document.querySelector('.sp') && !!document.querySelector('#main .dchat') && document.querySelector('.wtab.on .wtab-b').dataset.id === '1', "Alfred's chat"); }],
  // one line to Alfred from anywhere, into his one chat
  ['ask Alfred', async (p) => { await click(p, '.al-b[data-id="dev"]'); await click(p, '.brand [data-act="quick"]', { wait: 200 }); await expect(p, () => document.querySelectorAll('.aq-m .aq-i').length >= 1 && document.activeElement.id === 'aq-input', "today's messages, the caret in the box"); }],
  ['ask Alfred: sent', async (p) => { await p.fill('#aq-input', 'hello'); await p.press('#aq-input', 'Enter'); await p.waitForTimeout(150); await expect(p, () => /hello/.test(document.querySelector('.aq-m').textContent) && document.getElementById('aq-input').value === '' && !document.querySelector('#main .dchat'), 'the message in the window, the page behind it unchanged'); }],
  ['ask Alfred: the full conversation', async (p) => { await click(p, '[data-act="quickFull"]'); await expect(p, () => !document.querySelector('.aq') && [...document.querySelectorAll('#main .dchat .msg.mine')].at(-1).textContent.includes('hello'), 'the same message in his chat'); }],
  ['new conversation', (p) => click(p, '[data-act="wnew"]')],
  ['new conversation: quick note', (p) => click(p, '[data-act="ntMode"][data-m="note"]')],
  ['new agent', (p) => click(p, '[data-act="addAgent"]')],
  ['all conversations', async (p) => { await click(p, '[data-act="addAgentClose"]'); await click(p, '.side [data-act="all"]'); await click(p, '[data-act="pf"][data-f="need"]'); }],
  ['all conversations: all', (p) => click(p, '[data-act="pf"][data-f="all"]')],
  ['search', (p) => click(p, '.brand [data-k="search"]')],
  ['quick note', async (p) => { await click(p, 'body', { position: { x: 1400, y: 880 } }); await click(p, '.brand [data-act="note"]'); }],
  ['empty page', async (p) => { await click(p, '[data-act="noteClose"]'); await click(p, '.vtab[data-v="pages"]'); await click(p, '.nv[data-act="page"] >> nth=2'); }],
  ['card page', async (p) => { await click(p, '.vtab[data-v="tree"]'); await click(p, '.tr[data-act="page"]'); }],
  ['agents page', async (p) => { await click(p, '.vtab[data-v="pages"]'); await click(p, '.pages .nv >> nth=5'); }],
  // card 85aef998: a ninth agent folds the new-conversation tiles (product AgentTiles.tsx): 7 shown, the new one picked among them
  ['new conversation: nine agents folded', async (p) => {
    await click(p, '[data-act="addAgent"]'); await p.fill('#na-name', 'qa-agent'); await p.press('#na-name', 'Enter');
    await expect(p, () => document.querySelectorAll('.nt-tile[data-to]').length === 7 && /9/.test(document.querySelector('[data-act="ntMore"]').textContent) && document.querySelector('.nt-tile[aria-checked="true"]').textContent.includes('qa-agent'), '7 tiles, show all 9, qa-agent picked');
  }],
  // written to Alfred from a new tab, a message goes into his one chat and the unused tab is gone
  ['new conversation: to Alfred', async (p) => {
    await click(p, '.nt-tile[data-to="alfred"]'); await p.fill('#compose-input', 'hello'); await p.press('#compose-input', 'Enter'); await p.waitForTimeout(150);
    await expect(p, () => !!document.querySelector('#main .dchat') && [...document.querySelectorAll('#main .msg.mine')].at(-1).textContent.includes('hello') && ![...document.querySelectorAll('.wtab .t')].some((t) => /新对话|New conversation/.test(t.textContent)), "in Alfred's chat, no new-conversation tab left");
    await click(p, '[data-act="wnew"]');
  }],
  ['new conversation: all nine', async (p) => { await click(p, '[data-act="ntMore"]'); await expect(p, () => document.querySelectorAll('.nt-tile[data-to]').length === 9, 'nine tiles'); }],
];
// a step's own assertion: fails the step (and so the check) when the page does not show what it should
async function expect(page, fn, what) {
  if (!(await page.evaluate(fn))) throw new Error(`expected: ${what}`);
}

async function walk(browser, lang, { clockAt } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  ctx.setDefaultTimeout(4000);
  const page = await ctx.newPage();
  if (clockAt) await page.clock.setFixedTime(clockAt);
  page.on('request', (r) => { const u = new URL(r.url()); if (!u.pathname.startsWith('/demo/') || u.host !== new URL(base).host) fail(lang, `request outside /demo/: ${r.url()}`); });
  page.on('console', (m) => { if (m.type() === 'error') fail(lang, `console error: ${m.text()}`); });
  page.on('pageerror', (e) => fail(lang, `page error: ${e.message}`));
  await page.goto(`${base}?lang=${lang}&theme=dark`);
  await page.waitForSelector('#app > *', { state: 'attached' });
  const seenDead = new Set();
  page.on('crash', () => fail(lang, 'page crashed'));
  for (const [name, step] of WALK) {
    if (page.isClosed()) { fail(`${lang} ${name}`, 'page closed before this screen'); break; }
    if (process.env.DEMO_CHECK_VERBOSE) console.log(lang, name);
    try { await step(page); } catch (e) { fail(`${lang} ${name}`, `could not reach this screen: ${e.message.split('\n')[0]}`); continue; }
    await page.waitForTimeout(80);
    const text = await readable(page);
    if (lang === 'en') {
      let t = text; CJK_ALLOWED.forEach((w) => { t = t.split(w).join(''); });
      const hits = t.split('\n').filter((l) => CJK.test(l));
      if (hits.length) fail(`en ${name}`, `CJK text: ${[...new Set(hits)].slice(0, 5).join(' | ')}`);
    }
    if (clockAt && /12月|\bDec\b|December/.test(text)) fail(`${lang} ${name} @${clockAt.toISOString().slice(0, 10)}`, 'a December date while the clock is in another month');
    if (BANNED.test(text)) fail(`${lang} ${name}`, `banned wording: ${text.match(BANNED)[0]}`);
    for (const d of await deadButtons(page)) if (!seenDead.has(d)) { seenDead.add(d); fail(`${lang} ${name}`, `button with no action: ${d}`); }
  }
  if (page.isClosed()) { await ctx.close(); return; }
  // reset returns to the starting screen: the sessions overview, in tab 2, the sidebar on conversations, its sessions row folded
  await click(page, '[data-act="reset"]');
  const atStart = await page.evaluate(() => !!document.querySelector('#main .ov-in') && !!document.querySelector('.wtab-b[data-id="2"][aria-selected="true"]') && !!document.querySelector('.vtab[data-v="conv"][aria-selected="true"]') && !document.querySelector('.sf-l'));
  if (!atStart) fail(lang, 'reset did not return to the starting screen');
  await ctx.close();
}

async function narrow(browser, lang) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(`${lang} 390`, `page error: ${e.message}`));
  await page.goto(`${base}?lang=${lang}&theme=dark&embed=1`);
  await page.waitForSelector('#app > *', { state: 'attached' });
  // starts on the sidebar's conversations (card 20659489); the overview is one tap away, see phoneBoard below
  const s0 = await page.evaluate(() => ({
    list: getComputedStyle(document.querySelector('.side')).display !== 'none' && getComputedStyle(document.querySelector('.main')).display === 'none' && !!document.querySelector('.vtab[data-v="conv"][aria-selected="true"]') && !!document.querySelector('.al-r'),
    tabs: !!document.querySelector('.wtab'),
    focused: document.activeElement && document.activeElement.tagName,
  }));
  if (!s0.list) fail(`${lang} 390`, 'does not start on the conversation list');
  if (s0.tabs) fail(`${lang} 390`, 'window tabs shown below 760');
  if (s0.focused === 'INPUT' || s0.focused === 'TEXTAREA') fail(`${lang} 390`, 'embed=1 focused an input on load');
  // into Alfred's chat the way a visitor gets there: his row, which takes the whole width.
  // The first tap is a real one, so the auto tour (embed=1) stops here and cannot move the page under this check.
  await page.tap('.al-b[data-id="alfred"]');
  await page.waitForTimeout(150);
  const s = await page.evaluate(() => ({
    reply: !!document.getElementById('reply-input') && getComputedStyle(document.querySelector('.main')).display !== 'none',
    back: getComputedStyle(document.querySelector('.back')).display !== 'none',
    font: parseFloat(getComputedStyle(document.getElementById('reply-input')).fontSize),
  }));
  if (!s.reply) fail(`${lang} 390`, 'a conversation did not open from the list');
  if (!s.back) fail(`${lang} 390`, 'no back button');
  if (s.font < 16) fail(`${lang} 390`, `reply input font ${s.font}px, needs 16`);
  await page.tap('.back');
  await page.waitForTimeout(150);
  const list = await page.evaluate(() => getComputedStyle(document.querySelector('.side')).display !== 'none' && getComputedStyle(document.querySelector('.main')).display === 'none');
  if (!list) fail(`${lang} 390`, 'back did not return to the list');
  // no hover on a touch screen: only a pinned row shows its pin; nothing sticks out sideways, sessions row open or not
  await page.tap('.sf-b');
  const vis = await page.evaluate(() => ({
    pins: [...document.querySelectorAll('.side .al-pin')].filter((b) => getComputedStyle(b).display !== 'none' && b.getAttribute('aria-pressed') !== 'true').length,
    sessions: document.querySelectorAll('.sf-l .sv-row').length,
    wide: document.documentElement.scrollWidth - innerWidth,
  }));
  if (vis.pins) fail(`${lang} 390`, `${vis.pins} unpinned rows show a pin`);
  if (vis.sessions !== 7) fail(`${lang} 390`, `the sessions row lists ${vis.sessions}, not 7`);
  if (vis.wide > 0) fail(`${lang} 390`, `${vis.wide} px wider than the screen`);
  // card 20659489: the title's list fits the phone, opening it does not raise the keyboard
  await page.tap('.al-b[data-id="dev"]'); await page.tap('.sw-b');
  await page.waitForTimeout(150);
  const sw = await page.evaluate(() => { const r = document.querySelector('.sw').getBoundingClientRect(); return { in: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, focus: document.activeElement.id, end: getComputedStyle(document.querySelector('.hd-end')).display }; });
  if (!sw.in) fail(`${lang} 390`, "the title's list does not fit the screen");
  if (sw.focus === 'sw-q') fail(`${lang} 390`, 'opening the title raised the keyboard');
  if (sw.end !== 'none') fail(`${lang} 390`, 'the end key still in the narrow header');
  if (await page.evaluate(() => document.querySelector('.sw-l').lastChild.dataset.k !== 'ended')) fail(`${lang} 390`, 'the ended ones are not the last row');
  await page.tap('.sw-o'); await page.waitForTimeout(600); await page.tap('.sw-m[data-k="ended"]');
  if (await page.evaluate(() => { const l = document.querySelector('.sw-l'), r = document.querySelector('.sw').getBoundingClientRect(); return document.querySelectorAll('.sw-r').length < 7 || l.scrollWidth > l.clientWidth || r.bottom > innerHeight; })) fail(`${lang} 390`, 'the unfolded list does not fit');
  await page.tap('.sw-r >> nth=1');
  // a page tapped in the sidebar shows, and back returns to the list
  await page.tap('.back'); await page.tap('.al-all');
  await page.waitForTimeout(150);
  if (!(await page.evaluate(() => getComputedStyle(document.querySelector('.main')).display !== 'none'))) fail(`${lang} 390`, 'the Agent page did not open from the list');
  await page.tap('.back');
  if (await page.evaluate(() => getComputedStyle(document.querySelector('.side')).display === 'none')) fail(`${lang} 390`, 'back from the Agent page did not return to the list');
  await ctx.close();
}

// The overview on a phone (card 531b6277): reached from the first screen, everything there top to bottom, readable,
// tappable. h is short on purpose (the homepage's frame is at most 600 tall), so the board is longer than the screen.
/* the wide board under a finger (a tablet on its side, a laptop with a touch screen) is as it was before card 531b6277:
   a tap on a machine's empty part lights that machine, and the mouse lights again straight after a touch */
async function wideTouch(browser, lang) {
  const where = `${lang} wide board, touch`;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
  await page.goto(`${base}?lang=${lang}`);
  await page.waitForSelector('#app > *', { state: 'attached' });
  await page.tap('.sv-ov');
  await page.waitForSelector('#main .ov-canvas:not(.tall) .ov-frame');
  const at = await page.evaluate(() => {
    const f = document.querySelector('#main .ov-frame'), r = f.getBoundingClientRect();
    for (let y = r.bottom - 3; y > r.top; y -= 2) for (let x = r.left + 3; x < r.right; x += 6) if (document.elementFromPoint(x, y) === f) return { x, y };
    return null;
  });
  if (!at) { fail(where, 'no empty part of the first machine to tap'); return ctx.close(); }
  // read at the tap's own click: the browser's mouse, parked elsewhere, may send a mouseover of its own right after
  const before = await page.evaluate(() => {
    const faded = () => document.querySelectorAll('#main .ov-in [data-ov].dim').length;
    document.addEventListener('click', () => { window.__tapFaded = faded(); }, true);
    return faded();
  });
  if (before) fail(where, 'something is faded before any tap');
  await page.touchscreen.tap(at.x, at.y);
  await page.waitForTimeout(250);
  const tapFaded = await page.evaluate(() => window.__tapFaded);
  if (!tapFaded) fail(where, `a finger on a machine's empty part lit nothing (${tapFaded} faded at the tap)`);
  await page.mouse.move(2, 2);
  await page.hover('.ov-agent[data-k="a:tester"]');
  await page.waitForTimeout(250);
  const lit = await page.evaluate(() => [...document.querySelectorAll('#main .ov-agent')].filter((a) => !a.classList.contains('dim')).map((a) => a.dataset.k).sort().join());
  if (lit !== 'a:dev,a:tester') fail(where, `the mouse on tester after a touch: lit ${lit}`);
  await ctx.close();
}

async function phoneBoard(browser, lang, w, theme) {
  const where = `${lang} board ${w} ${theme}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: 600 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
  await page.goto(`${base}?lang=${lang}&theme=${theme}`);
  await page.waitForSelector('#app > *', { state: 'attached' });
  await page.tap('.sv-ov');
  await page.waitForTimeout(200);
  // what is on the board, read the same way before and after a tap
  const read = () => page.evaluate(() => {
    const pg = document.querySelector('#main .ov-page.tall'), box = pg && pg.querySelector('.ov-in');
    if (!box) return null;
    const shown = (e) => getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0;
    const all = (q) => [...box.querySelectorAll(q)].filter(shown);
    // the part of a box that shows: cut by every ancestor that hides what sticks out (a long name ends in an ellipsis)
    const seen = (b, el) => {
      const r = { l: b.left, r: b.right, top: b.top, b: b.bottom };
      for (let p = el; p && p.id !== 'main'; p = p.parentElement) {
        if (getComputedStyle(p).overflowX === 'visible') continue;
        const c = p.getBoundingClientRect(); r.l = Math.max(r.l, c.left); r.r = Math.min(r.r, c.right); r.top = Math.max(r.top, c.top); r.b = Math.min(r.b, c.bottom);
      }
      return r.r > r.l && r.b > r.top ? r : null;
    };
    // every piece of text, by the box of its own characters
    const texts = [];
    const tw = document.createTreeWalker(pg.closest('#main'), NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.nodeValue.trim() || !shown(n.parentElement) || n.parentElement.closest('svg')) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const cs = getComputedStyle(n.parentElement);
      for (const b of r.getClientRects()) { const v = seen(b, n.parentElement); if (v) texts.push({ t: n.nodeValue.trim().slice(0, 24), font: parseFloat(cs.fontSize), ...v }); }
    }
    // every drawn line, as points 3px apart
    const over = [];
    for (const path of all('.ov-e, .ov-ln')) {
      const m = path.getScreenCTM(), len = path.getTotalLength();
      for (let d = 0; d <= len; d += 3) {
        const q = path.getPointAtLength(d), x = q.x * m.a + m.e, y = q.y * m.d + m.f;
        const hit = texts.find((t) => x > t.l + 0.5 && x < t.r - 0.5 && y > t.top + 1 && y < t.b - 1);
        if (hit) { over.push(`${path.getAttribute('data-s') || 'dispatch line'} over "${hit.t}"`); break; }
      }
    }
    const agents = all('.ov-agent').map((a) => { const r = a.getBoundingClientRect(); return { k: a.dataset.k, w: r.width, h: r.height, dim: a.classList.contains('dim') }; });
    const tops = (q) => all(q).map((e) => Math.round(e.getBoundingClientRect().top + pg.scrollTop));
    return {
      wide: Math.max(document.documentElement.scrollWidth - innerWidth, Math.round(Math.max(...[...box.querySelectorAll('*')].filter((e) => shown(e) && !e.closest('svg')).map((e) => (seen(e.getBoundingClientRect(), e.parentElement) || { r: 0 }).r)) - innerWidth)),
      scrolls: getComputedStyle(pg).overflowY === 'auto' && pg.scrollHeight > pg.clientHeight, top: pg.scrollTop, zoom: !!document.querySelector('.ov-zoom'),
      back: getComputedStyle(document.querySelector('#main .band .back')).display !== 'none',
      agents, blocks: all('.ov-block').length, threads: all('.ov-th').length, frames: all('.ov-frame').length, cards: all('.ov-card').length,
      lines: all('.ov-e[data-e="c"]').length, dispatch: all('.ov-ln').length, wires: all('.ov-e.wire.show').length,
      dimBlocks: all('.ov-block.dim').length, dimAny: box.querySelectorAll('.dim').length, only: !!document.querySelector('.ov-only'),
      small: texts.filter((t) => t.font < 12).map((t) => `${t.t} ${t.font}px`), over,
      order: [Math.max(...tops('.ov-agent')), Math.min(...tops('.ov-frame')), Math.min(...tops('.ov-cgrp'))],
    };
  });
  const b0 = await read();
  if (!b0) { fail(where, 'the overview key on the first screen did not open the board'); await ctx.close(); return; }
  if (b0.wide > 0) fail(where, `${b0.wide} px wider than the screen`);
  if (!b0.scrolls || b0.zoom) fail(where, `the board should scroll down and have no zoom keys: scrolls ${b0.scrolls}, zoom ${b0.zoom}`);
  if (!b0.back) fail(where, 'no back key on the board');
  const count = [b0.agents.length, b0.frames, b0.blocks, b0.cards, b0.threads, b0.lines, b0.dispatch].join();
  if (count !== '5,4,7,7,7,7,2') fail(where, `agents, machines, sessions, cards, threads, session lines, dispatch lines: ${count}, not 5,4,7,7,7,7,2`);
  if (!(b0.order[0] < b0.order[1] && b0.order[1] < b0.order[2])) fail(where, `not top to bottom (agents end, machines start, cards start): ${b0.order}`);
  if (b0.small.length) fail(where, `text under 12px: ${b0.small.slice(0, 6).join(' | ')}`);
  if (b0.over.length) fail(where, `a line over text: ${b0.over.join(' | ')}`);
  for (const a of b0.agents) if (a.w < 34 || a.h < 44) fail(where, `${a.k} is ${a.w} x ${a.h}, too small for a finger`);
  if (b0.wires || b0.dimAny) fail(where, 'something lit before any tap');
  // a tap on dev: its two sessions, their cards, Alfred and tester stay; the rest fades; its two lines are drawn; the page stays put
  await page.tap('.ov-agent[data-k="a:dev"]');
  await page.waitForTimeout(250);
  const b1 = await read();
  const lit = b1.agents.filter((a) => !a.dim).map((a) => a.k).sort().join();
  if (lit !== 'a:alfred,a:dev,a:tester' || b1.dimBlocks !== 5 || b1.wires !== 2 || !b1.only) fail(where, `dev tapped: lit ${lit}, ${b1.dimBlocks} sessions faded, ${b1.wires} lines from it, chip ${b1.only}`);
  if (b1.over.length) fail(where, `dev lit, a line over text that is not faded: ${b1.over.join(' | ')}`);
  if (b1.top !== b0.top) fail(where, 'the page moved when dev was tapped');
  await page.tap('.ov-agent[data-k="a:dev"]');
  await page.waitForTimeout(250);
  const b2 = await read();
  if (b2.wires || b2.dimAny || b2.only) fail(where, `second tap on dev: still lit (${b2.wires} lines, ${b2.dimAny} faded)`);
  // scrolled down, a tap on a machine's name keeps the place; then the chip on top takes it off
  await page.evaluate(() => { const pg = document.querySelector('.ov-page.tall'); pg.scrollTop = pg.scrollHeight; });
  const down = (await read()).top;
  await page.tap('.ov-fh[data-act="ovOnly"] >> nth=1');
  await page.waitForTimeout(250);
  const b3 = await read();
  if (b3.top !== down || !b3.only || !b3.dimBlocks) fail(where, `machine tapped while scrolled: top ${down} -> ${b3.top}, chip ${b3.only}, ${b3.dimBlocks} faded`);
  await page.tap('.ov-only');
  await page.evaluate(() => { document.querySelector('.ov-page.tall').scrollTop = 0; });
  // the dispatch line: its words open inside the screen
  await page.evaluate(() => document.querySelector('.ov-lhit[data-k="alfred>dev"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await page.waitForTimeout(200);
  const pop = await page.evaluate(() => { const q = document.querySelector('.ov-pop'); if (!q) return null; const r = q.getBoundingClientRect(); return { in: r.left >= 0 && r.right <= innerWidth, keys: q.querySelectorAll('button').length }; });
  if (!pop || !pop.in || pop.keys !== 2) fail(where, `the dispatch line's words: ${JSON.stringify(pop)}`);
  // the words that opened are read too: nothing under 12px in them either
  const popSmall = (await read()).small;
  if (popSmall.length) fail(where, `the dispatch line's words, text under 12px: ${popSmall.slice(0, 6).join(' | ')}`);
  // into a session from its block, and the back key leaves it
  await page.tap('.ov-block[data-id="export"]');
  await page.waitForTimeout(250);
  if (!(await page.evaluate(() => !!document.querySelector('#main .pane, #main .msgs') && !document.querySelector('#main .ov-page')))) fail(where, 'a tap on a session did not open it');
  await ctx.close();
}

// the auto tour inside the homepage iframe (embed=1). screen() is a coarse signature of what shows, without clocks.
const screen = (page) => page.evaluate(() => {
  const vis = (q) => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== 'none'; };
  return [(document.querySelector('.wtab.on .t') || {}).textContent, vis('.main') && vis('.side') ? 'both' : vis('.main') ? 'main' : 'side',
    (document.querySelector('.vtab-w.on .vl') || {}).textContent, !!document.querySelector('.ov-in'), !!document.querySelector('.pane'), !!document.querySelector('.sf-l'),
    !!document.querySelector('.sp'), (document.querySelector('#main .hd .t, #main h1') || {}).textContent].join('|');
});
const tourKey = (page) => page.evaluate(() => { const b = document.querySelector('[data-act="tourPlay"]'); return b ? b.textContent : null; });
async function tour(browser, lang, w, h) {
  const where = `${lang} tour ${w}`, mobile = w <= 760;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(mobile ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
  await page.goto(`${base}?lang=${lang}&theme=dark&embed=1`);
  await page.waitForSelector('#app > *', { state: 'attached' });
  const start = await screen(page);
  await page.waitForTimeout(12000);
  const moved = await screen(page);
  const st = await page.evaluate(() => ({ cur: !!document.getElementById('tour-cur'), active: document.activeElement && document.activeElement.tagName }));
  if (moved === start) fail(where, `still on the starting screen after 12 s: ${start}`);
  if (!st.cur) fail(where, 'no tour pointer while it runs');
  if (st.active !== 'BODY') fail(where, `focus moved to ${st.active}`);
  // a real click anywhere stops it for good: nothing changes in the next 8 s, the pointer is gone, "replay" is offered
  if (mobile) await page.touchscreen.tap(w / 2, h - 200); else await page.mouse.click(w / 2, h - 160);
  await page.waitForTimeout(300);
  const after = await screen(page);
  await page.waitForTimeout(8000);
  if ((await screen(page)) !== after) fail(where, 'the screen still changed after a real click');
  if (await page.locator('#tour-cur').count()) fail(where, 'the pointer is still there after a real click');
  if (!/Replay|重播/.test((await tourKey(page)) || '')) fail(where, `no replay key after stopping: ${await tourKey(page)}`);
  await ctx.close();
}
// the green borders breathe together once every 5 s, one drawn meanwhile in step with them; with reduced motion never, borders stay
async function breath(browser, lang) {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const where = `${lang} breath ${reducedMotion}`, ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion }), page = await ctx.newPage();
    page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
    await page.goto(`${base}?lang=${lang}&theme=light`); await page.waitForSelector('.av.working');
    const seen = await page.evaluate(() => new Promise((done) => {
      const t0 = performance.now(), on = [], low = { side: 1, board: 1 }; let was = false, redrawn = null;
      const f = () => {
        const now = document.documentElement.classList.contains('agent-beat'), t = performance.now(), op = (q) => +getComputedStyle(document.querySelector(q), '::after').opacity;
        if (now && !was) on.push(Date.now() % 5000); was = now;
        const a = op('.side .av.working'), b = op('.ov-agent .av.working'); low.side = Math.min(low.side, a); low.board = Math.min(low.board, b);
        /* redraw the sidebar in the middle of a breath: its new borders must be where the board's are */
        if (now && !redrawn && b < 0.6) { document.querySelector('.needbtn').click(); document.querySelector('.needbtn').click(); redrawn = { t }; }
        if (redrawn && redrawn.gap === undefined && t - redrawn.t > 60) redrawn.gap = Math.abs(a - b);
        if (t - t0 < 11500) requestAnimationFrame(f); else done({ on, low, gap: redrawn && redrawn.gap, border: getComputedStyle(document.querySelector('.side .av.working'), '::after').borderTopWidth });
      };
      f();
    }));
    if (seen.border !== '2px') fail(where, `border ${seen.border}`);
    if (reducedMotion === 'reduce') { if (seen.on.length || seen.low.side < 1) fail(where, `it breathes: ${JSON.stringify(seen)}`); }
    else if (seen.on.length < 2 || seen.on.some((x) => x > 200) || seen.low.side > 0.45 || seen.low.board > 0.45 || !(seen.gap < 0.08)) fail(where, JSON.stringify(seen));
    await ctx.close();
  }
}
// reduced motion: never moves by itself; "play" gives one loop without a gliding pointer, then stops on the overview
async function tourReduced(browser, lang) {
  const where = `${lang} tour reduced`;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
  await page.goto(`${base}?lang=${lang}&theme=dark&embed=1`);
  await page.waitForSelector('#app > *', { state: 'attached' });
  const start = await screen(page);
  await page.waitForTimeout(10000);
  if ((await screen(page)) !== start) fail(where, 'moved by itself');
  if (await page.locator('#tour-cur').count()) fail(where, 'a pointer without being asked');
  if (!/Play the tour|播放演示/.test((await tourKey(page)) || '')) fail(where, `no play key: ${await tourKey(page)}`);
  await page.click('[data-act="tourPlay"]');
  await page.waitForTimeout(6000);
  if ((await screen(page)) === start) fail(where, 'play did not start the tour');
  await page.waitForTimeout(20000); // one loop without glides is 21.1 s from the press
  const end = await screen(page);
  await page.waitForTimeout(5000);
  if ((await screen(page)) !== end) fail(where, 'went on after one loop');
  if (!end.includes('|true|')) fail(where, `did not stop on the overview: ${end}`);
  if (!/Replay|重播/.test((await tourKey(page)) || '')) fail(where, `no replay key after the loop: ${await tourKey(page)}`);
  await ctx.close();
}

const browser = await chromium.launch();
try {
  // one browser, its pages side by side: first the walks, then what is measured by the clock
  const langs = process.env.DEMO_LANG ? [process.env.DEMO_LANG] : ['en', 'zh'];
  const stopped = (where) => (e) => fail(where, `stopped: ${e.message.split('\n')[0]}`);
  await Promise.all(langs.flatMap((lang) => [
    walk(browser, lang).catch(stopped(lang)),
    // a date far from December: nothing may still read as December
    walk(browser, lang, { clockAt: new Date(2027, 2, 15, 11, 0) }).catch(stopped(`${lang} 2027-03`)),
    narrow(browser, lang).catch(stopped(`${lang} 390`)),
    ...[[334, 'dark'], [360, 'dark'], [364, 'light'], [390, 'dark'], [404, 'dark'], [430, 'light']].map(([w, theme]) => phoneBoard(browser, lang, w, theme).catch(stopped(`${lang} board ${w}`))),
    wideTouch(browser, lang).catch(stopped(`${lang} wide touch`)),
  ]));
  await Promise.all(langs.flatMap((lang) => [breath(browser, lang).catch(stopped(`${lang} breath`)),
    ...(process.env.DEMO_CHECK_NO_TOUR ? [] : [tour(browser, lang, 1440, 900).catch(stopped(`${lang} tour 1440`)), tour(browser, lang, 390, 844).catch(stopped(`${lang} tour 390`)), tourReduced(browser, lang).catch(stopped(`${lang} tour reduced`))])]));
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(`demo-check: ${failures.length} failure(s) in ${dir}; ${missed.length} click(s) found nothing: ${missed.join(' | ')}`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
if (process.env.DEMO_CHECK_VERBOSE) console.log('missed clicks:', missed.join(' | '));
console.log(`demo-check: ok (${missed.length} click(s) found nothing; ${dir}; ${process.env.DEMO_LANG || 'en+zh'}, ${WALK.length} screens each, now and 2027-03-15, 390 wide, the board at 334 to 430${process.env.DEMO_CHECK_NO_TOUR ? '' : ', auto tour 1440/390/reduced'})`);
