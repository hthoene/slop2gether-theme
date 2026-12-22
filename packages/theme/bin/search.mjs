import console from 'node:console';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import {
  componentNameHelp,
  lookupComponent,
  lookupPropsComponent,
  normalizeComponentName,
  suggestComponentNames,
} from './component-names.mjs';
import { findGuides } from './guides.mjs';
import {
  formatStylesheetImports,
  stylesheetImporters,
  stylesheetImports,
} from './stylesheet-imports.mjs';
import {
  componentTokens,
  componentTokensWithImports,
  includeTokenImporters,
  sharedThemeTokens,
  themeTokens,
} from './tokens.mjs';

function printUsage(print, command, usage, example, allowExamples) {
  print(`Usage: ${command} [--json] <${usage}>`);
  print(`Example: ${command} ${example}`);
  print(`Usage: ${command} [--json] --list`);
  if (allowExamples) {
    print(`Usage: ${command} [--json] --full-text [--lines] <search terms...>`);
    print('Include catalog Markdown and code examples.');
    print(`Usage: ${command} [--json] --code <html|react> [--lines] <search terms...>`);
    print('Search only HTML or React (TSX) examples.');
    print('Both searches require all terms to match one component, ignoring case.');
    print('Add --lines to show numbered catalog lines containing any search term.');
    print(`Example: ${command} --full-text --lines maxVisible`);
    print(`Example: ${command} --code react --lines ArticleTags maxVisible`);
    print(`Usage: ${command} [--json] --token <variable> [--include-imports]`);
    print('Add --include-imports to search direct and indirect imports and show sources.');
    print(`Example: ${command} --token --s2g-divider-color --include-imports`);
    print(`Usage: ${command} [--json] --imports <ComponentName>`);
    print('List component stylesheets imported directly and indirectly.');
    print(`Example: ${command} --imports PageHeader`);
    print(`Usage: ${command} [--json] --imported-by <ComponentName>`);
    print('List components that import this stylesheet directly and indirectly.');
    print(`Example: ${command} --imported-by Button`);
    print(`Usage: ${command} [--json] --related <ComponentName>`);
    print('List components linked from this catalog entry and when to use them.');
    print(`Example: ${command} --related Metric`);
    print(`Usage: ${command} [--json] --linked-by <ComponentName>`);
    print('List components whose catalog entries link to this one and when to use them.');
    print(`Example: ${command} --linked-by Metric`);
    print(`Usage: ${command} [--json] --spec [--for <html|react>] <ComponentName...>`);
    print('Add --for to leave out sections and code for the other language.');
    print(`Example: ${command} --spec --for react Button TextField`);
    print(`Usage: ${command} [--json] --example <html|react> <ComponentName...>`);
    print(`Example: ${command} --example react Button`);
  } else {
    printTokenUsage(print, command);
  }
  print(componentNameHelp);
}

function printTokenUsage(print, command) {
  print(`Usage: ${command} [--json] --values <search terms...>`);
  print('Search names and CSS values, including shared and conditional defaults and both modes.');
  print('All terms must match the same variable, ignoring case.');
  print(`Example: ${command} --values space 0.75rem`);
  print(`Usage: ${command} [--json] --differences [search terms...]`);
  print('List only variables whose declared CSS values differ between Keynote and Daylight.');
  print('Narrow the list by name or add --values to search names and values.');
  print(`Example: ${command} --differences --values accent "#303030"`);
  print(
    `Usage: ${command} [--json] --component <ComponentName> [--include-imports] ` +
      '[--local|--theme] [search terms...]',
  );
  print('Use --local for component variables or --theme for theme tokens used by the component.');
  print('Filter by variable name or CSS default. All terms must match, ignoring case.');
  print(`Example: ${command} --component Card --local padding space`);
  print(`Example: ${command} --component PageHeader --include-imports --local`);
  print(`Example: ${command} --component Card --differences surface raised`);
  print(`Usage: ${command} [--json] --shared <Component> <Component> ... [--include-imports]`);
  print('List theme tokens used by all selected components. Pass at least two distinct names.');
  print(`Example: ${command} --shared Button TextField`);
  print('Use --include-imports to follow direct and indirect imports and show sources.');
  print('Add --differences to keep tokens that differ between modes. This implies --theme.');
}

