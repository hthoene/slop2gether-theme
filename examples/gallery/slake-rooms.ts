import {
  addDays,
  countNights,
  stayNights,
  type Stay,
  type StayNight,
} from '@slop2gether/theme/components/night-availability.mjs';

export type RoomId = 'wheel' | 'stone' | 'bins' | 'loft' | 'eel';

export type Room = {
  id: RoomId;
  name: string;
  floor: string;
  steps: number;
  stairs: string;
  beds: string;
  sleeps: number;
  size: number;
  bathroom: string;
  hear: string;
  missing: string;
  about: string;
  /** Summer price of a weekday night in pounds. */
  price: number;
  cleaning?: number;
};

export const rooms: readonly Room[] = [
  {
    id: 'loft',
    name: 'Hoist Loft',
    floor: 'Under the roof',
    steps: 41,
    stairs: '41 steps, the last nine as steep as a ladder',
    beds: 'One double, 140 cm',
    sleeps: 2,
    size: 21,
    bathroom: 'Toilet and basin in the room, shower one floor down',
    hear: 'The wind. In a westerly the boards creak all night. The wheel is barely there.',
    missing: 'Headroom at the sides. You can stand upright along the middle only.',
    about:
      'Grain came in up here, on a chain that still works. Your suitcase takes the same way up, ' +
      'so you only carry yourself. The window faces the estuary, and at low water you can follow ' +
      'the channel out to the bar. We do not give this room to children under ten.',
    price: 88,
  },
  {
    id: 'bins',
    name: 'Grain Bins',
    floor: 'Second floor',
    steps: 27,
    stairs: '27 steps',
    beds: 'Two box beds, 80 × 195 cm each',
    sleeps: 2,
    size: 15,
    bathroom: 'Your own, across the landing',
    hear: 'Whoever sleeps in the loft, when they walk about.',
    missing: 'A window at the beds, and length. Anyone over 1.90 m will want another room.',
    about:
      'Each bin held four tonnes of barley. Now each holds a bed, with a lamp, a shelf and a ' +
      'sliding door. Two people can go to sleep at different times without noticing. It is our ' +
      'smallest room and costs the least.',
    price: 78,
  },
  {
    id: 'stone',
    name: 'Stone Floor',
    floor: 'First floor',
    steps: 14,
    stairs: '14 steps',
    beds: 'One double, 160 cm, and one single, 90 cm',
    sleeps: 3,
    size: 28,
    bathroom: 'Your own, with a bath and a hand shower',
    hear: 'A low hum through the boards while the wheel turns. Voices from the kitchen until ten.',
    missing: 'A desk. One beam crosses the room at 1.86 m, with a cushion where heads meet it.',
    about:
      'The millstones stand where they always did, because nobody could get them out. One pair ' +
      'is your table. The room takes up the whole floor and has windows on three sides, so it is ' +
      'the brightest in the mill.',
    price: 128,
  },
  {
    id: 'wheel',
    name: 'Wheel Room',
    floor: 'Ground floor',
    steps: 0,
    stairs: 'No steps, and a door 84 cm wide',
    beds: 'One double, 150 cm',
    sleeps: 2,
    size: 17,
    bathroom: 'Your own, with a level shower',
    hear: 'The wheel, right behind the wall, like a dishwasher in the next room. Never after nine.',
    missing: 'A view. The window looks at the wheel and nothing else.',
    about:
      'The only room without a single step from the yard to the shower. A pane in the wall shows ' +
      'the paddles going past at arm’s length. Some guests stay for that. If you need silence ' +
      'in the afternoon, take the Eel House.',
    price: 96,
  },
  {
    id: 'eel',
    name: 'Eel House',
    floor: 'On the dam, 40 m from the mill',
    steps: 2,
    stairs: 'Two steps at the door',
    beds: 'One double, 160 cm, and two bunks, 80 cm',
    sleeps: 4,
    size: 26,
    bathroom: 'Your own, with a shower',
    hear: 'The sluice gate. It claps shut once on every tide, also at night.',
    missing: 'A roof on the way to breakfast. It is 40 m across the open dam.',
    about:
      'Eels were smoked here until 1962. On damp days you can still tell. It has its own stove ' +
      'and a two-ring cooker, and it is the only place where a dog can stay. Somebody has to ' +
      'clean it after each stay, so there is a single charge for that.',
    price: 142,
    cleaning: 24,
  },
];

