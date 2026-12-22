import type { ForecastHour, ForecastSunEvent } from '@slop2gether/react';

type Outlook = {
  day: string;
  sky: 'Showers' | 'Sunny' | 'Cloudy' | 'Windy';
  sunrise: string;
  sunset: string;
  window: [start: string, end: string];
  walk: string;
  rain: number[];
  temperatures: number[];
  wind: number[];
};

const outlooks: Outlook[] = [
  {
    day: 'Monday',
    sky: 'Showers',
    sunrise: '05:41',
    sunset: '20:24',
    window: ['10:00', '15:00'],
    walk: 'Walk to Gullmere Light between the showers.',
    rain: [
      35, 40, 45, 50, 50, 60, 70, 80, 75, 55, 20, 10, 5, 5, 15, 55, 75, 80, 65, 50, 35, 25, 20, 15,
    ],
    temperatures: [
      12, 12, 11, 11, 11, 11, 12, 12, 13, 14, 15, 16, 17, 18, 18, 17, 16, 15, 14, 14, 13, 13, 12,
      12,
    ],
    wind: [
      16, 17, 19, 20, 23, 24, 23, 21, 19, 16, 13, 10, 9, 10, 12, 15, 20, 23, 24, 22, 18, 16, 13, 12,
    ],
  },
  {
    day: 'Tuesday',
    sky: 'Sunny',
    sunrise: '05:41',
    sunset: '20:25',
    window: ['08:00', '13:00'],
    walk: 'Take the dune path before the sea breeze picks up.',
    rain: [15, 10, 10, 5, 5, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 10, 10, 10, 5, 0, 0, 0, 5, 5],
    temperatures: [
      12, 11, 11, 10, 10, 10, 11, 13, 14, 16, 18, 19, 20, 21, 21, 20, 19, 19, 18, 17, 16, 15, 14,
      14,
    ],
    wind: [11, 10, 9, 9, 8, 7, 6, 6, 7, 8, 9, 11, 12, 16, 20, 22, 23, 22, 20, 17, 14, 13, 12, 12],
  },
  {
    day: 'Wednesday',
    sky: 'Windy',
    sunrise: '05:41',
    sunset: '20:25',
    window: ['17:00', '21:00'],
    walk: 'The wind eases along the seafront through the evening.',
    rain: [
      5, 10, 15, 20, 20, 25, 30, 30, 25, 30, 35, 30, 25, 25, 20, 20, 15, 10, 5, 5, 10, 20, 30, 35,
    ],
    temperatures: [
      14, 14, 14, 13, 13, 13, 13, 14, 15, 15, 16, 16, 17, 17, 17, 16, 16, 16, 15, 15, 14, 13, 12,
      12,
    ],
    wind: [
      14, 15, 17, 19, 23, 26, 29, 33, 35, 38, 40, 39, 38, 36, 32, 27, 21, 17, 14, 12, 10, 9, 9, 9,
    ],
  },
  {
    day: 'Thursday',
    sky: 'Showers',
    sunrise: '05:41',
    sunset: '20:26',
    window: ['13:00', '16:00'],
    walk: 'Try the salt pan loop during the break in the rain.',
    rain: [
      40, 50, 55, 60, 75, 80, 85, 90, 90, 85, 75, 55, 30, 15, 10, 20, 50, 70, 75, 70, 65, 60, 45,
      30,
    ],
    temperatures: [
      12, 12, 11, 11, 11, 11, 11, 12, 12, 12, 12, 13, 13, 14, 15, 15, 14, 14, 13, 13, 12, 12, 12,
      11,
    ],
    wind: [
      9, 11, 12, 14, 13, 14, 16, 19, 21, 20, 19, 17, 16, 15, 13, 14, 17, 19, 21, 23, 21, 18, 14, 12,
    ],
  },
  {
    day: 'Friday',
    sky: 'Cloudy',
    sunrise: '05:42',
    sunset: '20:26',
    window: ['11:00', '18:00'],
    walk: 'The headland stays cool and cloudy through lunch.',
    rain: [
      25, 25, 20, 25, 30, 35, 35, 40, 40, 35, 25, 15, 10, 5, 5, 5, 10, 15, 30, 35, 35, 30, 25, 20,
    ],
    temperatures: [
      11, 11, 11, 11, 10, 10, 11, 11, 12, 13, 14, 15, 16, 17, 17, 17, 16, 16, 15, 15, 14, 14, 13,
      13,
    ],
    wind: [
      12, 11, 10, 10, 9, 9, 10, 11, 12, 13, 12, 11, 10, 11, 12, 14, 14, 13, 12, 11, 9, 9, 8, 8,
    ],
  },
  {
    day: 'Saturday',
    sky: 'Sunny',
    sunrise: '05:42',
    sunset: '20:27',
    window: ['09:00', '18:00'],
    walk: 'Light winds leave time for the long walk to Seal Rocks.',
    rain: [15, 15, 10, 10, 10, 5, 5, 5, 5, 0, 0, 0, 0, 0, 5, 5, 5, 5, 10, 10, 10, 15, 15, 15],
    temperatures: [
      13, 12, 12, 11, 11, 11, 12, 14, 15, 17, 18, 19, 20, 21, 22, 22, 21, 20, 19, 18, 17, 16, 15,
      14,
    ],
    wind: [8, 8, 7, 6, 6, 5, 4, 5, 5, 6, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 15, 14, 13, 12],
  },
  {
    day: 'Sunday',
    sky: 'Showers',
    sunrise: '05:42',
    sunset: '20:27',
    window: ['05:00', '11:00'],
    walk: 'Start at the harbour steps before the midday showers.',
    rain: [
      15, 10, 10, 10, 10, 10, 5, 5, 5, 10, 20, 45, 60, 75, 85, 85, 75, 70, 65, 60, 55, 50, 40, 35,
    ],
    temperatures: [
      14, 14, 13, 13, 12, 12, 13, 14, 15, 17, 18, 19, 18, 17, 16, 16, 15, 15, 15, 14, 14, 13, 13,
      13,
    ],
    wind: [
      12, 11, 11, 10, 9, 8, 8, 9, 10, 12, 14, 17, 20, 23, 25, 26, 27, 26, 25, 23, 22, 21, 20, 19,
    ],
  },
];

