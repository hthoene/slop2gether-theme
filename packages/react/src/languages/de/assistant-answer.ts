import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const AssistantAnswer: ComponentTexts['AssistantAnswer'] = {
  stopped: 'Vor dem Ende angehalten.',
  failed: 'Die Antwort wurde unterbrochen. Der bisherige Text bleibt erhalten.',
  continue: 'Fortsetzen',
  retry: 'Neu beginnen',
  code: 'Code',
  table: 'Tabelle',
  tableSummary: (rows, columns) => `Tabelle, Zeilen: ${number(rows)}, Spalten: ${number(columns)}.`,
  codeSummary: (lines) => `Code, Zeilen: ${number(lines)}.`,
};