export const roomById = (id: string | undefined) => rooms.find((room) => room.id === id);

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
/** Whole pounds stay short, as in a price list. */
export const price = (amount: number) => pounds.format(amount).replace('.00', '');

/** The council charges this for every guest and night. */
export const levy = 1.5;
export const breakfastPrice = 11;
export const dogPrice = 12;

export type Extras = { breakfast: boolean; dog: boolean };
export type Cost = { label: string; amount: number };

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

function nightPrice(room: Room, date: string) {
  const day = new Date(date);
  const winter = day.getUTCMonth() < 3 || day.getUTCMonth() > 9;
  const weekend = [5, 6].includes(day.getUTCDay());
  return Math.round(room.price * (winter ? 0.86 : 1) * (weekend ? 1.15 : 1));
}

/** Every line that makes up the total, including what other sites add at the end. */
export function costs(room: Room, stay: Stay, guests: number, extras?: Extras): Cost[] {
  const nights = countNights(stay);
  const sum = stayNights(stay).reduce((total, date) => total + nightPrice(room, date), 0);
  const lines = [
    { label: `${room.name}, ${plural(nights, 'night')}`, amount: sum },
    {
      label: `Visitor levy, ${plural(guests, 'guest')} × ${plural(nights, 'night')}`,
      amount: levy * guests * nights,
    },
  ];
  if (room.cleaning) lines.push({ label: 'Cleaning, once', amount: room.cleaning });
  if (extras?.breakfast) {
    lines.push({
      label: `Breakfast, ${plural(guests, 'guest')} × ${plural(nights, 'morning')}`,
      amount: breakfastPrice * guests * nights,
    });
  }
  if (extras?.dog && room.id === 'eel') lines.push({ label: 'Dog, once', amount: dogPrice });
  return lines;
}

export const total = (lines: readonly Cost[]) => lines.reduce((sum, line) => sum + line.amount, 0);

/** Made-up bookings that stay the same for every date, whenever the page is opened. */
function takenNights(seed: number, until: string) {
  const taken = new Set<string>();
  let state = seed;
  const random = (limit: number) => {
    state = (state * 16807) % 2147483647;
    return state % limit;
  };
  let date = '2026-01-01';
  while (date < until) {
    date = addDays(date, 1 + random(7));
    for (let night = 1 + random(5); night >= 0; night--) {
      taken.add(date);
      date = addDays(date, 1);
    }
  }
  return taken;
}

export function minNights(room: Room, date: string) {
  const day = new Date(date);
  if (room.id === 'eel') return [6, 7].includes(day.getUTCMonth()) ? 4 : 2;
  return [5, 6].includes(day.getUTCDay()) ? 2 : 1;
}

export type RoomNights = Room & { nights: Record<string, StayNight> };

/** Replace this with the answer from your booking system. */
export function loadNights(from: string, to: string): RoomNights[] {
  return rooms.map((room, index) => {
    const taken = takenNights(7919 * (index + 3), to);
    const nights: Record<string, StayNight> = {};
    for (let date = from; date < to; date = addDays(date, 1)) {
      nights[date] = {
        price: nightPrice(room, date),
        taken: taken.has(date),
        minNights: minNights(room, date),
        noArrival: new Date(date).getUTCDay() === 2 && 'No arrivals on Tuesdays',
      };
    }
    return { ...room, nights };
  });
}
