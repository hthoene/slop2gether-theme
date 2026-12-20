import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { galleryCoverage } from './tools/checks/gallery.mjs';
import { ignored } from './tools/checks/ignore.mjs';

export default defineConfig([
  globalIgnores(ignored),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ['examples/gallery/gallery.tsx'],
    plugins: { catalog: { rules: { 'gallery-coverage': galleryCoverage } } },
    rules: { 'catalog/gallery-coverage': 'error' },
  },
  {
    files: ['tools/**/*.{js,mjs,cjs}', '*.config.mjs'],
    languageOptions: { globals: globals.nodeBuiltin },
  },
  {
    rules: {
      'max-lines-per-function': ['warn', 50],
    },
  },
]);
