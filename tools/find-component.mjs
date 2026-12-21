import { join } from 'node:path';
import { findComponent } from '../packages/theme/bin/search.mjs';
import { components } from './components.mjs';

const root = join(import.meta.dirname, '..');
findComponent('node tools/find-component.mjs', components, 'catalog', root);
