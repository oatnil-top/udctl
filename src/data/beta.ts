/**
 * The beta offer: the words of the bar on top of every page and of /beta, in both
 * languages. A public, lasting promise, worded with the owner on 2026-12-30: change the
 * terms only on the owner's word. The Pricing page carries one line that points here.
 *
 * Two separate gifts, never merge them: GitHub feedback we confirmed with a reply earns
 * the Team license; the iOS offer is the app staying free after its launch.
 */
export type L = {en: string; zh: string};

export const ISSUES_URL = 'https://github.com/oatnil-top/udctl/issues/new';
export const DISCUSSIONS_URL = 'https://github.com/oatnil-top/udctl/discussions';
// Same link as the Mobile section of src/pages/download.tsx.
export const TESTFLIGHT_URL = 'https://testflight.apple.com/join/st2TnaBF';

export const BAR: {text: L; link: L} = {
  text: {
    en: 'Beta testers wanted: GitHub feedback we confirm earns you a Team license, free forever.',
    zh: '招募内测用户：在 GitHub 提反馈，我们回复确认后，送永久免费的团队版 license。',
  },
  link: {en: 'How it works', zh: '看怎么参加'},
};
