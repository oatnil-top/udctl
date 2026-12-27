#!/usr/bin/env node
// Browser check for the demo's replies (static/demo/engine.js; card a2f9b03c W2, acceptance 1, 2, 3, 4, 5, 7, 8).
// Serves the demo at /demo/ on a free localhost port and drives it with Playwright's Chromium. Fails (exit 1) on:
//   1 Alfred's six sentences not answered by six different scripts A, B, C, D, E, F1 (zh and en keywords)
//   2 after the error sentence: no running conversation of dev's, "waiting on you" not up by one by ~9 s, no follow-up after an option
//   3 no "X is answering" before a reply; dev's session row not ticking or its terminal not writing; a reply not whole
//     the first moment it is in the page (typed out)
//   4 "stop" not ending it at once, or a reply arriving after it
//   5 the reply box rebuilt, its text or caret changed, or an IME composition broken while a reply arrives
//     (typing is simulated: keyboard.type, and CDP Input.imeSetComposition for the composition)
//   7 Mia's conversation answering, or no line under the bubble
//   8 a notice bar after five messages, an outside link, or wording saying the replies are prepared
//   9 the newest message outside the list after a send or a reply, or a visitor who scrolled up being pulled down (1c630b3d)
//   10 a card title or conversation name cut inside an English word or cut without an ellipsis; Chinese cut as before (c10ff898)
//   11 the overview not following a run: dev's spawned session not appearing as a block and leaving again, or the sidebar's
//      running count not equal to the working blocks on the board while it changes (card 4bc39a0c)
//      card 85aef998: the visitor zoomed in before the block came, and the redraw snapped the board back
//   13 embedded on the homepage (embed=1, note 407c83e2 second correction): in WebKit, the wheel with the pointer on the
//      overview not scrolling the homepage; at the 900 wide homepage's iframe (826 x 668) the board not starting at 70%,
//      top left, or the percentage key not going back to the whole board (card 85aef998)
//   12 "Send to" not deciding for one message only: with tester switched off, the message not naming dev, or the row not
//      back to "send to all", folded, after the send; with every agent off, someone answering (card 85aef998)
// Usage: [DEMO_ONLY=<check>,...] [DEMO_LANG=zh|en] node scripts/demo-tests/demo-replies.mjs [demo-dir] [--video <dir>]   (default static/demo)
// Not part of npm run test:demo (needs a browser and about a minute); outside static/, never published.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const vi = args.indexOf('--video');
const videoDir = vi >= 0 ? path.resolve(args.splice(vi, 2)[1]) : null;
const shotDir = process.env.DEMO_SHOTS ? path.resolve(process.env.DEMO_SHOTS) : null;
const dir = path.resolve(args[0] || path.join(root, 'static/demo'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  // 13: a stand-in for the homepage: the demo in an iframe of the homepage's 1440 x 900 size, with page to scroll below it
  if (u.pathname === '/host.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html><body style="margin:0;height:3000px;background:#000"><iframe src="/demo/app.html?lang=${u.searchParams.get('lang')}&theme=dark&embed=1" style="position:absolute;left:159px;top:202px;width:1122px;height:684px;border:0"></iframe></body>`);
    return;
  }
  const f = u.pathname.startsWith('/demo/') && path.join(dir, path.basename(u.pathname));
  if (!f || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': (TYPES[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/demo/app.html`;

const failures = [];
const log = [];
const fail = (where, msg) => failures.push(`[${where}] ${msg}`);
const ok = (where, msg) => log.push(`ok [${where}] ${msg}`);
const BANNED = /演示数据|全部虚构|预先写好|虚构|made up|fictional|scripted|pre-written/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(browser, lang, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...(videoDir && opts.video ? { recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } } } : {}) });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(lang, `page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') fail(lang, `console error: ${m.text()}`); });
  page.on('request', (r) => { const u = new URL(r.url()); if (!u.pathname.startsWith('/demo/')) fail(lang, `request outside /demo/: ${r.url()}`); });
  await page.goto(`${base}?lang=${lang}&theme=dark`);
  // the demo starts on the sessions overview (card 4d34dcff); these checks start in tab 1, Alfred's chat
  await page.click('.wtab-b[data-id="1"]');
  await page.waitForSelector('#reply-input');
  // every reply node: the text it had the first moment it was in the page, to compare with its final text (3: not typed out)
  await page.evaluate(() => {
    window.__first = [];
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.nodeType === 1) (n.matches('[data-script]') ? [n] : [...n.querySelectorAll('[data-script]')]).forEach((x) => window.__first.push([x.getAttribute('data-script'), x.querySelector('.body').textContent]));
    }))).observe(document.body, { childList: true, subtree: true });
  });
  return { ctx, page };
}
// a conversation is reached the way a visitor does it: the agent's row, then its title's list (card 20659489)
async function openConv(page, agent, id) {
  await page.click(`.side .al-b[data-id="${agent}"]`);
  if (!id) return;
  await page.click('#main .sw-b');
  await page.click(`#main .sw-r[data-id="${id}"]`);
  await page.waitForSelector('#main .sw', { state: 'detached' });
}
const rowNumber = (page, agent, part) => page.evaluate(([a, p]) => { const e = document.querySelector(`.side .al-b[data-id="${a}"] ${p}`); return e ? parseInt(e.textContent, 10) || 1 : 0; }, [agent, part]);
const lastScript = (page) => page.evaluate(() => { const r = [...document.querySelectorAll('#main .msgs [data-script]')].pop(); return r ? r.getAttribute('data-script') : null; });
const replyCount = (page) => page.locator('#main .msgs [data-script]').count();
async function sendAndWait(page, text, where) {
  const before = await replyCount(page);
  await page.fill('#reply-input', text);
  await page.press('#reply-input', 'Enter');
  // 3: the answering line, and the sidebar's sessions row counting it (three others run from the start), before the reply
  await page.waitForTimeout(150);
  const pend = await page.locator('#main .msgs > .pend').textContent().catch(() => '');
  if (!pend) fail(where, `no "answering" line after sending "${text}"`);
  const running = await page.evaluate(() => parseInt(document.querySelector('.sf-b .t').textContent, 10));
  if (!(running >= 4)) fail(where, `the sessions row says ${running} running while the reply is on its way`);
  await page.waitForFunction((n) => document.querySelectorAll('#main .msgs [data-script]').length > n, before, { timeout: 12000 });
  if (await page.locator('#main .msgs > .pend').count()) fail(where, 'the answering line stayed after the reply');
  return lastScript(page);
}

