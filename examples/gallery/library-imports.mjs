import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const library = join(import.meta.dirname, '../../packages/react/dist');
const overview = join(import.meta.dirname, 'gallery.tsx');
const packageImport = /import \{([^}]*)\} from '@slop2gether\/react';/g;

async function exportingModules() {
  const index = await readFile(join(library, 'index.js'), 'utf8');
  const files = new Set([...index.matchAll(/ from '\.\/([^']+)'/g)].map(([, file]) => file));
  const modules = new Map();
  await Promise.all(
    [...files].map(async (file) => {
      const path = join(library, file);
      for (const name of Object.keys(await import(path))) modules.set(name, path);
    }),
  );
  return modules;
}

/**
 * Examples import from the package root to stay easy to read. esbuild assigns every module behind
 * that file to each card that uses it, so all cards would load the whole library. Import the
 * modules directly instead.
 */
export const libraryImports = {
  name: 'library-imports',
  async setup(build) {
    const modules = await exportingModules();
    build.onLoad({ filter: /\.tsx?$/ }, async ({ path }) => {
      const source = await readFile(path, 'utf8');
      const contents = source.replace(packageImport, (_, list) =>
        list
          .split(',')
          .map((item) => item.trim())
          .filter((item) => item && !item.startsWith('type '))
          .map((item) => {
            const file = modules.get(item.split(' ')[0]);
            if (!file) throw new Error(`Unknown export in ${path}: ${item}`);
            return `import { ${item} } from ${JSON.stringify(file)};`;
          })
          .join(' '),
      );
      // Everything the overview starts with is loaded already. Importing it from each part that
      // loads later keeps it in one file instead of one file per combination of parts. Single
      // examples load that module too, so it must not render anything. main.tsx does.
      const later = /\.(?:example|template)\.tsx$|[\\/]test-language\.tsx?$/.test(path);
      const start = later ? `import ${JSON.stringify(overview)};` : '';
      return { contents: contents + start, loader: path.endsWith('x') ? 'tsx' : 'ts' };
    });
  },
};
