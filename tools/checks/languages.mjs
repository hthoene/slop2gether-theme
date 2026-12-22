// Component scripts for plain pages have no types, so compare their texts with each translation.
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../..');
const theme = join(root, 'packages/theme');
// German texts stay neutral. They fit formal and informal products without a second version.
const address = /\b(Sie|Ihnen|Ihr(e[mnrs]?)?|[Dd](u|ich|ir|ein(e[mnrs]?)?))\b/u;

function report(message) {
  console.error(message);
  process.exitCode = 1;
}

async function englishTexts() {
  const texts = {};
  await Promise.all(
    globSync('components/*.mjs', { cwd: theme }).map(async (file) => {
      if (!/^export const \w+Texts\b/m.test(readFileSync(join(theme, file), 'utf8'))) return;
      for (const [name, value] of Object.entries(await import(join(theme, file)))) {
        const [, component] = name.match(/^(\w+)Texts$/) ?? [];
        if (!component || typeof value !== 'object') continue;
        texts[component[0].toUpperCase() + component.slice(1)] = value;
      }
    }),
  );
  return texts;
}

const english = await englishTexts();
const declaration = readFileSync(join(theme, 'components/language.d.mts'), 'utf8');
for (const component of Object.keys(english)) {
  if (declaration.includes(`  ${component}: `)) continue;
  report(`packages/theme/components/language.d.mts: Add ${component} to ThemeTexts.`);
}

for (const file of globSync('languages/*.mjs', { cwd: theme })) {
  const translation = await import(join(theme, file));
  for (const [component, texts] of Object.entries(english)) {
    for (const [key, text] of Object.entries(texts)) {
      if (typeof translation[component]?.[key] === typeof text) continue;
      report(`packages/theme/${file}: Add ${component}.${key} as a ${typeof text}.`);
    }
  }
}

const german = ['packages/theme/languages/de.mjs', 'packages/react/src/languages/de/*.ts'];
for (const file of globSync(german, { cwd: root })) {
  for (const [index, line] of readFileSync(join(root, file), 'utf8').split('\n').entries()) {
    const [word] = line.match(address) ?? [];
    if (word) report(`${file}:${index + 1}: Write this text without “${word}”.`);
  }
}