async function alfredSix(browser, lang, sentences) {
  const { ctx, page } = await open(browser, lang);
  const got = [];
  for (const t of sentences) got.push(await sendAndWait(page, t, `${lang} 1`));
  const want = ['A', 'B', 'C', 'D', 'E', 'F1'];
  if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${lang} 1`, `scripts ${got.join(',')}, want ${want.join(',')}`); else ok(`${lang} 1`, `six replies: ${got.join(',')}`);
  const texts = await page.$$eval('#main .msgs [data-script] .body', (els) => els.map((e) => e.textContent));
  if (new Set(texts).size !== texts.length) fail(`${lang} 1`, 'two replies have the same text');
  // 3: each reply was whole the first moment it appeared
  const first = await page.evaluate(() => window.__first);
  const bad = first.filter(([s, t]) => !texts.includes(t));
  if (bad.length) fail(`${lang} 3`, `a reply appeared partial: ${JSON.stringify(bad[0])}`); else ok(`${lang} 3`, `${first.length} replies, each whole when it appeared`);
  if (shotDir) await page.screenshot({ path: path.join(shotDir, `w2-${lang}-alfred-six.png`) });
  await ctx.close();
}

async function devHandoff(browser, lang, sentence) {
  const { ctx, page } = await open(browser, lang);
  // conversations wait on you from the start, so "about 9 s later" reads as the count going up by one
  const waitN = () => page.evaluate(() => parseInt(document.querySelector('.needbtn').textContent, 10));
  const n0 = await waitN();
  const t0 = Date.now();
  await page.fill('#reply-input', sentence);
  await page.press('#reply-input', 'Enter');
  // dev has two at work from the start; its row says three
  await page.waitForFunction(() => parseInt(document.querySelector('.side .al-b[data-id="dev"] .al-run').textContent, 10) === 3, null, { timeout: 4000 });
  ok(`${lang} 2`, `dev's conversation running ${Date.now() - t0} ms after the send`);
  await page.waitForFunction((n) => parseInt(document.querySelector('.needbtn').textContent, 10) > n, n0, { timeout: 12000 });
  const at = Date.now() - t0;
  const n1 = await waitN();
  if (at < 8000 || at > 10500) fail(`${lang} 2`, `waiting count ${n0} -> ${n1} after ${at} ms, want about 9000`); else ok(`${lang} 2`, `waiting on you ${n0} -> ${n1} after ${at} ms`);
  if (shotDir) await page.screenshot({ path: path.join(shotDir, `w2-${lang}-dev-waiting.png`) });
  // dev's row leads to the newest one waiting; its header says how many more of dev's wait
  await openConv(page, 'dev');
  if (!(await page.locator('#main .hd-wait').count())) fail(`${lang} 2`, "no '1 more waiting' in the header of dev's new conversation");
  await page.waitForSelector('#main .opts .opt');
  if (!(await page.locator('#main .msgs > .sess').count())) fail(`${lang} 2`, "no session row in dev's conversation");
  await page.click('#main .opts .opt >> nth=0');
  await page.waitForFunction(() => { const r = [...document.querySelectorAll('#main .msgs [data-script]')].pop(); return r && r.getAttribute('data-script') === 'B-dev-one'; }, null, { timeout: 9000 });
  ok(`${lang} 2`, 'picking an option brought the follow-up B-dev-one');
  if (shotDir) await page.screenshot({ path: path.join(shotDir, `w2-${lang}-dev-followup.png`) });
  await ctx.close();
}