export const week = outlooks.map((outlook, index) => {
  const {
    day,
    sky,
    sunrise,
    sunset,
    window: [start, end],
    walk,
    rain,
    wind,
    temperatures,
  } = outlook;
  const date = 14 + index;
  const localTime = (time: string) => ({ dateTime: `2027-06-${date}T${time}`, time });
  const hours: (ForecastHour | ForecastSunEvent)[] = rain.map((rainChance, hour): ForecastHour => {
    const time = String(hour).padStart(2, '0') + ':00';
    return {
      ...localTime(time),
      rainChance,
      temperature: `${temperatures[hour]}°C`,
      wind: `${wind[hour]} km/h`,
    };
  });
  hours.push(
    { event: 'sunrise', ...localTime(sunrise) },
    { event: 'sunset', ...localTime(sunset) },
  );
  hours.sort((a, b) => a.time.localeCompare(b.time));

  const firstHour = Number(start.slice(0, 2));
  const endHour = Number(end.slice(0, 2));
  const [light, daylight] =
    start < sunrise
      ? [`Sunrise ${sunrise}`, 'Starts before sunrise']
      : end > sunset
        ? [`Sunset ${sunset}`, 'Ends after sunset']
        : ['All in daylight', 'Full walk in daylight'];

  return {
    day,
    label: `${day}, ${date} June`,
    sky,
    high: Math.max(...temperatures),
    sunrise,
    sunset,
    window: `${start}–${end}`,
    startRow: hours.findIndex(({ time }) => time === start),
    peakRain: Math.max(...rain.slice(firstHour, endHour)),
    peakWind: Math.max(...wind.slice(firstHour, endHour)),
    light,
    daylight,
    walk,
    hours,
  };
});
