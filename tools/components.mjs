import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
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

const source = join(root, 'packages/react/src');

// Collect every exported `<component>Texts` object, including those of shared parts.
function writeComponentTexts() {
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
  return groups;
}

// List every component, not every file, so TypeScript reports a missing translation.
function writeLanguages(groups) {
  const modules = Object.groupBy(groups, ({ module }) => module);
  const output = join(source, 'public/languages');
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output);
  for (const entry of readdirSync(join(source, 'languages'), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const lines = Object.entries(modules).map(([module, texts]) => {
      const names = texts.map(({ key }) => key).join(', ');
      return `export { ${names} } from '../../languages/${entry.name}/${module}.js';`;
    });
    writeFileSync(join(output, `${entry.name}.ts`), [...lines, ''].join('\n'));
    writeProvider(join(output, `${entry.name}-provider.tsx`), entry.name);
  }
}

function writeProvider(file, language) {
  const name = new Intl.DisplayNames('en', { type: 'language' }).of(language).replace(/\W/g, '');
  const lines = [
    "'use client';",
    '',
    "import type { ReactNode } from 'react';",
    "import { LanguageProvider } from '../../language.js';",
    `import * as texts from './${language}.js';`,
    '',
    `export type ${name}ProviderProps = {`,
    `  /** Another locale for dates and numbers. The texts stay ${name}. */`,
    '  locale?: string;',
    '  children?: ReactNode;',
    '};',
    '',
    `/** All built-in texts in ${name}. Nest a LanguageProvider to replace some of them. */`,
    `export function ${name}Provider({ locale = '${language}', children }: ${name}ProviderProps) {`,
    '  return (',
    '    <LanguageProvider locale={locale} texts={texts}>',
    '      {children}',
    '    </LanguageProvider>',
    '  );',
    '}',
  ];
  writeFileSync(file, [...lines, ''].join('\n'));
}

// The scripts for plain pages keep all texts of a language in one file.
function writeThemeLanguageTypes() {
  const languages = join(root, 'packages/theme/languages');
  const declaration = readFileSync(join(root, 'packages/theme/components/language.d.mts'), 'utf8');
  const [, list] = declaration.match(/type ThemeTexts = \{([^}]*)\}/);
  const names = [...list.matchAll(/^ {2}(\w+):/gm)].map(([, name]) => name);
  const lines = [
    "import type { ThemeTexts } from '../components/language.mjs';",
    '',
    ...names.map((name) => `export const ${name}: ThemeTexts['${name}'];`),
  ];
  for (const file of readdirSync(languages).filter((name) => name.endsWith('.mjs'))) {
    writeFileSync(join(languages, `${parse(file).name}.d.mts`), [...lines, ''].join('\n'));
  }
}

// Only modules in this folder have package subpaths, so other source files stay internal.
function writePublicModules(modules) {
  const output = join(root, 'packages/react/src/public');
  mkdirSync(output, { recursive: true });
  const files = new Set(modules.map((slug) => `${slug}.ts`));
  for (const file of readdirSync(output)) {
    if (!files.has(file)) rmSync(join(output, file), { recursive: true });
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
  writeLanguages(writeComponentTexts());
  writeThemeLanguageTypes();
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
