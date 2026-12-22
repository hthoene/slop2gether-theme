import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { URL } from 'node:url';
import { bundle } from '../../tools/bundle.mjs';
import { reviewedFile } from '../../tools/notices.mjs';
import { libraryImports } from './library-imports.mjs';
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
    entryPoints: [
      { in: 'main.tsx', out: 'gallery' },
      { in: 'single-example.tsx', out: 'single-example' },
      { in: 'gallery.css', out: 'gallery' },
    ],
    inject: ['dist/media.ts'],
    format: 'esm',
    splitting: true,
    chunkNames: 'chunks/[name]-[hash]',
    plugins: [libraryImports],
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
for (const file of loadedWith('main.tsx', inputs)) {
  if (inputs[file].imports.some(({ path }) => path === library)) {
    throw new Error(
      `Import from "@slop2gether/react/<component>" in ${file}. It loads at startup.`,
    );
  }
}

/** Keep opening the gallery and each card light. Slow phones feel both. */
const limits = { start: { files: 16, kilobytes: 900 }, card: { files: 40, kilobytes: 420 } };
const atStart = loadedWith('dist/gallery.js', outputs);

function checkSize(name, files, limit) {
  const kilobytes = Math.ceil(files.reduce((sum, file) => sum + outputs[file].bytes, 0) / 1024);
  if (files.length <= limit.files && kilobytes <= limit.kilobytes) return;
  throw new Error(
    `${name} loads ${kilobytes} KB in ${files.length} scripts. The limit is ${limit.kilobytes} KB ` +
      `in ${limit.files}. Load large parts on demand or import fewer modules.`,
  );
}

checkSize('The gallery', [...atStart], limits.start);
for (const [file, { entryPoint }] of Object.entries(outputs)) {
  if (!/\.(?:example|template)\.tsx$/.test(entryPoint)) continue;
  const files = [...loadedWith(file, outputs)].filter((path) => !atStart.has(path));
  checkSize(entryPoint, files, limits.card);
}

// Request every startup file at once instead of discovering them one after another.
const preloads = [...atStart]
  .filter((file) => file !== 'dist/gallery.js')
  .map((file) => `    <link rel="modulepreload" href="${file.slice('dist/'.length)}" />\n`);
for (const file of Object.keys(outputs).filter((path) => path.endsWith('.woff2'))) {
  const href = file.slice('dist/'.length);
  preloads.push(
    `    <link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />\n`,
  );
}
const page = readFileSync(join(import.meta.dirname, 'index.html'), 'utf8');
writeFileSync(
  join(dist, 'example.html'),
  page.replace('gallery.js', 'single-example.js').replace('Component gallery', 'Single example'),
);
writeFileSync(join(dist, 'index.html'), page.replace('  </head>', preloads.join('') + '  </head>'));
