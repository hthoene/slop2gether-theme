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
    const packaged = source.replaceAll(
      '](../examples/',
      '](https://github.com/hthoene/slop2gether-theme/blob/main/examples/',
    );
    writeFileSync(join(output, spec), packaged);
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
  writeThemeNotices();
  writeFileSync(
    join(root, 'packages/theme/index.css'),
    ["@import './base.css';", ...imports, ''].join('\n'),
  );
  writeFileSync(join(root, 'packages/react/src/index.ts'), [...exports, ''].join('\n'));
}
