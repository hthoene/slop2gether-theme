import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const CharacterCount: ComponentTexts['CharacterCount'] = {
  entered: (count) => `${number(count)} Zeichen`,
  remaining: (count) => {
    if (count === 0) return 'Zeichenlimit erreicht';
    return `${number(Math.abs(count))} Zeichen ${count < 0 ? 'über dem Limit' : 'übrig'}`;
  },
  warning: 'Limit fast erreicht',
};
