import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const Rating: ComponentTexts['Rating'] = {
  formatValue: (value, max) => `${number(value)} von ${counted(max, 'Stern', 'Sternen')}`,
};
