import type { ComponentTexts } from '../../component-texts.js';

export const ShortcutEditor: ComponentTexts['ShortcutEditor'] = {
  hint: 'Eingabetaste weist zu. Esc bricht ab.',
  prompt: 'Tastenkürzel drücken',
  assign: 'Zuweisen',
  cancel: 'Abbrechen',
  change: 'Ändern',
  reset: 'Zurücksetzen',
  default: 'Standard',
  conflict: (command) => `Bereits für „${command}“ vergeben.`,
};
