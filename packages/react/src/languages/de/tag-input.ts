import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const TagInput: ComponentTexts['TagInput'] = {
  addLabel: 'Hinzufügen',
  duplicateMessage: 'Dieses Schlagwort ist bereits vorhanden.',
  tagsLabel: 'Schlagwörter',
  readOnlyLabel: 'Schreibgeschützt',
  removeLabel: (tag) => `${tag} entfernen`,
  editLabel: (tag) => `${tag} bearbeiten`,
  saveLabel: 'Speichern',
  cancelLabel: 'Abbrechen',
  moreLabel: (count) => `${counted(count, 'weiteres Schlagwort', 'weitere Schlagwörter')} anzeigen`,
  moreWithErrorsLabel: (_count, errorCount, more) => `${more} (${number(errorCount)}\u00a0Fehler)`,
  collapseLabel: 'Weniger Schlagwörter anzeigen',
  tagCount: (count, limit) =>
    `${number(count)} von ${counted(limit, 'Schlagwort', 'Schlagwörtern')}`,
  unlimitedCountLabel: (count) => counted(count, 'Schlagwort', 'Schlagwörter'),
  limitMessage: 'Limit erreicht. Für ein weiteres Schlagwort zuerst eines entfernen.',
  noTagsMessage: 'Keine Schlagwörter möglich.',
  pasted: (added, skipped) => {
    const tags = `${counted(added, 'Schlagwort', 'Schlagwörter')} hinzugefügt`;
    return skipped > 0 ? `${tags}, ${number(skipped)} übersprungen` : tags;
  },
  duplicates: 'Bereits vorhanden',
  tooLong: 'Zu lang',
  overLimit: 'Über dem Limit',
};
