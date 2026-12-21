import { join } from 'node:path';
import { findToken } from '../packages/theme/bin/search.mjs';
import { components } from './components.mjs';

findToken('node tools/find-token.mjs', components, join(import.meta.dirname, '../catalog'));
