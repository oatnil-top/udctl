import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

import styles from './history.module.css';

/**
 * History page (ud task 66a15ba4): a timeline of how udctl was built, from 2024.
 *
 * Editorial rules, and the reason every entry carries `source`:
 * - Each entry is backed by a repository + commit (or a release tag / a dated
 *   design doc). The sources were read with `gh api` / `git log` on 2026-12-13;
 *   the early repositories are private, so the hash is what lets anyone with
 *   access check the line. No source, no entry.
 * - A "why" is written only where the repo wrote one down (the Go migration
 *   plan). The other switches have no recorded reason, so none is given.
 * - Repositories from before 2024 are left out on purpose: the owner dates the
 *   history from 2024.
 * Copy is a single-file {en, zh} map (same pattern as configuration.tsx), so
 * there is no zh page mirror to keep in sync.
 */

type L = {en: string; zh: string};
type Kind = 'arch' | 'product' | 'release';

type Entry = {
  date: string; // YYYY-MM-DD, the commit / tag / doc date
  kind: Kind;
  title: L;
  body: L;
  source: string[]; // repository + commit, tag, or file; language-neutral
};

const KIND_LABEL: Record<Kind, L> = {
  arch: {en: 'Architecture', zh: '架构'},
  product: {en: 'Product', zh: '产品'},
  release: {en: 'Release', zh: '发版'},
};

