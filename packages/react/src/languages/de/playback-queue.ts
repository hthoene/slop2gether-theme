import type { ComponentTexts } from '../../component-texts.js';

export const PlaybackQueue: ComponentTexts['PlaybackQueue'] = {
  current: 'Läuft gerade',
  upcoming: 'Als Nächstes',
  empty: 'Keine weiteren Titel in der Warteschlange.',
  play: (name) => `${name} wiedergeben`,
  remove: (name) => `${name} aus der Warteschlange entfernen`,
};
