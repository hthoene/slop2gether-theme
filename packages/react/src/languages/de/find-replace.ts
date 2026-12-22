import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const FindReplace: ComponentTexts['FindReplace'] = {
  label: 'Suchen und ersetzen',
  findLabel: 'Suchen',
  formatCount: (position, count) =>
    count ? `${number(position)} von ${number(count)}` : 'Keine Treffer',
  replacementLabel: 'Ersetzen durch',
  previousLabel: 'Vorheriger Treffer',
  nextLabel: 'Nächster Treffer',
  replaceLabel: 'Ersetzen',
  replaceAllLabel: 'Alle ersetzen',
};
