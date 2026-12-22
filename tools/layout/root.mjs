import { appPage, withPage } from '../browser/page.mjs';

const page = appPage(
  'tools/layout/root.html',
  `<!doctype html>
  <style>body { font-size: 20px; }</style>
  <link rel="stylesheet" href="/packages/theme/base.css">
  <link rel="stylesheet" href="/packages/theme/components/button.css">
  <body><button class="s2g-button">Save</button></body>`,
);

// Serialized into the page by DevTools.
function measureSizes() {
  const { document, getComputedStyle } = globalThis;
  const { documentElement: html, body } = document;
  const button = document.querySelector('button');
  const size = (element) => parseFloat(getComputedStyle(element).fontSize);
  const themed = { html: [html], body: [body], 'html and body': [html, body] };
  return ['', '87.5%'].flatMap((rootSize) => {
    html.style.fontSize = rootSize;
    return Object.entries(themed).map(([place, elements]) => {
      for (const element of [html, body]) {
        element.toggleAttribute('data-s2g-theme', false);
        if (elements.includes(element)) element.dataset.s2gTheme = 'keynote';
      }
      const sizes = [size(html), size(body), size(button), button.offsetHeight];
      return { place, rootSize, sizes: sizes.join(' ') };
    });
  });
}

/** The theme leaves the root size, and with it every rem, to the browser or the project. */
export async function checkRootSize(browser, { width, height }) {
  const results = await withPage(
    browser,
    page,
    { width, height, newWindow: true },
    async (call) => {
      const { result } = await call('Runtime.evaluate', {
        expression: `(${measureSizes})()`,
        returnByValue: true,
      });
      return result.value;
    },
  );
  const [text, control] = width < 640 ? [16, 44] : [14, 36];
  for (const { place, rootSize, sizes } of results) {
    const scale = rootSize ? 0.875 : 1;
    const expected = [16, text, text, control].map((size) => size * scale);
    // Layout rounds the height of the control to whole pixels.
    expected.push(Math.round(expected.pop()));
    const label = `theme on ${place}, ${width}px, root size ${rootSize || 'of the browser'}`;
    if (sizes === expected.join(' ')) {
      console.log(`OK ${label}`);
      continue;
    }
    console.error(
      `${label}: root, text, button text and height are ${sizes}, not ${expected.join(' ')}`,
    );
    process.exitCode = 1;
  }
}
