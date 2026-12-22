import { globSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative, sep } from 'node:path';
import ts from 'typescript';
import { readExamples } from '../../packages/theme/bin/search.mjs';
import { stylesheetImports } from '../../packages/theme/bin/stylesheet-imports.mjs';
import { componentTokens } from '../../packages/theme/bin/tokens.mjs';
import { components } from '../../tools/components.mjs';
import { reviewedFile } from '../../tools/notices.mjs';
import media from './media.json' with { type: 'json' };

const selectors = new Map(components.map(({ selector, name }) => [selector, name]));
const suffix = '.example.tsx';
const templateSuffix = '.template.tsx';

export function exampleNames() {
  return readdirSync(import.meta.dirname, { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith(suffix))
    .map((file) => file.name.slice(0, -suffix.length))
    .sort();
}

function templateFiles() {
  return readdirSync(import.meta.dirname)
    .filter((file) => file.endsWith(templateSuffix))
    .sort();
}

const parsed = new Map();

function parse(path) {
  if (!parsed.has(path)) {
    const source = readFileSync(path, 'utf8');
    parsed.set(path, ts.createSourceFile(path, source, ts.ScriptTarget.Latest));
  }
  return parsed.get(path);
}

function literal(node, tree) {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const [left, right] = [literal(node.left, tree), literal(node.right, tree)];
    if (left !== undefined && right !== undefined) return left + right;
  }
  if (!ts.isIdentifier(node)) return;
  for (const { declarationList } of tree.statements.filter(ts.isVariableStatement)) {
    const { initializer } =
      declarationList.declarations.find(({ name }) => name.text === node.text) ?? {};
    if (initializer) return literal(initializer, tree);
  }
}

/** Read what the overview shows without loading the card. `onReset` stays in the loaded module. */
function readCard(file) {
  const tree = parse(join(import.meta.dirname, file));
  let details = tree.statements.find(ts.isExportAssignment)?.expression;
  if (details && ts.isSatisfiesExpression(details)) details = details.expression;
  const card = {};
  let render;
  for (const property of details?.properties ?? []) {
    const key = property.name?.text;
    if (key === 'render') render = property.initializer ?? property.name;
    else if (key === 'onReset') card.resets = true;
    else {
      card[key] = key && literal(property.initializer ?? property.name, tree);
      if (card[key] === undefined) {
        throw new Error(`Write ${key ?? 'every field'} as a plain value or a constant in ${file}.`);
      }
    }
  }
  if (!render) throw new Error(`Export a card with a render component in ${file}.`);
  return { tree, card, render };
}

function readTemplate(file) {
  const { tree, card, render } = readCard(file);
  if (typeof card.name !== 'string') throw new Error(`Expected a literal name in ${file}.`);

  // Start the code view at the module that provides the rendered component.
  const rendered = new Set();
  (function visit(node) {
    if (ts.isIdentifier(node)) rendered.add(node.text);
    ts.forEachChild(node, visit);
  })(render);
  const entry = tree.statements.find(
    (statement) =>
      ts.isImportDeclaration(statement) &&
      statement.moduleSpecifier.text.startsWith('./') &&
      statement.importClause?.namedBindings?.elements?.some((item) => rendered.has(item.name.text)),
  )?.moduleSpecifier.text;
  if (!entry) throw new Error(`Render a component imported from its own file in ${file}.`);
  return { card, entry: `${entry}.tsx` };
}

function galleryPath(file) {
  return relative(import.meta.dirname, file).replaceAll(sep, '/');
}

const overview = join(import.meta.dirname, 'gallery.tsx');
const options = { moduleResolution: ts.ModuleResolutionKind.Bundler };
const resolutions = ts.createModuleResolutionCache(import.meta.dirname, (name) => name, options);

function localSources(entry) {
  const files = new Set([join(import.meta.dirname, entry)]);
  const trees = [];
  for (const file of files) {
    const tree = parse(file);
    trees.push(tree);
    for (const statement of tree.statements) {
      if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
      const path = statement.moduleSpecifier?.text;
      if (!path?.startsWith('.')) continue;
      const { resolvedModule } = ts.resolveModuleName(path, file, options, ts.sys, resolutions);
      if (!resolvedModule) throw new Error(`Cannot resolve ${path} from ${file}.`);
      const target = normalize(resolvedModule.resolvedFileName);
      if (target === overview) continue;
      if (target.startsWith(import.meta.dirname + sep) && /\.tsx?$/.test(target)) files.add(target);
    }
  }
  return trees;
}

function templateExample(trees) {
  const imports = new Set();
  for (const tree of trees) collectTemplateComponents(tree, imports);
  return {
    html: [],
    variables: [],
    react: trees.map(({ text }) => text),
    reactFiles: trees.map(({ fileName }) => galleryPath(fileName)),
    imports: [...imports].sort(),
  };
}

