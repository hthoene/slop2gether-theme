import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const SourceReference: ComponentTexts['SourceReference'] = {
  label: (position, title) => `Quelle ${number(position)}: ${title}`,
  open: 'Quelle öffnen',
  missing: 'Keine Quelle',
  missingHint: 'Der Assistent hat hierfür keine Quelle genannt. Angabe vor der Verwendung prüfen.',
};
