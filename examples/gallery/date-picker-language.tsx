import { useState } from 'react';
import { SegmentedControl } from '@slop2gether/react';
import { DateField as texts } from '@slop2gether/react/languages/de';

export function useDatePickerLanguage() {
  const [lang, setLang] = useState('en');
  const german = lang === 'de';
  return {
    german,
    options: {
      lang,
      validationMessages: german ? texts : undefined,
      closeLabel: german ? texts.closeLabel : undefined,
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