const ENTRIES: Entry[] = [
  {
    date: '2024-05-06',
    kind: 'arch',
    title: {en: 'First backend: NestJS + Prisma', zh: '第一个后端:NestJS + Prisma'},
    body: {
      en: 'The first code for the project is an API on NestJS 10 with Prisma, started from the official nest-typescript-starter template. The first entity it models is an account.',
      zh: '项目最早的代码是一个 API,NestJS 10 加 Prisma,从官方 nest-typescript-starter 模板起步。它建的第一个实体是账户。',
    },
    source: ['undercontrol-api ba71dbc52 "create account entity"', 'undercontrol-api 4481da6d4 "Add prisma"'],
  },
  {
    date: '2024-06-02',
    kind: 'arch',
    title: {en: 'Next.js + NestJS in one monorepo', zh: 'Next.js + NestJS 放进一个 monorepo'},
    body: {
      en: 'A pnpm monorepo with a Next.js 14 web app and the NestJS + Prisma server side by side, plus Kubernetes manifests. This "Next + Nest" pair is the architecture the product runs on for the next fifteen months. The same day the frontend calls the backend for the first time and shadcn/ui is added.',
      zh: '一个 pnpm monorepo,Next.js 14 网页端和 NestJS + Prisma 服务端并排，另有 Kubernetes 部署清单。这套「Next + Nest」组合是之后十五个月产品运行的架构。当天前端第一次调通后端，并加上了 shadcn/ui。',
    },
    source: ['undercontrol 76dc06b02 "Mono repo init"', 'undercontrol bd68adca7 "Frontend call backend succused"'],
  },
  {
    date: '2024-09-22',
    kind: 'arch',
    title: {en: 'Split into a web repo and a server repo', zh: '拆成网页端和服务端两个仓库'},
    body: {
      en: 'The monorepo is split in two: a Next.js 14 web app and a NestJS 10 server. The server moves from Prisma to TypeORM.',
      zh: 'monorepo 拆成两个仓库:Next.js 14 网页端和 NestJS 10 服务端。服务端的 ORM 从 Prisma 换成了 TypeORM。',
    },
    source: ['ud-next-web c3a396cb9 "init"', 'ud-server 841e5c67d "init" (2024-09-23)', 'undercontrol 6e56cdbe7 last commit (2024-09-22)'],
  },
  {
    date: '2025-02-27',
    kind: 'arch',
    title: {en: 'A Turborepo try-out', zh: '试了一次 Turborepo'},
    body: {
      en: 'The web app, the server and a shared types package are put into one Turborepo workspace. The repository is active for a month.',
      zh: '网页端、服务端和一个共享类型包放进同一个 Turborepo 工作区。这个仓库活跃了一个月。',
    },
    source: ['ud-mono d14bcf32c "init with turbo repo"', 'ud-mono 575fce1ef last commit (2025-03-27)'],
  },
  {
    date: '2025-03-28',
    kind: 'arch',
    title: {en: 'The NestJS server continues on its own', zh: 'NestJS 服务端单独继续'},
    body: {
      en: 'The server is developed in its own repository again, still NestJS 10 with TypeORM, for about three months.',
      zh: '服务端回到单独的仓库继续开发，仍是 NestJS 10 加 TypeORM,持续约三个月。',
    },
    source: ['server bcf935dcc "init"', 'server 8c0cc1b05 last commit (2025-06-27)'],
  },
  {
    date: '2025-07-03',
    kind: 'arch',
    title: {en: 'Everything in one repository', zh: '前后端合进一个仓库'},
    body: {
      en: 'The NestJS server and the Next.js web app are brought into a single repository. This is the repository udctl is still built from today.',
      zh: 'NestJS 服务端和 Next.js 网页端合进同一个仓库。udctl 到今天仍在这个仓库里开发。',
    },
    source: ['ud-all-in-one 320efd69f "init"'],
  },
  {
    date: '2025-09-02',
    kind: 'arch',
    title: {en: 'The Go backend begins', zh: 'Go 后端开工'},
    body: {
      en: 'Work starts on a new backend in Go with the Gin framework. The migration plan written down in the repository gives the goals: self-hosting, so people keep their data on their own machine; lower resource use and better performance; running on different operating systems; more than one database (SQLite and PostgreSQL); a clean domain-driven structure; and business logic that is easier to unit-test.',
      zh: '开始用 Go 和 Gin 框架写新后端。仓库里写下的迁移计划给出了目标：能自己部署，数据留在自己的机器上；更低的资源占用和更好的性能；能跑在不同的操作系统上；支持多种数据库(SQLite 和 PostgreSQL);清晰的领域驱动结构；业务逻辑更容易做单元测试。',
    },
    source: ['ud-all-in-one b7f0c2c98 "init go"', 'docs/20251007_backend-migration-plan.md (2025-10-07)'],
  },
  {
    date: '2025-09-13',
    kind: 'release',
    title: {en: 'First release, v0.1.0', zh: '第一个发版 v0.1.0'},
    body: {
      en: 'The first version tag.',
      zh: '第一个版本 tag。',
    },
    source: ['ud-all-in-one tag v0.1.0'],
  },
  {
    date: '2025-09-21',
    kind: 'arch',
    title: {en: 'NestJS removed; Go is the only backend', zh: '删掉 NestJS,只剩 Go 后端'},
    body: {
      en: 'The NestJS server is deleted from the repository. From here on the backend is Go only.',
      zh: 'NestJS 服务端从仓库删除，此后后端只有 Go。',
    },
    source: ['ud-all-in-one 2364ed5a2 "remove nestjs"'],
  },
  {
    date: '2025-09-25',
    kind: 'product',
    title: {en: 'This website', zh: '这个官网'},
    body: {
      en: 'The documentation site you are reading starts, built with Docusaurus.',
      zh: '你正在看的这个文档站开工，用 Docusaurus 搭建。',
    },
    source: ['udctl 7ad95e783 "init"'],
  },
  {
    date: '2025-11-10',
    kind: 'arch',
    title: {en: 'A Vite + React single-page app replaces Next.js', zh: 'Vite + React 单页应用取代 Next.js'},
    body: {
      en: 'A new web frontend in Vite, React and TypeScript, with Tailwind CSS, shadcn/ui and Zustand. The layout and the login page are moved over from Next.js the next day. The Next.js app is retired on 2025-12-05.',
      zh: '新的网页前端:Vite、React、TypeScript,配 Tailwind CSS、shadcn/ui 和 Zustand。第二天把布局和登录页从 Next.js 迁了过来。Next.js 应用在 2025-12-05 退役。',
    },
    source: [
      'ud-all-in-one cdd350398 "Create Vite + React SPA"',
      'ud-all-in-one 1a845f33d "Migrate Next.js layout to Vite SPA" (2025-11-10)',
      'ud-all-in-one 6ef100208 Next.js app renamed to ud-next-web-decommisioned (2025-12-05)',
    ],
  },
  {
    date: '2025-11-11',
    kind: 'product',
    title: {en: 'Desktop app', zh: '桌面端'},
    body: {
      en: 'An Electron desktop app that wraps the web frontend and starts the Go backend locally.',
      zh: 'Electron 桌面端，包住网页前端，并在本机启动 Go 后端。',
    },
    source: ['ud-all-in-one c67872238 "Add Electron desktop app wrapper"'],
  },
  {
    date: '2026-01-30',
    kind: 'product',
    title: {en: 'The ud command line', zh: 'ud 命令行'},
    body: {
      en: 'A terminal client with a TUI, written in Go, distributed through a Homebrew tap.',
      zh: '带 TUI 的终端客户端，用 Go 编写，通过 Homebrew tap 分发。',
    },
    source: ['ud-all-in-one 65113824a "add ud-cli terminal client with TUI"', 'homebrew-ud repository (2026-01-30)'],
  },
  {
    date: '2026-07-09',
    kind: 'product',
    title: {en: 'Mobile app', zh: '移动端'},
    body: {
      en: 'A mobile app built with Expo and React Native.',
      zh: '用 Expo 和 React Native 构建的移动端 App。',
    },
    source: ['ud-mobile 8803318fa "scaffold ud-mobile (Expo 57 + NativeWind + auth + login)"'],
  },
  {
    date: '2026-09-26',
    kind: 'arch',
    title: {en: 'The mobile app turns to native iOS', zh: '移动端转向原生 iOS'},
    body: {
      en: 'The mobile app focuses on iOS, and its screens are rebuilt in native SwiftUI, starting with the Inbox and the conversation page; the React Native versions of those screens are removed. The reason: the cross-platform layer did not work well enough across platforms, and its UI did not look good.',
      zh: '移动端把重心放到 iOS 上，页面改用原生 SwiftUI 重写，先从收件箱和对话页开始，这两页的 React Native 代码随之删除。原因是跨平台的兼容不好,UI 也不好看。',
    },
    source: [
      'ud-mobile cccbd65b "spike: SwiftUI Inbox root view (ud-inbox module)"',
      'ud-mobile 296de7d1 "the Inbox root is a whole SwiftUI page" (2026-09-27)',
      'ud-mobile 445d4d9f "conversation route mounts the native page; RN screen code removed" (2026-09-27)',
    ],
  },
];

