// Questions about the whole theme rather than one component, answered by the package guides.
const theme = '../README.md';
const react = '../../react/README.md';

export const guides = [
  {
    title: 'Switch between light and dark',
    words:
      'theme mode dark light keynote daylight switch toggle switcher system flash color scheme',
    path: `${theme}#switch-between-light-and-dark`,
  },
  {
    title: 'Change the accent color',
    words: 'accent brand color colour primary theme custom palette customize tokens',
    path: `${theme}#change-the-accent-color`,
  },
  {
    title: 'Use another language',
    words:
      'language locale translate translation german deutsch i18n internationalization texts switcher',
    path: `${theme}#use-another-language`,
  },
  {
    title: 'Use Next.js and other server renderers',
    words: 'next nextjs next.js server rendering ssr rsc use client components hydration remix',
    path: `${react}#use-nextjs-and-other-server-renderers`,
  },
  {
    title: 'Use plain HTML without a build step',
    words: 'html import map importmap static server cdn no build script vanilla javascript setup',
    path: `${theme}#plain-html-without-a-build-step`,
  },
  {
    title: 'Fit the theme into existing styles',
    words: 'reset global globals css tailwind conflict existing styles layer body font fonts',
    path: `${theme}#fit-the-theme-into-existing-styles`,
  },
];

export function findGuides(terms) {
  return guides.filter(({ words }) => {
    const known = words.split(' ');
    return terms.every((term) => known.includes(term));
  });
}
