import type { ComponentTexts } from '../../component-texts.js';

export const MiniPlayer: ComponentTexts['MiniPlayer'] = {
  openLabel: 'Player öffnen',
  playLabel: 'Wiedergeben',
  pauseLabel: 'Anhalten',
  control: (action, track) => `${action}: ${track}`,
};
