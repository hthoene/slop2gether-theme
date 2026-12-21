import { forwardRef, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  calendarMonth,
  localCalendarDate,
  type CalendarOptions,
} from '@slop2gether/theme/components/calendar.mjs';
import { classes, type ControlProps } from './control.js';

export type CalendarProps = Omit<ControlProps<'div'>, 'children' | 'defaultValue'> &
  CalendarOptions & {
    label: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (date: string) => void;
    today?: string;
    isDateDisabled?: (date: string) => boolean;
  };

function CalendarHeader({ month, browse }: Pick<GridProps, 'month' | 'browse'>) {
  function button(step: 'previous' | 'next') {
    const target = month[step];
    return (
      <button
        type="button"
        aria-label={target.label}
        aria-disabled={target.disabled}
        onClick={() => !target.disabled && browse(target.date)}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
    );
  }

  return (
    <div>
      {button('previous')}
      <strong aria-live="polite" aria-atomic="true">
        {month.label}
      </strong>
      {button('next')}
    </div>
  );
}

function useCalendar(
  selected: string,
  today: string,
  { locale, weekStartsOn, min, max }: CalendarOptions,
) {
  const [view, setView] = useState({ selected, cursor: selected || today });
  if (selected !== view.selected) setView({ selected, cursor: selected || today });
  const month = useMemo(
    () => calendarMonth(view.cursor, { locale, weekStartsOn, min, max }),
    [view.cursor, locale, weekStartsOn, min, max],
  );
  const focusPending = useRef(false);

  function browse(cursor: string) {
    setView({ selected, cursor });
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const date = month.move(event.key, rtl, event.shiftKey);
    if (!date) return;
    event.preventDefault();
    if (date === month.active) return;
    focusPending.current = true;
    browse(date);
  }

  function focusDay(button: HTMLButtonElement | null) {
    if (button && focusPending.current) {
      focusPending.current = false;
      button.focus();
    }
  }

  return { month, browse, navigate, focusDay, today, selected };
}

type GridProps = ReturnType<typeof useCalendar> & {
  select: (date: string) => void;
  isDateDisabled: CalendarProps['isDateDisabled'];
};

function CalendarGrid(props: GridProps) {
  const { month, navigate, focusDay, today, selected, select, isDateDisabled, browse } = props;
  return (
    <table role="grid" aria-label={month.label}>
      <thead>
        <tr>
          {month.weekdays.map(({ text, label }) => (
            <th key={label} scope="col" aria-label={label}>
              {text}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {month.weeks.map((week, row) => (
          <tr key={row}>
            {week.map((day, column) => {
              if (!day) return <td key={column} />;
              const active = day.date === month.active;
              const disabled = day.outside || isDateDisabled?.(day.date);
              return (
                <td key={column} aria-selected={day.date === selected}>
                  <button
                    type="button"
                    ref={active ? focusDay : undefined}
                    tabIndex={active ? 0 : -1}
                    aria-current={day.date === today ? 'date' : undefined}
                    aria-label={day.label}
                    disabled={day.outside}
                    aria-disabled={disabled}
                    onFocus={() => !active && browse(day.date)}
                    onKeyDown={navigate}
                    onClick={() => !disabled && select(day.date)}
                  >
                    {day.text}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  {
    label,
    value,
    defaultValue = '',
    onValueChange,
    today = localCalendarDate(),
    isDateDisabled,
    locale,
    weekStartsOn,
    min,
    max,
    className,
    ...props
  },
  ref,
) {
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;
  const grid = useCalendar(selected, today, { locale, weekStartsOn, min, max });
  const { month, browse } = grid;

  function select(date: string) {
    browse(date);
    if (date === selected) return;
    if (value === undefined) setInternal(date);
    onValueChange?.(date);
  }

  return (
    <div
      role="group"
      aria-label={label}
      lang={locale}
      {...props}
      ref={ref}
      className={classes('s2g-calendar', className)}
    >
      <CalendarHeader month={month} browse={browse} />
      <CalendarGrid {...grid} select={select} isDateDisabled={isDateDisabled} />
    </div>
  );
});
