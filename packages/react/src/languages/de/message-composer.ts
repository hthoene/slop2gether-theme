import type { ComponentTexts } from '../../component-texts.js';

export const MessageComposer: ComponentTexts['MessageComposer'] = {
  mentionsLabel: 'Personen in dieser Unterhaltung',
  attachLabel: 'Dateien anhängen',
  sendLabel: 'Nachricht senden',
  replyingLabel: (sender) => `Antwort an ${sender}`,
  removeQuoteLabel: 'Zitat entfernen',
  removeLabel: (file) => `${file.name} entfernen`,
};
