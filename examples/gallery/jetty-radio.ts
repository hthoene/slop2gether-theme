import type { DayViewEvent } from '@slop2gether/react';
import { getTimeRangeDetails } from '@slop2gether/theme/components/time-field.mjs';

export type Booking = DayViewEvent & { date: string; room: string; notes: string };

function minutes(time: string) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

function clock(value: number) {
  const hours = String(Math.floor(value / 60)).padStart(2, '0');
  return `${hours}:${String(value % 60).padStart(2, '0')}`;
}

export function roomConflict(draft: Booking, bookings: Booking[]) {
  const { durationMs } = getTimeRangeDetails({ ...draft, minMinutes: 1 });
  if (!durationMs) return;

  const start = minutes(draft.start);
  const duration = durationMs / 60000;
  const busy = bookings
    .filter((item) => item.date === draft.date && item.room === draft.room && item.id !== draft.id)
    .sort((a, b) => minutes(a.start) - minutes(b.start));
  const conflicts = busy.filter(
    (item) => minutes(item.start) < start + duration && minutes(item.end) > start,
  );
  if (!conflicts.length) return;

  let later = start;
  for (const item of busy) {
    if (minutes(item.start) >= later + duration) break;
    later = Math.max(later, minutes(item.end));
  }

  let earlier = start;
  for (const item of busy.reverse()) {
    if (minutes(item.end) <= earlier) break;
    earlier = Math.min(earlier, minutes(item.start) - duration);
  }

  const alternatives = [earlier, later]
    .filter((value) => value >= 0 && value + duration <= minutes('23:59'))
    .map((value) => ({ start: clock(value), end: clock(value + duration) }));
  return { conflicts, alternatives };
}

export function slot(
  date: string,
  title: string,
  start: string,
  end: string,
  room: string,
  notes: string,
): Booking {
  return { id: title, date, title, start, end, room, notes };
}

export const schedule = [
  slot(
    '2027-07-12',
    'Roundup',
    '09:00',
    '10:00',
    'Booth B',
    'Cut the weekend scores to ten minutes.',
  ),
  slot(
    '2027-07-12',
    'Ropeworks',
    '11:30',
    '12:30',
    'Studio A',
    'Mix the sounds of the ropewalk with the mill interviews.',
  ),
  slot(
    '2027-07-13',
    'Ferry news',
    '09:30',
    '09:45',
    'Booth B',
    'Check crossings with the harbour master.',
  ),
  slot(
    '2027-07-13',
    'Vinyl hour',
    '11:00',
    '12:00',
    'Studio A',
    'Cue listener requests on both decks.',
  ),
  slot(
    '2027-07-14',
    'Mic check',
    '09:00',
    '09:15',
    'Studio A',
    'Set levels for the cello and the room pair.',
  ),
  slot(
    '2027-07-14',
    'Live set',
    '09:30',
    '10:45',
    'Studio A',
    'Record three songs with the Willow Trio. Keep the final take for Sunday.',
  ),
  slot(
    '2027-07-14',
    'Traffic',
    '10:00',
    '10:10',
    'Booth B',
    'Call the ferry desk before going on air.',
  ),
  slot('2027-07-14', 'Band Q&A', '11:30', '12:00', 'Booth B', 'Take two questions from listeners.'),
  slot(
    '2027-07-14',
    'Mixdown',
    '12:30',
    '13:30',
    'Studio A',
    'Balance the room microphones against the close tracks.',
  ),
  slot(
    '2027-07-15',
    'Sea watch',
    '10:00',
    '11:30',
    'Booth B',
    'Link to the rescue crew at North Pier.',
  ),
  slot(
    '2027-07-16',
    'Edit',
    '11:00',
    '12:15',
    'Studio A',
    'Cut the station ident to fifteen seconds.',
  ),
  slot(
    '2027-07-17',
    'Market',
    '09:30',
    '10:00',
    'Booth B',
    'Join the first catch auction at the fish market.',
  ),
  slot(
    '2027-07-18',
    'Replay',
    '12:00',
    '13:00',
    'Studio A',
    'Play the Willow Trio session after the news.',
  ),
  slot(
    '2027-07-20',
    'Regatta',
    '12:15',
    '14:00',
    'Booth B',
    'Connect the commentary team at the finish line.',
  ),
];
