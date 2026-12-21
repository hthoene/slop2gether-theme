import { useState } from 'react';
import { SegmentedControl, type TimePickerLabels } from '@slop2gether/react';

type PickerTranslation = {
  pickerLabel: string;
  startPickerLabel: string;
  endPickerLabel: string;
  pickerLabels: TimePickerLabels;
};

const translations: Partial<Record<string, PickerTranslation>> = {
  de: {
    pickerLabel: 'Uhrzeit wählen',
    startPickerLabel: 'Beginn wählen',
    endPickerLabel: 'Ende wählen',
    pickerLabels: {
      lang: 'de',
      hours: 'Stunden',
      minutes: 'Minuten',
      seconds: 'Sekunden',
      milliseconds: 'Millisek.',
      confirm: (time) => `${time} Uhr übernehmen`,
      empty: 'Keine Zeiten verfügbar.',
    },
  },
  ar: {
    pickerLabel: 'اختر الوقت',
    startPickerLabel: 'اختر وقت البدء',
    endPickerLabel: 'اختر وقت الانتهاء',
    pickerLabels: {
      lang: 'ar',
      dir: 'rtl',
      hours: 'الساعات',
      minutes: 'الدقائق',
      seconds: 'الثواني',
      milliseconds: 'مللي ثانية',
      confirm: (time) => `اعتماد ${time}`,
      empty: 'لا توجد أوقات متاحة.',
    },
  },
};

export function useTimePickerLanguage() {
  const [language, setLanguage] = useState('en');
  const control = (
    <SegmentedControl
      label="Picker language"
      value={language}
      onValueChange={setLanguage}
      items={[
        { value: 'en', label: 'English' },
        { value: 'de', label: 'Deutsch' },
        { value: 'ar', label: 'العربية' },
      ]}
    />
  );
  return { control, ...translations[language] };
}
