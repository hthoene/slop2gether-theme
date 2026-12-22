import type { ComponentTexts } from '../../component-texts.js';

export const AudioFade: ComponentTexts['AudioFade'] = {
  fadeIn: 'Einblenden',
  fadeOut: 'Ausblenden',
  control: (fade, label) => `${fade}: ${label}`,
};
