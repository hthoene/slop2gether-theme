import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readExamples } from '../../packages/theme/bin/search.mjs';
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
  const snippets = Object.fromEntries(
    components.map(({ name, spec }) => [
      name,
      readExamples(join(import.meta.dirname, '../../catalog', spec)),
    ]),
  );
  const dist = join(import.meta.dirname, 'dist');
  mkdirSync(dist, { recursive: true });
  writeFileSync(
    join(dist, 'examples.ts'),
    [
      "import type { Example } from '../gallery';",
      ...imports,
      `export const extraExamples: Record<string, Example> = { ${entries.join(', ')} };`,
      `export const catalogExamples = ${JSON.stringify(snippets)};`,
      '',
    ].join('\n'),
  );
}