async function machineSession(browser, lang) {
  // dev in its "board drag" conversation: the session row ticks, the open terminal writes line by line
  const { ctx, page } = await open(browser, lang);
  await openConv(page, 'dev', 'drag');
  await page.click('#main .hbtn[data-act="stream"]');
  const said = lang === 'zh' ? '再跑一遍看看' : 'run it again please';
  const firstMsg = () => page.evaluate(() => document.querySelector('#main .msgs > .msg .body').textContent);
  const first0 = await firstMsg();
  await page.fill('#reply-input', said);
  await page.press('#reply-input', 'Enter');
  await page.waitForTimeout(1500);
  // a row whose data has no msgs list: sending must add one bubble and leave the thread's first message alone
  const mine = await page.$$eval('#main .msgs > .msg.mine .body', (els, t) => els.filter((e) => e.textContent === t).length, said);
  const first1 = await firstMsg();
  if (mine !== 1 || first1 !== first0) fail(`${lang} 3`, `after one send: ${mine} bubbles of it, first message ${JSON.stringify(first0.slice(0, 30))} -> ${JSON.stringify(first1.slice(0, 30))}`); else ok(`${lang} 3`, 'one bubble per send, the first message kept');
  const a = await page.evaluate(() => ({ lines: document.getElementById('term').textContent.split('\n').length, tick: document.querySelector('#main .msgs > .sess [data-tick]').textContent }));
  await page.waitForTimeout(2500);
  const b = await page.evaluate(() => ({ lines: document.getElementById('term').textContent.split('\n').length, tick: document.querySelector('#main .msgs > .sess [data-tick]').textContent }));
  if (!(b.lines > a.lines)) fail(`${lang} 3`, `terminal did not write: ${a.lines} -> ${b.lines} lines`); else ok(`${lang} 3`, `terminal ${a.lines} -> ${b.lines} lines in 2.5 s`);
  if (a.tick === b.tick) fail(`${lang} 3`, `session clock stuck at ${a.tick}`); else ok(`${lang} 3`, `session clock ${a.tick} -> ${b.tick}`);
  if (shotDir) await page.screenshot({ path: path.join(shotDir, `w2-${lang}-dev-terminal.png`) });
  await page.waitForFunction(() => { const r = [...document.querySelectorAll('#main .msgs [data-script]')].pop(); return r && r.getAttribute('data-script') === 'dev-1'; }, null, { timeout: 9000 });
  if (await page.locator('#main .msgs > .sess .spin').count()) fail(`${lang} 3`, 'session row still spinning after the reply');
  await ctx.close();
}

async function stopIt(browser, lang) {
  // in a conversation with dev: Alfred's chat has no stop
  const { ctx, page } = await open(browser, lang);
  if (await page.locator('#main [data-act="stop"]').count()) fail(`${lang} 4`, "a stop key in Alfred's chat");
  await openConv(page, 'dev', 'drag');
  await page.waitForSelector('#main .msgs:not(.dchat .msgs)');
  await page.fill('#reply-input', lang === 'zh' ? '现在进度怎么样了' : 'any progress?');
  await page.press('#reply-input', 'Enter');
  await page.waitForTimeout(1200);
  await page.click('#main .msgs > .pend [data-act="stop"]');
  if (await page.locator('#main .msgs > .pend').count()) fail(`${lang} 4`, 'answering line still there right after stop');
  await page.waitForTimeout(5500);
  if (await replyCount(page)) fail(`${lang} 4`, 'a reply arrived after stop'); else ok(`${lang} 4`, 'stopped at once, no reply 5.5 s later');
  await ctx.close();
}

