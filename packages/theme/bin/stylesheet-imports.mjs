import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const localImport = /(?:^|;)\s*@import\s*(?:url\(\s*)?(['"]?)(?:\.\/)?([\w-]+\.css)\1(?=[\s);])/gi;

export function stylesheetImports({ spec }) {
  const stylesheet = `components/${spec.replace(/\.md$/, '.css')}`;
  const direct = [];
  const indirect = [];
  const files = new Set([stylesheet]);

  // Set iteration visits newly added files after all previously discovered imports.
  for (const file of files) {
    const path = join(import.meta.dirname, '..', file);
    const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const imports = file === stylesheet ? direct : indirect;
    for (const [, , name] of css.matchAll(localImport)) {
      const dependency = `components/${name}`;
      if (files.has(dependency)) continue;
      files.add(dependency);
      imports.push(dependency);
    }
  }
  return { stylesheet, direct, indirect };
}

export function formatStylesheetImports({ name, stylesheet, direct, indirect }) {
  return [
    `${name}\t${stylesheet}`,
    `Direct: ${direct.join(', ') || 'none'}`,
    `Indirect: ${indirect.join(', ') || 'none'}`,
  ].join('\n');
}
