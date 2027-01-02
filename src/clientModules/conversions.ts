/**
 * One click listener for the whole site, both locales. It covers what no page
 * component owns: links written in markdown, and the copy button of the theme's
 * code blocks (docs, blog). Pages with their own copy buttons (/download,
 * /self-hosting) report from the component instead; those buttons are not inside
 * a .theme-code-block, so nothing is counted twice.
 *
 * What the events mean: src/lib/analytics.ts.
 */
import {gaEvent, trackInstallCopy} from '../lib/analytics';

const APP_HOST = 'app.udctl.com';

function onClick(event: MouseEvent): void {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // GA4's enhanced measurement skips these: app.udctl.com is a subdomain of this
  // site, so to GA4 it is not an outbound click.
  const link = target.closest<HTMLAnchorElement>('a[href]');
  if (link?.hostname === APP_HOST) {
    gaEvent('open_web_app', {link_url: link.origin + link.pathname});
    return;
  }

  // The theme gives the copy button no stable class and translates its label; the
  // icon wrapper is what tells it from the word-wrap button next to it.
  // Release notes are left out: a command copied there updates an existing install.
  if (window.location.pathname.includes('/docs/release-notes')) return;
  const button = target.closest('.theme-code-block button');
  if (button?.querySelector('[class*="copyButtonIcons"]')) {
    // innerText, not textContent: lines are separated by <br>, which textContent drops,
    // gluing "@oatnil/ud" to the next line's "ud --version".
    trackInstallCopy(button.closest('.theme-code-block')?.querySelector('pre')?.innerText ?? '');
  }
}

// Capture phase: a handler that stops propagation cannot hide a click from us.
if (typeof document !== 'undefined') document.addEventListener('click', onClick, true);
