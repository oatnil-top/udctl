import {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useIsBrowser from '@docusaurus/useIsBrowser';
import Translate, {translate} from '@docusaurus/Translate';
import {useColorMode} from '@docusaurus/theme-common';

import versionConfig from '../../version.json';
import styles from './butler.module.css';
import hero from './home-hero.module.css';

/**
 * Homepage: one screen, the headline row and the playable demo, then the site footer.
 *
 * Everything that used to follow the demo (platform tiles, agent-setup pill, intro film,
 * "What is udctl", showcase, Alfred, engine row, architecture diagram, CTA) was taken out
 * on the owner's word, 2026-12-31. The page is meant to stay this short: new sections go
 * on their own pages. The whole page, demo included, is light or dark with the site.
 */
function FirstScreen() {
  const {siteConfig: {tagline}, i18n: {currentLocale}} = useDocusaurusContext();
  // The playable demo (static/demo/app.html, ud card 053adfb3). Not useBaseUrl:
  // the language travels in ?lang=, and one address serves both locales. A plain
  // <a>/<iframe>, because it is a static file and not a Docusaurus route.
  const demoUrl = `/demo/app.html?lang=${currentLocale === 'zh-Hans' ? 'zh' : 'en'}`;
  // The embedded demo reads the mode from this page by itself (app.html). A window of its
  // own cannot, so the link carries it; the server does not know it, hence isBrowser.
  const {colorMode} = useColorMode();
  const fullWindowUrl = useIsBrowser() ? `${demoUrl}&theme=${colorMode}` : demoUrl;
  return (
    <div className={hero.heroBleed}>
      <header className={hero.hero}>
        <div className={hero.body}>
          <div className={hero.top}>
            <div>
              {/*
                The headline is the product name in BOTH locales — the chosen layout
                (slogan as the subtitle, master's default 2026-08-29) keeps the
                reference's structure, and the reference's headline is its product
                name. The ZH cost is real and known: the biggest line a Chinese
                reader sees is a Latin word, and the Chinese claim sits one line
                below it. Promoting the slogan into the headline is the one change
                that buys that back, and it is a structural change, not a copy edit.
              */}
              <h1 className={hero.h1}>udctl</h1>

              {/*
                EN renders siteConfig.tagline itself (docusaurus.config.ts), not a
                copy of it: the previous literal here was pasted from the tagline
                and silently went stale when the tagline changed on 2026-09-19
                (ud card 674aa679). master 2026-09-20: the homepage uses the new
                slogan. ZH resolves the same key through code.json home5.hero.sub,
                which since 2026-09-20 carries the Chinese slogan (noun 工作空间,
                master's word, card 674aa679); before that it held the sentence
                master approved verbatim on 2026-08-29, 「把一切放回你手里」, plus
                the entry list. There is no zh tagline in docusaurus.config.ts, so
                the zh sentence is kept in step with the EN tagline by hand.
              */}
              <p className={hero.sub}>
                <Translate id="home5.hero.sub">{tagline}</Translate>
              </p>
            </div>
            <div>
              <div className={hero.ctas}>
                <Link className={hero.ctaPrimary} to="/download">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true">
                    <path d="M12 3v12M7.5 10.5L12 15l4.5-4.5M4 19.5h16" />
                  </svg>
                  <Translate id="home5.hero.ctaDownload">Download for macOS</Translate>
                </Link>
                {/* master 2026-10-07 (ud card 20efddc7): "Read the docs" became these two.
                    Docs stay reachable from the navbar (Docs) and the footer (Getting Started).
                    Try online goes to the hosted app's login, the same entry /download uses. */}
                <Link className={hero.ctaSecondary} href="https://app.udctl.com/#/login">
                  <Translate id="home5.hero.ctaTryOnline">Try online</Translate>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true">
                    <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
                  </svg>
                </Link>
                <Link className={hero.ctaSecondary} to="/self-hosting">
                  <Translate id="home5.hero.ctaSelfHost">Self-host</Translate>
                </Link>
              </div>
              {/* Order follows our own download page, not the reference's. The
                  "Built since September 2024" trust signal lived on the first
                  screen until the 2026-08-29 copied-hero redesign (d9f0567c)
                  pushed the old hero below the fold; master 2026-09-28 wanted it
                  back on the first screen, so it rides this fine line.
                  The date is verifiable — first ud-next-web commit is 2024-09-22.
                  It was still here but read as gone (faint, tail of the platform
                  list), so since 5b4c4abb it is its own brighter span. */}
              <p className={hero.fine}>
                <Translate id="home5.hero.finePlatforms">Available for macOS, Windows, and Linux</Translate>
                <span className={hero.fineSep}> · </span>
                <span className={hero.fineSince}>
                  <Translate id="home5.hero.fineSince">Built since September 2024</Translate>
                </span>
              </p>
            </div>
          </div>

          <p className={hero.demoLink}>
            <a href={fullWindowUrl} target="_blank" rel="noopener">
              <Translate id="home8.demo.fullWindow">Open in a full window</Translate>
            </a>
          </p>
          <iframe
            className={hero.demoFrame}
            src={`${demoUrl}&embed=1`}
            title={translate({id: 'home8.demo.frameTitle', message: 'Playable udctl demo'})}
          />
        </div>
      </header>
    </div>
  );
}

/**
 * Structured data for the homepage (audit efb0ebf3 #6). Two nodes in one graph:
 * the Organization is what search engines attach the brand ("udctl", read
 * "UnDercontrol") and the sameAs profiles to; the SoftwareApplication is what
 * lets a result carry the app category / price / platforms. `name` is not
 * translated on purpose — the brand token is the same in every locale — while
 * the description reuses the localized meta description so the two never drift.
 */
function homepageJsonLd(description: string): string {
  const url = 'https://udctl.com';
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${url}/#organization`,
        name: 'udctl',
        alternateName: 'UnDercontrol',
        url,
        logo: `${url}/img/favicon.svg`,
        sameAs: [
          'https://github.com/oatnil-top',
          'https://www.npmjs.com/package/@oatnil/ud',
          'https://t.me/+4hZC0GtTe1syYzhl',
          'https://chromewebstore.google.com/detail/undercontrol-web-clipper/mckkbigikfkoeddpcbhdmpncoljoagog',
        ],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${url}/#software`,
        name: 'udctl',
        alternateName: 'UnDercontrol',
        description,
        url,
        downloadUrl: `${url}/download`,
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'macOS, Windows, Linux, iOS, Android, Web',
        // version.json is the download pointer the release skill pushes (Phase 3
        // Step 6) once binaries are live, so the version here moves with it and
        // is never edited by hand. It is the desktop/web train; mobile and CLI
        // patch builds can differ.
        softwareVersion: versionConfig.version,
        // Wording from blog-writer (card 85ecfe87); English in both locales.
        featureList: [
          'kubectl-style CLI (ud get, describe, apply, patch, delete)',
          'Tasks, notes, accounts, expenses, incomes and budgets in one server',
          'Kanban boards defined as saved queries',
          'Dispatch AI coding agents (Claude Code, Codex, OpenCode) from a task comment',
          'Group sharing with admin and member roles',
          'Self-hosted with one Docker command (linux/amd64, linux/arm64)',
          'Web, desktop (macOS, Windows, Linux), iOS beta and Android clients',
        ],
        offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Free for personal use'},
        author: {'@id': `${url}/#organization`},
      },
    ],
  });
}

