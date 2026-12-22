import { readdirSync, readFileSync } from 'node:fs';
import { appPage } from '../browser/page.mjs';

const imports = JSON.stringify({ imports: { '@slop2gether/theme/': '/packages/theme/' } });

/** A page for plain HTML. Modules resolve to the theme in this repository. */
export function markupPage(html = '') {
  const page = `<!doctype html>
    <html lang="en">
      <title>Catalog example</title>
      <link rel="stylesheet" href="/examples/gallery/dist/gallery.css" />
      <script type="importmap">${imports}</script>
      <body><h1>Slop2gether</h1><h2>Example</h2><div id="example">${html}</div></body>
    </html>`;
  return appPage('catalog/example.html', page);
}

/** Read the plain HTML examples of the catalog. */
export function markupExamples() {
  return readdirSync('catalog')
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const text = readFileSync(`catalog/${file}`, 'utf8');
      const blocks = [...text.matchAll(/^```html\n(.*?)^```/gms)].map(([, html]) => html);
      return (
        blocks
          .map((html, index) => ({ name: `catalog/${file}#${index + 1}`, html }))
          // Snippets without a mode are parts of a larger example.
          .filter(({ html }) => html.includes('data-s2g-theme'))
      );
    });
}
