import { forwardRef, type ReactNode } from 'react';
import { getDateLimits } from '@slop2gether/theme/components/date-field.mjs';
import { Button } from './button.js';
import { classes } from './control.js';
import { DateField, type DateFieldProps } from './date-field.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';

export type WeeklyRepeatValue = { weekdays: number[]; until: string };

export type WeeklyRepeatProps = Omit<FormGroupProps, 'children'> &
  Pick<DateFieldProps, 'min' | 'max' | 'weekStartsOn' | 'validationMessages' | 'pickerLabel'> & {
    value: WeeklyRepeatValue;
    onValueChange: (value: WeeklyRepeatValue) => void;
    untilLabel?: ReactNode;
    emptyDaysError?: string;
    emptyDateError?: string;
  };

export const WeeklyRepeat = forwardRef<HTMLFieldSetElement, WeeklyRepeatProps>(
  function WeeklyRepeat(
    {
      value,
      onValueChange,
      untilLabel = 'Repeat through',
      emptyDaysError = 'Choose at least one weekday.',
      emptyDateError = 'Choose an end date.',
      min,
      max,
      weekStartsOn = 1,
      validationMessages,
      pickerLabel,
      lang = 'en-GB',
      error,
      className,
      ...props
    },
    ref,
  ) {
    const { weekdays, until } = value;
    const short = new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' });
    const long = new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' });
    const limits = getDateLimits({ min, max }, undefined, validationMessages);

    return (
      <FormGroup
        {...props}
        ref={ref}
        lang={lang}
        className={classes('s2g-weekly-repeat', className)}
        error={weekdays.length ? error : emptyDaysError}
      >
        <div className="s2g-weekly-days">
          {Array.from({ length: 7 }, (_, index) => {
            const day = (weekStartsOn + index) % 7;
            const date = Date.UTC(2023, 0, 1 + day);
            const selected = weekdays.includes(day);
            return (
              <Button
                key={day}
                aria-label={long.format(date)}
                aria-pressed={selected}
                variant={selected ? 'primary' : 'secondary'}
                onClick={() =>
                  onValueChange({
                    until,
                    weekdays: selected ? weekdays.filter((id) => id !== day) : [...weekdays, day],
                  })
                }
              >
                {short.format(date)}
              </Button>
            );
          })}
        </div>
        <FormField label={untilLabel} error={until ? limits.error(until) : emptyDateError}>
          <DateField
            required
            min={min}
            max={max}
            lang={lang}
            weekStartsOn={weekStartsOn}
            validationMessages={validationMessages}
            pickerLabel={pickerLabel}
            value={until}
            onChange={(event) => onValueChange({ weekdays, until: event.currentTarget.value })}
          />
        </FormField>
      </FormGroup>
    );
  },
);