function readLanguage(args) {
  const index = args.indexOf('--for');
  if (index === -1) return;
  const language = args.splice(index, 2)[1];
  if (!['html', 'react'].includes(language) || !args.includes('--spec')) {
    console.error('Use --for html or --for react with --spec and component names.');
    process.exit(2);
  }
  return language;
}

function readCatalogFormat(args) {
  for (const option of ['--spec', '--imports', '--imported-by', '--related', '--linked-by']) {
    const index = args.indexOf(option);
    if (index === -1) continue;
    args.splice(index, 1);
    if (args.some((arg) => arg.startsWith('--') && arg !== '--json' && arg !== '--help')) {
      console.error(`Use ${option} once with a single catalog name and optional --json.`);
      process.exit(2);
    }
    return option === '--spec' ? 'markdown' : option.slice(2);
  }
  return readExampleFormat(args, '--example');
}

function readExampleFormat(args, option) {
  const index = args.indexOf(option);
  if (index === -1) return;
  const format = args.splice(index, 2)[1];
  if (!['html', 'react'].includes(format) || args.includes(option)) {
    const query = option === '--example' ? 'a component name' : 'search terms';
    console.error(`Use ${option} once with html or react and ${query}.`);
    process.exit(2);
  }
  return format;
}

function readCatalogSearch(args, format) {
  const code = readExampleFormat(args, '--code');
  const fullText = args.includes('--full-text');
  const lines = args.includes('--lines');
  if (fullText) args.splice(args.indexOf('--full-text'), 1);
  if (lines) args.splice(args.indexOf('--lines'), 1);
  const scope = fullText ? 'full-text' : code;
  if (
    (lines && !scope) ||
    (scope && format) ||
    (code && fullText) ||
    args.includes('--full-text') ||
    args.includes('--lines')
  ) {
    console.error(
      'Use either --full-text or --code html|react with search terms and optional --lines and --json.',
    );
    process.exit(2);
  }
  return { scope, lines };
}

function readIncludeImports(args, required) {
  const index = args.indexOf('--include-imports');
  if (index === -1) return false;
  args.splice(index, 1);
  if (!args.includes(required) || args.includes('--include-imports')) {
    console.error(`Use --include-imports once with ${required}.`);
    process.exit(2);
  }
  return true;
}

function invalidSharedQuery() {
  console.error('Use --shared with at least two distinct components, such as Button TextField.');
  process.exit(2);
}

function readTokenOptions(args) {
  const byComponent = args.includes('--component');
  const shared = args.includes('--shared');
  const includeImports = readIncludeImports(args, shared ? '--shared' : '--component');
  const includeValues = args.includes('--values');
  const differencesOnly = args.includes('--differences');
  const origins = args.filter((arg) => arg === '--local' || arg === '--theme');
  const [origin] = origins;
  if (origin) {
    if (!byComponent || origins.length > 1) {
      console.error('Use either --local or --theme once with --component.');
      process.exit(2);
    }
    args.splice(args.indexOf(origin), 1);
  }
  if (differencesOnly) {
    args.splice(args.indexOf('--differences'), 1);
    if (args.includes('--differences')) {
      console.error('Use --differences only once.');
      process.exit(2);
    }
    if (origin === '--local') {
      console.error('Remove --local to use --differences. Only theme tokens have mode values.');
      process.exit(2);
    }
  }
  if (shared) {
    args.splice(args.indexOf('--shared'), 1);
    const names = args.filter((arg) => arg !== '--json');
    if (names.length < 2 || names.some((name) => !name.trim() || name.startsWith('-'))) {
      invalidSharedQuery();
    }
    return { shared: names, includeImports, differencesOnly };
  }
  if (includeValues) {
    args.splice(args.indexOf('--values'), 1);
    if (byComponent || args.includes('--values')) {
      console.error('Use --values once with search terms and optional --json.');
      process.exit(2);
    }
  }
  if (byComponent) {
    args.splice(args.indexOf('--component'), 1);
    if (args.includes('--component')) {
      console.error('Use --component once with a single catalog name.');
      process.exit(2);
    }
  }
  return { byComponent, includeImports, includeValues, differencesOnly, origin };
}

