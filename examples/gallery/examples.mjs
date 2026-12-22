import { globSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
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

function templateComponents(file, source) {
  const names = new Set();
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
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
  return [...names];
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
    'Presentation editor': [
      'presentation-editor.tsx',
      'meridian-slides.tsx',
      'meridian-layouts.tsx',
      'meridian-handouts.tsx',
      'meridian-photo.tsx',
      'meridian-rehearsal.tsx',
    ],
    'Poster editor': [
      'poster-editor.tsx',
      'poster-art.tsx',
      'poster-canvas.tsx',
      'poster-geometry.ts',
      'poster-export.tsx',
    ],
    'Workshop workbook': [
      'workshop-workbook.tsx',
      'workshop-budgets.tsx',
      'workshop-materials.ts',
      'workshop-import.tsx',
      'workshop-csv.ts',
    ],
    'Workspace settings': 'settings-page.tsx',
    'Website homepage': ['website-homepage.tsx', 'north-point.tsx'],
    'Portfolio page': ['portfolio-page.tsx', 'quilt-studies.tsx'],
    'Activity history': 'activity-history.tsx',
    'Benchmark comparison': 'benchmark-comparison.tsx',
    'Calendar app': ['calendar-app.tsx', 'studio-booking.tsx', 'jetty-radio.ts'],
    'Editing workspace': [
      'editing-workspace.tsx',
      'editing-clips.tsx',
      'editing-downloads.tsx',
      'editing-history.tsx',
      'editing-markers.tsx',
      'editing-playback.tsx',
      'editing-soundtrack.tsx',
      'north-point.tsx',
      'kingfisher.tsx',
      'canal-portraits.tsx',
    ],
    'Event website': ['event-website.tsx', 'kingfisher.tsx', 'canal-portraits.tsx'],
    'File manager': [
      'file-manager.tsx',
      'coast-atlas.tsx',
      'archive-editor.tsx',
      'archive-move.tsx',
      'archive-rename.tsx',
      'archive-selection.tsx',
      'archive-trash.tsx',
      'archive-tools.tsx',
      'archive-styles.ts',
      'kingfisher.tsx',
      'north-point.tsx',
    ],
    'File upload': 'file-upload.tsx',
    'Interrupted save': 'interrupted-save.tsx',
    'Keyboard shortcuts': 'keyboard-shortcuts.tsx',
    'List and detail': 'list-detail.tsx',
    'Magazine feature': 'magazine-feature.tsx',
    'Metrics dashboard': 'metrics-dashboard.tsx',
    'Mobile address book': ['mobile-address-book.tsx', 'contact-editor.tsx', 'orchard-crew.ts'],
    'Mobile bill splitter': 'mobile-bill-splitter.tsx',
    'Mobile document scanner': [
      'mobile-document-scanner.tsx',
      'perspective.ts',
      'spindle-receipt.ts',
    ],
    'Mobile inbox': ['mobile-inbox.tsx', 'cinema-mail.tsx', 'cinema-compose.tsx'],
    'Mobile messenger': [
      'mobile-messenger.tsx',
      'poll-editor.tsx',
      'voice-recording.tsx',
      'audio-file.tsx',
      'file-peaks.ts',
      'soundcheck.tsx',
      'new-chat.tsx',
      'festival-chats.tsx',
      'chat-reply.tsx',
      'chat-reactions.ts',
    ],
    'Mobile audio player': [
      'mobile-audio-player.tsx',
      'audio-loop.tsx',
      'cue-deck.ts',
      'night-tram.tsx',
    ],
    'Mobile photo editor': [
      'mobile-photo-editor.tsx',
      'lunar-proofs.tsx',
      'photo-tools.tsx',
      'photo-histogram.tsx',
      'photo-export.ts',
    ],
    'Mobile reader': ['mobile-reader.tsx', 'reading-position.ts', 'the-bell-below.ts'],
    'Mobile stopwatch': ['mobile-stopwatch.tsx', 'lap-target.tsx', 'run-history.tsx'],
    'Mobile transit planner': [
      'mobile-transit.tsx',
      'transit-fields.tsx',
      'transit-network.tsx',
      'brinewick.ts',
    ],
    'Mobile weather': ['mobile-weather.tsx', 'gullmere.ts'],
    'Mobile world clock': ['mobile-world-clock.tsx', 'nightjar.ts'],
    'Multi-step form': 'multi-step-form.tsx',
    'Notification inbox': 'notification-inbox.tsx',
    'Page not found': 'page-not-found.tsx',
    'Reedbank Pool': 'reedbank-pool.tsx',
    'Searchable list': 'searchable-list.tsx',
    'Sign-in form': 'sign-in-form.tsx',
    'Team invitations': 'team-invitations.tsx',
    'Theater seating': ['theater.tsx', 'lantern-yard.ts'],
  };
  for (const [name, files] of Object.entries(templates)) {
    const paths = [files].flat();
    const react = paths.map((file) => readFileSync(join(import.meta.dirname, file), 'utf8'));
    examples[name] = {
      html: [],
      variables: [],
      react,
      imports: [
        ...new Set(react.flatMap((source, i) => templateComponents(paths[i], source))),
      ].sort(),
    };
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
    const name = relative(import.meta.dirname, path)
      .split(sep)
      .join('/');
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
