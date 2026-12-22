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
const codeMirrorLicense = {
  LICENSE: '05c6130cda97e7600ca91427a41e8a065efcf82365fc0293e7de80faec494c07',
};
const lezerLicense = {
  LICENSE: '568902fb66eaf1f11750e966b33fd7b5d7c618e65af09f35ef843635bcf5f1ba',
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
  ['@codemirror/autocomplete@6.20.4', codeMirrorLicense],
  ['@codemirror/commands@6.11.2', codeMirrorLicense],
  ['@codemirror/lang-css@6.3.1', codeMirrorLicense],
  ['@codemirror/lang-html@6.4.12', codeMirrorLicense],
  ['@codemirror/lang-javascript@6.2.5', codeMirrorLicense],
  ['@codemirror/lang-json@6.0.2', codeMirrorLicense],
  ['@codemirror/lang-markdown@6.5.3', codeMirrorLicense],
  ['@codemirror/language@6.13.1', codeMirrorLicense],
  ['@codemirror/lint@6.9.8', codeMirrorLicense],
  ['@codemirror/search@6.7.3', codeMirrorLicense],
  ['@codemirror/state@6.7.6', codeMirrorLicense],
  ['@codemirror/streamparser@6.0.0', codeMirrorLicense],
  ['@codemirror/view@6.44.4', codeMirrorLicense],
  [
    '@codemirror/lang-yaml@6.1.4',
    { LICENSE: '8ac9cfc9c82c397298c2139028d2474d8e0470f2092a97edddccf353bc5d4d36' },
  ],
  ['@lezer/common@1.5.7', lezerLicense],
  ['@lezer/css@1.3.9', lezerLicense],
  ['@lezer/highlight@1.2.5', lezerLicense],
  ['@lezer/html@1.3.14', lezerLicense],
  ['@lezer/javascript@1.5.8', lezerLicense],
  ['@lezer/lr@1.4.14', lezerLicense],
  [
    '@lezer/json@1.0.3',
    { LICENSE: '7e744ae18ef84389d576469a5781172b0d50b7981111109f6da7cbc6b4188288' },
  ],
  [
    '@lezer/markdown@1.8.3',
    { LICENSE: '54bd812a6d334e0c438b78a43cea74b67e882739fd3450115ddc7c52be5706c1' },
  ],
  [
    '@lezer/yaml@1.1.0',
    { LICENSE: '8cb910abd2a5463466b7c31958b39d6787ebf9e9f299598266b814bc90dd076b' },
  ],
  [
    '@marijn/find-cluster-break@1.0.4',
    { LICENSE: '9360b00fdd091f05c783b568bdd46c679c41b72415599252de98949462ea1acb' },
  ],
  ['crelt@1.0.7', { LICENSE: '23852ebf6aef7fadffc92514b3c5df163a8651f2c3ed0dbb494cb49d93bd5de5' }],
  [
    'style-mod@4.1.5',
    { LICENSE: 'cb4474e26547397169061d3586c00022cda5330a1b64fa13e872319f3b63aff1' },
  ],
  ['acorn@8.19.2', { LICENSE: '76a876cf886ff9be2a8b5e2e86514fed06223c8c9f0c1e9ee9606e93841e00b7' }],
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
