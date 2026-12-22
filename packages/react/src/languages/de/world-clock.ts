import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const WorldClock: ComponentTexts['WorldClock'] = {
  formatDayChange: (days) => {
    if (days === 1) return 'Folgetag';
    if (days === -1) return 'Vortag';
    return `${days > 0 ? '+' : '−'}${number(Math.abs(days))} Tage`;
  },
};
