import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import core from '../catalog/core.json' with { type: 'json' };
import { writeThemeNotices } from './notices.mjs';

const root = join(import.meta.dirname, '..');
const entries = join(root, 'catalog/entries');
const files = readdirSync(entries)
  .filter((file) => file.endsWith('.json'))
  .sort();

function readEntry(file) {
  const component = JSON.parse(readFileSync(join(entries, file), 'utf8'));
  if (component.spec !== file.replace(/\.json$/, '.md')) {
    throw new Error(`catalog/entries/${file} must match its spec filename.`);
  }
  return component;
}

// Keep the original cascade, then append independent entries in a stable order.
export const components = [...core.components, ...files.map(readEntry)];

function moduleNames() {
  const names = new Set();
  const modules = new Set();
  for (const { name, useWhen, selector, spec } of components) {
    if (
      !/^[A-Z][A-Za-z0-9]*$/.test(name) ||
      !useWhen?.trim() ||
      !selector?.trim() ||
      !/^[a-z][a-z0-9-]*\.md$/.test(spec)
    ) {
      throw new Error(`Invalid catalog entry for ${spec}.`);
    }
    const slug = spec.slice(0, -3);
    if (names.has(name) || modules.has(slug)) {
      throw new Error(`Duplicate catalog entry for ${name} or ${spec}.`);
    }
    names.add(name);
    modules.add(slug);
    for (const path of [
      `catalog/${spec}`,
      `packages/theme/components/${slug}.css`,
      `packages/react/src/${slug}.tsx`,
    ]) {
      if (!existsSync(join(root, path))) throw new Error(`Missing component file: ${path}`);
    }
  }
  return [...modules];
}

function writeCatalog() {
  const output = join(root, 'packages/theme/catalog');
  const manifest = JSON.stringify({ components }, null, 2) + '\n';
  writeFileSync(join(root, 'catalog/manifest.json'), manifest);

  mkdirSync(output, { recursive: true });
  const specs = new Set(components.map(({ spec }) => spec));
  for (const file of readdirSync(output)) {
    if (file.endsWith('.md') && !specs.has(file)) rmSync(join(output, file), { force: true });
  }
  writeFileSync(join(output, 'manifest.json'), manifest);
  for (const spec of specs) {
    const source = readFileSync(join(root, 'catalog', spec), 'utf8');
    const packaged = source
      .replaceAll(
        '](../examples/',
        '](https://github.com/hthoene/slop2gether-theme/blob/main/examples/',
      )
      .replaceAll('](../packages/theme/', '](../')
      .replaceAll('](../packages/react/', '](../../react/');
    writeFileSync(join(output, spec), packaged);
  }
}

const helpers = ['component-texts', 'language'];

// Collect every exported `<component>Texts` object, including those of shared parts.
function writeComponentTexts() {
  const source = join(root, 'packages/react/src');
  const groups = readdirSync(source).flatMap((file) => {
    if (!file.endsWith('.tsx')) return [];
    const text = readFileSync(join(source, file), 'utf8');
    return [...text.matchAll(/^export const (\w+)Texts\b/gm)].map(([, name]) => ({
      name,
      key: name[0].toUpperCase() + name.slice(1),
      module: file.slice(0, -4),
    }));
  });
  groups.sort((a, b) => (a.key < b.key ? -1 : 1));
  const lines = [
    ...groups.map(({ name, module }) => `import { ${name}Texts } from './${module}.js';`),
    '',
    '/** English defaults of every component, keyed by component name. */',
    'export const componentTexts = {',
    ...groups.map(({ name, key }) => `  ${key}: ${name}Texts,`),
    '};',
    '',
    'export type ComponentTexts = typeof componentTexts;',
  ];
  writeFileSync(join(source, 'component-texts.ts'), [...lines, ''].join('\n'));
}

// Only modules in this folder have package subpaths, so other source files stay internal.
function writePublicModules(modules) {
  const output = join(root, 'packages/react/src/public');
  mkdirSync(output, { recursive: true });
  const files = new Set(modules.map((slug) => `${slug}.ts`));
  for (const file of readdirSync(output)) {
    if (!files.has(file)) rmSync(join(output, file));
  }
  for (const slug of modules) {
    writeFileSync(join(output, `${slug}.ts`), `export * from '../${slug}.js';\n`);
  }
}

if (import.meta.main) {
  const modules = moduleNames();
  const imports = modules.map((slug) => `@import './components/${slug}.css';`);
  // Check the required pair at compile time and include additional public helpers and types.
  const exports = modules.flatMap((slug, index) => {
    const { name } = components[index];
    const source = `'./${slug}.js'`;
    const named = `export { ${name}, type ${name}Props } from ${source};`;
    const wrapped = `export {\n  ${name},\n  type ${name}Props,\n} from ${source};`;
    return [named.length > 100 ? wrapped : named, `export * from ${source};`];
  });
  writeCatalog();
  writePublicModules([...modules, ...helpers]);
  writeComponentTexts();
  writeThemeNotices();
  writeFileSync(
    join(root, 'packages/theme/index.css'),
    ["@import './base.css';", ...imports, ''].join('\n'),
  );
  writeFileSync(
    join(root, 'packages/react/src/index.ts'),
    [...exports, ...helpers.map((slug) => `export * from './${slug}.js';`), ''].join('\n'),
  );
}
