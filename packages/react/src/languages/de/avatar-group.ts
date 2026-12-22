import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const AvatarGroup: ComponentTexts['AvatarGroup'] = {
  formatResults: (count) =>
    count ? `${number(count)} Treffer` : 'Keine Treffer. Andere Suche versuchen.',
  moreLabel: (count) => `+${counted(count, 'weitere Person', 'weitere Personen')}`,
};