export default function Home(): ReactNode {
  // The zh homepage gets the zh social card; every other page falls back to
  // themeConfig.image. react-helmet-async keeps the last og:image, so this
  // overrides the site-wide one instead of adding a second tag.
  const {i18n: {currentLocale}, siteConfig: {url}} = useDocusaurusContext();
  const socialCard = `${url}/img/social-card${currentLocale === 'zh-Hans' ? '.zh-Hans' : ''}.png?v=2`;
  // The meta description is the category-definition sentence written for search
  // engines and AI answers (sentence A, master 2026-10-11, card 63d43d95), NOT the
  // hero slogan: it supersedes the 2026-10-09 rule that the two be identical
  // (card 9dd430df). The hero keeps siteConfig.tagline. Use the sentence verbatim;
  // the same text lives in docs/intro, static/llms.txt, GitHub, npm and Homebrew.
  // This one string also feeds og:/twitter:description (via Layout) and the JSON-LD.
  const metaDescription = translate({
    id: 'homepage.description',
    message:
      'udctl (UnDercontrol) is a self-hostable workspace for tasks, notes and expenses, with a kubectl-style CLI (`ud`) and AI coding agents you dispatch from a task comment.',
    description: 'The homepage meta description',
  });
  // The homepage <title> is the whole string and STARTS with the brand: iPhone
  // Safari's address-bar suggestion shows about 38 Latin characters, and the old
  // `${headline} | udctl` cut off before the name (master 2026-11-22, card
  // 88ddfef5). So Layout gets no title prop (the theme would append ` | udctl`)
  // and the tags are set here; this <Head> renders after the theme's and wins.
  // Keep it within ~33 Latin characters / ~20 CJK: 39 still lost three letters
  // on a 402pt-wide iPhone 17. Wording follows docs/intro.
  const pageTitle = translate({
    id: 'homepage.title',
    message: 'udctl - Workspace with AI agents',
    description: 'The homepage <title>, complete (no site-name suffix is appended). Must start with udctl and stay short enough for a phone address bar.',
  });
  return (
    <Layout description={metaDescription}>
      <Head>
        <title>{pageTitle}</title>
        <meta property="og:title" content={pageTitle} />
        <meta name="twitter:title" content={pageTitle} />
        <meta property="og:image" content={socialCard} />
        <meta name="twitter:image" content={socialCard} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:description" content={metaDescription} />
        <script type="application/ld+json">{homepageJsonLd(metaDescription)}</script>
      </Head>
      <main className={styles.scope}>
        <FirstScreen />
      </main>
    </Layout>
  );
}
