import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { clientDirective } from './tools/checks/client.mjs';
import { galleryCoverage } from './tools/checks/gallery.mjs';
import { ignored } from './tools/checks/ignore.mjs';
import { replaceableTexts } from './tools/checks/texts.mjs';

export default defineConfig([
  globalIgnores(ignored),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ['examples/gallery/component-examples.tsx'],
    plugins: { catalog: { rules: { 'gallery-coverage': galleryCoverage } } },
    rules: { 'catalog/gallery-coverage': 'error' },
  },
  {
    files: ['packages/react/src/**/*.{ts,tsx}', 'packages/theme/components/*.mjs'],
    ignores: ['packages/react/src/{languages,public}/**'],
    plugins: { language: { rules: { 'replaceable-texts': replaceableTexts } } },
    rules: { 'language/replaceable-texts': 'error' },
  },
  {
    files: ['packages/react/src/**/*.tsx'],
    plugins: { server: { rules: { 'client-directive': clientDirective } } },
    rules: { 'server/client-directive': 'error' },
  },
  {
    files: ['tools/**/*.{js,mjs,cjs}', '*.config.mjs'],
    languageOptions: { globals: globals.nodeBuiltin },
  },
  {
    // These modules run in the checked page.
    files: ['tools/accessibility/{announcements,keyboard,order,page,probe}.mjs'],
    languageOptions: { globals: globals.browser },
  },
  {
    rules: {
      'max-lines-per-function': ['warn', 50],
    },
  },
]);
