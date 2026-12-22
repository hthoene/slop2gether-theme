import type { ComponentTexts } from '../../component-texts.js';

export const CaptionEditor: ComponentTexts['CaptionEditor'] = {
  list: 'Untertitel',
  text: 'Untertiteltext',
  empty: 'Leerer Untertitel',
  start: 'Anfang',
  end: 'Ende (ausschließlich)',
  remove: 'Untertitel entfernen',
  add: (time) => `Bei ${time} hinzufügen`,
  full: 'Kein Platz hinter dem Abspielkopf',
};
