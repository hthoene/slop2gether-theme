import type { ComponentTexts } from '../../component-texts.js';

export const ExternalContent: ComponentTexts['ExternalContent'] = {
  source: (provider) => `Externer Inhalt von ${provider}`,
  once: 'Einmal laden',
  always: (provider) => `Inhalte von ${provider} immer laden`,
};
