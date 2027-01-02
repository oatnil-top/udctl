/**
 * Click analytics -> GA4, shared by the pages and by the site-wide listener in
 * src/clientModules/conversions.ts. These are the events starred as key events
 * in GA4 (property "undercontrol"):
 *
 *   file_download   an installer link was clicked (sent by src/pages/download.tsx;
 *                   .exe comes from GA4's enhanced measurement)
 *   select_content  an install command was copied. This name is used for nothing
 *                   else, because GA4 stars a name, not a name plus parameters:
 *                   another select_content would inflate the key event.
 *   open_web_app    a link to app.udctl.com was clicked. The last step this site
 *                   can see on the way to an account: signing up happens in the
 *                   app, and the apps load no analytics (/privacy).
 *
 * Parameters carry fixed ids and our own URLs only. Never send the copied text
 * (it holds license tokens, and may hold what a visitor typed), nor the query or
 * hash of a link.
 *
 * Docusaurus's gtag plugin injects window.gtag; absent (SSR, blocked, dev) =
 * silent no-op.
 */
type Gtag = (command: 'event', name: string, params: Record<string, string>) => void;

export function gaEvent(name: string, params: Record<string, string>): void {
  const gtag = typeof window !== 'undefined' ? (window as {gtag?: Gtag}).gtag : undefined;
  if (typeof gtag === 'function') gtag('event', name, params);
}

/** First match wins, so the more specific patterns come first. */
const INSTALL_COMMANDS: [RegExp, string][] = [
  [/ud config onboarding --done/, 'agent-prompt'],
  [/\bhelm install\b/, 'helm'],
  [/\bimage:\s*lintao0o0\//, 'docker-compose'],
  [/\bdocker run\b[\s\S]*lintao0o0\//, 'docker'],
  [/\bnpm (?:i|install)\b.*@oatnil\/ud-server\b/, 'npm-server'],
  [/\bnpm (?:i|install)\b.*@oatnil\/ud\b/, 'npm'],
  [/\bbrew install --cask undercontrol\b/, 'brew-cask'],
  [/\bbrew install (?:\S+\/)?ud-server\b/, 'brew-server'],
  [/\bbrew install (?:\S+\/)?ud(?![\w-])/, 'brew-cli'],
];

/** Which way of installing udctl a snippet is, or null when it installs nothing of ours. */
export function installCommandId(code: string): string | null {
  return INSTALL_COMMANDS.find(([pattern]) => pattern.test(code))?.[1] ?? null;
}

/** Call from a copy button; does nothing for a snippet that is not an install command. */
export function trackInstallCopy(code: string): void {
  const id = installCommandId(code);
  if (id) gaEvent('select_content', {content_type: 'install_command', item_id: id});
}