// The two architectures the owner asked the page to contrast, read from the
// package.json / go.mod of the repositories cited above.
const STACKS: {when: L; web: string; server: L}[] = [
  {when: {en: '2024-06 to 2025-09', zh: '2024-06 至 2025-09'}, web: 'Next.js + React', server: {en: 'NestJS (Prisma, then TypeORM)', zh: 'NestJS(先 Prisma,后 TypeORM)'}},
  {when: {en: '2025-09 to 2025-11', zh: '2025-09 至 2025-11'}, web: 'Next.js + React', server: {en: 'Go + Gin', zh: 'Go + Gin'}},
  {when: {en: 'Since 2025-11', zh: '2025-11 至今'}, web: 'Vite + React + TypeScript', server: {en: 'Go + Gin (SQLite / PostgreSQL)', zh: 'Go + Gin(SQLite / PostgreSQL)'}},
];

const COPY = {
  metaTitle: {en: 'History', zh: '历史'},
  metaDesc: {
    en: 'How udctl (UnDercontrol) was built, from the first commit in 2024 to today: a timeline with the repository and commit behind each step.',
    zh: 'udctl(UnDercontrol)从 2024 年第一条提交到今天的开发和架构演进时间线，每一步都附仓库和提交号。',
  },
  eyebrow: {en: 'History', zh: '历史'},
  title: {en: 'From the first commit in 2024 to today', zh: '从 2024 年的第一条提交到今天'},
  lede: {
    en: 'udctl (UnDercontrol) started in May 2024 as a small expense tracker. This page follows how it was built, and how its architecture changed from Next.js + NestJS to a Go backend and a Vite + React frontend.',
    zh: 'udctl(UnDercontrol)从 2024 年 5 月的一个小记账工具起步。这一页按时间讲它是怎么做出来的，以及架构怎样从 Next.js + NestJS 变成 Go 后端加 Vite + React 前端。',
  },
  sourcesNote: {
    en: 'Every entry names the repository and commit (or release tag) it is based on. The early repositories are private. Where the reason for a change was never written down, the page does not guess one.',
    zh: '每个节点都写明依据的仓库和提交号(或发版 tag)。早期仓库是私有的。换架构的原因没有留下记录的，这一页不去猜。',
  },
  stackTitle: {en: 'Architecture, then and now', zh: '架构：当初和现在'},
  colWhen: {en: 'Period', zh: '时期'},
  colWeb: {en: 'Web frontend', zh: '网页前端'},
  colServer: {en: 'Backend', zh: '后端'},
  timelineTitle: {en: 'Timeline', zh: '时间线'},
  // Closing entry: deliberately no version and no date, so the page does not
  // go stale when it is not updated after each release (owner, task 66a15ba4).
  futureLabel: {en: 'Future', zh: '接下来'},
  futureTitle: {en: 'The story continues', zh: '故事还在继续'},
  futureBody: {
    en: 'New work keeps shipping in releases. This page records the turning points, not every version.',
    zh: '新的功能会随发版陆续上线。这一页只记转折点，不逐个记录版本。',
  },
  source: {en: 'Source', zh: '出处'},
};

