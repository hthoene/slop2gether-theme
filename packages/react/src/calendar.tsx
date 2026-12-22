'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import {
  calendarMonth,
  calendarRangeDays,
  calendarRangeDetails,
  calendarRangePart,
  calendarTexts as themeTexts,
  localCalendarDate,
  type CalendarOptions,
  type CalendarRange,
  type CalendarRangeLimits,
  type DayCount,
} from '@slop2gether/theme/components/calendar.mjs';
import { connectCalendarNavigation } from '@slop2gether/theme/components/calendar-navigation.mjs';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';

export const calendarTexts = {
  ...themeTexts,
  minDaysError: (days: number) => `Choose at least ${days} calendar days.`,
  maxDaysError: (days: number) =>
    days === 1 ? 'Choose the same start and end date.' : `Choose up to ${days} calendar days.`,
};

type Selection<T> = {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};

type RangeConflict = (date: string, reason: string | undefined) => string;

type RangeOptions = CalendarRangeLimits & {
  dayCount?: DayCount;
  rangeConflict?: RangeConflict;
  previewDayLimits?: boolean;
  minDaysError?: string;
  maxDaysError?: string;
};

export type CalendarProps = Omit<ControlProps<'div'>, 'children' | 'defaultValue'> &
  CalendarOptions & {
    label: string;
    todayLabel?: string;
    clearLabel?: string;
    readOnly?: boolean;
    showEventList?: boolean;
    dayMarker?: (date: string) => string | undefined;
    isDateDisabled?: (date: string) => boolean;
    disabledReason?: (date: string) => string | undefined;
  } & (
    | ({ mode?: 'single' } & { [K in keyof RangeOptions]?: never } & Selection<string>)
    | ({ mode: 'range' } & RangeOptions & Selection<CalendarRange>)
  );

