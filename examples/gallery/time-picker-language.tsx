import { useState } from 'react';
import {
  SegmentedControl,
  type TimePickerLabels,
  type TimeValidationMessages,
  type TimeRangeFieldProps,
} from '@slop2gether/react';
import { TimeField, TimeRangeField } from '@slop2gether/react/languages/de';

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
    pickerLabel: TimeField.pickerLabel,
    requiredError: 'Eine vollständige Uhrzeit eingeben.',
    range: {
      startLabel: TimeRangeField.startLabel,
      endLabel: TimeRangeField.endLabel,
      overnightHint: TimeRangeField.overnightHint,
      duration: (ms) => `Dauer: ${ms / 60000} Min.`,
      orderError: TimeRangeField.orderError,
      minMinutesError: 'Eine Schicht von mindestens 4 Stunden wählen.',
      maxMinutesError: 'Eine Schicht von höchstens 8 Stunden wählen.',
      rangeConflict: (time, reason) => `Erste Sperre · ${reason ?? time}`,
      disabledTimeError: (time, reason) =>
        `${reason ?? time}. Eine Schicht außerhalb dieser Sperrzeit wählen.`,
    },
    validationMessages: TimeField,
    startPickerLabel: TimeRangeField.startPickerLabel,
    endPickerLabel: TimeRangeField.endPickerLabel,
    pickerLabels: { ...TimeField, lang: 'de' },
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
