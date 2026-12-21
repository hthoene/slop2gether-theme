import { findComponent } from '../packages/theme/bin/search.mjs';
import { components } from './components.mjs';

findComponent('node tools/find-component.mjs', components, 'catalog');
