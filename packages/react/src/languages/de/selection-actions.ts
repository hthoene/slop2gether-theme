import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const SelectionActions: ComponentTexts['SelectionActions'] = {
  countLabel: (count) => `${number(count)} ausgewählt`,
  clearLabel: 'Auswahl aufheben',
};
