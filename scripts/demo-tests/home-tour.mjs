#!/usr/bin/env node
// Whole-homepage check of the demo's auto tour (card 4d34dcff, design note 8dc0db37 sections 5 and 9): leave the homepage
// alone for one full loop and fail if the outer page scrolled or focus went into the iframe; print the first-screen
// geometry (iframe box, the "since 2024" line) so it can be compared with the previous round's numbers.
// Usage: node scripts/demo-tests/home-tour.mjs <site-url> [--video <dir>]
//   <site-url>: https://udctl.com, or a local build behind a plain static server that answers many requests at once;
//   not npm run serve, which sends /demo/app.html to /demo/app, where the demo's own files are not found. Needs a browser and ~1 min.
// Outside static/, never published.
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const vi = args.indexOf('--video');
const videoDir = vi >= 0 ? args.splice(vi, 2)[1] : null;
const site = (args[0] || 'https://udctl.com').replace(/\/$/, '');
const failures = [];
const browser = await chromium.launch();
try {
  // side by side in the one browser: each is mostly waiting for the tour
  await Promise.all([['en', '/'], ['zh', '/zh-Hans/']].flatMap(([lang, p]) => [[1440, 900, 30000], [390, 844, 35000]].map(async ([w, h, loop]) => {
      const where = `${lang} ${w}`, mobile = w <= 760;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(mobile ? { isMobile: true, hasTouch: true } : {}),
        ...(videoDir ? { recordVideo: { dir: videoDir, size: { width: w, height: h } } } : {}) });
      // a check is not a visit: nothing reaches the statistics
      await ctx.route(/google-analytics\.com|googletagmanager\.com|analytics\.google\.com|doubleclick\.net|cloudflareinsights\.com/, (r) => r.abort());
      const page = await ctx.newPage();
      await page.goto(site + p, { waitUntil: 'load' });
      const frame = await (await page.waitForSelector('iframe[src*="/demo/app.html"]')).contentFrame();
      await frame.waitForSelector('#app > *', { state: 'attached' });
      // at 390 the demo is below the first screen: bring it into view the way a visitor would, before the tour starts
      if (mobile) await page.evaluate(() => { const f = document.querySelector('iframe[src*="/demo/app.html"]'); window.scrollTo(0, f.getBoundingClientRect().top + window.scrollY - 60); });
      const geo = await page.evaluate(() => {
        const f = document.querySelector('iframe[src*="/demo/app.html"]').getBoundingClientRect();
        const since = [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && /2024/.test(e.textContent))[0];
        const s = since && since.getBoundingClientRect();
        return { iframe: [f.x, f.y + window.scrollY, f.width, f.height].map(Math.round), since: s ? [Math.round(s.top + window.scrollY), Math.round(s.bottom + window.scrollY)] : null };
      });
      const y0 = await page.evaluate(() => window.scrollY);
      let worst = null;
      for (let t = 0; t < loop; t += 1000) {
        await page.waitForTimeout(1000);
        const s = await page.evaluate(() => ({ y: window.scrollY, active: document.activeElement && document.activeElement.tagName }));
        if (s.y !== y0 || s.active === 'IFRAME') { worst = `${t / 1000 + 1}s: scrollY ${y0} -> ${s.y}, active ${s.active}`; break; }
      }
      const moved = await frame.evaluate(() => ({ cur: !!document.getElementById('tour-cur') }));
      if (worst) failures.push(`[${where}] ${worst}`);
      console.log(`${where}: iframe x,y,w,h ${geo.iframe.join(',')}; since line y ${geo.since ? geo.since.join('-') : 'not found'}; scrollY held at ${y0}; ${worst ? 'FAILED' : 'focus stayed outside the iframe'}; tour pointer ${moved.cur ? 'present' : 'absent'}`);
      await ctx.close();
  })));
} finally { await browser.close(); }
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`home-tour: ok (${site})`);