function readQuery(command, usage, example, allowExamples = false) {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  if (args.includes('--list')) {
    if (args.filter((arg) => arg !== '--json').length !== 1) {
      console.error('Use --list alone or with --json.');
      process.exit(2);
    }
    return { list: true, json };
  }
  const includeImports = allowExamples && readIncludeImports(args, '--token');
  if (allowExamples && args.includes('--token')) {
    args.splice(args.indexOf('--token'), 1);
    const names = args.filter((arg) => arg !== '--json');
    if (names.length !== 1 || !/^(?:--s2g-)?\w[\w-]*$/i.test(names[0])) {
      console.error('Use --token once with a single CSS variable such as --s2g-surface.');
      process.exit(2);
    }
    const token = tokenName(names[0]);
    return { token, json, includeImports };
  }
  const language = allowExamples ? readLanguage(args) : undefined;
  const format = allowExamples ? readCatalogFormat(args) : undefined;
  const { scope, lines } = allowExamples ? readCatalogSearch(args, format) : {};
  const tokenOptions = allowExamples ? {} : readTokenOptions(args);
  if (tokenOptions.shared) return { json, ...tokenOptions };
  const input = args
    .filter((arg) => arg !== '--json')
    .join(' ')
    .trim();
  const lower = input.toLowerCase();
  if (
    !input &&
    tokenOptions.differencesOnly &&
    !tokenOptions.byComponent &&
    !tokenOptions.includeValues
  ) {
    return { list: true, json, differencesOnly: true };
  }
  if (!input || lower === '--help' || lower === '-h') {
    const needsQuery =
      json || format || scope || tokenOptions.byComponent || tokenOptions.includeValues;
    const print = needsQuery && !input ? console.error : console.log;
    printUsage(print, command, usage, example, allowExamples);
    process.exit(input ? 0 : 2);
  }
  const query = format || tokenOptions.byComponent ? input : lower;
  const names = args.filter((arg) => arg !== '--json');
  return { query, names, json, format, language, scope, lines, ...tokenOptions };
}

function printMatches(matches, json, noMatches, format) {
  if (!matches.length) {
    console.error(noMatches);
    process.exitCode = 1;
  }
  if (json) {
    console.log(JSON.stringify(matches));
    return;
  }
  for (const match of matches) console.log(format(match));
}

export function readExamples(component, components, catalog) {
  const markdown = readFileSync(join(catalog, component.spec), 'utf8');
  return {
    ...extractExamples(markdown),
    related: relatedComponents(markdown, component, components).map(({ name }) => name),
  };
}

function exampleBlocks(source) {
  const blocks = [];
  for (const match of source.matchAll(/^```(\w+)\r?\n([\s\S]*?)^```\r?$/gm)) {
    const [, tag, text] = match;
    if (!['html', 'tsx'].includes(tag) || !text.trim()) continue;
    const line = source.slice(0, match.index).split('\n').length + 1;
    blocks.push({ format: tag === 'html' ? 'html' : 'react', text, line });
  }
  return blocks;
}

function extractExamples(source) {
  const examples = { html: [], react: [] };
  for (const { format, text } of exampleBlocks(source)) examples[format].push(text.trimEnd());
  return examples;
}

