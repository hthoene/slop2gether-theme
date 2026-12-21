import console from 'node:console';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import aliases from './component-aliases.json' with { type: 'json' };
import {
  componentNameHelp,
  lookupComponent,
  lookupPropsComponent,
  normalizeComponentName,
  suggestComponentNames,
} from './component-names.mjs';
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
    print(`Usage: ${command} [--json] --spec <ComponentName>`);
    print(`Example: ${command} --spec Button`);
    print(`Usage: ${command} [--json] --example <html|react> <ComponentName>`);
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
  return { query, json, format, scope, lines, ...tokenOptions };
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

function printCatalogEntry(component, markdown, format, json) {
  const { name, spec } = component;
  if (format === 'markdown') {
    if (json) console.log(JSON.stringify([{ ...component, markdown }]));
    else process.stdout.write(markdown);
    return;
  }
  const examples = extractExamples(markdown)[format];
  const label = format === 'html' ? 'HTML' : 'React';
  printMatches(
    examples.length ? [{ ...component, examples }] : [],
    json,
    `No ${label} examples for ${name} in ${spec}.`,
    (match) => match.examples.join('\n\n'),
  );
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

function matchingLines({ text: source, line }, terms) {
  return source.split(/\r?\n/).flatMap((text, index) => {
    const lower = text.toLowerCase();
    return terms.some((term) => lower.includes(term)) ? [{ line: line + index, text }] : [];
  });
}

function searchComponents(components, input, catalogDirectory, scope, lines) {
  const byProps = scope ? undefined : lookupPropsComponent(components, input);
  const query = byProps?.name.toLowerCase() ?? input;
  const terms = query.split(/\s+/);
  const target = normalizeComponentName(query);
  const codeOnly = scope === 'html' || scope === 'react';

  function rank({ name }) {
    const lower = name.toLowerCase();
    if (lower === target) return 0;
    if (terms.every((term) => lower.includes(term))) return 1;
    return aliases[name]?.some((alias) => normalizeComponentName(alias) === target) ? 2 : 3;
  }

  return components
    .flatMap((component) => {
      const { name, selector, useWhen, spec } = component;
      const markdown = scope ? readFileSync(join(catalogDirectory, spec), 'utf8') : '';
      const blocks = codeOnly
        ? exampleBlocks(markdown).filter(({ format }) => format === scope)
        : [{ text: markdown, line: 1 }];
      const fields = codeOnly ? [] : [name, selector, useWhen, ...(aliases[name] ?? [])];
      const text = [...fields, ...blocks.map((block) => block.text)].join(' ').toLowerCase();
      if (!terms.every((term) => text.includes(term))) return [];
      if (!lines) return component;
      return { ...component, lines: blocks.flatMap((block) => matchingLines(block, terms)) };
    })
    .sort((a, b) => rank(a) - rank(b));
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
  const { query, json, format, scope, lines, list, token, includeImports } = readQuery(
    command,
    'name or purpose',
    'choose several',
    true,
  );

  function describe({ name, selector, spec, useWhen, lines, sources }) {
    return { name, selector, spec: join(catalog, spec), useWhen, lines, sources };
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
    if (format === 'related') {
      const matches = relatedComponents(markdown, component, components);
      const hint = `No related components for ${entry.name}.`;
      printMatches(matches.map(describe), json, hint, formatComponent);
    } else {
      printCatalogEntry(entry, markdown, format, json);
    }
    return;
  }

  let matches = components;
  let hint = 'No matching components. Try fewer words or a component name.';
  if (token) {
    ({ matches, hint } = searchByToken(components, join(root, catalog), token, includeImports));
  } else if (!list) {
    matches = searchComponents(components, query, join(root, catalog), scope, lines);
  }
  printMatches(matches.map(describe), json, hint, formatComponent);
}

function formatSources(sources) {
  return sources
    .map(({ component, relation, forComponent }) => {
      const prefix = forComponent ? `${forComponent} -> ` : '';
      return `${prefix}${component} (${relation})`;
    })
    .join(', ');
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