function MonthArrow({ target }: { target: GridProps['month']['previous'] }) {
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

type CalendarViewProps = GridProps &
  Pick<CalendarProps, 'todayLabel' | 'clearLabel' | 'showEventList'> & {
    disableClear?: boolean;
    onClear?: () => void;
  };

function CalendarView({
  todayLabel,
  clearLabel,
  disableClear,
  onClear,
  showEventList,
  ...grid
}: CalendarViewProps) {
  const texts = useTexts('Calendar', calendarTexts);
  const { month, browse, range, dayCount } = grid;
  const showConflicts = grid.rangeConflict || grid.limitMessages;
  const cells = useCalendarCells(grid);
  const days = dayCount && range ? calendarRangeDays(cells.preview ?? range) : undefined;
  const format = typeof dayCount === 'function' ? dayCount : texts.dayCount;
  const header = useRef<HTMLDivElement>(null);
  const todayButton = useRef<HTMLButtonElement>(null);
  useEffect(
    () => connectCalendarNavigation(header.current!, month, browse, todayButton.current),
    [month, browse, todayLabel],
  );

  return (
    <>
      <div ref={header}>
        <MonthArrow target={month.previous} />
        <button type="button" aria-disabled="false" aria-expanded="false">
          <strong aria-live="polite" aria-atomic="true">
            {month.label}
          </strong>
        </button>
        <MonthArrow target={month.next} />
      </div>
      <CalendarGrid {...grid} cells={cells} />
      {(dayCount || showConflicts) && (
        <output aria-atomic="true" data-range-conflict={showConflicts ? '' : undefined}>
          {cells.conflict || (days !== undefined && format(days, !!cells.preview))}
        </output>
      )}
      {cells.reasons.size > 0 && (
        <p aria-hidden="true">
          {Array.from(cells.reasons, ([date, { text, reason }]) => (
            <span key={date} data-active={date === cells.target}>
              {text} · {reason}
            </span>
          ))}
        </p>
      )}
      {todayLabel && (
        <button
          ref={todayButton}
          type="button"
          disabled={month.today.disabled}
          aria-disabled={month.today.disabled}
        >
          {todayLabel}
        </button>
      )}
      {clearLabel?.trim() && (
        <button type="button" disabled={disableClear} aria-disabled={!onClear} onClick={onClear}>
          {clearLabel}
        </button>
      )}
      {showEventList && cells.markers.size > 0 && (
        <dl aria-label={month.label}>
          {Array.from(cells.markers, ([date, { text, label, description }]) => (
            <div key={date}>
              <dt aria-label={label}>{text}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}

function useCalendar(
  selected: string,
  today: string,
  { locale, weekStartsOn, showWeekNumbers, min, max }: CalendarOptions,
) {
  const [view, setView] = useState({ selected, cursor: selected || today });
  if (selected !== view.selected) setView({ selected, cursor: selected || view.cursor });
  const month = useMemo(
    () => calendarMonth(view.cursor, { today, locale, weekStartsOn, showWeekNumbers, min, max }),
    [view.cursor, today, locale, weekStartsOn, showWeekNumbers, min, max],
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

  return { month, browse, navigate, focusDay, selected };
}

type GridProps = ReturnType<typeof useCalendar> & {
  range?: CalendarRange;
  dayCount?: DayCount;
  rangeConflict?: RangeConflict;
  limitMessages?: ReturnType<typeof dayLimitMessages>;
  nextRange: (date: string) => ReturnType<typeof calendarRangeDetails>;
  readOnly?: boolean;
  select: (date: string) => void;
  isDateDisabled: CalendarProps['isDateDisabled'];
  disabledReason: CalendarProps['disabledReason'];
  dayMarker: CalendarProps['dayMarker'];
};

function Weekdays({ month }: Pick<GridProps, 'month'>) {
  const texts = useTexts('Calendar', calendarTexts);
  return (
    <thead>
      <tr>
        {month.weekNumbers && (
          <th scope="col" data-week-number="" aria-label={month.weekNumbers.label}>
            {texts.weekHeading}
          </th>
        )}
        {month.weekdays.map(({ text, label }) => (
          <th key={label} scope="col" aria-label={label}>
            {text}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function WeekNumber({ month, row }: { month: GridProps['month']; row: number }) {
  if (!month.weekNumbers) return null;
  const week = month.weekNumbers.rows[row];
  if (!week) return <td />;
  return (
    <th scope="row" aria-label={week.label}>
      {week.text}
      {week.year && <span>{week.year}</span>}
    </th>
  );
}

function calendarDays({ month, dayMarker, isDateDisabled, disabledReason }: GridProps) {
  const markers = new Map<string, { text: string; label: string; description: string }>();
  const disabled = new Set<string>();
  const reasons = new Map<string, { text: string; reason: string }>();
  for (const day of month.weeks.flat()) {
    if (!day) continue;
    const { date, text, label } = day;
    const description = dayMarker?.(date)?.trim();
    if (description) markers.set(date, { text, label, description });
    if (day.outside || !isDateDisabled?.(date)) continue;
    disabled.add(date);
    const reason = disabledReason?.(date)?.trim();
    if (reason) reasons.set(date, { text, reason });
  }
  return { markers, disabled, reasons };
}

function calendarPreview(props: GridProps, date: string) {
  const sameDay = date === props.range?.start;
  if (sameDay && !props.limitMessages) return {};
  const { range, limit, disabledDate } = props.nextRange(date);
  if (limit) return { conflict: props.limitMessages?.[limit].trim() };
  if (disabledDate && props.rangeConflict) {
    const reason = props.disabledReason?.(disabledDate)?.trim() || undefined;
    return { conflict: props.rangeConflict(disabledDate, reason).trim() };
  }
  return { preview: range.end && !sameDay ? range : undefined };
}

function useCalendarCells(props: GridProps) {
  const { range, month, readOnly, navigate, browse } = props;
  const [target, setTarget] = useState('');
  const pending = !readOnly && range?.start && !range.end;
  const days = calendarDays(props);
  const track = pending || days.reasons.size > 0;
  if (!track && target) setTarget('');
  const date = target === 'focus' ? month.active : target;
  const { preview, conflict } =
    pending && date && !days.disabled.has(date) ? calendarPreview(props, date) : {};

  return {
    ...days,
    target: date,
    preview,
    conflict,
    select(day: string) {
      if (props.limitMessages) setTarget('');
      props.select(day);
    },
    onBlur: () => setTarget(''),
    onFocus(day: string) {
      if (day !== month.active) browse(day);
      if (track) setTarget('focus');
    },
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      navigate(event);
      if (track && event.defaultPrevented) setTarget('focus');
    },
    cellProps(day: string, disabled?: boolean) {
      const part = range && calendarRangePart(range, day);
      return {
        'data-range': part,
        'aria-selected': range ? !!part : day === props.selected,
        'data-preview': preview ? calendarRangePart(preview, day) : undefined,
        onPointerEnter(event: PointerEvent) {
          if (event.pointerType === 'touch') return;
          if (track) setTarget(disabled && !days.reasons.has(day) ? '' : day);
        },
        onPointerLeave(event: PointerEvent) {
          if (target !== day) return;
          const focused = event.currentTarget.closest('table')?.matches(':focus-within');
          const restore =
            days.reasons.has(month.active) ||
            (pending && (props.rangeConflict || props.limitMessages));
          setTarget(focused && restore ? 'focus' : '');
        },
      };
    },
  };
}

function dayDescription(cells: ReturnType<typeof useCalendarCells>, date: string) {
  const marker = cells.markers.get(date)?.description;
  const reason =
    cells.reasons.get(date)?.reason ?? (date === cells.target ? cells.conflict : undefined);
  return {
    'aria-description': [marker, reason].filter(Boolean).join(' · ') || undefined,
    'data-event': reason ? !!marker : undefined,
  };
}

function CalendarGrid(props: GridProps & { cells: ReturnType<typeof useCalendarCells> }) {
  const { month, focusDay, range } = props;
  const { cellProps, onBlur, onFocus, onKeyDown, select } = props.cells;
  return (
    <table
      role="grid"
      onBlur={onBlur}
      aria-label={month.label}
      aria-readonly={props.readOnly}
      aria-multiselectable={range ? true : undefined}
    >
      <Weekdays month={month} />
      <tbody>
        {month.weeks.map((week, row) => (
          <tr key={row}>
            <WeekNumber month={month} row={row} />
            {week.map((day, column) => {
              if (!day) return <td key={column} />;
              const active = day.date === month.active;
              const disabled = day.outside || props.cells.disabled.has(day.date);
              return (
                <td key={column} {...cellProps(day.date, disabled)}>
                  <button
                    type="button"
                    ref={active ? focusDay : undefined}
                    tabIndex={active ? 0 : -1}
                    aria-current={day.date === month.today.date ? 'date' : undefined}
                    aria-label={day.label}
                    {...dayDescription(props.cells, day.date)}
                    disabled={day.outside}
                    aria-disabled={disabled || undefined}
                    onFocus={() => onFocus(day.date)}
                    onKeyDown={onKeyDown}
                    onClick={(event) => {
                      if (!disabled) select(day.date);
                      else if (props.cells.reasons.has(day.date)) event.currentTarget.focus();
                    }}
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

function dayLimitMessages(
  { minDays, maxDays, minDaysError, maxDaysError }: RangeOptions,
  texts: typeof calendarTexts,
) {
  if (
    ![minDays, maxDays].some((days) => days !== undefined && Number.isInteger(days) && days > 0)
  ) {
    return;
  }
  return {
    tooShort: minDaysError ?? texts.minDaysError(minDays!),
    tooLong: maxDaysError ?? texts.maxDaysError(maxDays!),
  };
}

function useCalendarSelection({
  mode,
  value,
  defaultValue,
  onValueChange,
  dayCount,
  rangeConflict,
  previewDayLimits,
  minDays,
  minDaysError,
  maxDays,
  maxDaysError,
  isDateDisabled,
  disabledReason,
  ...props
}: CalendarProps) {
  const texts = useTexts('Calendar', calendarTexts);
  const [single, setSingle] = useState(mode === 'range' ? '' : (defaultValue ?? ''));
  const [dates, setDates] = useState(
    mode === 'range' && defaultValue ? defaultValue : { start: '', end: '' },
  );
  const range = mode === 'range' ? (value ?? dates) : dates;
  const selected = mode === 'range' ? range.end || range.start : (value ?? single);

  function nextRange(date: string) {
    return calendarRangeDetails(range, date, isDateDisabled, { minDays, maxDays });
  }

  function select(date: string) {
    if (mode === 'range') {
      const next = date ? nextRange(date).range : { start: '', end: '' };
      if (value === undefined) setDates(next);
      onValueChange?.(next);
    } else if (date !== selected) {
      if (value === undefined) setSingle(date);
      onValueChange?.(date);
    }
  }

  return {
    selected,
    range: mode === 'range' ? range : undefined,
    nextRange,
    dayCount,
    rangeConflict,
    limitMessages: previewDayLimits
      ? dayLimitMessages({ minDays, maxDays, minDaysError, maxDaysError }, texts)
      : undefined,
    select,
    isDateDisabled,
    disabledReason,
    props,
  };
}

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(input, ref) {
  const { selected, select, props, ...selection } = useCalendarSelection(input);
  const {
    label,
    today = localCalendarDate(),
    todayLabel,
    clearLabel,
    readOnly,
    dayMarker,
    showEventList,
    weekStartsOn,
    showWeekNumbers,
    min,
    max,
    className,
    ...group
  } = props;
  const locale = useLocale(props.locale);
  const grid = useCalendar(selected, today, { locale, weekStartsOn, showWeekNumbers, min, max });

  const locked = group['aria-disabled'] === true || group['aria-disabled'] === 'true' || readOnly;

  function choose(date: string) {
    grid.browse(date);
    if (!locked) select(date);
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
      <CalendarView
        {...grid}
        todayLabel={todayLabel}
        clearLabel={clearLabel}
        disableClear={readOnly}
        onClear={!locked && selected ? () => select('') : undefined}
        readOnly={locked}
        dayMarker={dayMarker}
        showEventList={showEventList}
        {...selection}
        select={choose}
      />
    </div>
  );
});
