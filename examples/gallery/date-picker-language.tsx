import { useState } from 'react';
import { SegmentedControl, type DateValidationMessages } from '@slop2gether/react';
import { DateField as texts } from '@slop2gether/react/languages/de';
import { getFieldFormat } from '@slop2gether/theme/components/field-format.mjs';

// Messages for one field receive the plain date first and the shown date last.
const germanMessages: DateValidationMessages = {
  ...texts,
  min: (_, shown) => texts.min(shown),
  max: (_, shown) => texts.max(shown),
  step: (days, _, shown) => texts.step(days, shown),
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
      closeLabel: german ? texts.closeLabel : undefined,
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
