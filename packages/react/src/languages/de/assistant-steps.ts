import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const AssistantSteps: ComponentTexts['AssistantSteps'] = {
  waiting: 'Ausstehend',
  running: 'Läuft',
  done: 'Erledigt',
  failed: 'Fehlgeschlagen',
  skipped: 'Übersprungen',
  input: 'Eingabe',
  result: 'Ergebnis',
  retry: 'Erneut versuchen',
  progress: (position, total) => `Schritt ${number(position)} von ${number(total)}`,
  finished: ({ done, failed, skipped }) =>
    [
      `${counted(done, 'Schritt', 'Schritte')} erledigt`,
      failed && `${number(failed)} fehlgeschlagen`,
      skipped && `${number(skipped)} übersprungen`,
    ]
      .filter(Boolean)
      .join(', '),
  earlier: (count) => `${counted(count, 'früheren Schritt', 'frühere Schritte')} anzeigen`,
};
