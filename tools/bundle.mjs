import { copyFileSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import lock from '../package-lock.json' with { type: 'json' };
import { fontNotice, reviewedFile, themeRoot, writeNotices } from './notices.mjs';

const root = join(import.meta.dirname, '..');
const metaLicense = { LICENSE: 'da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93' };
const proseMirrorLicense = {
  LICENSE: 'ef0b452ced6304db2ce78ca66de1fc7b97bab05bc1750c95df359ed3fe1d65c8',
};
const reviewed = new Map([
  ['react@19.3.1', metaLicense],
  ['react-dom@19.3.1', metaLicense],
  ['scheduler@0.28.0', metaLicense],
  ['prosemirror-commands@1.7.3', proseMirrorLicense],
  ['prosemirror-history@1.5.3', proseMirrorLicense],
  ['prosemirror-keymap@1.2.3', proseMirrorLicense],
  ['prosemirror-model@1.26.0', proseMirrorLicense],
  ['prosemirror-schema-list@1.6.1', proseMirrorLicense],
  ['prosemirror-state@1.4.4', proseMirrorLicense],
  ['prosemirror-transform@1.13.1', proseMirrorLicense],
  ['prosemirror-view@1.45.0', proseMirrorLicense],
  [
    'orderedmap@2.1.1',
    { LICENSE: '869c30f368eb08735e779027b9f4bc9fea2f39624351856aebe42741f0bc0884' },
  ],
  [
    'rope-sequence@1.3.4',
    { LICENSE: '530424aebdd0e73f53238d1f89df250057bc8d8ce090cf5954197fadce5bf226' },
  ],
  [
    'w3c-keyname@2.2.8',
    { LICENSE: '869c30f368eb08735e779027b9f4bc9fea2f39624351856aebe42741f0bc0884' },
  ],
  [
    'path-bool@1.0.5',
    { LICENSE: 'f8d12101c0bd28e62735dac142820b0678847e8938e62f1d4017d06ce63c985a' },
  ],
  [
    'gl-matrix@3.4.4',
    { 'LICENSE.md': 'af62d31a0cdc1bf95d5e19428c3e0de368b727d9d5b6b6cdb466f8a52e68ad06' },
  ],
  [
    'esbuild@0.28.2',
    { 'LICENSE.md': 'b40ec5baec7bb34fa5b1c09521fa3cd52d5fad7adafed74932a2010d3612a681' },
  ],
]);

// These packages ship prebuilt files that contain other packages. Bundler metadata cannot show them.
const embedded = new Map([['path-bool', ['gl-matrix']]]);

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
  for (const directory of [...packages]) {
    for (const name of embedded.get(basename(directory)) ?? []) {
      packages.add(join(dirname(directory), name));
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
  return metafile;
}
