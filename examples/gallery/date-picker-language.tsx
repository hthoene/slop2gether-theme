import { useState } from 'react';
import { SegmentedControl } from '@slop2gether/react';

export function useDatePickerLanguage() {
  const [lang, setLang] = useState('en');
  const german = lang === 'de';
  return {
    german,
    options: {
      lang,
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
