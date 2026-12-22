import type { DayViewEvent, WeeklyRepeatValue } from '@slop2gether/react';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
import { getTimeRangeDetails } from '@slop2gether/theme/components/time-field.mjs';

export const rooms = ['Studio A', 'Booth B'];

export type Booking = DayViewEvent & { date: string; room: string; notes: string };

export type BookingDraft = Booking & { weekly?: boolean; repeat?: WeeklyRepeatValue };

function daysAfter(date: string, count: number) {
  const end = new Date(date);
  end.setUTCDate(end.getUTCDate() + count);
  return end.getUTCFullYear() > 9999 ? '9999-12-31' : end.toISOString().slice(0, 10);
}

export function defaultRepeat(date: string): WeeklyRepeatValue {
  if (!isCalendarDate(date)) return { weekdays: [], until: '' };
  return { weekdays: [new Date(date).getUTCDay()], until: daysAfter(date, 21) };
}

export function weeklyPlan(start: string, { weekdays, until }: WeeklyRepeatValue) {
  const dates: string[] = [];
  if (!isCalendarDate(start)) return { dates, error: 'Enter a valid start date.' };
  const max = daysAfter(start, 364);
  if (!isCalendarDate(until) || until < start || until > max || !weekdays.length) {
    return { dates, max };
  }
  const day = new Date(start);
  const end = Date.parse(until);
  while (day.getTime() <= end) {
    if (weekdays.includes(day.getUTCDay())) dates.push(day.toISOString().slice(0, 10));
    day.setUTCDate(day.getUTCDate() + 1);
  }
  const error = dates.length
    ? undefined
    : 'Choose a weekday within these dates or extend the series.';
  return { dates, max, error };
}

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export function bookingDay(date: string) {
  return dayFormat.format(new Date(date));
}

function minutes(time: string) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

function clock(value: number) {
  const hours = String(Math.floor(value / 60)).padStart(2, '0');
  return `${hours}:${String(value % 60).padStart(2, '0')}`;
}

export function roomConflict(draft: Booking, bookings: Booking[], dates: string[]) {
  const { durationMs } = getTimeRangeDetails({ ...draft, minMinutes: 1 });
  if (!durationMs) return;

  const start = minutes(draft.start);
  const duration = durationMs / 60000;
  const planned = new Set(dates);
  const busy = bookings
    .filter((item) => planned.has(item.date) && item.room === draft.room && item.id !== draft.id)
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
  for (const item of busy.sort((a, b) => minutes(b.end) - minutes(a.end))) {
    if (minutes(item.end) <= earlier) break;
    earlier = Math.min(earlier, minutes(item.start) - duration);
  }

  const alternatives = [earlier, later]
    .filter((value) => value >= 0 && value + duration <= minutes('23:59'))
    .map((value) => ({ start: clock(value), end: clock(value + duration) }));
  conflicts.sort((a, b) => a.date.localeCompare(b.date));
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
    '2027-07-02',
    'Choir',
    '11:30',
    '13:00',
    'Studio A',
    'Set up the risers for twelve singers.',
  ),
  slot(
    '2027-07-05',
    'Tide chart',
    '10:00',
    '10:30',
    'Booth B',
    'Record tides for the sailing school.',
  ),
  slot(
    '2027-07-08',
    'Dock walk',
    '15:30',
    '16:30',
    'Studio A',
    'Mix the ferry horns and interviews.',
  ),
  slot('2027-07-10', 'Lifeboats', '08:00', '09:00', 'Booth B', 'Link to the rescue drill.'),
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
  slot(
    '2027-07-22',
    'Soundings',
    '11:00',
    '11:45',
    'Studio A',
    'Cut the depth recorder interview.',
  ),
  slot('2027-07-26', 'Sea fog', '08:30', '09:00', 'Booth B', 'Call the lighthouse keeper.'),
  slot('2027-07-30', 'Piano', '16:00', '17:30', 'Studio A', 'Tune the upright for the live set.'),
];
