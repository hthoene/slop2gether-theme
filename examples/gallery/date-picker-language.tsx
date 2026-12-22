import { useState } from 'react';
import { SegmentedControl, type DateValidationMessages } from '@slop2gether/react';
import { getFieldFormat } from '@slop2gether/theme/components/field-format.mjs';

const germanMessages: DateValidationMessages = {
  invalidFormat: (format, example) =>
    `Gib ein gültiges Datum im Format ${format} ein, etwa ${example}.`,
  min: (_, shown) => `Wähle ein Datum ab dem ${shown}.`,
  max: (_, shown) => `Wähle ein Datum bis einschließlich ${shown}.`,
  step: (step, _, shown) => `Wähle ab dem ${shown} ein Datum in Schritten von ${step} Tagen.`,
  unavailable: 'Dieses Datum ist nicht verfügbar. Wähle ein anderes Datum.',
};

export function useDatePickerLanguage() {
  const [lang, setLang] = useState('en-US');
  const german = lang === 'de';
  return {
    german,
    format: getFieldFormat('date', { locale: lang }),
    options: {
      lang,
      validationMessages: german ? germanMessages : undefined,
      closeLabel: german ? 'Kalender schließen' : undefined,
      todayLabel: german ? 'Heute' : 'Today',
    },
    control: (
      <SegmentedControl
        label="Language and date format"
        value={lang}
        onValueChange={setLang}
        items={[
          { value: 'en-US', label: 'US English' },
          { value: 'en-GB', label: 'UK English' },
          { value: 'de', label: 'Deutsch' },
        ]}
      />
    ),
  };
}
