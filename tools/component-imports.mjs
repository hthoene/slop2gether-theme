import { printComponentImports } from '../packages/theme/bin/imports.mjs';
import { components } from './components.mjs';

printComponentImports('node tools/component-imports.mjs', components);
