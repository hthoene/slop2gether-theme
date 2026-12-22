import { copyFileSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import lock from '../package-lock.json' with { type: 'json' };
import { fontNotice, reviewedFile, themeRoot, writeNotices } from './notices.mjs';

const root = join(import.meta.dirname, '..');
const metaLicense = { LICENSE: 'da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93' };
const reviewed = new Map([
  ['react@19.3.1', metaLicense],
  ['react-dom@19.3.1', metaLicense],
  ['scheduler@0.28.0', metaLicense],
  [
    'esbuild@0.28.2',
    { 'LICENSE.md': 'b40ec5baec7bb34fa5b1c09521fa3cd52d5fad7adafed74932a2010d3612a681' },
  ],
]);

function packageNotice(directory) {
  const { name, version, license } = JSON.parse(
    readFileSync(join(directory, 'package.json'), 'utf8'),
  );
  const key = `${name}@${version}`;
  const files = reviewed.get(key);
  const location = relative(root, directory).split(sep).join('/');
  const locked = lock.packages[location];
  if (!files || license !== 'MIT' || locked?.version !== version || locked.license !== license) {
    throw new Error(`Review bundled dependency and license: ${key} in ${location}`);
  }
  for (const file of readdirSync(directory)) {
    if (
      /^(licen[sc]e|notice|copyright|copying|authors)/i.test(file) &&
      !Object.hasOwn(files, file)
    ) {
      throw new Error(`Review additional notice: ${key}/${file}`);
    }
  }
  const texts = Object.entries(files).map(([file, hash]) =>
    reviewedFile(join(directory, file), hash).toString().trimEnd(),
  );
  return { key, text: texts.join('\n\n') };
}

function packageDirectory(file) {
  const parts = file.split(sep);
  const start = parts.lastIndexOf('node_modules') + 1;
  if (start) return parts.slice(0, start + (parts[start].startsWith('@') ? 2 : 1)).join(sep);
}

function bundledInputs(metafile) {
  const paths = new Set();
  for (const output of Object.values(metafile.outputs)) {
    for (const [file, input] of Object.entries(output.inputs)) {
      if (input.bytesInOutput > 0) paths.add(file);
    }
  }
  return [...paths].sort();
}

function bundleNotices(directory, metafile) {
  const packages = new Set();
  const sections = [];
  const credits = new Set();
  for (const path of bundledInputs(metafile)) {
    const file = resolve(directory, path);
    const dependency = packageDirectory(file);
    if (dependency) packages.add(dependency);
    else if (file === join(themeRoot, 'fonts/MonaSans.woff2')) sections.push(fontNotice());
    else if (!/\.(?:[cm]?[jt]sx?|css|json)$/.test(path))
      throw new Error(`Unreviewed asset: ${path}`);

    // CommonJS wrappers and interop helpers are injected outside the metafile's input list.
    if (metafile.inputs[path].format === 'cjs') {
      packages.add(dirname(fileURLToPath(import.meta.resolve('esbuild/package.json'))));
    }
    if (path.endsWith('/react-dom/cjs/react-dom-client.production.js')) {
      const banner = 'Modernizr 3.0.0pre (Custom Build) | MIT';
      if (!readFileSync(file, 'utf8').includes(banner))
        throw new Error('Review React DOM event detection.');
      credits.add(`React DOM event detection: ${banner}
https://github.com/Modernizr/Modernizr/blob/v3.0.0/LICENSE
The MIT permission and warranty terms above also apply to this code.`);
    }
  }
  const licenses = new Map();
  for (const directory of packages) {
    const { key, text } = packageNotice(directory);
    if (!licenses.has(text)) licenses.set(text, new Set());
    licenses
      .get(text)
      .add(key.startsWith('esbuild@') ? key + ' (JavaScript runtime helpers)' : key);
  }
  for (const [text, names] of licenses) sections.push([...names].sort().join(', ') + '\n\n' + text);
  return [...sections, ...credits];
}

export async function bundle(directory, options, extraNotices = []) {
  const { metafile } = await build({
    absWorkingDir: directory,
    bundle: true,
    loader: { '.woff2': 'file' },
    minify: true,
    outdir: 'dist',
    metafile: true,
    ...options,
  });
  const dist = join(directory, 'dist');
  const sections = bundleNotices(directory, metafile);
  copyFileSync(join(themeRoot, 'fonts/OFL.txt'), join(dist, 'OFL.txt'));
  writeNotices(dist, [...sections, ...extraNotices]);
}
