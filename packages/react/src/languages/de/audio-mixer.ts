import type { ComponentTexts } from '../../component-texts.js';

export const AudioMixer: ComponentTexts['AudioMixer'] = {
  group: 'Audiomixer',
  mute: 'Stumm',
  solo: 'Solo',
  volume: 'Lautstärke',
  peak: 'Spitzenpegel',
  control: (action, track) => `${action}: ${track}`,
};