async function typingThrough(browser, lang) {
  // 5: click the second suggestion (B, the longest), then type through the whole run: plain keys, then an IME composition
  // held open across the moment dev's question lands (~9 s). The box must be the same node, its text and caret intact.
  const { ctx, page } = await open(browser, lang, { video: true });
  const cdp = await ctx.newCDPSession(page);
  await page.waitForTimeout(800);
  await page.click('#main .sugg .opt >> nth=1');
  await page.click('#reply-input');
  await page.evaluate(() => {
    const el = document.getElementById('reply-input');
    window.__box = el; window.__comp = [];
    ['compositionstart', 'compositionend'].forEach((t) => el.addEventListener(t, () => window.__comp.push([t, performance.now()])));
  });
  const typed = 'Looks like the import breaks after row two hundred ';
  const t0 = Date.now();
  await page.keyboard.type(typed, { delay: 70 }); // ~3.6 s, through Alfred's reply at 4.2 s
  let value = typed;
  while (Date.now() - t0 < 5200) { await page.keyboard.type('.', { delay: 0 }); value += '.'; await sleep(120); }
  // an IME composition held open from ~5.3 s to ~10 s: the dev conversation's question lands at 9 s in the sidebar
  const pinyin = ['d', 'da', 'dao', 'daor', 'daoru', 'daoru w', 'daoru we', 'daoru wen', 'daoru wenti'];
  let i = 0;
  while (Date.now() - t0 < 10000) { const s = pinyin[Math.min(i++, pinyin.length - 1)]; await cdp.send('Input.imeSetComposition', { text: s, selectionStart: s.length, selectionEnd: s.length }); await sleep(450); }
  const mid = await page.evaluate(() => window.__comp.slice());
  await cdp.send('Input.insertText', { text: '导入问题' });
  value += '导入问题';
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => { const el = document.getElementById('reply-input'); return { same: el === window.__box, value: el.value, caret: el.selectionStart, focused: document.activeElement === el, comp: window.__comp }; });
  const waits = (await rowNumber(page, 'dev', '.al-need')) === 2; // one from the start, and the one that just landed
  if (!r.same) fail(`${lang} 5`, 'the reply box was rebuilt while replies arrived');
  if (r.value !== value) fail(`${lang} 5`, `text changed: ${JSON.stringify(r.value)} vs ${JSON.stringify(value)}`);
  if (r.caret !== value.length) fail(`${lang} 5`, `caret at ${r.caret}, want ${value.length}`);
  if (!r.focused) fail(`${lang} 5`, 'the box lost focus');
  if (mid.filter((c) => c[0] === 'compositionend').length) fail(`${lang} 5`, 'the composition ended before it was committed (candidate window would close)');
  if (!waits) fail(`${lang} 5`, "dev's question did not land during the typing (the test did not cover the arrival)");
  if (r.same && r.value === value && r.caret === value.length && r.focused && !mid.some((c) => c[0] === 'compositionend') && waits) ok(`${lang} 5`, `typed ${value.length} characters across Alfred's reply and dev's question, composition held ${pinyin.length} steps: same node, text, caret, focus`);
  if (shotDir) await page.screenshot({ path: path.join(shotDir, `w2-${lang}-typing-through.png`) });
  await ctx.close();
}

async function teammates(browser, lang) {
  const { ctx, page } = await open(browser, lang);
  await openConv(page, 'none');
  await page.fill('#reply-input', lang === 'zh' ? '好的，我来准备' : 'Sure, I will prepare them');
  await page.press('#reply-input', 'Enter');
  await page.waitForTimeout(200);
  if (await page.locator('#main .msgs > .pend').count()) fail(`${lang} 7`, 'someone is answering in a teammates-only conversation');
  const note = await page.locator('#main .msgs > .pnote').textContent().catch(() => '');
  const want = lang === 'zh' ? '演示里同事不会回，试试 @ 一位 agent' : "Teammates don't reply in the demo. Try @-mentioning an agent.";
  if (note !== want) fail(`${lang} 7`, `line under the bubble: ${JSON.stringify(note)}`);
  await page.waitForTimeout(4000);
  if (await replyCount(page)) fail(`${lang} 7`, 'a reply arrived'); else ok(`${lang} 7`, `no reply, line under the bubble: ${note}`);
  if (shotDir) await page.screenshot({ path: path.join(shotDir, `w2-${lang}-teammates.png`) });
  await ctx.close();
}

