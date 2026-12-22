import { useLayoutEffect, useRef, useState } from 'react';
import { HourlyForecast, SegmentedControl, Stack, Typography } from '@slop2gether/react';
import { week } from './gullmere';

const styles = `
  .gullmere {
    container-type: inline-size;
    max-inline-size: 26rem;
    margin-inline: auto;
    font-variant-numeric: tabular-nums;
    --s2g-hourly-forecast-rain: light-dark(#27718c, #83c8e3);
    --s2g-hourly-forecast-height: clamp(16rem, 54svh, 28rem);
  }
  .gullmere .s2g-segmented-control {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 0;
    padding-inline: 0;
    background: transparent;
    border: 0;
    border-radius: 0;
    border-block: var(--s2g-border-width) solid var(--s2g-border);
  }
  .gullmere .s2g-segmented-control > label {
    padding: var(--s2g-space-2) 0;
    font-size: clamp(var(--s2g-font-size-sm), 4cqi, var(--s2g-font-size-body));
  }
  .gullmere .s2g-segmented-control span {
    display: grid;
    justify-items: center;
    gap: var(--s2g-space-2);
  }
  .gullmere [role="status"] p {
    min-block-size: 2lh;
    text-wrap: balance;
  }
  @container (width < 25rem) {
    .gullmere [role="status"] > div:first-child {
      flex-direction: column;
      align-items: start;
      gap: var(--s2g-space-1);
    }
  }
  @container (width < 18rem) {
    .gullmere h3 {
      font-size: var(--s2g-font-size-lg);
    }
    .gullmere [role="status"] p {
      min-block-size: 3lh;
    }
    .gullmere [role="status"] > div:nth-child(2) {
      flex-direction: column;
      align-items: start;
      gap: var(--s2g-space-1);
    }
  }
  @container (width < 15rem) {
    .gullmere > div > svg {
      display: none;
    }
  }
`;

function Headland() {
  return (
    <svg
      aria-hidden="true"
      width="104"
      viewBox="0 0 104 54"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      style={{ maxInlineSize: '28%' }}
    >
      <path d="M5 18q4-1 6 3 2-4 6-4m3-8q3 0 5 3 2-4 6-4" />
      <path d="M62 34l2-19h9l2 18m-13-18h13m-10 0V9h7v6m-9-6 5.5-5L74 9zM68 20v2m1 12v-5" />
      <path d="M36 42l9-2 2-5 12-2 9 2 10-3 5-8 9 1 9-5v22z" fill="currentColor" />
      <path
        d="M3 42h30m-17 5h24m-12 5h7m12-5h11m12 0h19"
        stroke="var(--s2g-hourly-forecast-rain)"
      />
    </svg>
  );
}

const cloud = 'M6 16a4.5 4.5 0 0 1-.7-8.9A6.5 6.5 0 0 1 18 9a3.5 3.5 0 0 1 0 7Z';
const skies = {
  Showers: cloud + 'M8 19l-1 2m6-2-1 3m6-3-1 2',
  Sunny:
    'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  Windy: 'M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3',
  Cloudy: cloud + 'M6 20h12',
};

const days = week.map(({ day, label, sky, high }) => ({
  value: day,
  label: (
    <span role="img" aria-label={`${label}, ${sky}, high ${high}°C`}>
      {day.slice(0, 3)}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      >
        <path d={skies[sky]} />
      </svg>
      <strong>{high}°</strong>
    </span>
  ),
}));

export function MobileWeather() {
  const [day, setDay] = useState(week[0].day);
  const forecast = week.find((item) => item.day === day)!;
  const region = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const viewport = region.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => {
      if (!viewport.clientHeight) return;
      const rows = viewport.querySelectorAll('tbody tr');
      const dawn = week[0].hours.findIndex(({ time }) => time === '05:00');
      viewport.scrollTop =
        rows[dawn].getBoundingClientRect().top - rows[0].getBoundingClientRect().top;
      observer.disconnect();
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  return (
    <Stack className="gullmere">
      <style>{styles}</style>
      <Stack direction="row" justify="space-between" gap="small">
        <div>
          <Typography as="h3" variant="title">
            Gullmere Bay
          </Typography>
          <Typography variant="caption">14–20 June · Daily highs in °C</Typography>
        </div>
        <Headland />
      </Stack>
      <SegmentedControl label="Forecast day" items={days} value={day} onValueChange={setDay} />
      <Stack gap="small" role="status" aria-atomic="true">
        <Stack direction="row" justify="space-between" gap="small">
          <Typography as="h4" variant="heading">
            {forecast.label}
          </Typography>
          <Typography as="span" variant="caption">
            Sunrise {forecast.sunrise} · Sunset {forecast.sunset}
          </Typography>
        </Stack>
        <Stack direction="row" justify="space-between" gap="small">
          <strong>{forecast.window}</strong>
          <Typography as="span">{forecast.daylight}</Typography>
        </Stack>
        <Typography>{forecast.walk}</Typography>
      </Stack>
      <HourlyForecast
        ref={region}
        label={`Gullmere Bay, ${forecast.label}`}
        hours={forecast.hours}
      />
      <Typography variant="caption">Sample forecast · 24 hours in local time</Typography>
    </Stack>
  );
}
