import { Footnotes as themeTexts } from '@slop2gether/theme/languages/de.mjs';
import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const Footnotes: ComponentTexts['Footnotes'] = {
  reference: (position) => `Anmerkung ${number(position)}`,
  back: (position) => `Zurück zu Verweis ${number(position)}`,
  ...themeTexts,
  heading: 'Anmerkungen',
};
