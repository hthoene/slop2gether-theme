import type { ComponentTexts } from '../../component-texts.js';

export const LapTimes: ComponentTexts['LapTimes'] = {
  lap: 'Runde',
  split: 'Rundenzeit',
  total: 'Gesamt',
  best: 'Beste',
  onTarget: 'Genau im Ziel',
  faster: 'schneller',
  slower: 'langsamer',
  difference: (seconds, direction) => `${seconds}\u00a0s ${direction}`,
};