/** Find the addresses inside a card so that a shared link can load it. */
function cardAddresses(trees) {
  const links = new Set();
  const color = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
  for (const tree of trees) {
    (function visit(node) {
      const text = ts.isStringLiteralLike(node) || ts.isTemplateHead(node) ? node.text : '';
      if (/^#(?!example-|gallery-)[a-z][\w-]*$/i.test(text) && !color.test(text)) links.add(text);
      ts.forEachChild(node, visit);
    })(tree);
  }
  const routed = trees.some(({ text }) =>
    /\blocation\.hash\b|\{ hash \} = \S*location\b/.test(text),
  );
  return { ...(links.size && { links: [...links].sort() }), ...(routed && { routed }) };
}

function collectTemplateComponents(tree, names) {
  for (const statement of tree.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    const { importClause, moduleSpecifier } = statement;
    if (!/^@slop2gether\/react(?:\/|$)/.test(moduleSpecifier.text)) continue;
    const bindings = importClause?.namedBindings;
    if (importClause?.isTypeOnly || !bindings || !ts.isNamedImports(bindings)) continue;
    for (const item of bindings.elements) {
      if (!item.isTypeOnly) names.add((item.propertyName ?? item.name).text);
    }
  }
  ts.forEachChild(tree, function visit(node) {
    if (
      ts.isJsxAttribute(node) &&
      node.name.text === 'className' &&
      node.initializer &&
      ts.isStringLiteral(node.initializer)
    ) {
      for (const token of node.initializer.text.split(/\s+/)) {
        const name = selectors.get('.' + token);
        if (name) names.add(name);
      }
    }
    ts.forEachChild(node, visit);
  });
}

if (import.meta.main) {
  const entries = exampleNames().map((name) => {
    const file = name + suffix;
    const card = { ...readCard(file).card, ...cardAddresses(localSources(file)) };
    return `${JSON.stringify(name)}: ${lazyCard(card, file)}`;
  });
  const catalog = join(import.meta.dirname, '../../catalog');
  const examples = Object.fromEntries(
    components.map((component) => [
      component.name,
      {
        ...readExamples(component, components, catalog),
        linkedBy: [],
        stylesheets: stylesheetImports(component),
        importedBy: { direct: [], indirect: [] },
        variables: componentTokens(component, catalog),
      },
    ]),
  );
  const byStylesheet = new Map(
    Object.values(examples).map((example) => [example.stylesheets.stylesheet, example]),
  );
  for (const name of Object.keys(examples).sort()) {
    const { related, stylesheets } = examples[name];
    for (const target of related) examples[target].linkedBy.push(name);
    for (const kind of ['direct', 'indirect']) {
      for (const path of stylesheets[kind]) {
        byStylesheet.get(path)?.importedBy[kind].push(stylesheets.stylesheet);
      }
    }
  }
  const templates = templateFiles().map((file) => {
    const { card, entry } = readTemplate(file);
    if (Object.hasOwn(examples, card.name))
      throw new Error(`Duplicate gallery name ${card.name} in ${file}.`);
    const trees = localSources(entry);
    examples[card.name] = templateExample(trees);
    const id = 'example-' + file.slice(0, -templateSuffix.length);
    return lazyCard({ ...card, id, ...cardAddresses(trees) }, file);
  });
  const dist = join(import.meta.dirname, 'dist');
  const parts = join(dist, 'parts');
  rmSync(parts, { recursive: true, force: true });
  mkdirSync(parts, { recursive: true });
  copyMedia(dist);
  const index = {};
  const code = {};
  const details = Object.entries(examples).map(([name, example], number) => {
    const { html, react, reactFiles, variables, ...links } = example;
    index[name] = {
      ...links,
      snippets: { HTML: html.length, React: react.length },
      variables: variables.map((variable) => variable.name),
    };
    code[name] = {
      HTML: html.join(' ').toLowerCase(),
      React: react.join(' ').toLowerCase(),
    };
    const file = `details-${number}.json`;
    writeFileSync(join(parts, file), JSON.stringify({ html, react, reactFiles, variables }));
    return `${JSON.stringify(name)}: () => import('./parts/${file}')`;
  });
  writeFileSync(join(parts, 'code.json'), JSON.stringify(code));
  writeFileSync(
    join(dist, 'examples.ts'),
    [
      "import type { ExampleDetails, ExampleIndex } from '../component-imports';",
      "import type { Example, LazyCard, Template } from '../gallery';",
      'type Request<T> = () => Promise<{ default: T }>;',
      `export const extraExamples: Record<string, LazyCard<Example>> = { ${entries.join(', ')} };`,
      `export const templateExamples: (LazyCard<Template> & { id: string })[] = [${templates.join(', ')}];`,
      `export const catalogExamples: Record<string, ExampleIndex> = ${JSON.stringify(index)};`,
      `export const exampleDetails: Record<string, Request<ExampleDetails>> = { ${details.join(', ')} };`,
      "export const exampleCode: Request<Record<string, { HTML: string; React: string }>> = () => import('./parts/code.json');",
      '',
    ].join('\n'),
  );
  writeFileSync(
    join(dist, 'media.ts'),
    "export { default as posterFont } from '../../../packages/theme/fonts/MonaSans.woff2';\n",
  );
}

function lazyCard(card, file) {
  const path = JSON.stringify('../' + file.slice(0, -'.tsx'.length));
  return `{ ...${JSON.stringify(card)}, load: () => import(${path}) }`;
}

function copyMedia(dist) {
  const files = globSync('**/*', {
    cwd: import.meta.dirname,
    exclude: ['node_modules'],
    withFileTypes: true,
  });
  for (const file of files) {
    if (!file.isFile() || /\.(?:tsx?|mjs|css|html|json|md)$/.test(file.name)) continue;
    const path = join(file.parentPath, file.name);
    const name = galleryPath(path);
    if (name.startsWith('dist/') && /\.(?:js|txt|woff2)$/.test(name)) continue;
    if (!Object.hasOwn(media, name.replace(/^dist\//, ''))) {
      throw new Error(`Unreviewed gallery file: ${name}`);
    }
  }
  for (const name of Object.keys(media).sort()) {
    const data = reviewedFile(join(import.meta.dirname, name), media[name].sha256);
    const target = join(dist, name);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, data);
  }
}
