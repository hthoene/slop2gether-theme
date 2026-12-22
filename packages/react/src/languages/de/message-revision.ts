import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const MessageRevision: ComponentTexts['MessageRevision'] = {
  edit: 'Nachricht bearbeiten',
  field: 'Nachricht',
  hint: 'Die Unterhaltung geht ab hier weiter. Der bisherige Verlauf bleibt als Fassung erhalten.',
  send: 'Ab hier senden',
  cancel: 'Abbrechen',
  previous: 'Vorherige Fassung',
  next: 'Nächste Fassung',
  version: (version, count) => `Fassung ${number(version)} von ${number(count)}`,
};
