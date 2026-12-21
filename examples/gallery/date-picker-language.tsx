import { useState } from 'react';
import { SegmentedControl, type DateValidationMessages } from '@slop2gether/react';

const germanMessages: DateValidationMessages = {
  invalidFormat: 'Gib ein gültiges Datum im Format JJJJ-MM-TT ein.',
  min: (min) => `Wähle ein Datum ab dem ${min}.`,
  max: (max) => `Wähle ein Datum bis einschließlich ${max}.`,
  step: (step, base) => `Wähle ab dem ${base} ein Datum in Schritten von ${step} Tagen.`,
  unavailable: 'Dieses Datum ist nicht verfügbar. Wähle ein anderes Datum.',
};

export function useDatePickerLanguage() {
  const [lang, setLang] = useState('en');
  const german = lang === 'de';
  return {
    german,
    options: {
      lang,
      validationMessages: german ? germanMessages : undefined,
      closeLabel: german ? 'Kalender schließen' : undefined,
      todayLabel: german ? 'Heute' : 'Today',
    },
    control: (
      <SegmentedControl
        label="Calendar language"
        value={lang}
        onValueChange={setLang}
        items={[
          { value: 'en', label: 'English' },
          { value: 'de', label: 'Deutsch' },
        ]}
      />
    ),
  };
}
