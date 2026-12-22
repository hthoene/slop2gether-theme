import { useState } from 'react';
import {
  SegmentedControl,
  type TimePickerLabels,
  type TimeValidationMessages,
  type TimeRangeFieldProps,
} from '@slop2gether/react';
import { getFieldFormat } from '@slop2gether/theme/components/field-format.mjs';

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
      invalidFormat: (format, example) => `Gib die Uhrzeit als ${format} ein, etwa ${example}.`,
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
      confirm: (_, shown) => `${shown} Uhr übernehmen`,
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
      rangeConflict: (_, reason, shown) => `أول تعارض · ${reason ?? shown}`,
      disabledTimeError: (_, reason, shown) =>
        `${reason ?? shown}. اختر مناوبة لا تتداخل مع هذا الوقت.`,
    },
    validationMessages: {
      invalidFormat: (_, example) => `أدخل الوقت مثل ${example}.`,
      missingPeriod: (am, pm) => `أضف ${am} أو ${pm} إلى الوقت.`,
      min: (_, shown) => `اختر وقتًا يبدأ من ${shown}.`,
      max: (_, shown) => `اختر وقتًا لا يتجاوز ${shown}.`,
      range: (_min, _max, min, max) => `اختر وقتًا من ${min} إلى ${max}.`,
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
      confirm: (_, shown) => `اعتماد ${shown}`,
      empty: 'لا توجد أوقات متاحة.',
    },
  },
};

export function useTimePickerLanguage() {
  const [language, setLanguage] = useState('en-US');
  const { show } = getFieldFormat('time', { locale: language });
  const control = (
    <SegmentedControl
      label="Language and time format"
      value={language}
      onValueChange={setLanguage}
      items={[
        { value: 'en-US', label: 'US English' },
        { value: 'en-GB', label: 'UK English' },
        { value: 'de', label: 'Deutsch' },
        { value: 'ar', label: 'العربية' },
      ]}
    />
  );
  return { control, lang: language, show, ...translations[language] };
}