async function fiveInARow(browser, lang) {
  const { ctx, page } = await open(browser, lang);
  const before = await page.evaluate(() => [...document.querySelectorAll('#main .col > *')].map((e) => e.classList[0]).join('|'));
  for (let i = 0; i < 5; i++) { await page.fill('#reply-input', `${lang === 'zh' ? '第' : 'message '}${i + 1}${lang === 'zh' ? ' 条消息' : ''}`); await page.press('#reply-input', 'Enter'); await page.waitForTimeout(300); }
  await page.waitForTimeout(4500);
  const after = await page.evaluate(() => [...document.querySelectorAll('#main .col > *')].map((e) => e.classList[0]).join('|'));
  if (before !== after) fail(`${lang} 8`, `the conversation column changed shape: ${before} -> ${after}`);
  const text = await page.evaluate(() => document.body.innerText + [...document.querySelectorAll('[title],[aria-label],[placeholder]')].map((e) => e.getAttribute('title') + e.getAttribute('aria-label') + e.getAttribute('placeholder')).join(' '));
  const links = await page.locator('a[href]').count();
  if (BANNED.test(text)) fail(`${lang} 8`, `banned wording: ${text.match(BANNED)[0]}`);
  if (links) fail(`${lang} 8`, `${links} links in the page`);
  if (!BANNED.test(text) && !links && before === after) ok(`${lang} 8`, 'five messages: no notice bar, no link, no banned wording');
  await ctx.close();
}

// 9: the list follows. Sizes are the homepage iframe on a 1440x900 screen and on a 390 wide phone (home-hero.module.css .demoFrame)
async function followsLast(browser, lang) {
  const five = lang === 'zh'
    ? ['导入第 200 行开始报错，找人看看', '提醒我周五前把报价单发出去', '现在进度怎么样了', '午饭花了 45 元', '你好']
    : ['Import fails from row 200, get someone on it', 'Remind me to send the quote by Friday', 'Any progress on the export button?', 'I spent $45 on lunch', 'hello'];
  for (const size of [{ width: 1122, height: 684 }, { width: 366, height: 600 }]) {
    const where = `${lang} 9 ${size.width}`;
    const { ctx, page } = await open(browser, lang);
    await page.setViewportSize(size);
    await page.waitForTimeout(300); // crossing 760 redraws the page and empties the box: let that pass before typing
    // pixels of the newest message outside the list's box, top and bottom
    const hidden = () => page.evaluate(() => { const ms = document.querySelector('#main .col .msgs'), m = [...ms.querySelectorAll(':scope > .msg')].pop(), a = ms.getBoundingClientRect(), b = m.getBoundingClientRect(); return Math.round(Math.max(0, a.top - b.top) + Math.max(0, b.bottom - a.bottom)); });
    const bad = [];
    for (const [i, t] of five.entries()) {
      const before = await replyCount(page);
      await page.fill('#reply-input', t);
      await page.press('#reply-input', 'Enter');
      await page.waitForTimeout(400);
      const sent = await hidden();
      await page.waitForFunction((n) => document.querySelectorAll('#main .msgs [data-script]').length > n, before, { timeout: 12000 });
      await page.waitForTimeout(500);
      const got = await hidden();
      if (sent > 1 || got > 1) bad.push(`#${i + 1} sent ${sent}px, reply ${got}px`);
    }
    if (bad.length) fail(where, `newest message outside the list: ${bad.join('; ')}`); else ok(where, 'five sends and replies, the newest message whole each time');
    // a visitor who scrolled up stays there while the reply arrives; their next send goes to the bottom again
    const top = () => page.evaluate(() => document.querySelector('#main .col .msgs').scrollTop);
    const before = await replyCount(page);
    await page.fill('#reply-input', five[2]);
    await page.press('#reply-input', 'Enter');
    await page.waitForTimeout(400);
    await page.evaluate(() => { document.querySelector('#main .col .msgs').scrollTop = 0; });
    await page.waitForFunction((n) => document.querySelectorAll('#main .msgs [data-script]').length > n, before, { timeout: 12000 });
    await page.waitForTimeout(500);
    const stayed = await top();
    if (stayed !== 0) fail(where, `scrolled to the top, pulled down to ${stayed} by the reply`); else ok(where, 'scrolled up: the reply did not move the list');
    await page.fill('#reply-input', five[4]);
    await page.press('#reply-input', 'Enter');
    await page.waitForTimeout(400);
    const again = await hidden();
    if (again > 1) fail(where, `sent while scrolled up: own bubble ${again}px outside`); else ok(where, 'sending while scrolled up goes back to the bottom');
    await ctx.close();
  }
}

