'use client';

import { forwardRef, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { calendarMonth, type CalendarOptions } from '@slop2gether/theme/components/calendar.mjs';
import { classes, type ControlProps } from './control.js';
import type { DayViewEvent } from './hour-grid.js';
import { useLocale } from './language.js';

export type MonthViewEvent = DayViewEvent & { date: string };

export type MonthViewProps = Omit<ControlProps<'section'>, 'children'> &
  Pick<CalendarOptions, 'locale' | 'weekStartsOn' | 'today'> & {
    label: string;
    value: string;
    onValueChange: (date: string) => void;
    events: readonly MonthViewEvent[];
    onEventClick: (event: MonthViewEvent) => void;
  };

function eventsByDate(events: readonly MonthViewEvent[], month: string) {
  const byDate = new Map<string, MonthViewEvent[]>();
  for (const event of events) {
    if (!event.date.startsWith(month)) continue;
    const day = byDate.get(event.date) ?? [];
    day.push(event);
    byDate.set(event.date, day);
  }
  for (const items of byDate.values()) items.sort((a, b) => a.start.localeCompare(b.start));
  return byDate;
}

function useMonthNavigation(
  month: ReturnType<typeof calendarMonth>,
  onValueChange: MonthViewProps['onValueChange'],
) {
  const value = month.active;
  const selected = useRef<HTMLButtonElement>(null);
  const moving = useRef(false);
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const button = selected.current;
    if (!button) return;
    if (moving.current) {
      button.focus();
      moving.current = false;
    }
    const area = list.current!;
    const reveal = () => {
      if (area.querySelector('[data-event-id]:focus')) return;
      if (area.scrollHeight <= area.clientHeight) return;
      const day = button.parentElement!;
      const offset = day.getBoundingClientRect().top - area.getBoundingClientRect().top;
      if (offset < 0 || offset + button.offsetHeight > area.clientHeight) {
        const previous = day.previousElementSibling?.getBoundingClientRect().height ?? 0;
        area.scrollTop += offset - (previous <= area.clientHeight / 4 ? previous : 0);
      }
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(area);
    return () => observer.disconnect();
  }, [value]);

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = event.currentTarget.matches(':dir(rtl)');
    const date = month.move(event.key, rtl, event.shiftKey);
    if (!date) return;
    event.preventDefault();
    if (date === value) return;
    moving.current = true;
    onValueChange(date);
  }

  return { selected, list, navigate };
}

function EventButton({
  item,
  date,
  onEventClick,
}: Pick<MonthViewProps, 'onEventClick'> & { item: MonthViewEvent; date: string }) {
  return (
    <button
      type="button"
      data-event-id={item.id}
      aria-label={`${item.start}–${item.end} ${item.title}, ${date}`}
      onClick={() => onEventClick(item)}
    >
      <bdi dir="ltr">
        {item.start}
        <span>–{item.end}</span>
      </bdi>
      <bdi>{item.title}</bdi>
    </button>
  );
}

export const MonthView = forwardRef<HTMLElement, MonthViewProps>(function MonthView(
  {
    label,
    value,
    onValueChange,
    events,
    onEventClick,
    locale: ownLocale,
    weekStartsOn,
    today,
    className,
    ...props
  },
  ref,
) {
  const locale = useLocale(ownLocale);
  const month = calendarMonth(value, { locale, weekStartsOn, today });
  const { selected, list, navigate } = useMonthNavigation(month, onValueChange);
  const byDate = eventsByDate(events, value.slice(0, 7));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });

  return (
    <section
      {...props}
      aria-label={`${label}, ${month.label}`}
      ref={ref}
      className={classes('s2g-month-view', className)}
    >
      <div ref={list}>
        {month.weekdays.map(({ label }) => (
          <strong key={label} aria-hidden="true">
            {label}
          </strong>
        ))}
        {month.weeks.flat().map((day, index) => {
          if (!day) return null;
          const active = day.date === value;
          const items = byDate.get(day.date) ?? [];
          return (
            <div
              key={day.date}
              role="group"
              aria-label={day.label}
              style={index < 7 ? { gridColumnStart: index + 1 } : undefined}
            >
              <button
                type="button"
                ref={active ? selected : undefined}
                tabIndex={active ? 0 : -1}
                aria-label={day.label}
                aria-current={day.date === month.today.date ? 'date' : undefined}
                aria-pressed={active}
                onClick={() => onValueChange(day.date)}
                onKeyDown={navigate}
              >
                <span>{weekday.format(new Date(day.date))}</span>
                {day.text}
              </button>
              {items.length > 0 && (
                <div>
                  {items.map((item) => (
                    <EventButton
                      key={item.id}
                      item={item}
                      date={day.label}
                      onEventClick={onEventClick}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
});
