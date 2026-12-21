import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { stylesheetImports, stylesheetPath } from './stylesheet-imports.mjs';

function* declarations(file) {
  const path = join(import.meta.dirname, '..', file);
  const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];

  for (const [, statement, delimiter] of css.matchAll(/([^{};]*)([{};])/g)) {
    const text = statement.trim().replace(/\s+/g, ' ');
    if (delimiter === '{') {
      blocks.push(text);
    } else if (delimiter === '}') {
      blocks.pop();
    } else {
      const match = text.match(/^([\w-]+):\s*(.+)$/);
      if (match) yield { property: match[1], value: match[2], blocks };
    }
  }
}

export function themeTokens() {
  const tokens = new Map();
  for (const [file, scope] of [
    ['tokens.css', 'Shared'],
    ['modes/keynote.css', 'Keynote'],
    ['modes/daylight.css', 'Daylight'],
  ]) {
    for (const { property: name, value, blocks } of declarations(file)) {
      if (!name.startsWith('--s2g-')) continue;
      const conditions = blocks.filter((block) => block.startsWith('@'));
      if (!tokens.has(name)) tokens.set(name, []);
      tokens.get(name).push({ scope, conditions, value });
    }
  }
  return tokens;
}

// Stop at the closing parenthesis of var(), keeping nested CSS functions intact.
function fallback(text, start) {
  let depth = 1;
  for (let i = start; i < text.length; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')') depth--;
    if (!depth) return text.slice(start, i).trim();
  }
}

export function componentTokens(component, catalog, theme = themeTokens()) {
  const { name: scope, spec } = component;
  const source = readFileSync(join(catalog, spec), 'utf8');
  const documented = new Set(source.match(/--s2g-[\w-]+/g));
  const referenced = new Set();
  const local = new Map();

  function record(name, value, blocks) {
    if (theme.has(name)) {
      referenced.add(name);
      return;
    }
    if (!documented.has(name)) return;
    if (!local.has(name)) local.set(name, []);
    if (!value) return;
    const values = local.get(name);
    const conditions = blocks.filter((block, index) => index > 0 || block.startsWith('@'));
    const entry = { scope, conditions, value };
    if (!values.some((item) => isDeepStrictEqual(item, entry))) values.push(entry);
  }

  for (const { property, value, blocks } of declarations(stylesheetPath(component))) {
    if (property.startsWith('--s2g-')) record(property, value, blocks);
    for (const match of value.matchAll(/var\(\s*(--s2g-[\w-]+)\s*(,?)/g)) {
      const start = match.index + match[0].length;
      record(match[1], match[2] ? fallback(value, start) : undefined, blocks);
    }
  }

  return [
    ...Array.from(local, ([name, values]) => ({ name, values })),
    ...Array.from(referenced, (name) => ({ name, values: theme.get(name) })),
  ];
}

function componentsByPath(components) {
  return new Map(components.map((entry) => [stylesheetPath(entry), entry]));
}

function visitTokenSources(component, byPath, visit) {
  const { stylesheet, direct, indirect } = stylesheetImports(component);

  function collect(file, relation) {
    const source = byPath.get(file);
    if (source) visit({ component: source.name, relation }, source);
  }

  collect(stylesheet, 'self');
  for (const file of direct) collect(file, 'direct');
  for (const file of indirect) collect(file, 'indirect');
}

export function includeTokenImporters(components, matches) {
  const byPath = componentsByPath(matches);
  return components.flatMap((component) => {
    const sources = [];
    visitTokenSources(component, byPath, (origin) => sources.push(origin));
    return sources.length ? [{ ...component, sources }] : [];
  });
}

export function componentTokensWithImports(component, components, catalog, theme) {
  const local = new Map();
  const referenced = new Map();

  visitTokenSources(component, componentsByPath(components), (origin, source) => {
    for (const { name, values } of componentTokens(source, catalog, theme)) {
      const group = theme.has(name) ? referenced : local;
      if (!group.has(name)) group.set(name, { name, values, sources: [] });
      else if (group === local) group.get(name).values.push(...values);
      group.get(name).sources.push(origin);
    }
  });
  return [...local.values(), ...referenced.values()];
}

export function sharedThemeTokens(selected, components, catalog, includeImports) {
  const theme = themeTokens();
  const shared = new Map(Array.from(theme, ([name, values]) => [name, { name, values }]));
  for (const component of selected) {
    const tokens = includeImports
      ? componentTokensWithImports(component, components, catalog, theme)
      : componentTokens(component, catalog, theme);
    const used = new Map(tokens.map((token) => [token.name, token]));
    for (const [name, token] of shared) {
      if (!used.has(name)) {
        shared.delete(name);
      } else if (includeImports) {
        token.sources ??= [];
        for (const source of used.get(name).sources) {
          token.sources.push({ forComponent: component.name, ...source });
        }
      }
    }
    if (!shared.size) break;
  }
  return [...shared.values()];
}
