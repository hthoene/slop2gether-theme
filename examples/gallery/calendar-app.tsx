import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  Calendar,
  DayView,
  Dialog,
  IconButton,
  MonthView,
  SegmentedControl,
  Stack,
  WeekView,
  type DayViewEvent,
} from '@slop2gether/react';
import { calendarMonth } from '@slop2gether/theme/components/calendar.mjs';
import { schedule, slot, type Booking, type BookingDraft } from './jetty-radio';
import { BookingEditor } from './studio-booking';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const heading = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

function weekOf(date: string, bookings: Booking[]) {
  const day = new Date(date);
  const monday = day.getUTCDate() - ((day.getUTCDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, index) => {
    const current = new Date(date);
    current.setUTCDate(monday + index);
    const id = current.toISOString().split('T')[0];
    return {
      id,
      label: heading.format(current),
      events: bookings.filter((item) => item.date === id),
    };
  });
}

type NavigationProps = {
  date: string;
  view: string;
  bookings: Booking[];
  onChange: (date: string) => void;
};

export function DateNavigation({ date, view, bookings, onChange }: NavigationProps) {
  const picker = useRef<HTMLDialogElement>(null);
  const calendar = calendarMonth(date, { locale: 'en-GB' });
  const unit = view.toLowerCase();
  const previous =
    view === 'Month'
      ? calendar.previous.date
      : calendar.move(view === 'Week' ? 'ArrowUp' : 'ArrowLeft');
  const next =
    view === 'Month'
      ? calendar.next.date
      : calendar.move(view === 'Week' ? 'ArrowDown' : 'ArrowRight');

  return (
    <Stack direction="row" gap="small" dir="ltr" style={{ flexWrap: 'nowrap' }}>
      <IconButton
        label={`Previous ${unit}`}
        aria-disabled={previous === date}
        onClick={() => previous && onChange(previous)}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m10 3-5 5 5 5" />
        </svg>
      </IconButton>
      <Button aria-haspopup="dialog" onClick={() => picker.current?.showModal()}>
        <span aria-live="polite">{dateFormat.format(new Date(date))}</span>
      </Button>
      <IconButton
        label={`Next ${unit}`}
        aria-disabled={next === date}
        onClick={() => next && onChange(next)}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m6 3 5 5-5 5" />
        </svg>
      </IconButton>
      <Dialog ref={picker} aria-label="Choose a studio date">
        <Calendar
          label="Studio bookings"
          value={date}
          locale="en-GB"
          dayMarker={(day) =>
            bookings
              .filter((item) => item.date === day)
              .map((item) => item.title)
              .join(', ')
          }
          onValueChange={(day) => {
            onChange(day);
            picker.current?.close();
          }}
        />
        <div className="s2g-dialog-actions">
          <Button onClick={() => picker.current?.close()}>Close</Button>
        </div>
      </Dialog>
    </Stack>
  );
}

export function CalendarApp() {
  const [bookings, setBookings] = useState(schedule);
  const [date, setDate] = useState('2027-07-14');
  const [view, setView] = useState('Week');
  const [editing, setEditing] = useState<Booking>();
  const [drafts, setDrafts] = useState<Record<string, BookingDraft>>({});
  const create = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLElement>(null);
  const sequence = useRef(0);
  const saved = useRef<Booking | null>(null);
  const weekly = view === 'Week';
  const monthly = view === 'Month';
  const days = weekOf(date, bookings);
  const index = days.findIndex((day) => day.id === date);
  const events = days[index].events;
  const visible = monthly
    ? bookings.filter((item) => item.date.startsWith(date.slice(0, 7)))
    : weekly
      ? days.flatMap((day) => day.events)
      : events;
  const hours = {
    startHour: Math.min(9, ...visible.map((item) => Number(item.start.slice(0, 2)))),
    endHour: Math.max(
      14,
      ...visible.map((item) => Number(item.end.slice(0, 2)) + (item.end.endsWith(':00') ? 0 : 1)),
    ),
  };

  useLayoutEffect(() => {
    const section = grid.current!;
    const column = weekly && section.querySelectorAll<HTMLElement>('[role="group"]')[index];
    if (column) {
      const area = section.getBoundingClientRect();
      const bounds = column.getBoundingClientRect();
      section.scrollLeft += bounds.left + bounds.width / 2 - area.left - area.width / 2;
    }
    const item = saved.current;
    if (!item) return;
    saved.current = null;
    const target = Array.from(section.querySelectorAll('button')).find(
      (button) => button.dataset.eventId === item.id,
    );
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [date, index, view, bookings, weekly]);

  function edit({ id }: DayViewEvent) {
    const item = bookings.find((booking) => booking.id === id);
    if (!item) return;
    setDate(item.date);
    setEditing(item);
  }

  function discard(id: string) {
    const remaining = { ...drafts };
    delete remaining[id];
    setDrafts(remaining);
    setEditing(undefined);
  }

  function save(draft: Booking, dates: string[]) {
    const sessions = dates.map((date) => ({
      ...draft,
      date,
      id: draft.id || String(++sequence.current),
    }));
    saved.current = sessions[0];
    setBookings([...bookings.filter((booking) => booking.id !== draft.id), ...sessions]);
    setDate(sessions[0].date);
    discard(draft.id);
  }

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <strong>Jetty Radio · Studio bookings</strong>
        <DateNavigation date={date} view={view} bookings={bookings} onChange={setDate} />
        <Stack direction="row" justify="space-between" gap="small">
          <SegmentedControl
            label="Calendar view"
            items={[
              { value: 'Day', label: 'Day' },
              { value: 'Week', label: 'Week' },
              { value: 'Month', label: 'Month' },
            ]}
            value={view}
            onValueChange={setView}
          />
          <Button
            ref={create}
            variant="primary"
            aria-haspopup="dialog"
            onClick={() => setEditing(slot(date, '', '12:00', '12:30', 'Studio A', ''))}
          >
            {drafts[''] ? 'Resume draft' : 'New booking'}
          </Button>
        </Stack>
      </Stack>
      {visible.length === 0 && (
        <span role="status">No studio bookings this {view.toLowerCase()}.</span>
      )}
      {monthly ? (
        <MonthView
          ref={grid}
          label="Studio bookings"
          locale="en-GB"
          value={date}
          onValueChange={setDate}
          events={visible}
          onEventClick={edit}
        />
      ) : weekly ? (
        <WeekView
          ref={grid}
          label={`Studio bookings for the week of ${days[0].id}`}
          days={days}
          {...hours}
          onEventClick={edit}
        />
      ) : (
        <DayView
          ref={grid}
          label={`Studio bookings for ${date}`}
          events={events}
          {...hours}
          onEventClick={edit}
        />
      )}
      {editing && (
        <BookingEditor
          bookings={bookings}
          initial={drafts[editing.id] ?? editing}
          saved={editing.id ? editing : undefined}
          onClose={(draft) => {
            if (draft !== editing) setDrafts({ ...drafts, [editing.id]: draft });
            setEditing(undefined);
          }}
          onDiscard={() => discard(editing.id)}
          onSave={save}
          onRemove={() => {
            setBookings(bookings.filter((item) => item.id !== editing.id));
            discard(editing.id);
            create.current?.focus();
          }}
        />
      )}
    </Stack>
  );
}
