import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readExamples } from '../../packages/theme/bin/search.mjs';
import { componentTokens } from '../../packages/theme/bin/tokens.mjs';
import { components } from '../../tools/components.mjs';

const suffix = '.example.tsx';

export function exampleNames() {
  return readdirSync(import.meta.dirname, { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith(suffix))
    .map((file) => file.name.slice(0, -suffix.length))
    .sort();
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
        ...readExamples(join(catalog, component.spec)),
        variables: componentTokens(component, catalog),
      },
    ]),
  );
  const templates = {
    'Workspace settings': 'settings-page.tsx',
    'Activity history': 'activity-history.tsx',
    'File upload': 'file-upload.tsx',
    'Interrupted save': 'interrupted-save.tsx',
    'Keyboard shortcuts': 'keyboard-shortcuts.tsx',
    'List and detail': 'list-detail.tsx',
    'Metrics dashboard': 'metrics-dashboard.tsx',
    'Multi-step form': 'multi-step-form.tsx',
    'Notification inbox': 'notification-inbox.tsx',
    'Page not found': 'page-not-found.tsx',
    'Searchable list': 'searchable-list.tsx',
    'Sign-in form': 'sign-in-form.tsx',
    'Team invitations': 'team-invitations.tsx',
  };
  for (const [name, file] of Object.entries(templates)) {
    examples[name] = {
      html: [],
      variables: [],
      react: [readFileSync(join(import.meta.dirname, file), 'utf8')],
    };
  }
  const dist = join(import.meta.dirname, 'dist');
  mkdirSync(dist, { recursive: true });
  writeFileSync(
    join(dist, 'examples.ts'),
    [
      "import type { Example } from '../gallery';",
      ...imports,
      `export const extraExamples: Record<string, Example> = { ${entries.join(', ')} };`,
      `export const catalogExamples = ${JSON.stringify(examples)};`,
      '',
    ].join('\n'),
  );
}
