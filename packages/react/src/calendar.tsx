import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import {
  calendarMonth,
  calendarRangePart,
  localCalendarDate,
  nextCalendarRange,
  type CalendarOptions,
  type CalendarRange,
} from '@slop2gether/theme/components/calendar.mjs';
import { connectCalendarNavigation } from '@slop2gether/theme/components/calendar-navigation.mjs';
import { classes, type ControlProps } from './control.js';

type Selection<T> = {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};

export type CalendarProps = Omit<ControlProps<'div'>, 'children' | 'defaultValue'> &
  CalendarOptions & {
    label: string;
    today?: string;
    isDateDisabled?: (date: string) => boolean;
  } & (({ mode?: 'single' } & Selection<string>) | ({ mode: 'range' } & Selection<CalendarRange>));

function CalendarHeader({ month, browse }: Pick<GridProps, 'month' | 'browse'>) {
  const header = useRef<HTMLDivElement>(null);
  useEffect(() => connectCalendarNavigation(header.current!, month, browse), [month, browse]);

  function button(step: 'previous' | 'next') {
    const target = month[step];
    return (
      <button type="button" aria-label={target.label} aria-disabled={target.disabled}>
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
    <div ref={header}>
      {button('previous')}
      <button type="button" aria-expanded="false">
        <strong aria-live="polite" aria-atomic="true">
          {month.label}
        </strong>
      </button>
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

  const browse = useCallback(
    (cursor: string, focus = false) => {
      focusPending.current = focus;
      setView({ selected, cursor });
    },
    [selected],
  );

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const date = month.move(event.key, rtl, event.shiftKey);
    if (!date) return;
    event.preventDefault();
    if (date === month.active) return;
    browse(date, true);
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
  range?: CalendarRange;
  select: (date: string) => void;
  isDateDisabled: CalendarProps['isDateDisabled'];
};

function CalendarGrid(props: GridProps) {
  const { month, navigate, focusDay, today, selected, select, range, browse } = props;
  return (
    <table role="grid" aria-label={month.label} aria-multiselectable={range ? true : undefined}>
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
              const disabled = day.outside || props.isDateDisabled?.(day.date);
              const part = range && calendarRangePart(range, day.date);
              const isSelected = range ? !!part : day.date === selected;
              return (
                <td key={column} data-range={part} aria-selected={isSelected}>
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

function useCalendarSelection({
  mode,
  value,
  defaultValue,
  onValueChange,
  isDateDisabled,
  ...props
}: CalendarProps) {
  const [single, setSingle] = useState(mode === 'range' ? '' : (defaultValue ?? ''));
  const [dates, setDates] = useState(
    mode === 'range' && defaultValue ? defaultValue : { start: '', end: '' },
  );
  const range = mode === 'range' ? (value ?? dates) : dates;
  const selected = mode === 'range' ? range.end || range.start : (value ?? single);

  function select(date: string) {
    if (mode === 'range') {
      const next = nextCalendarRange(range, date, isDateDisabled);
      if (value === undefined) setDates(next);
      onValueChange?.(next);
    } else if (date !== selected) {
      if (value === undefined) setSingle(date);
      onValueChange?.(date);
    }
  }

  return { selected, range: mode === 'range' ? range : undefined, select, isDateDisabled, props };
}

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(input, ref) {
  const { selected, range, select, isDateDisabled, props } = useCalendarSelection(input);
  const {
    label,
    today = localCalendarDate(),
    locale,
    weekStartsOn,
    min,
    max,
    className,
    ...group
  } = props;
  const grid = useCalendar(selected, today, { locale, weekStartsOn, min, max });

  function choose(date: string) {
    grid.browse(date);
    select(date);
  }

  return (
    <div
      role="group"
      aria-label={label}
      lang={locale}
      {...group}
      ref={ref}
      className={classes('s2g-calendar', className)}
    >
      <CalendarHeader month={grid.month} browse={grid.browse} />
      <CalendarGrid {...grid} range={range} select={choose} isDateDisabled={isDateDisabled} />
    </div>
  );
});
