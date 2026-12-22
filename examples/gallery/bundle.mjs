import { copyFileSync, rmSync } from 'node:fs';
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

await bundle(
  import.meta.dirname,
  {
    entryPoints: ['gallery.tsx', 'gallery.css'],
    inject: ['dist/examples.ts'],
  },
  notices,
);
rmSync(join(dist, 'examples.ts'));
copyFileSync(join(import.meta.dirname, 'index.html'), join(dist, 'index.html'));