function readCatalogMarkdown({ name, spec }, json, root) {
  try {
    return readFileSync(join(root, spec), 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    printMatches([], json, `Missing catalog file for ${name}: ${spec}`);
  }
}

function linkedSpecs(markdown) {
  const prose = markdown
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*\r?$/gm, '')
    .replace(/^(?: {4}|\t).*$/gm, '')
    .replace(/<!--.*?-->|(`+).*?\1/gs, ' ');
  const links = /(?<![!\\])\[[^\]]+\]\((?:\.\/)?([a-z][a-z0-9-]*\.md)(?:#[^\s)]*)?\)/g;
  return new Set(Array.from(prose.matchAll(links), ([, spec]) => spec));
}

function relatedComponents(markdown, component, components) {
  const bySpec = new Map(components.map((entry) => [entry.spec, entry]));
  const related = [];
  for (const spec of linkedSpecs(markdown)) {
    const target = bySpec.get(spec);
    if (target && target !== component) related.push(target);
  }
  return related;
}

function catalogBacklinks(component, components, directory, json) {
  const matches = [];
  for (const source of components) {
    if (source === component) continue;
    const markdown = readCatalogMarkdown(source, json, directory);
    if (markdown === undefined) return;
    if (linkedSpecs(markdown).has(component.spec)) matches.push(source);
  }
  return matches;
}

// Leave out code and sections written for the other language. Shared rules stay.
function markdownFor(markdown, language) {
  if (!language) return markdown;
  const otherCode = language === 'react' ? /^```(html|js)\b/ : /^```(tsx|ts)\b/;
  const otherSection = language === 'react' ? /^#+ (plain )?html$/i : /^#+ react$/i;
  const kept = [];
  let skippedLevel = 0;
  let inFence = false;
  let skippedFence = false;
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) {
      inFence = !inFence;
      if (inFence) skippedFence = otherCode.test(line);
      if (!skippedFence && !skippedLevel) kept.push(line);
      if (!inFence) skippedFence = false;
      continue;
    }
    const level = inFence ? 0 : (/^#+(?= )/.exec(line)?.[0].length ?? 0);
    if (level && (!skippedLevel || level <= skippedLevel)) {
      skippedLevel = otherSection.test(line.trim()) ? level : 0;
    }
    if (!skippedLevel && !skippedFence) kept.push(line);
  }
  return (
    kept
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd() + '\n'
  );
}

function printCatalogEntries(entries, format, language, json) {
  if (format === 'markdown') {
    const texts = entries.map((entry) => markdownFor(entry.markdown, language));
    if (json) {
      console.log(JSON.stringify(entries.map((entry, i) => ({ ...entry, markdown: texts[i] }))));
    } else process.stdout.write(texts.join('\n'));
    return;
  }
  const label = format === 'html' ? 'HTML' : 'React';
  const matches = [];
  const missing = [];
  for (const { markdown, ...component } of entries) {
    const examples = extractExamples(markdown)[format];
    if (examples.length) matches.push({ ...component, examples });
    else missing.push(`No ${label} examples for ${component.name} in ${component.spec}.`);
  }
  if (matches.length && missing.length) console.error(missing.join('\n'));
  printMatches(matches, json, missing.join('\n'), (match) => match.examples.join('\n\n'));
}

function resolveComponent(components, query, json, example) {
  const component = lookupComponent(components, query);
  if (!component) {
    const hint =
      suggestComponentNames(normalizeComponentName(query), components) ??
      `Use a single catalog name such as ${example}.`;
    printMatches([], json, `Unknown component. ${hint}`);
  }
  return component;
}

// "data table" is one name, "Button TextField" are two.
function resolveComponents(components, query, names, json) {
  if (lookupComponent(components, query)) return [lookupComponent(components, query)];
  if (names.length < 2) {
    const component = resolveComponent(components, query, json, 'Button');
    return component && [component];
  }
  const found = names.map((name) => lookupComponent(components, name));
  const unknown = names.filter((_, index) => !found[index]);
  if (!unknown.length) return [...new Set(found)];
  const hints = unknown.map((name) =>
    suggestComponentNames(normalizeComponentName(name), components),
  );
  const hint = hints.filter(Boolean).join(' ') || 'Search by purpose to find the exact name.';
  printMatches([], json, `Unknown component: ${unknown.join(', ')}. ${hint}`);
}

function matchingLines({ text: source, line }, terms) {
  return source.split(/\r?\n/).flatMap((text, index) => {
    const lower = text.toLowerCase();
    return terms.some((term) => lower.includes(term)) ? [{ line: line + index, text }] : [];
  });
}

const fillers = new Set(['a', 'an', 'and', 'for', 'in', 'of', 'or', 'the', 'to', 'with']);

// Accept a plural or a word people write as one, such as "datepicker" for "date picker".
function matchesTerm({ text, joined }, term) {
  if (text.includes(term)) return true;
  if (term.length > 3 && term.endsWith('s') && text.includes(term.slice(0, -1))) return true;
  return term.length > 5 && joined.some((name) => name.includes(term));
}

function startsWord(text, term) {
  return (` ${text}`.match(/[\s.“(/-]\S*/g) ?? []).some((word) => word.slice(1).startsWith(term));
}

function closestComponents(fields, terms) {
  const weights = terms.map((term) => {
    const count = fields.filter(({ text }) => startsWord(text, term)).length;
    return count ? 1 / count : 0;
  });
  return fields
    .map(({ component, text }) => ({
      component,
      score: weights.reduce((sum, weight, i) => sum + (startsWord(text, terms[i]) ? weight : 0), 0),
    }))
    .filter(({ score }) => score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ component }) => component);
}

function searchComponents(components, input, catalogDirectory, scope, lines) {
  const byProps = scope ? undefined : lookupPropsComponent(components, input);
  const query = byProps?.name.toLowerCase() ?? input;
  const words = query.split(/\s+/);
  const meaningful = words.filter((word) => !fillers.has(word));
  const terms = scope || !meaningful.length ? words : meaningful;
  const stems = terms.map((term) => (term.length > 3 ? term.replace(/s$/, '') : term));
  const target = normalizeComponentName(query);
  const codeOnly = scope === 'html' || scope === 'react';

  function rank({ name, aliases = [], useWhen }) {
    const lower = name.toLowerCase();
    if (lower === target) return 0;
    const parts = name.replace(/\B(?=[A-Z])/g, ' ').toLowerCase();
    if (stems.every((term) => startsWord(parts, term))) return 1;
    const names = aliases.map(normalizeComponentName);
    if (names.some((alias) => alias === target || `${alias}s` === target)) return 2;
    const text = [...aliases, useWhen].join(' ').toLowerCase();
    return stems.every((term) => startsWord(text, term)) ? 3 : 4;
  }

  const fields = components.map((component) => {
    const { name, aliases = [], selector, useWhen, spec } = component;
    const markdown = scope ? readFileSync(join(catalogDirectory, spec), 'utf8') : '';
    const blocks = codeOnly
      ? exampleBlocks(markdown).filter(({ format }) => format === scope)
      : [{ text: markdown, line: 1 }];
    const names = codeOnly ? [] : [name, selector, useWhen, ...aliases];
    const text = [...names, ...blocks.map((block) => block.text)].join(' ').toLowerCase();
    const joined = codeOnly ? [] : [name, ...aliases].map(normalizeComponentName);
    return { component, blocks, text, joined };
  });
  const matches = fields
    .filter((field) => terms.every((term) => matchesTerm(field, term)))
    .map(({ component, blocks }) =>
      lines
        ? { ...component, lines: blocks.flatMap((block) => matchingLines(block, terms)) }
        : component,
    )
    .sort((a, b) => rank(a) - rank(b));
  if (matches.length || scope) return { matches };
  return { matches: closestComponents(fields, terms), closest: true };
}

function tokenName(query) {
  return (
    '--s2g-' +
    query
      .toLowerCase()
      .replace(/^--s2g-/, '')
      .replace(/\s+/g, '-')
  );
}

function searchByToken(components, directory, token, includeImports) {
  const theme = themeTokens();
  const names = new Set(theme.keys());
  let matches = components.filter((component) => {
    const tokens = componentTokens(component, directory, theme);
    for (const { name } of tokens) names.add(name);
    return tokens.some(({ name }) => name === token);
  });
  if (includeImports && matches.length) matches = includeTokenImporters(components, matches);
  let hint = `No components directly use the public CSS variable ${token}.`;
  if (!names.has(token)) {
    const suggestion = suggestComponentNames(
      token,
      Array.from(names, (name) => ({ name })),
    );
    hint = `Unknown public CSS variable ${token}.`;
    if (suggestion) hint += ` ${suggestion}`;
  }
  return { matches, hint };
}

export function findComponent(command, components, catalog, root = '.') {
  const { query, names, json, format, language, scope, lines, list, token, includeImports } =
    readQuery(command, 'name or purpose', 'choose several', true);

  function describe({ name, selector, spec, useWhen, lines, sources }) {
    return { name, selector, spec: join(catalog, spec), useWhen, lines, sources };
  }

  if (['markdown', 'html', 'react'].includes(format)) {
    const entries = [];
    for (const component of resolveComponents(components, query, names, json) ?? []) {
      const entry = describe(component);
      const markdown = readCatalogMarkdown(entry, json, root);
      if (markdown === undefined) return;
      entries.push({ ...entry, markdown });
    }
    if (entries.length) printCatalogEntries(entries, format, language, json);
    return;
  }

  if (format) {
    const component = resolveComponent(components, query, json, 'Button');
    if (!component) return;
    if (format === 'imports' || format === 'imported-by') {
      const imports =
        format === 'imports'
          ? stylesheetImports(component)
          : stylesheetImporters(component, components);
      const result = { ...describe(component), ...imports };
      console.log(json ? JSON.stringify([result]) : formatStylesheetImports(result));
      return;
    }
    if (format === 'linked-by') {
      const matches = catalogBacklinks(component, components, join(root, catalog), json);
      if (!matches) return;
      const hint = `No other catalog entries link to ${component.name}.`;
      printMatches(matches.map(describe), json, hint, formatComponent);
      return;
    }
    const entry = describe(component);
    const markdown = readCatalogMarkdown(entry, json, root);
    if (markdown === undefined) return;
    const related = relatedComponents(markdown, component, components);
    const hint = `No related components for ${entry.name}.`;
    printMatches(related.map(describe), json, hint, formatComponent);
    return;
  }

  let matches = components;
  let hint = 'No matching components. Try fewer words or a component name.';
  if (token) {
    ({ matches, hint } = searchByToken(components, join(root, catalog), token, includeImports));
  } else if (!list) {
    const found = searchComponents(components, query, join(root, catalog), scope, lines);
    matches = found.matches;
    const terms = query.split(/\s+/).filter((term) => !fillers.has(term));
    const topics = scope || !terms.length ? [] : findGuides(terms);
    for (const { title, path } of topics) {
      console.error(`Guide: ${title}\t${join(catalog, path)}`);
    }
    if (found.closest && topics.length) return json ? console.log('[]') : undefined;
    if (found.closest && matches.length) {
      console.error('No component matches every word. These come closest:');
    }
  }
  printMatches(matches.map(describe), json, hint, list ? formatListItem : formatComponent);
}

function formatSources(sources) {
  return sources
    .map(({ component, relation, forComponent }) => {
      const prefix = forComponent ? `${forComponent} -> ` : '';
      return `${prefix}${component} (${relation})`;
    })
    .join(', ');
}

// Keep the whole catalog short enough to read in one go. --json has every field.
function formatListItem({ name, useWhen }) {
  return `${name}\t${useWhen.split(/(?<=[.!?]) (?=[A-Z])/)[0]}`;
}

function formatComponent({ name, selector, spec, useWhen, lines = [], sources }) {
  const fields = [name, selector, spec, useWhen];
  if (sources) fields.push(formatSources(sources));
  const summary = fields.join('\t');
  return [summary, ...lines.map(({ line, text }) => `  ${line}: ${text}`)].join('\n');
}

function differsByMode({ values }) {
  const keynote = values.find(({ scope }) => scope === 'Keynote');
  const daylight = values.find(({ scope }) => scope === 'Daylight');
  return keynote && daylight && keynote.value !== daylight.value;
}

function filterTokens(tokens, terms, includeValues) {
  return tokens.filter(({ name, values }) => {
    const fields = includeValues ? [name, ...values.map(({ value }) => value)] : [name];
    const text = fields.join(' ').toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

function searchTokens(tokens, query, includeValues) {
  const target = tokenName(query);
  return filterTokens(tokens, query.split(/\s+/), includeValues).sort(
    (a, b) => Number(b.name === target) - Number(a.name === target),
  );
}

function splitComponentQuery(components, query) {
  const words = query.split(/\s+/);
  const names = components.map(({ name }) => name.toLowerCase());
  // Keep the longest catalog name so "avatar group" still resolves to AvatarGroup.
  let end = 1;
  let prefix = '';
  for (const [index, word] of words.entries()) {
    prefix += normalizeComponentName(word);
    if (!names.some((name) => name.startsWith(prefix))) break;
    if (names.includes(prefix)) end = index + 1;
  }
  return {
    name: words.slice(0, end).join(' '),
    terms: words.slice(end).map((term) => term.toLowerCase()),
  };
}

function formatToken({ name, values, sources }) {
  const labels = values.map(
    ({ scope, conditions, value }) => `${[scope, ...conditions].join(' ')}: ${value}`,
  );
  if (!labels.length) labels.push('No CSS default');
  if (sources) labels.push(formatSources(sources));
  return [name, ...labels].join('\t');
}

function findSharedTokens(components, catalog, { shared, json, includeImports, differencesOnly }) {
  const selected = new Set();
  for (const name of shared) {
    const component = resolveComponent(components, name, json, 'Button');
    if (!component) return;
    selected.add(component);
  }
  if (selected.size < 2) invalidSharedQuery();
  let matches = sharedThemeTokens(selected, components, catalog, includeImports);
  if (differencesOnly) matches = matches.filter(differsByMode);
  const names = Array.from(selected, ({ name }) => name).join(', ');
  printMatches(matches, json, `No matching theme tokens shared by ${names}.`, formatToken);
}

export function findToken(command, components, catalog) {
  const options = readQuery(command, 'token name or words', 'border control');
  if (options.shared) return findSharedTokens(components, catalog, options);
  const { query, json, byComponent, includeImports, includeValues, differencesOnly, list, origin } =
    options;
  let matches;
  let hint = 'No matching tokens. Try fewer words or a token name.';
  if (byComponent) {
    const { name, terms } = splitComponentQuery(components, query);
    const component = resolveComponent(components, name, json, 'Card');
    if (!component) return;
    const theme = themeTokens();
    matches = includeImports
      ? componentTokensWithImports(component, components, catalog, theme)
      : componentTokens(component, catalog, theme);
    hint = `No public CSS variables found for ${component.name}.`;
    if (differencesOnly) {
      matches = matches.filter(differsByMode);
      hint = `No theme tokens differ between Keynote and Daylight for ${component.name}.`;
    } else if (origin) {
      const fromTheme = origin === '--theme';
      matches = matches.filter(({ name }) => theme.has(name) === fromTheme);
      hint = `No ${fromTheme ? 'theme' : 'local'} CSS variables found for ${component.name}.`;
    }
    if (matches.length && terms.length) {
      matches = filterTokens(matches, terms, true);
      hint = `No matching CSS variables for ${component.name}. Try another name or value.`;
    }
  } else {
    let tokens = Array.from(themeTokens(), ([name, values]) => ({ name, values }));
    if (differencesOnly) tokens = tokens.filter(differsByMode);
    matches = list ? tokens : searchTokens(tokens, query, includeValues);
    if (differencesOnly) {
      hint = 'No matching differences. Try another search or omit --differences.';
    } else if (includeValues) {
      hint = 'No matching tokens. Try another name or value.';
    } else if (!list && !matches.length) {
      const suggestion = suggestComponentNames(tokenName(query), tokens);
      if (suggestion) hint = `No matching tokens. ${suggestion}`;
    }
  }

  printMatches(matches, json, hint, formatToken);
}
