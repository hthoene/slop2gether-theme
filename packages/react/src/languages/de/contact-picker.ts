import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const ContactPicker: ComponentTexts['ContactPicker'] = {
  hint: 'Eine Person wählen',
  hintMultiple: 'Eine oder mehrere Personen wählen',
  searchLabel: 'Kontakte suchen',
  selectedLabel: 'Ausgewählte Kontakte',
  removeLabel: (name) => `${name} entfernen`,
  formatResults: (count, selected) => {
    const contacts = count ? counted(count, 'Kontakt', 'Kontakte') : 'Keine Treffer';
    return `${contacts} · ${number(selected)} ausgewählt`;
  },
};
