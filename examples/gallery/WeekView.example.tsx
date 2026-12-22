import { useEffect, useId, useRef, useState } from 'react';
import { Button, Dialog, IconButton, Stack, WeekView, type DayViewEvent } from '@slop2gether/react';
import type { Example } from './gallery';

type Booking = DayViewEvent & { room: string; notes: string };

function slot(title: string, start: string, end: string, room: string, notes: string): Booking {
  return { id: title, title, start, end, room, notes };
}

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const extras: Record<number, Booking[]> = {
  5: [slot('Tide chart', '10:00', '10:30', 'Booth B', 'Record tide times for the sailing school.')],
  9: [slot('Choir', '11:30', '13:00', 'Studio A', 'Set up the risers for twelve singers.')],
  12: [
    slot(
      'Soundwalk',
      '12:00',
      '13:30',
      'Studio A',
      'Mix the ferry horns with the dockside interviews.',
    ),
  ],
  14: [slot('Piano', '10:30', '12:00', 'Studio A', 'Tune the upright before the live session.')],
  16: [
    slot('Live set', '09:30', '10:45', 'Studio A', 'Record three songs with the Willow Trio.'),
    slot(
      'Traffic',
      '10:00',
      '10:05',
      'Booth B',
      'Call the ferry desk for sailing times before going on air.',
    ),
    slot('Band Q&A', '11:30', '12:00', 'Booth B', 'Take two questions from listeners.'),
  ],
  18: [slot('Replay', '12:00', '13:00', 'Studio A', 'Play Friday’s live set after the news.')],
  20: [
    slot('Rehearsal', '09:00', '11:00', 'Studio A', 'Check the monitor mix for the brass quintet.'),
  ],
  24: [
    slot('Regatta', '12:15', '14:00', 'Booth B', 'Connect the commentary team at the finish line.'),
  ],
};

const recurring: Record<string, Booking[]> = {
  Mon: [
    slot(
      'Roundup',
      '09:00',
      '10:00',
      'Booth B',
      'Edit the weekend’s match reports into a ten-minute recap.',
    ),
  ],
  Tue: [
    slot(
      'Ferry news',
      '09:30',
      '09:40',
      'Booth B',
      'Check the crossing times with the harbour master.',
    ),
    slot('Vinyl hour', '11:00', '12:00', 'Studio A', 'Cue listener requests on both decks.'),
  ],
  Wed: [
    slot(
      'Mic check',
      '09:00',
      '09:15',
      'Studio A',
      'Test the new ribbon microphones with the piano lid open.',
    ),
  ],
  Thu: [
    slot('Sea watch', '10:00', '11:30', 'Booth B', 'Link to the rescue crew at North Pier.'),
    slot('Mixdown', '13:00', '14:00', 'Studio A', 'Export a stereo mix for the evening repeat.'),
  ],
  Fri: [slot('Edit', '11:00', '12:15', 'Studio A', 'Cut the station ident to fifteen seconds.')],
  Sat: [
    slot('Market', '09:30', '10:00', 'Booth B', 'Join the first catch auction at the fish market.'),
  ],
};

function WeekViewDemo() {
  const [monday, setMonday] = useState(12);
  const [booking, setBooking] = useState<{ slot: Booking; date: string }>();
  const details = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const range = `${monday}–${monday + 6} Jul 2027`;
  const days = weekdays.map((weekday, index) => {
    const date = monday + index;
    return {
      id: String(date),
      label: `${weekday} ${date}`,
      events: [...(recurring[weekday] ?? []), ...(extras[date] ?? [])],
    };
  });

  useEffect(() => {
    if (booking) details.current?.showModal();
  }, [booking]);

  return (
    <>
      <Stack>
        <Stack direction="row" justify="space-between">
          <strong>Jetty Radio · Studio bookings</strong>
          <Stack direction="row" gap="small" dir="ltr">
            <IconButton
              label="Previous week"
              aria-disabled={monday === 5}
              onClick={() => setMonday(monday - 7)}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="m10 3-5 5 5 5" />
              </svg>
            </IconButton>
            <bdi aria-live="polite" aria-atomic="true">
              {range}
            </bdi>
            <IconButton
              label="Next week"
              aria-disabled={monday === 19}
              onClick={() => setMonday(monday + 7)}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </IconButton>
          </Stack>
        </Stack>
        <WeekView
          label={`Studio bookings for ${range}`}
          days={days}
          startHour={9}
          endHour={14}
          onEventClick={(event, day) => {
            const slot = days.flatMap(({ events }) => events).find((item) => item === event);
            if (slot) setBooking({ slot, date: day.label });
          }}
        />
      </Stack>
      <Dialog ref={details} aria-labelledby={heading} onClose={() => setBooking(undefined)}>
        <h2 className="s2g-dialog-title" id={heading}>
          {booking?.slot.title}
        </h2>
        <p className="s2g-dialog-description">
          {booking?.date} Jul · {booking?.slot.start}–{booking?.slot.end} · {booking?.slot.room}
        </p>
        <div>{booking?.slot.notes}</div>
        <div className="s2g-dialog-actions">
          <Button onClick={() => details.current?.close()}>Close</Button>
        </div>
      </Dialog>
    </>
  );
}

export default {
  group: 'Data',
  render: WeekViewDemo,
  fullWidth: true,
  icon: 'M3 5h18v16H3z M3 9h18 M9 9v12 M15 9v12 M7 3v4 M17 3v4 M4 13h4 M10 17h4 M16 12h4',
} satisfies Example;
