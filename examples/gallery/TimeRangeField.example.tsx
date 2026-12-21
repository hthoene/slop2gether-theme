import { useId, useState } from 'react';
import { Switch, TimeRangeField } from '@slop2gether/react';
import { getTimeError } from '@slop2gether/theme/components/time-field.mjs';
import { ChoiceForm } from './choices';
import type { Example } from './gallery';
import { useTimePickerLanguage } from './time-picker-language';

const limits = { step: 900, disabledTimes: ['22:30', '23:00-01:00'] };
const initial = { start: '22:00', end: '' };

const reasons: Record<string, { handover: string; break: string }> = {
  en: { handover: 'Shift handover', break: 'Night break' },
  de: { handover: 'Schichtübergabe', break: 'Nachtpause' },
  ar: { handover: 'تسليم المناوبة', break: 'استراحة ليلية' },
};

function TimeRangeFieldDemo() {
  const picker = useTimePickerLanguage();
  const reason = reasons[picker.pickerLabels?.lang ?? 'en'];
  const [range, setRange] = useState(initial);
  const [overnight, setOvernight] = useState(true);
  const [checkInterior, setCheckInterior] = useState(false);
  const [duration, setDuration] = useState(true);
  const [minimum, setMinimum] = useState(true);
  const [maximum, setMaximum] = useState(true);
  const errorId = useId();
  function error(key: 'start' | 'end') {
    return getTimeError(
      range[key],
      { ...limits, stepBase: initial[key] },
      picker.validationMessages,
    );
  }
  const startError = error('start');
  const endError = error('end');
  const errors =
    startError || endError ? (
      <div
        className="s2g-form-field"
        id={errorId}
        lang={picker.pickerLabels?.lang}
        dir={picker.pickerLabels?.dir}
      >
        {startError && (
          <div className="s2g-form-field-error">
            {picker.range?.startLabel ?? 'Start time'}: {startError}
          </div>
        )}
        {endError && (
          <div className="s2g-form-field-error">
            {picker.range?.endLabel ?? 'End time'}: {endError}
          </div>
        )}
      </div>
    ) : null;

  const presets = [
    { label: 'Day', start: '09:00', end: '17:00' },
    { label: 'Evening', start: '17:00', end: '22:00' },
    {
      label: 'Overnight',
      start: '22:00',
      end: '02:00',
      disabledReason: overnight ? 'Overlaps a break' : 'Crosses midnight',
    },
    {
      label: '2-hour cover',
      start: '12:00',
      end: '14:00',
      disabledReason: 'Minimum 4 hours',
    },
    {
      label: '10-hour shift',
      start: '08:00',
      end: '18:00',
      disabledReason: 'Maximum 8 hours',
    },
  ];

  return (
    <div className="field-demo">
      <label className="row">
        Allow overnight shifts
        <Switch
          checked={overnight}
          onChange={(event) => setOvernight(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Check the entire shift
        <Switch
          checked={checkInterior}
          onChange={(event) => setCheckInterior(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Minimum shift of 4 hours
        <Switch checked={minimum} onChange={(event) => setMinimum(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Maximum shift of 8 hours
        <Switch checked={maximum} onChange={(event) => setMaximum(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Show shift duration
        <Switch checked={duration} onChange={(event) => setDuration(event.currentTarget.checked)} />
      </label>
      {picker.control}
      <span>
        Open the end time picker to see the shortest available shift. Adjust either time to preview
        the duration before confirming.
      </span>
      <ChoiceForm label="Time range mode">
        {(readOnly) => (
          <>
            <TimeRangeField
              readOnly={readOnly}
              pickerLabels={picker.pickerLabels}
              validationMessages={picker.validationMessages}
              disabledReason={(block) =>
                block === '22:30' ? `22:30 · ${reason.handover}` : `23:00–01:00 · ${reason.break}`
              }
              aria-describedby={errors ? errorId : undefined}
              startPickerLabel={picker.startPickerLabel}
              endPickerLabel={picker.endPickerLabel}
              legend="Support shift"
              hint={
                checkInterior
                  ? 'Use 15-minute steps. Shifts must avoid 22:30 and the 23:00–01:00 break.'
                  : 'Use 15-minute steps. Shifts cannot start or end at 22:30 or during the 23:00–01:00 break.'
              }
              clearLabel="Clear times"
              presets={presets}
              {...limits}
              checkInteriorTimes={checkInterior}
              disabledTimeError="This shift overlaps a blocked time. Choose a different shift."
              startName="from"
              endName="to"
              allowOvernight={overnight}
              minMinutes={minimum ? 240 : undefined}
              minMinutesError="Choose a shift of at least 4 hours."
              maxMinutes={maximum ? 480 : undefined}
              maxMinutesError="Choose a shift of 8 hours or less."
              {...picker.range}
              duration={duration && (picker.range?.duration ?? true)}
              value={range}
              onValueChange={setRange}
            />
            {errors}
          </>
        )}
      </ChoiceForm>
    </div>
  );
}

export default {
  group: 'Fields',
  render: TimeRangeFieldDemo,
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2 M3 3h4 M17 3h4',
} satisfies Example;
