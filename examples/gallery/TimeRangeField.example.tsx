import { useState } from 'react';
import { Switch, TimeRangeField } from '@slop2gether/react';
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
  const { show } = picker;
  const handover = show('22:30');
  const night = `${show('23:00')}–${show('01:00')}`;
  const reason = reasons[picker.pickerLabels?.lang ?? 'en'];
  const [range, setRange] = useState(initial);
  const [overnight, setOvernight] = useState(true);
  const [checkInterior, setCheckInterior] = useState(false);
  const [duration, setDuration] = useState(true);
  const [minimum, setMinimum] = useState(true);
  const [maximum, setMaximum] = useState(true);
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
        Try ending at {show('01:45')} or {show('06:15')} to preview the shift limits, even with
        duration hidden. Turn on “Check the entire shift” and try {show('02:00')} to see the first
        conflict.
      </span>
      <ChoiceForm label="Time range mode" showAriaDisabled>
        {(readOnly, ariaDisabled) => (
          <TimeRangeField
            lang={picker.lang}
            readOnly={readOnly}
            aria-disabled={ariaDisabled}
            pickerLabels={picker.pickerLabels}
            validationMessages={picker.validationMessages}
            disabledReason={(block) =>
              block === '22:30' ? `${handover} · ${reason.handover}` : `${night} · ${reason.break}`
            }
            startPickerLabel={picker.startPickerLabel}
            endPickerLabel={picker.endPickerLabel}
            legend="Support shift"
            hint={
              checkInterior
                ? `Use 15-minute steps. Shifts must avoid ${handover} and the ${night} break.`
                : `Use 15-minute steps. Shifts cannot start or end at ${handover} or during the ${night} break.`
            }
            clearLabel="Clear times"
            presets={presets}
            {...limits}
            checkInteriorTimes={checkInterior}
            rangeConflict={(_, reason, shown) => `First conflict · ${reason ?? shown}`}
            disabledTimeError={(_, reason, shown) =>
              `${reason ?? shown}. Choose a shift that avoids this time.`
            }
            startName="from"
            endName="to"
            allowOvernight={overnight}
            previewMinuteLimits
            minMinutes={minimum ? 240 : undefined}
            minMinutesError="Choose a shift of at least 4 hours."
            maxMinutes={maximum ? 480 : undefined}
            maxMinutesError="Choose a shift of 8 hours or less."
            {...picker.range}
            duration={duration && (picker.range?.duration ?? true)}
            value={range}
            onValueChange={setRange}
          />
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
