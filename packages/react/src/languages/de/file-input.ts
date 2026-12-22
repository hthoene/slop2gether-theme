import { FileInput as themeTexts } from '@slop2gether/theme/languages/de.mjs';
import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const FileInput: ComponentTexts['FileInput'] = {
  ...themeTexts,
  totalSizeLabel: 'Gesamtgröße',
  remainingSizeLabel: 'Verbleibend',
  excessSizeLabel: 'Über dem Limit',
  fileCount: (count, limit) => `${number(count)} von ${counted(limit, 'Datei', 'Dateien')}`,
  unlimitedCountLabel: (count) => `${counted(count, 'Datei', 'Dateien')} ausgewählt`,
  formatError: (formats) => `Format nicht unterstützt. Erlaubt: ${formats}.`,
  minSizeError: (size) => `Die Datei muss mindestens ${size} groß sein.`,
  sizeError: (size) => `Die Datei überschreitet das Limit von ${size}.`,
  totalSizeError: (size) => `Die Gesamtgröße überschreitet das Limit von ${size}.`,
};