// 10: card titles and conversation names made from what the visitor typed
async function titles(browser, lang) {
  const zh = lang === 'zh';
  const { ctx, page } = await open(browser, lang);
  const expect = (what, got, want) => { if (got !== want) fail(`${lang} 10`, `${what} ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); else ok(`${lang} 10`, `${what} ${JSON.stringify(got)}`); };
  await sendAndWait(page, zh ? '提醒我周五前把报价单发出去，别忘了 Leo 那份' : 'Remind me to send the quote by Friday', `${lang} 10`);
  const reply = await page.locator('#main .msgs [data-script] .body').last().textContent();
  const title = zh ? '提醒我周五前把报价单发出去，别忘了 Le' : 'Remind me to send…';
  if (!reply.includes(title) || (zh && reply.includes('…'))) fail(`${lang} 10`, `card title in reply ${JSON.stringify(reply)}, want ${JSON.stringify(title)}`); else ok(`${lang} 10`, `card title ${title}`);
  await sendAndWait(page, zh ? '导入第 200 行开始报错，找人看看是怎么回事儿' : 'Import fails from row 200, get someone on it', `${lang} 10`);
  // it does not wait on anyone yet, so dev's row leads elsewhere: read its name in the title's list
  await openConv(page, 'dev');
  await page.click('#main .sw-b');
  const spawned = await page.locator('#main .sw-r[data-id^="spawn-"] .c-main .t').first().textContent();
  await page.keyboard.press('Escape');
  expect('spawned conversation', spawned, zh ? '导入第 200 行开始报错，找人看看是怎' : 'Import fails from…');
  await page.click('[data-act="wnew"]'); // card 4bc39a0c: the tab strip's plus is the way to a new conversation
  await page.click('.nt-tile[data-to="docs"]'); // to Alfred it would go into his one chat
  await page.fill('#compose-input', zh ? '帮我看看下周的发布计划还有哪些事情没有做完，列一下' : 'Summarise what is still open for next week');
  await page.press('#compose-input', 'Enter');
  expect('new conversation', await page.locator('#main .hd h1 .t').textContent(), zh ? '帮我看看下周的发布计划还有哪些事情没有做完，列一...' : 'Summarise what is still…');
  await ctx.close();
}

// 11: send the error sentence to Alfred, watch the overview tab: dev's new session comes and goes, the tab count follows
async function overviewFollows(browser, lang, sentence) {
  const where = `${lang} 11`;
  const { ctx, page } = await open(browser, lang);
  await page.fill('#reply-input', sentence);
  await page.press('#reply-input', 'Enter');
  await page.click('.wtab-b[data-id="2"]');
  await page.click('.vtab[data-v="tree"]'); // the conversations tab carries the running count only while another view is open
  // zoom in once first: a session appearing redraws the board, which must keep the visitor's view (card 85aef998)
  await page.click('[data-act="ovZoom"][data-d="1"]');
  const view0 = await page.evaluate(() => [document.querySelector('.ov-pct').textContent, document.querySelector('.ov-in').style.transform]);
  const read = () => page.evaluate(() => ({
    spawn: document.querySelectorAll('.ov-block[data-id^="spawn-"]').length,
    on: document.querySelectorAll('.ov-block.on').length,
    badge: +((document.querySelector('.vtab[data-v="conv"] .vlive') || {}).textContent || 0),
  }));
  await page.waitForSelector('.ov-block[data-id^="spawn-"]', { timeout: 5000 }).catch(() => {});
  const a = await read();
  if (!a.spawn) fail(where, "dev's session never appeared on the overview");
  else if (a.badge !== a.on) fail(where, `with dev working: tab count ${a.badge}, working blocks ${a.on}`);
  else ok(where, `dev's session on the board; tab count ${a.badge} = working blocks`);
  const view1 = await page.evaluate(() => [document.querySelector('.ov-pct').textContent, document.querySelector('.ov-in').style.transform]);
  if (view1.join() !== view0.join()) fail(where, `the redraw moved the zoomed board: ${view0.join(' ')} -> ${view1.join(' ')}`);
  else ok(where, `zoomed to ${view0[0]} before the block came, still ${view1[0]} at the same place after`);
  await page.waitForFunction(() => !document.querySelector('.ov-block[data-id^="spawn-"].on'), null, { timeout: 12000 }).catch(() => {});
  const b = await read();
  if (b.spawn && (await page.locator('.ov-block[data-id^="spawn-"].on').count())) fail(where, "dev's session still working on the board after it asked");
  else if (b.badge !== b.on) fail(where, `after dev asked: tab count ${b.badge}, working blocks ${b.on}`);
  else ok(where, `dev stopped: tab count ${b.badge} = working blocks (was ${a.badge})`);
  await ctx.close();
}

// 12: the "Send to" row (product ThreadReplyComposer.tsx): this message only, then back to all, folded
async function sendToOnce(browser, lang) {
  const where = `${lang} 12`, zh = lang === 'zh';
  const { ctx, page } = await open(browser, lang);
  await openConv(page, 'dev'); // export: dev and tester, tester unsubscribed in the header
  await page.waitForSelector('#reply-input');
  const row = () => page.evaluate(() => { const s = document.querySelector('.reply .st-sum'); return { text: s.textContent, open: s.getAttribute('aria-expanded'), pills: [...document.querySelectorAll('.reply .sendto .rcp')].map((b) => b.textContent + '=' + b.getAttribute('aria-pressed')) }; });
  const a = await row();
  if (a.text !== (zh ? '发给全部' : 'Send to all') || a.open !== 'false') fail(where, `starts as ${JSON.stringify(a)}`);
  // subscribe tester again from the header, then open the row: both offered
  await page.evaluate(() => document.querySelector('[data-act="mute"][data-k="export:tester"]').click());
  await page.click('.reply .st-sum');
  const b = await row();
  if (b.pills.join() !== '@dev=true,@tester=true') fail(where, `opened: ${b.pills.join()}`);
  await page.fill('#reply-input', zh ? '先跑一遍再说' : 'run it once first');
  await page.click('.reply .rcp[data-p="tester"]');
  const typed = await page.inputValue('#reply-input');
  if (typed !== (zh ? '先跑一遍再说' : 'run it once first')) fail(where, `switching tester off changed the reply box: ${typed}`);
  const c = await row();
  if (c.text !== (zh ? '这一条只发给' : 'This one only to')) fail(where, `with tester off the lead reads ${c.text}`);
  await page.press('#reply-input', 'Enter');
  await page.waitForTimeout(200);
  const sent = await page.evaluate(() => [...document.querySelectorAll('#main .msgs .msg.mine .body')].pop().textContent);
  const d = await row();
  if (!sent.startsWith('@dev ')) fail(where, `the message does not name dev: ${sent}`);
  else if (d.text !== (zh ? '发给全部' : 'Send to all') || d.open !== 'false') fail(where, `after the send the row is ${JSON.stringify(d)}`);
  else ok(where, `tester off: sent "${sent}", row back to "${d.text}", folded`);
  await page.waitForFunction(() => !document.querySelector('#main .msgs > .pend'), null, { timeout: 12000 }).catch(() => {});
  // every agent off: the message goes to nobody, nobody answers
  await page.click('.reply .st-sum');
  await page.click('.reply .rcp[data-p="dev"]');
  await page.click('.reply .rcp[data-p="tester"]');
  if ((await row()).text !== (zh ? '这一条不发给任何 agent' : 'This one goes to no agent')) fail(where, `all off reads ${(await row()).text}`);
  await page.fill('#reply-input', zh ? '记一下' : 'just a note');
  await page.press('#reply-input', 'Enter');
  await page.waitForTimeout(800);
  if (await page.locator('#main .msgs > .pend').count()) fail(where, 'someone answers a message sent to no agent');
  else ok(where, 'all off: nobody answers');
  await ctx.close();
}

async function embedded(browser, lang) {
  const where = `${lang} 13`;
  // the wheel over the board scrolls the homepage, in WebKit (a non-passive wheel listener there swallowed it)
  const wk = await webkit.launch();
  try {
    const ctx = await wk.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(base.replace('/demo/app.html', '/host.html') + `?lang=${lang}`);
    const f = await (await page.waitForSelector('iframe')).contentFrame();
    await f.waitForSelector('.ov-in');
    const c = await (await f.$('.ov-canvas')).boundingBox(), fr = await (await page.$('iframe')).boundingBox();
    await page.mouse.move(fr.x + c.x + c.width * 0.6, fr.y + c.y + c.height * 0.6);
    for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(60); }
    await page.waitForTimeout(400);
    const y = await page.evaluate(() => scrollY);
    if (!(y > 0)) fail(where, `WebKit: the wheel on the board left the homepage at scrollY ${y}`); else ok(where, `WebKit: the wheel on the board scrolled the homepage to ${y}`);
    // over the tab strip: it takes the wheel only while it has tabs outside to bring in, then the homepage scrolls on (card 20659489)
    const onStrip = async () => { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200); const t = await (await f.$('.tabs-w')).boundingBox(); await page.mouse.move(t.x + t.width / 2, t.y + 18); };
    await onStrip(); for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(60); } await page.waitForTimeout(400);
    const y1 = await page.evaluate(() => scrollY); if (!(y1 > 0)) fail(where, 'WebKit: the wheel on the tab strip, no tabs outside, left the homepage where it was'); else ok(where, `WebKit: no tabs outside, the wheel on the strip scrolled the homepage to ${y1}`);
    await f.evaluate(() => { document.querySelector('.vtab[data-v="pages"]').click(); for (let r = 0; r < 2; r++) document.querySelectorAll('.pages .nv').forEach((e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, metaKey: true, ctrlKey: true }))); document.querySelector('.tabs-s').scrollLeft = 0; });
    await onStrip(); const over = await f.evaluate(() => { const e = document.querySelector('.tabs-s'); return e.scrollWidth - e.clientWidth; });
    // two gestures: Safari keeps one gesture with what it began on, so the homepage moves from the second on
    for (let g = 0; g < 2; g++) { for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(60); } await page.waitForTimeout(1200); }
    const y2 = await page.evaluate(() => scrollY), sl = await f.evaluate(() => { const e = document.querySelector('.tabs-s'); return e.scrollLeft; });
    if (!(over > 100) || !(y2 > 0) || Math.abs(sl - over) > 1) fail(where, `WebKit: the wheel on the tab strip: strip ${sl} of ${over}, homepage at ${y2}`); else ok(where, `WebKit: the wheel on the tab strip took it to its end (${sl} of ${over}), then the homepage to ${y2}`);
    await ctx.close();
  } finally { await wk.close(); }
  // 900 wide homepage: its iframe is 826 x 668; the board would fit only at 49%, so it starts at 70%, top left
  const ctx = await browser.newContext({ viewport: { width: 826, height: 668 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
  await page.goto(`${base}?lang=${lang}&theme=dark&embed=1`);
  await page.waitForSelector('.ov-in');
  // dy: 16 when the board is taller than the canvas at 70%, else centred, as the product's clampView keeps it on every pan
  const view = () => page.evaluate(() => { const c = document.querySelector('.ov-canvas').getBoundingClientRect(), b = document.querySelector('.ov-in').getBoundingClientRect(); const cv = document.querySelector('.ov-canvas'), t = document.querySelector('.ov-in').style.transform.match(/translate\(([-\d.]+)px, ?([-\d.]+)px\)/); return { pct: document.querySelector('.ov-pct').textContent, dx: Math.round(+t[1]), dy: Math.round(+t[2]), centred: Math.round((cv.clientHeight - b.height) / 2), inside: b.right <= c.right + 0.5 && b.bottom <= c.bottom + 0.5 }; });
  const a = await view();
  if (a.pct !== '70%' || a.dx !== 16 || a.dy !== Math.max(16, a.centred)) fail(where, `900 wide: starts at ${a.pct}, top left at ${a.dx},${a.dy}`);
  else ok(where, `900 wide: starts at 70%, left edge 16 in, top ${a.dy}, the right part by dragging (all inside: ${a.inside})`);
  await page.click('.ov-pct');
  const b = await view();
  if (!(parseInt(b.pct, 10) < 70) || !b.inside) fail(where, `the percentage key: ${b.pct}, whole board inside ${b.inside}`);
  else ok(where, `the percentage key: the whole board at ${b.pct}`);
  const touch = await page.evaluate(() => getComputedStyle(document.querySelector('.ov-canvas')).touchAction);
  if (touch !== 'pan-y') fail(where, `touch-action ${touch}`); else ok(where, 'touch: vertical swipes go to the page (pan-y)');
  await ctx.close();
}

const only = process.env.DEMO_ONLY ? process.env.DEMO_ONLY.split(',') : null; // e.g. DEMO_ONLY=machineSession,stopIt
const browser = await chromium.launch();
try {
  const jobs = [], last = [];
  for (const [lang, six, bug] of [
    ['zh', ['提醒我周五前把报价单发出去', '导入第 200 行开始报错', '现在进度怎么样了', '午饭花了 45 元', '你好', '今天天气不错啊'], '导入第 200 行开始报错，找人看看'],
    ['en', ['Remind me to send the quote by Friday', 'The import throws an error from row 200', 'Any progress on the export button?', 'I spent $45 on lunch', 'hello', 'The weather is nice today'], 'Import fails from row 200, get someone on it'],
  ].filter(([l]) => !process.env.DEMO_LANG || l === process.env.DEMO_LANG)) {
    const run = (f, ...a) => { if (!only || only.includes(f.name)) (f === embedded ? last : jobs).push(() => f(browser, lang, ...a)); };
    run(alfredSix, six);
    run(devHandoff, bug);
    run(machineSession);
    run(stopIt);
    run(typingThrough);
    run(teammates);
    run(fiveInARow);
    run(followsLast);
    run(titles);
    run(overviewFollows, bug);
    run(sendToOnce);
    run(embedded);
  }
  // four pages side by side in the one browser; embedded starts WebKit as well, so it goes last and alone
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
  for (const job of last) await job();
} finally {
  await browser.close();
  server.close();
}
log.forEach((l) => console.log(l));
if (failures.length) {
  console.error(`demo-replies: ${failures.length} failure(s) in ${dir}`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
console.log(`demo-replies: ok (${dir})`);
