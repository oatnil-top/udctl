import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {ExternalLink} from 'lucide-react';

import {DISCUSSIONS_URL, ISSUES_URL, TESTFLIGHT_URL, type L} from '@site/src/data/beta';
import styles from './beta.module.css';

/**
 * The full text behind the bar on top of every page. Terms: see src/data/beta.ts.
 * Prices stay on /docs/pricing, their one place; the trial's end date stays on /self-hosting.
 */
export default function BetaPage(): ReactNode {
  const {i18n} = useDocusaurusContext();
  const zh = i18n.currentLocale === 'zh-Hans';
  const t = (l: L) => (zh ? l.zh : l.en);

  return (
    <Layout
      title={t({en: 'Beta testers wanted', zh: '招募内测用户'})}
      description={t({
        en: 'GitHub feedback we confirm earns a udctl Team license, free forever. The first 100 iOS beta testers keep the app free after launch.',
        zh: '在 GitHub 提反馈，我们回复确认后，送永久免费的 udctl 团队版 license。前 100 名 iOS 内测用户，App 上线后永久免费。',
      })}>
      <main className={styles.page}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>{t({en: 'Beta testers wanted', zh: '招募内测用户'})}</p>
          <h1 className={styles.title}>
            {t({en: 'udctl is looking for beta testers who use agents every day.', zh: 'udctl 在找每天都用 agent 的人来内测。'})}
          </h1>
          <p className={styles.lede}>
            {t({
              en: 'udctl is already free for individuals and for teams of up to 3. For beta testers there are two gifts on top, both free forever.',
              zh: '个人和 3 人以内的团队，udctl 本来就免费。来内测还有两份礼物，都是永久免费。',
            })}
          </p>
        </header>

        <div className={styles.offers}>
          <section className={styles.offer}>
            <h2>{t({en: 'Give feedback, get a Team license', zh: '提反馈，送团队版 license'})}</h2>
            <p>
              {t({
                en: 'Use udctl, then tell us on GitHub what you think. Once we confirm your feedback with a reply, you get a Team license, free forever.',
                zh: '用过 udctl 之后，在 GitHub 上提一条反馈。我们回复确认后，送你一张永久免费的团队版 license。',
              })}
            </p>
            <p>
              {t({
                en: 'A Team license is for your own server: up to 20 people, with PostgreSQL, S3 storage and the admin dashboard. ',
                zh: '团队版 license 用在你自己部署的服务器上：最多 20 人，可以用 PostgreSQL、S3 存储和管理后台。',
              })}
              <Link to="/docs/pricing">{t({en: 'See pricing', zh: '看定价'})}</Link>
            </p>
            <p>
              {t({
                en: 'Open an issue for a problem, or start a discussion for ideas and impressions. Both count. Our reply will tell you how to get the license.',
                zh: '遇到问题就提 Issue，想法和使用感受发到讨论区，两边都算。怎么领取，我们会在回复里告诉你。',
              })}
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
                {t({en: 'Open an issue', zh: '提 Issue'})}
                <ExternalLink size={14} strokeWidth={2} />
              </a>
              <a className={styles.ghost} href={DISCUSSIONS_URL} target="_blank" rel="noopener noreferrer">
                {t({en: 'Go to Discussions', zh: '去讨论区'})}
                <ExternalLink size={14} strokeWidth={2} />
              </a>
            </div>
          </section>

          <section className={styles.offer}>
            <h2>{t({en: 'First 100 iOS testers keep the app free', zh: '用 iOS 版，前 100 名永久免费'})}</h2>
            <p>
              {t({
                en: 'For the first 100 iOS beta testers, the app stays free forever after it launches. People who join now count too, until the 100 places are taken.',
                zh: '前 100 名 iOS 内测用户，App 正式上线后永久免费。现在加入的也算，满 100 名为止。',
              })}
            </p>
            <p>
              {t({
                en: 'The beta runs on Apple’s TestFlight. Open the link on your iPhone to install it.',
                zh: '内测通过苹果的 TestFlight 进行，在 iPhone 上打开链接就能安装。',
              })}
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href={TESTFLIGHT_URL} target="_blank" rel="noopener noreferrer">
                {t({en: 'Join on TestFlight', zh: '通过 TestFlight 加入'})}
                <ExternalLink size={14} strokeWidth={2} />
              </a>
            </div>
          </section>
        </div>

        <p className={styles.note}>
          {t({
            en: 'Want to try the licensed features first? The ',
            zh: '想先试试 license 里的功能？',
          })}
          <Link to="/self-hosting">{t({en: 'self-hosting page', zh: '自部署页面'})}</Link>
          {t({
            en: ' has a trial license anyone can use. That one has an end date; the one you get for feedback is yours for good.',
            zh: '有一张人人可用的试用 license。那张有截止日期，提反馈送的这张永久免费。',
          })}
        </p>
      </main>
    </Layout>
  );
}
