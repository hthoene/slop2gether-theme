import { useState } from 'react';
import { BottomNavigation, Checkbox, Stack, Textarea, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const routes = [
  {
    id: 'set',
    label: 'Set list',
    icon: 'M3 5h10M3 10h8M3 15h5M17 17V4l5 2M17 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  },
  {
    id: 'setup',
    label: 'Setup',
    icon: 'M4 3v9m0 5v4M12 3v4m0 5v9M20 3v11m0 5v2M2 12h4v5H2zM10 7h4v5h-4zM18 14h4v5h-4z',
  },
  { id: 'notes', label: 'Notes', icon: 'M5 3h14v14l-4 4H5zM15 21v-5h4M9 8h6M9 12h4' },
];

const songs = [
  ['Jetty lights', '3:24'],
  ['Over the breakwater', '4:08'],
  ['Signal flag', '2:56'],
  ['House of rope', '3:40'],
  ['Low water', '5:12'],
  ['Slow ferry', '4:25'],
  ['Brass compass', '3:35'],
  ['The lock keeper', '4:19'],
  ['Three bells', '3:45'],
  ['Out past the buoys', '4:36'],
];

const checks = [
  'Patch the bass DI into channel 2',
  'Mic the snare from above',
  'Route keys to the drum wedge',
  'Check both vocal mics',
  'Tune the spare guitar to open D',
  'Test the loop for Low water',
  'Tape down the pedal power lead',
  'Place set lists at each stand',
];

function SetList() {
  return (
    <>
      <Typography variant="caption">10 songs · 40 min of music</Typography>
      <ol style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {songs.map(([title, duration], index) => (
          <li
            key={title}
            style={{
              display: 'grid',
              gridTemplateColumns: '2ch 1fr auto',
              gap: 'var(--s2g-space-3)',
              alignItems: 'baseline',
              paddingBlock: 'var(--s2g-space-3)',
              borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
            }}
          >
            <Typography as="span" variant="caption">
              {String(index + 1).padStart(2, '0')}
            </Typography>
            {title}
            <span style={{ color: 'var(--s2g-text-secondary)' }}>{duration}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

function Setup() {
  return (
    <div>
      {checks.map((task, index) => (
        <label
          key={task}
          className="s2g-choice"
          style={{ minBlockSize: 'var(--s2g-space-12)', boxSizing: 'border-box' }}
        >
          <Checkbox defaultChecked={index < 2} />
          {task}
        </label>
      ))}
    </div>
  );
}

function ConcertView({ route, hidden }: { route: (typeof routes)[number]; hidden: boolean }) {
  return (
    <section
      aria-label={route.label}
      hidden={hidden}
      tabIndex={0}
      style={{
        overflow: 'auto',
        padding: 'var(--s2g-space-4)',
        outlineOffset: 'calc(-1 * var(--s2g-focus-width))',
      }}
    >
      <Stack gap="small">
        <Typography variant="caption">Pier 6 · Friday, 20:30</Typography>
        <Typography as="h3" variant="title">
          {route.label}
        </Typography>
        {route.id === 'set' && <SetList />}
        {route.id === 'setup' && <Setup />}
        {route.id === 'notes' && (
          <label className="field-demo">
            Cues for the band
            <Textarea
              rows={6}
              defaultValue="Let the loop fade before Slow ferry. Keys start alone."
            />
          </label>
        )}
      </Stack>
    </section>
  );
}

function DestinationIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function BottomNavigationDemo() {
  const [current, setCurrent] = useState(() => {
    const id = new URLSearchParams(location.search).get('gig');
    return routes.find((route) => route.id === id) ?? routes[0];
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateRows: 'clamp(12rem, 60dvh, 23rem) auto',
        maxInlineSize: '24rem',
        marginInline: 'auto',
        background: 'var(--s2g-page)',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    >
      {routes.map((route) => (
        <ConcertView key={route.id} route={route} hidden={route !== current} />
      ))}
      <BottomNavigation aria-label="Pier 6 concert">
        {routes.map((route) => (
          <a
            key={route.id}
            href={`?gig=${route.id}#example-bottom-navigation`}
            aria-current={route === current ? 'page' : undefined}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              setCurrent(route);
            }}
          >
            <DestinationIcon path={route.icon} />
            {route.label}
          </a>
        ))}
      </BottomNavigation>
    </div>
  );
}

export default {
  group: 'Navigation',
  render: BottomNavigationDemo,
  icon: 'M3 3h18v18H3z M3 13h18 M6 17h1 M11.5 17h1 M17 17h1',
} satisfies Example;
