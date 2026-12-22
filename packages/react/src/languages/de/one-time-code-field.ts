import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const OneTimeCodeField: ComponentTexts['OneTimeCodeField'] = {
  remaining: (count, format) => {
    if (count === 0) return 'Code vollständig';
    const amount = Math.abs(count);
    const units =
      format === 'alphanumeric'
        ? `${number(amount)} Zeichen`
        : counted(amount, 'Ziffer', 'Ziffern');
    return count < 0 ? `${units} zu viel` : `Noch ${units}`;
  },
};
