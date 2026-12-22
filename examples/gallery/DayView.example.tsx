import { useEffect, useId, useRef, useState } from 'react';
import { Button, Calendar, DayView, Dialog, Stack, type DayViewEvent } from '@slop2gether/react';
import type { Example } from './gallery';

type Booking = DayViewEvent & { room: string; notes: string };

const bookings: Record<string, Booking[]> = {
  '2027-06-11': [
    {
      id: 'check',
      title: 'Mic check',
      start: '09:00',
      end: '09:15',
      room: 'Studio A',
      notes: 'Set levels for the cello and leave the room pair open for applause.',
    },
    {
      id: 'session',
      title: 'Live set',
      start: '09:30',
      end: '10:45',
      room: 'Studio A',
      notes: 'Record three songs with the Willow Trio. Keep the last take for Sunday’s replay.',
    },
    {
      id: 'traffic',
      title: 'Traffic',
      start: '10:00',
      end: '10:05',
      room: 'Booth B',
      notes: 'Call the ferry desk for the latest sailing times before going on air.',
    },
    {
      id: 'mix',
      title: 'Mixdown',
      start: '11:15',
      end: '12:15',
      room: 'Studio A',
      notes: 'Balance the room microphones against the close tracks and export the stereo master.',
    },
    {
      id: 'interview',
      title: 'Band Q&A',
      start: '11:30',
      end: '12:00',
      room: 'Booth B',
      notes: 'Ask about the new arrangements and take two questions from listeners.',
    },
    {
      id: 'noon',
      title: 'Lunch hour replay',
      start: '13:00',
      end: '14:00',
      room: 'Studio A',
      notes: 'Play the archive concert from Pier Hall. Fade out before the news.',
    },
  ],
  '2027-06-12': [
    {
      id: 'markets',
      title: 'Market report',
      start: '09:30',
      end: '10:00',
      room: 'Booth B',
      notes: 'Link to the harbour market for the first catch auction.',
    },
    {
      id: 'requests',
      title: 'Listener requests',
      start: '11:00',
      end: '13:00',
      room: 'Studio A',
      notes: 'Open the phone lines and cue the vinyl requests from last week.',
    },
  ],
};

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function BroadcastDate({ day, onChange }: { day: string; onChange: (day: string) => void }) {
  const picker = useRef<HTMLDialogElement>(null);
  return (
    <div>
      <Button aria-haspopup="dialog" onClick={() => picker.current?.showModal()}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M4 5h16v16H4z M8 2v6 M16 2v6 M4 11h16" />
        </svg>
        {dateFormat.format(new Date(day))}
      </Button>
      <Dialog ref={picker} aria-label="Choose a broadcast date">
        <Calendar
          label="Broadcast date"
          value={day}
          locale="en-GB"
          min="2027-06-11"
          max="2027-06-13"
          dayMarker={(date) => bookings[date]?.map((event) => event.title).join(', ')}
          onValueChange={(date) => {
            onChange(date);
            picker.current?.close();
          }}
        />
        <div className="s2g-dialog-actions">
          <Button onClick={() => picker.current?.close()}>Close</Button>
        </div>
      </Dialog>
    </div>
  );
}

function DayViewDemo() {
  const [day, setDay] = useState('2027-06-11');
  const [booking, setBooking] = useState<Booking>();
  const details = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const date = dateFormat.format(new Date(day));
  const events = bookings[day] ?? [];

  useEffect(() => {
    if (booking) details.current?.showModal();
  }, [booking]);

  return (
    <>
      <Stack>
        <Stack direction="row" justify="space-between">
          <strong>Jetty Radio · Studio bookings</strong>
          <BroadcastDate day={day} onChange={setDay} />
        </Stack>
        <DayView
          label={`Studio bookings for ${date}`}
          startHour={9}
          endHour={14}
          events={events}
          onEventClick={({ id }) => {
            setBooking(events.find((event) => event.id === id));
          }}
        />
      </Stack>
      <Dialog ref={details} aria-labelledby={heading} onClose={() => setBooking(undefined)}>
        <h2 className="s2g-dialog-title" id={heading}>
          {booking?.title}
        </h2>
        <p className="s2g-dialog-description">
          {date} · {booking?.start}–{booking?.end} · {booking?.room}
        </p>
        <div>{booking?.notes}</div>
        <div className="s2g-dialog-actions">
          <Button onClick={() => details.current?.close()}>Close</Button>
        </div>
      </Dialog>
    </>
  );
}

export default {
  group: 'Data',
  render: DayViewDemo,
  icon: 'M4 4h3m-3 8h3m-3 8h3M10 4h10v4H10zM10 12h4v8h-4zM17 14h4v4h-4z',
} satisfies Example;
