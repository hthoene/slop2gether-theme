import { writeFile } from 'node:fs/promises';
import { URL } from 'node:url';
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Newsletters } from './dist/Newsletters.js';

await build({
  absWorkingDir: import.meta.dirname,
  entryPoints: ['dist/client.js', 'newsletters.css'],
  bundle: true,
  minify: true,
  outdir: 'dist',
  entryNames: '[name].bundle',
});

for (const mode of ['keynote', 'daylight']) {
  const app = renderToString(createElement(Newsletters, { initialMode: mode }));
  await writeFile(
    new URL(`./dist/${mode}.html`, import.meta.url),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Dispatch — Newsletter settings</title>
    <link rel="stylesheet" href="newsletters.bundle.css">
    <script defer src="client.bundle.js"></script>
  </head>
  <body style="margin: 0">
    <div id="app" data-mode="${mode}">${app}</div>
  </body>
</html>`,
  );
}
