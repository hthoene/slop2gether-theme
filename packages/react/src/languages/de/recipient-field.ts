import type { ComponentTexts } from '../../component-texts.js';

export const RecipientField: ComponentTexts['RecipientField'] = {
  contactsLabel: 'Kontakte',
  recipientsLabel: 'Empfänger',
  addLabel: 'Adresse hinzufügen',
  removeLabel: (address) => `${address} entfernen`,
  duplicateMessage: 'Diese Adresse ist bereits vorhanden.',
  invalidMessage: 'Einen Kontakt wählen oder eine Adresse wie name@example.com eingeben.',
  placeholder: 'Name oder E-Mail-Adresse',
};
