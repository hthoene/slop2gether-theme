import { useState } from 'react';
import {
  SegmentedControl,
  type TimePickerLabels,
  type TimeValidationMessages,
  type TimeRangeFieldProps,
} from '@slop2gether/react';

type PickerTranslation = {
  pickerLabel: string;
  startPickerLabel: string;
  endPickerLabel: string;
  pickerLabels: TimePickerLabels;
  validationMessages: TimeValidationMessages;
  requiredError: string;
  range: Pick<
    TimeRangeFieldProps,
    | 'startLabel'
    | 'endLabel'
    | 'duration'
    | 'overnightHint'
    | 'orderError'
    | 'minMinutesError'
    | 'maxMinutesError'
    | 'disabledTimeError'
    | 'rangeConflict'
  >;
};

const translations: Partial<Record<string, PickerTranslation>> = {
  de: {
    pickerLabel: 'Uhrzeit wählen',
    requiredError: 'Gib eine vollständige Uhrzeit ein.',
    range: {
      startLabel: 'Beginn',
      endLabel: 'Ende',
      overnightHint: 'Endet am Folgetag.',
      duration: (ms) => `Dauer: ${ms / 60000} Min.`,
      orderError: 'Das Ende darf nicht vor dem Beginn liegen.',
      minMinutesError: 'Wähle eine Schicht von mindestens 4 Stunden.',
      maxMinutesError: 'Wähle eine Schicht von höchstens 8 Stunden.',
      rangeConflict: (time, reason) => `Erste Sperre · ${reason ?? time}`,
      disabledTimeError: (time, reason) =>
        `${reason ?? time}. Wähle eine Schicht außerhalb dieser Sperrzeit.`,
    },
    validationMessages: {
      invalidFormat: 'Gib die Uhrzeit im 24-Stunden-Format ein, zum Beispiel 09:30.',
      min: (min) => `Wähle eine Uhrzeit ab ${min} Uhr.`,
      max: (max) => `Wähle eine Uhrzeit bis einschließlich ${max} Uhr.`,
      range: (min, max) => `Wähle eine Uhrzeit von ${min} bis ${max} Uhr.`,
      step: (seconds) => `Wähle die Uhrzeit in Schritten von ${seconds / 60} Minuten.`,
      unavailable: 'Diese Uhrzeit ist nicht verfügbar. Wähle eine andere Uhrzeit.',
    },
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
    requiredError: 'أدخل الوقت كاملاً.',
    range: {
      startLabel: 'وقت البدء',
      endLabel: 'وقت الانتهاء',
      overnightHint: 'تنتهي في اليوم التالي.',
      duration: (ms) => `المدة: ${ms / 60000} دقيقة`,
      orderError: 'اختر وقت انتهاء لا يسبق وقت البدء.',
      minMinutesError: 'اختر مناوبة لا تقل عن 4 ساعات.',
      maxMinutesError: 'اختر مناوبة لا تزيد على 8 ساعات.',
      rangeConflict: (time, reason) => `أول تعارض · ${reason ?? time}`,
      disabledTimeError: (time, reason) => `${reason ?? time}. اختر مناوبة لا تتداخل مع هذا الوقت.`,
    },
    validationMessages: {
      invalidFormat: 'أدخل الوقت بنظام 24 ساعة، مثل 09:30.',
      min: (min) => `اختر وقتًا يبدأ من ${min}.`,
      max: (max) => `اختر وقتًا لا يتجاوز ${max}.`,
      range: (min, max) => `اختر وقتًا من ${min} إلى ${max}.`,
      step: (seconds) => `اختر وقتًا بفواصل قدرها ${seconds / 60} دقيقة.`,
      unavailable: 'هذا الوقت غير متاح. اختر وقتًا آخر.',
    },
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
      label="Picker and validation language"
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
