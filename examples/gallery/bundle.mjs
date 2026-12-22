import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { URL } from 'node:url';
import { bundle } from '../../tools/bundle.mjs';
import { reviewedFile } from '../../tools/notices.mjs';
import media from './media.json' with { type: 'json' };

const dist = join(import.meta.dirname, 'dist');
const notices = [
  `NASA photographs and Apollo 8 quotations
Source of Bill Anders' remarks in the magazine feature: NASA, Only on Earth
https://www.nasa.gov/podcasts/curious-universe/only-on-earth/
No NASA endorsement is implied. See NASA's media usage guidelines, including
restrictions on commercial use of images of identifiable people:
https://www.nasa.gov/nasa-brand-center/images-and-media/`,
];

for (const name of Object.keys(media).sort()) {
  const { credit, source, sha256 } = media[name];
  if (!credit?.trim() || !source?.trim() || (name.endsWith('.jpg') && !URL.canParse(source))) {
    throw new Error(`Missing credit or source: ${name}`);
  }
  reviewedFile(join(dist, name), sha256);
  notices.push(`${name} — ${credit}\n${source}`);
}

rmSync(join(dist, 'chunks'), { recursive: true, force: true });
const { inputs, outputs } = await bundle(
  import.meta.dirname,
  {
    entryPoints: ['gallery.tsx', 'single-example.tsx', 'gallery.css'],
    inject: ['dist/media.ts'],
    format: 'esm',
    splitting: true,
    chunkNames: 'chunks/[name]-[hash]',
  },
  notices,
);
for (const name of ['examples.ts', 'media.ts', 'parts'])
  rmSync(join(dist, name), { recursive: true });

/** Follow static imports only. Examples and code load later. */
function loadedWith(start, files) {
  const loaded = new Set([start]);
  for (const file of loaded) {
    for (const { path, kind } of files[file].imports) {
      if (kind === 'import-statement' && files[path]) loaded.add(path);
    }
  }
  return loaded;
}

const library = '../../packages/react/dist/index.js';
for (const file of loadedWith('gallery.tsx', inputs)) {
  if (inputs[file].imports.some(({ path }) => path === library)) {
    throw new Error(
      `Import from "@slop2gether/react/<component>" in ${file}. It loads at startup.`,
    );
  }
}

// Request every startup file at once instead of discovering them one after another.
const preloads = [...loadedWith('dist/gallery.js', outputs)]
  .filter((file) => file !== 'dist/gallery.js')
  .map((file) => `    <link rel="modulepreload" href="${file.slice('dist/'.length)}" />\n`);
const page = readFileSync(join(import.meta.dirname, 'index.html'), 'utf8');
writeFileSync(
  join(dist, 'example.html'),
  page.replace('gallery.js', 'single-example.js').replace('Component gallery', 'Single example'),
);
writeFileSync(join(dist, 'index.html'), page.replace('  </head>', preloads.join('') + '  </head>'));
