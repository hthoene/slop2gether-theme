import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import theme from '../packages/theme/package.json' with { type: 'json' };

export const themeRoot = join(import.meta.dirname, '../packages/theme');
const filename = 'THIRD_PARTY_NOTICES.txt';

export function reviewedFile(file, digest) {
  const data = readFileSync(file);
  if (createHash('sha256').update(data).digest('hex') !== digest) {
    throw new Error(`Review the source and notices for changed file: ${file}`);
  }
  return data;
}

export function fontNotice() {
  const directory = join(themeRoot, 'fonts');
  for (const file of readdirSync(directory)) {
    if (!['MonaSans.woff2', 'OFL.txt'].includes(file))
      throw new Error(`Unreviewed font file: ${file}`);
  }
  reviewedFile(
    join(directory, 'MonaSans.woff2'),
    '62e40f6e14e5bbb97132b4513a4d97319ab6aaa46996cf46c7a9f357edadb662',
  );
  const license = reviewedFile(
    join(directory, 'OFL.txt'),
    '1eb33139d205c43cdfa3f5c8debc87275ca2ab5fff20fe05039a23e0e85111ed',
  );
  return `Mona Sans VF 2.027 (MonaSansVF[opsz,wght].woff2)
https://github.com/github/mona-sans

${license.toString().trimEnd()}`;
}

export function writeNotices(directory, sections) {
  const content = ['Third-party notices', ...sections].join('\n\n');
  writeFileSync(join(directory, filename), content + '\n');
}

export function writeThemeNotices() {
  if (!theme.files.includes(filename) || !theme.files.includes('fonts/*')) {
    throw new Error('Include the font and its notices in the theme package.');
  }
  writeNotices(themeRoot, [fontNotice()]);
}
