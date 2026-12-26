import { globSync, readFileSync } from 'node:fs';
import { components } from '../components.mjs';
import { ignored } from './ignore.mjs';

const names = new Set(components.map(({ name }) => name));

// Component styles apply below the theme attribute, never to the element that carries it.
for (const file of globSync('**/*.md', { exclude: [...ignored, 'packages/theme/catalog/**'] })) {
  const source = readFileSync(file, 'utf8');
  for (const { 0: tag, 1: name, index } of source.matchAll(
    /<(\w+)\s[^<>]*\bdata-s2g-theme\b[^<>]*/g,
  )) {
    if (!names.has(name) && !/\bclass(?:Name)?="(?:[^"]*\s)?s2g-/.test(tag)) continue;
    const line = source.slice(0, index).split('\n').length;
    console.error(`${file}:${line}: Move data-s2g-theme from <${name}> to an element around it.`);
    process.exitCode = 1;
  }
}
