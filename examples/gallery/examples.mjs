import { globSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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

export function exampleNames() {
  return readdirSync(import.meta.dirname, { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith(suffix))
    .map((file) => file.name.slice(0, -suffix.length))
    .sort();
}

function checkTemplateCards(templates) {
  const file = join(import.meta.dirname, 'gallery.tsx');
  const source = readFileSync(file, 'utf8');
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  const cards = tree.statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => statement.declarationList.declarations)
    .find(({ name }) => name.getText(tree) === 'templateCards')?.initializer;
  if (!cards || !ts.isArrayLiteralExpression(cards)) {
    throw new Error('Expected a templateCards array in gallery.tsx.');
  }
  const missing = [];
  for (const card of cards.elements) {
    const name = card.properties?.find(
      (field) => ts.isPropertyAssignment(field) && field.name.text === 'name',
    )?.initializer;
    if (!name || !ts.isStringLiteral(name)) {
      throw new Error('Expected a literal name for each template card in gallery.tsx.');
    }
    if (!Object.hasOwn(templates, name.text)) missing.push(name.text);
  }
  if (missing.length) throw new Error(`Missing gallery template sources: ${missing.join(', ')}.`);
}

function galleryPath(file) {
  return relative(import.meta.dirname, file).replaceAll(sep, '/');
}

function templateExample(entry) {
  const files = new Set([join(import.meta.dirname, entry)]);
  const react = [];
  const reactFiles = [];
  const imports = new Set();
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    react.push(source);
    reactFiles.push(galleryPath(file));
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
    for (const statement of tree.statements) {
      if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
      const path = statement.moduleSpecifier?.text;
      if (!path?.startsWith('.')) continue;
      const options = { moduleResolution: ts.ModuleResolutionKind.Bundler };
      const { resolvedModule } = ts.resolveModuleName(path, file, options, ts.sys);
      if (!resolvedModule) throw new Error(`Cannot resolve ${path} from ${file}.`);
      const target = normalize(resolvedModule.resolvedFileName);
      if (target.startsWith(import.meta.dirname + sep) && /\.tsx?$/.test(target)) files.add(target);
    }
    collectTemplateComponents(tree, imports);
  }
  return { html: [], variables: [], react, reactFiles, imports: [...imports].sort() };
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
  const names = exampleNames();
  const imports = names.map(
    (name, index) => `import demo${index} from ${JSON.stringify('../' + name + '.example')};`,
  );
  const entries = names.map((name, index) => `${JSON.stringify(name)}: demo${index}`);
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
  const templates = {
    'Presentation editor': 'presentation-editor.tsx',
    'Poster editor': 'poster-editor.tsx',
    'Writing app': 'writing-app.tsx',
    'Workshop workbook': 'workshop-workbook.tsx',
    'Workspace settings': 'settings-page.tsx',
    'Website homepage': 'website-homepage.tsx',
    'Portfolio page': 'portfolio-page.tsx',
    'Activity history': 'activity-history.tsx',
    'Benchmark comparison': 'benchmark-comparison.tsx',
    'Calendar app': 'calendar-app.tsx',
    'Editing workspace': 'editing-workspace.tsx',
    'Event website': 'event-website.tsx',
    'File manager': 'file-manager.tsx',
    'File upload': 'file-upload.tsx',
    'Interrupted save': 'interrupted-save.tsx',
    'Keyboard shortcuts': 'keyboard-shortcuts.tsx',
    'List and detail': 'list-detail.tsx',
    'Magazine feature': 'magazine-feature.tsx',
    'Metrics dashboard': 'metrics-dashboard.tsx',
    'Mobile address book': 'mobile-address-book.tsx',
    'Mobile bill splitter': 'mobile-bill-splitter.tsx',
    'Mobile document scanner': 'mobile-document-scanner.tsx',
    'Mobile instrument handover': 'mobile-handover.tsx',
    'Mobile inbox': 'mobile-inbox.tsx',
    'Mobile messenger': 'mobile-messenger.tsx',
    'Mobile audio player': 'mobile-audio-player.tsx',
    'Mobile photo editor': 'mobile-photo-editor.tsx',
    'Mobile reader': 'mobile-reader.tsx',
    'Mobile stopwatch': 'mobile-stopwatch.tsx',
    'Mobile transit planner': 'mobile-transit.tsx',
    'Mobile weather': 'mobile-weather.tsx',
    'Mobile world clock': 'mobile-world-clock.tsx',
    'Multi-step form': 'multi-step-form.tsx',
    'Notification inbox': 'notification-inbox.tsx',
    'Online shop': 'online-shop.tsx',
    'Online handbook': 'sash-handbook.tsx',
    'Page not found': 'page-not-found.tsx',
    'Magazine recipe': 'magazine-recipe.tsx',
    'Reedbank Pool': 'reedbank-pool.tsx',
    'Searchable list': 'searchable-list.tsx',
    'Sign-in form': 'sign-in-form.tsx',
    'Team invitations': 'team-invitations.tsx',
    'Theater seating': 'theater.tsx',
  };
  checkTemplateCards(templates);
  for (const [name, entry] of Object.entries(templates)) {
    examples[name] = templateExample(entry);
  }
  const dist = join(import.meta.dirname, 'dist');
  mkdirSync(dist, { recursive: true });
  // A file URL taints the export canvas when the gallery is opened directly from disk.
  const font = readFileSync(
    join(import.meta.dirname, '../../packages/theme/fonts/MonaSans.woff2'),
    'base64',
  );
  const cropPhotos = copyMedia(dist);
  writeFileSync(
    join(dist, 'examples.ts'),
    [
      "import type { Example } from '../gallery';",
      ...imports,
      `export const posterFont = 'data:font/woff2;base64,${font}';`,
      `export const cropPhotos: Record<string, string> = ${JSON.stringify(cropPhotos)};`,
      `export const extraExamples: Record<string, Example> = { ${entries.join(', ')} };`,
      `export const catalogExamples = ${JSON.stringify(examples)};`,
      '',
    ].join('\n'),
  );
}

function copyMedia(dist) {
  const cropPhotos = {};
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
    if (name.endsWith('.jpg')) {
      cropPhotos[name] = `data:image/jpeg;base64,${data.toString('base64')}`;
    }
  }
  return cropPhotos;
}
