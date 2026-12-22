// Use the packed packages like another project would. Nothing may come from this checkout.
// Pass a directory to keep the archives once they pass.
import { execFile, execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { promisify } from 'node:util';
import { build } from 'esbuild';
import { components } from '../components.mjs';

const root = join(import.meta.dirname, '../..');
const project = mkdtempSync(join(tmpdir(), 's2g-packages-'));
const modules = join(project, 'node_modules');
const scope = join(modules, '@slop2gether');
const [output] = process.argv.slice(2);
const slugs = components.map(({ spec }) => spec.slice(0, -3));

function report(message) {
  console.error(message);
  process.exitCode = 1;
}

function install(name) {
  const args = ['pack', '--json', '--ignore-scripts', '--offline', '--pack-destination', project];
  const cwd = join(root, 'packages', name);
  const [{ filename }] = JSON.parse(execFileSync('npm', args, { cwd, encoding: 'utf8' }));
  const target = join(scope, name);
  mkdirSync(target, { recursive: true });
  const archive = join(project, filename);
  execFileSync('tar', ['-xzf', archive, '-C', target, '--strip-components=1']);
}

function keepArchives() {
  mkdirSync(output, { recursive: true });
  for (const archive of globSync(join(project, '*.tgz'))) {
    copyFileSync(archive, join(output, basename(archive)));
  }
}

function linkDependencies() {
  for (const entry of globSync(['*', '@*/*'], { cwd: join(root, 'node_modules') })) {
    if (entry.startsWith('@slop2gether') || /^@[^/]+$/.test(entry)) continue;
    mkdirSync(dirname(join(modules, entry)), { recursive: true });
    symlinkSync(join(root, 'node_modules', entry), join(modules, entry));
  }
}

function checkLinks() {
  for (const file of globSync(['*/*.md', '*/catalog/*.md'], { cwd: scope })) {
    const text = readFileSync(join(scope, file), 'utf8');
    for (const [, target] of text.matchAll(/\]\((?![a-z]+:|#)([^)#\s]+)/g)) {
      const path = join(scope, dirname(file), target);
      if (!existsSync(path)) report(`${file} links to ${target}, which is not in the package.`);
    }
  }
}

function checkTools() {
  const run = (tool, ...args) => {
    const path = join(scope, 'theme/bin', `${tool}.mjs`);
    return execFileSync(process.execPath, [path, ...args], { cwd: project, encoding: 'utf8' });
  };
  run('find-component', 'choose', 'several');
  run('find-token', '--component', 'Button');
  return run('component-imports', '--css', 'Button', 'DateField');
}

const options = {
  absWorkingDir: project,
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  loader: { '.woff2': 'file' },
  logLevel: 'error',
  minify: true,
  outdir: join(project, 'dist'),
  define: { 'process.env.NODE_ENV': '"production"' },
};

// Count what a page loads up front. Editors and languages arrive later through dynamic imports.
async function initialSize(contents) {
  const stdin = { contents, resolveDir: project, loader: 'tsx' };
  const result = await build({ ...options, stdin, splitting: true, metafile: true, write: false });
  const { outputs } = result.metafile;
  const pending = [Object.keys(outputs).find((path) => outputs[path].entryPoint === '<stdin>')];
  const loaded = new Set();
  let bytes = 0;
  for (const path of pending) {
    if (loaded.has(path)) continue;
    loaded.add(path);
    bytes += outputs[path].bytes;
    const chunks = outputs[path].imports.filter(({ kind }) => kind === 'import-statement');
    pending.push(...chunks.map((chunk) => chunk.path));
  }
  return bytes;
}

async function checkClientBundles(css) {
  writeFileSync(join(project, 'all.css'), "@import '@slop2gether/theme';\n");
  writeFileSync(join(project, 'some.css'), css);
  const all = slugs.map((slug) => `export * from '@slop2gether/react/${slug}';`).join('\n');
  const button = (path) => `import { Button } from '${path}'; console.log(<Button>Save</Button>);`;
  const [, , single, fromRoot] = await Promise.all([
    build({ ...options, entryPoints: ['all.css', 'some.css'] }),
    initialSize(all),
    initialSize(button('@slop2gether/react/button')),
    initialSize(button('@slop2gether/react')),
  ]);
  // esbuild keeps a few modules that it shares with dynamic imports. Vite drops them too.
  if (fromRoot > single + 20_000) {
    report(`One button from the package root takes ${fromRoot} bytes instead of ${single}.`);
  }
}

// Load every module with React's server build. Client modules become references there.
const clientReferences = {
  name: 'client-references',
  setup({ onLoad }) {
    onLoad({ filter: /@slop2gether\/react\/dist\/.*\.js$/ }, ({ path }) => {
      const source = readFileSync(path, 'utf8');
      if (!/^['"]use client['"]/.test(source)) return;
      const names = [...source.matchAll(/^export (?:const|function) (\w+)/gm)].map(([, n]) => n);
      const passed = [...source.matchAll(/^export \{([^}]+)\}/gm)].flatMap(([, list]) =>
        list.split(',').map((name) => name.trim().split(' as ').at(-1)),
      );
      return {
        contents: [...names, ...passed.filter(Boolean)]
          .map((name) => `export const ${name} = Symbol('${name}');`)
          .join('\n'),
      };
    });
  },
};

async function checkServerModules() {
  const outfile = join(project, 'server.mjs');
  const banner = "import { createRequire } from 'node:module';";
  await build({
    ...options,
    outdir: undefined,
    outfile,
    stdin: { contents: "export * from '@slop2gether/react';", resolveDir: project },
    platform: 'node',
    conditions: ['react-server'],
    plugins: [clientReferences],
    banner: { js: `${banner}const require = createRequire(import.meta.url);` },
  });
  const library = await import(outfile);
  const { Hero, Button } = library;
  if (typeof Button !== 'symbol') report('Button has to start with “use client”.');
  const element = Hero?.render?.({ heading: 'North Point', description: 'At dusk' }, null);
  if (element?.type !== 'section' && element?.type !== 'div' && element?.type !== 'header') {
    report('Hero no longer renders in a server component.');
  }
}

async function checkTypes() {
  const lines = slugs.map((slug, index) => {
    const { name } = components[index];
    return `export type { ${name}Props } from '@slop2gether/react/${slug}';`;
  });
  const usage = [
    "import { Button } from '@slop2gether/react';",
    "import { LanguageProvider } from '@slop2gether/react/language';",
    "import { SearchField } from '@slop2gether/react/languages/de';",
    "import { GermanProvider } from '@slop2gether/react/languages/de-provider';",
    "import { registerTexts } from '@slop2gether/theme/components/language.mjs';",
    "import * as german from '@slop2gether/theme/languages/de.mjs';",
    "registerTexts('de', german);",
    'export const app = (',
    '  <GermanProvider locale="de-AT">',
    '    <LanguageProvider texts={{ SearchField }}><Button>Sichern</Button></LanguageProvider>',
    '  </GermanProvider>',
    ');',
  ];
  writeFileSync(join(project, 'app.tsx'), [...lines, ...usage].join('\n'));
  const compilerOptions = {
    strict: true,
    noEmit: true,
    jsx: 'react-jsx',
    module: 'esnext',
    moduleResolution: 'bundler',
    target: 'es2022',
    lib: ['es2024', 'dom', 'dom.iterable'],
    types: [],
  };
  writeFileSync(join(project, 'tsconfig.json'), JSON.stringify({ compilerOptions }));
  const compiler = join(root, 'node_modules/typescript/bin/tsc');
  try {
    await promisify(execFile)(process.execPath, [compiler, '-p', project]);
  } catch ({ stdout }) {
    report(`Types fail in another project.\n${stdout.split('\n').slice(0, 20).join('\n')}`);
  }
}

try {
  for (const name of ['theme', 'react']) install(name);
  linkDependencies();
  checkLinks();
  const css = checkTools();
  await Promise.all([checkClientBundles(css), checkServerModules(), checkTypes()]);
  if (output && !process.exitCode) keepArchives();
  if (!process.exitCode) console.log(`OK packages in ${relative(tmpdir(), project)}`);
} finally {
  rmSync(project, { recursive: true, force: true });
}
