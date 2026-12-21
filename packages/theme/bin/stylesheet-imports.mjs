import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const localImport = /(?:^|;)\s*@import\s*(?:url\(\s*)?(['"]?)(?:\.\/)?([\w-]+\.css)\1(?=[\s);])/gi;

export function stylesheetPath({ spec }) {
  return `components/${spec.replace(/\.md$/, '.css')}`;
}

function directImports(file) {
  const path = join(import.meta.dirname, '..', file);
  const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return Array.from(css.matchAll(localImport), ([, , name]) => `components/${name}`);
}

function traceImports(stylesheet, neighbors) {
  const direct = [];
  const indirect = [];
  const files = new Set([stylesheet]);

  // Set iteration visits newly added files after all previously discovered imports.
  for (const file of files) {
    const imports = file === stylesheet ? direct : indirect;
    for (const dependency of neighbors(file)) {
      if (files.has(dependency)) continue;
      files.add(dependency);
      imports.push(dependency);
    }
  }
  return { stylesheet, direct, indirect };
}

export function stylesheetImports(component) {
  return traceImports(stylesheetPath(component), directImports);
}

export function stylesheetImporters(component, components) {
  const names = new Map(components.map((entry) => [stylesheetPath(entry), entry.name]));
  const importers = new Map();
  const files = new Set(names.keys());
  for (const file of files) {
    for (const dependency of directImports(file)) {
      files.add(dependency);
      if (!importers.has(dependency)) importers.set(dependency, []);
      importers.get(dependency).push(file);
    }
  }

  const stylesheet = stylesheetPath(component);
  const { direct, indirect } = traceImports(stylesheet, (file) => importers.get(file) ?? []);
  const componentNames = (paths) => paths.map((path) => names.get(path)).filter(Boolean);
  return { stylesheet, direct: componentNames(direct), indirect: componentNames(indirect) };
}

export function formatStylesheetImports({ name, stylesheet, direct, indirect }) {
  return [
    `${name}\t${stylesheet}`,
    `Direct: ${direct.join(', ') || 'none'}`,
    `Indirect: ${indirect.join(', ') || 'none'}`,
  ].join('\n');
}
