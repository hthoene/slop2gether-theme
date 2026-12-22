import { useState } from 'react';
import {
  SegmentedControl,
  type TimePickerLabels,
  type TimeValidationMessages,
  type TimeRangeFieldProps,
} from '@slop2gether/react';
import { TimeField, TimeRangeField } from '@slop2gether/react/languages/de';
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
      rangeConflict: (_, reason, shown) => `Erste Sperre · ${reason ?? shown}`,
      disabledTimeError: (_, reason, shown) =>
        `${reason ?? shown}. Eine Schicht außerhalb dieser Sperrzeit wählen.`,
    },
    validationMessages: {
      ...TimeField,
      min: (_, shown) => TimeField.min(shown),
      max: (_, shown) => TimeField.max(shown),
      range: (_min, _max, min, max) => TimeField.range(min, max),
    },
    startPickerLabel: TimeRangeField.startPickerLabel,
    endPickerLabel: TimeRangeField.endPickerLabel,
    pickerLabels: {
      ...TimeField,
      lang: 'de',
      confirm: (_, shown) => TimeField.confirm(shown),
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
