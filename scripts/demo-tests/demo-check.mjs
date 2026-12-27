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
  ['sidebar: badges on the conversations tab', (p) => expect(p, () => { const t = document.querySelector('.vtab[data-v="conv"]'); return document.querySelectorAll('.vtab').length === 3 && t.querySelector('.vlive').textContent === '4' && t.querySelector('.pill').textContent === '3'; }, 'three tabs, 4 running, 3 waiting')],
  ['sidebar: conversations', async (p) => { await click(p, '.vtab[data-v="conv"]'); await expect(p, () => !document.querySelector('.vlive') && [...document.querySelectorAll('.side .al-b')].map((b) => b.dataset.id).join() === 'alfred,dev,arch,tester,quote,rel,docs,infra,blog,none' && !document.querySelector('.side .th-b, .ags'), 'one row per agent, Alfred first, the ones without an agent last'); }],
  ['sidebar: sessions row open', async (p) => { await click(p, '.sf-b'); await expect(p, () => document.querySelectorAll('.sf-l .sv-row').length === 6, 'four running and two standby sessions'); }],
  ['sidebar: an agent pinned', async (p) => {
    await click(p, '.al-pin[data-id="blog"]');
    await expect(p, () => [...document.querySelectorAll('.side .al-b')].slice(0, 3).map((b) => b.dataset.id).join() === 'alfred,blog,dev', 'writer right after Alfred');
    await click(p, '.al-pin[data-id="blog"]');
    await expect(p, () => [...document.querySelectorAll('.side .al-b')][1].dataset.id === 'dev', 'unpinned');
  }],
  ['sidebar: only who waits', async (p) => { await click(p, '.needbtn'); await expect(p, () => [...document.querySelectorAll('.side .al-b')].map((b) => b.dataset.id).join() === 'dev,arch,none', 'three rows'); await click(p, '.needbtn'); }],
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
  ['rail', async (p) => { await click(p, '[data-act="rail"]'); await expect(p, () => [...document.querySelectorAll('.rscroll .rcell')].map((b) => b.dataset.id).join() === 'alfred,dev,arch,tester,quote,rel,docs,infra,blog,none' && document.querySelectorAll('.rscroll .cell').length === 2 && /dev.*(1|等你回|Waiting).*2/.test(document.querySelector('.rcell[data-id="dev"]').dataset.tip), 'the same ten, in the same order, then the Agent page and the overview'); }],
  ['rail: an agent', async (p) => { await click(p, '.rcell[data-id="arch"]'); await expect(p, () => document.querySelector('.rcell.here').dataset.id === 'arch' && !!document.querySelector('#main .msgs') && !document.querySelector('.peek'), "designer's conversation, no flyout"); }],
  ['rail folders flyout', (p) => click(p, '.rviews [data-v="tree"]')],
  ['rail pages flyout', (p) => click(p, '.rviews [data-v="pages"]')],
  ['rail conversations flyout', async (p) => { await click(p, 'body', { position: { x: 1400, y: 880 } }); await click(p, '.rviews [data-v="conv"]'); await expect(p, () => document.querySelectorAll('.peek .al-b').length === 10, 'the whole list in the flyout'); }],
  ['rail back to sidebar', async (p) => { await click(p, '[data-act="rail"]'); await click(p, '.vtab[data-v="conv"]'); }],
  ['conversation: export', async (p) => { await click(p, '.al-b[data-id="dev"]'); await expect(p, () => document.querySelector('.al-b[aria-current]').dataset.id === 'dev' && !document.querySelector('.hd-wait'), 'dev is the current row, nothing else of dev waits'); }],
  // card 20659489: the title is the way between one agent's conversations
  ['title: the list', async (p) => { await click(p, '.sw-b'); await expect(p, () => [...document.querySelectorAll('.sw-r')].map((b) => b.dataset.id).join() === 'export,drag,export2' && document.querySelectorAll('.sw-m').length > 1 && document.activeElement.id === 'sw-q' && document.querySelector('.sw').getBoundingClientRect().top >= document.querySelector('#main .hd-sub').getBoundingClientRect().bottom, 'three rows, folded months, the caret in the search box, the header not covered'); }],
  ['title: a month unfolded', async (p) => { await click(p, '.sw-m'); await expect(p, () => document.querySelector('.sw-m').getAttribute('aria-expanded') === 'true' && document.querySelectorAll('.sw-r').length > 3, 'its conversations listed'); }],
  ['title: searched', async (p) => { await p.fill('#sw-q', 'csv zz'); await expect(p, () => !!document.querySelector('.sw-l [role="status"]'), 'nothing found'); await p.fill('#sw-q', '2'); await p.fill('#sw-q', ''); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await expect(p, () => document.activeElement.dataset.id === 'drag', 'the down key walks the rows'); }],
  ['title: switched', async (p) => { await p.keyboard.press('Enter'); await p.waitForTimeout(120); await expect(p, () => !document.querySelector('.sw') && /拖拽|dragged/.test(document.querySelector('#main .hd h1').textContent) && document.querySelector('.al-b[aria-current]').dataset.id === 'dev' && !!document.querySelector('.hd-wait'), 'the drag conversation, one more of dev waiting'); }],
  ['title: to the one waiting', async (p) => { await click(p, '.hd-wait'); await expect(p, () => !document.querySelector('.hd-wait') && document.querySelectorAll('#main .opts .opt').length === 2, 'the export question'); await click(p, '.sw-b'); await p.keyboard.press('Escape'); await expect(p, () => !document.querySelector('.sw'), 'Esc closes the list'); }],
  ["opened from tester's row", async (p) => { await click(p, '.al-b[data-id="tester"]'); await expect(p, () => document.querySelector('.al-b[aria-current]').dataset.id === 'tester' && document.querySelector('.hd-ag').textContent === 'tester' && document.querySelectorAll('#main .opts .opt').length === 2, 'the same conversation, tester current'); await click(p, '.al-b[data-id="dev"]'); }],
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
  // starts on the sidebar's conversations (card 20659489; below 760 the product has no overview)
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
  if (vis.sessions !== 6) fail(`${lang} 390`, `the sessions row lists ${vis.sessions}, not 6`);
  if (vis.wide > 0) fail(`${lang} 390`, `${vis.wide} px wider than the screen`);
  // card 20659489: the title's list fits the phone, opening it does not raise the keyboard
  await page.tap('.al-b[data-id="dev"]'); await page.tap('.sw-b');
  await page.waitForTimeout(150);
  const sw = await page.evaluate(() => { const r = document.querySelector('.sw').getBoundingClientRect(); return { in: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, focus: document.activeElement.id, end: getComputedStyle(document.querySelector('.hd-end')).display }; });
  if (!sw.in) fail(`${lang} 390`, "the title's list does not fit the screen");
  if (sw.focus === 'sw-q') fail(`${lang} 390`, 'opening the title raised the keyboard');
  if (sw.end !== 'none') fail(`${lang} 390`, 'the end key still in the narrow header');
  await page.tap('.sw-r >> nth=1');
  // a page tapped in the sidebar shows, and back returns to the list
  await page.tap('.back'); await page.tap('.al-all');
  await page.waitForTimeout(150);
  if (!(await page.evaluate(() => getComputedStyle(document.querySelector('.main')).display !== 'none'))) fail(`${lang} 390`, 'the Agent page did not open from the list');
  await page.tap('.back');
  if (await page.evaluate(() => getComputedStyle(document.querySelector('.side')).display === 'none')) fail(`${lang} 390`, 'back from the Agent page did not return to the list');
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
  for (const lang of process.env.DEMO_LANG ? [process.env.DEMO_LANG] : ['en', 'zh']) {
    await walk(browser, lang);
    // a date far from December: nothing may still read as December
    await walk(browser, lang, { clockAt: new Date(2027, 2, 15, 11, 0) });
    await narrow(browser, lang).catch((e) => fail(`${lang} 390`, `stopped: ${e.message.split('\n')[0]}`));
    if (!process.env.DEMO_CHECK_NO_TOUR) {
      for (const [w, h] of [[1440, 900], [390, 844]]) await tour(browser, lang, w, h).catch((e) => fail(`${lang} tour ${w}`, `stopped: ${e.message.split('\n')[0]}`));
      await tourReduced(browser, lang).catch((e) => fail(`${lang} tour reduced`, `stopped: ${e.message.split('\n')[0]}`));
    }
  }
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
console.log(`demo-check: ok (${missed.length} click(s) found nothing; ${dir}; ${process.env.DEMO_LANG || 'en+zh'}, ${WALK.length} screens each, now and 2027-03-15, 390 wide${process.env.DEMO_CHECK_NO_TOUR ? '' : ', auto tour 1440/390/reduced'})`);
