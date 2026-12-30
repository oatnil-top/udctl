import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import type {Props} from '@theme/AnnouncementBar/Content';

import {BAR} from '@site/src/data/beta';
import styles from './styles.module.css';

/**
 * Replaces the theme's content slot only. The theme takes one HTML string from the config
 * for every locale; this one picks the language and links to the page of that language.
 * On/off, colours, the close button and its memory stay with themeConfig.announcementBar.
 */
export default function AnnouncementBarContent({className, ...props}: Props): ReactNode {
  const {i18n} = useDocusaurusContext();
  const lang = i18n.currentLocale === 'zh-Hans' ? 'zh' : 'en';
  return (
    <div {...props} className={clsx(styles.content, className)}>
      {BAR.text[lang]} <Link to="/beta">{BAR.link[lang]}</Link>
    </div>
  );
}