export default function History(): ReactNode {
  const {i18n} = useDocusaurusContext();
  const zh = i18n.currentLocale === 'zh-Hans';
  const t = (l: L) => (zh ? l.zh : l.en);

  // Group by year so the long list reads as chapters.
  const years: [string, Entry[]][] = [];
  for (const e of ENTRIES) {
    const y = e.date.slice(0, 4);
    const last = years[years.length - 1];
    if (last && last[0] === y) last[1].push(e);
    else years.push([y, [e]]);
  }

  return (
    <Layout title={t(COPY.metaTitle)} description={t(COPY.metaDesc)}>
      <main className={styles.page}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>{t(COPY.eyebrow)}</p>
          <h1 className={styles.heroTitle}>{t(COPY.title)}</h1>
          <p className={styles.lede}>{t(COPY.lede)}</p>
          <p className={styles.note}>{t(COPY.sourcesNote)}</p>
        </header>

        <section className={styles.section}>
          <h2 className={styles.h2}>{t(COPY.stackTitle)}</h2>
          <div className={styles.stacks}>
            {STACKS.map((s) => (
              <div key={s.when.en} className={styles.stackRow}>
                <div className={styles.stackWhen}>{t(s.when)}</div>
                <div>
                  <span className={styles.stackLabel}>{t(COPY.colWeb)}</span>
                  {s.web}
                </div>
                <div>
                  <span className={styles.stackLabel}>{t(COPY.colServer)}</span>
                  {t(s.server)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>{t(COPY.timelineTitle)}</h2>
          {years.map(([year, entries]) => (
            <div key={year} className={styles.year}>
              <h3 className={styles.yearLabel}>{year}</h3>
              <ol className={styles.timeline}>
                {entries.map((e) => (
                  <li key={e.date + e.title.en} className={styles.item}>
                    <div className={styles.meta}>
                      <time dateTime={e.date}>{e.date}</time>
                      <span className={styles.kind}>{t(KIND_LABEL[e.kind])}</span>
                    </div>
                    <div className={styles.content}>
                      <h4 className={styles.itemTitle}>{t(e.title)}</h4>
                      <p className={styles.body}>{t(e.body)}</p>
                      <ul className={styles.sources} aria-label={t(COPY.source)}>
                        {e.source.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
          <div className={styles.year}>
            <h3 className={styles.yearLabel}>{t(COPY.futureLabel)}</h3>
            <ol className={styles.timeline}>
              <li className={`${styles.item} ${styles.future}`}>
                <div className={styles.meta} />
                <div className={styles.content}>
                  <h4 className={styles.itemTitle}>{t(COPY.futureTitle)}</h4>
                  <p className={styles.body}>{t(COPY.futureBody)}</p>
                </div>
              </li>
            </ol>
          </div>
        </section>
      </main>
    </Layout>
  );
}
