import type { ComponentTexts } from '../../component-texts.js';
import { counted } from './text.js';

export const ActiveFilters: ComponentTexts['ActiveFilters'] = {
  moreLabel: (count) => `${counted(count, 'weiteren', 'weitere')} Filter anzeigen`,
  collapseLabel: 'Weniger Filter anzeigen',
  fixedLabel: (filter) => `Fest: ${filter.label}`,
  removeLabel: (filter) => `Filter entfernen: ${filter.label}`,
  clearAllLabel: 'Alle Filter entfernen',
  clearOptionalLabel: 'Optionale Filter entfernen',
};
