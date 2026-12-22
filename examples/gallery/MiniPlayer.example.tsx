import { useRef, useState } from 'react';
import {
  BottomNavigation,
  Button,
  Dialog,
  IconButton,
  MiniPlayer,
  Notice,
  Slider,
  Stack,
  Typography,
} from '@slop2gether/react';
import { Cover, scenes, sceneLength, time, useScore } from './night-tram';
import type { Example } from './gallery';

const pages = [
  { id: 'scenes', label: 'Scenes', path: 'M3 4h18v16H3zM3 9h18M8 4l3 5M14 4l3 5' },
  { id: 'notes', label: 'Notes', path: 'M5 3h14v14l-4 4H5zM15 21v-5h4M9 8h6M9 12h4' },
  {
    id: 'credits',
    label: 'Credits',
    path: 'M12 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M4 21a8 7 0 0 1 16 0',
  },
];

const duration = scenes.length * sceneLength;

function Scenes({ position, start }: { position: number; start: (offset: number) => void }) {
  return (
    <div>
      {scenes.map((scene, index) => {
        const offset = index * sceneLength;
        const current = position >= offset && position < offset + sceneLength;
        return (
          <Button
            key={scene}
            aria-label={`Play from ${scene}, ${time(offset)}`}
            aria-current={current ? 'time' : undefined}
            onClick={() => start(offset)}
            style={{
              inlineSize: '100%',
              minBlockSize: 'var(--s2g-space-12)',
              paddingInline: 'var(--s2g-space-2)',
              borderColor: 'transparent',
              background: current ? 'var(--s2g-accent-soft)' : undefined,
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
              <path d="M4 2v12l10-6z" />
            </svg>
            <span style={{ flex: 1, textAlign: 'start' }}>{scene}</span>
            <span style={{ fontSize: 'var(--s2g-font-size-sm)' }}>{time(offset)}</span>
          </Button>
        );
      })}
    </div>
  );
}

function ScoreNotes({ page }: { page: string }) {
  if (page === 'notes') {
    return (
      <Stack>
        <Typography as="h4" variant="heading">
          A bell for each stop
        </Typography>
        <Typography>
          I timed the soft keyboard pulse to the passing street lamps. Listen for a high pair of
          notes as the tram reaches the bridge, nine seconds in.
        </Typography>
        <Typography>
          The bass doubles in the tunnel. Then the melody drops out, leaving the last passenger
          alone with the rhythm of the wheels.
        </Typography>
        <Typography variant="caption">Ida Bell · Composer’s notebook</Typography>
      </Stack>
    );
  }
  return (
    <Stack>
      {[
        ['Score and keys', 'Ida Bell'],
        ['Animation', 'Jo Venn'],
        ['Sound mix', 'Sol Arden'],
      ].map(([role, name]) => (
        <Stack key={role} gap="small">
          <Typography variant="caption">{role}</Typography>
          <strong>{name}</strong>
        </Stack>
      ))}
    </Stack>
  );
}

function MiniPlayerDemo() {
  const [page, setPage] = useState(() => {
    const id = new URLSearchParams(location.search).get('tram');
    return pages.find((item) => item.id === id) ?? pages[0];
  });
  const player = useRef<HTMLDialogElement>(null);
  const { media, playing, position, failed, seek, play, pause } = useScore();
  const error = failed && (
    <Notice variant="error" role="alert" label="Audio unavailable">
      Check your connection and press Play to retry.
    </Notice>
  );

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'clamp(12rem, 55dvh, 19rem) auto auto',
        maxInlineSize: '24rem',
        marginInline: 'auto',
        background: 'var(--s2g-page)',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    >
      {media}
      {pages.map((item) => (
        <section
          key={item.id}
          aria-label={item.label}
          hidden={item !== page}
          tabIndex={0}
          style={{
            overflow: 'auto',
            padding: 'var(--s2g-space-4)',
            outlineOffset: 'calc(-1 * var(--s2g-focus-width))',
          }}
        >
          <Stack>
            <Typography variant="caption">Night Tram · Short film score</Typography>
            <Typography as="h3" variant="title">
              {item.label}
            </Typography>
            {item.id === 'scenes' ? (
              <Scenes position={position} start={play} />
            ) : (
              <ScoreNotes page={item.id} />
            )}
          </Stack>
        </section>
      ))}
      <div>
        {error}
        <MiniPlayer
          track="Last Car"
          subtitle="Ida Bell"
          artwork={<Cover />}
          playing={playing}
          progress={position / duration}
          onOpen={() => player.current?.showModal()}
          onPlay={() => play()}
          onPause={pause}
        />
      </div>
      <BottomNavigation aria-label="Night Tram">
        {pages.map((item) => (
          <a
            key={item.id}
            href={`?tram=${item.id}#example-mini-player`}
            aria-current={item === page ? 'page' : undefined}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              setPage(item);
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <path d={item.path} />
            </svg>
            {item.label}
          </a>
        ))}
      </BottomNavigation>
      <Dialog ref={player} aria-label="Full player" style={{ '--s2g-dialog-width': '23rem' }}>
        <Stack direction="row" justify="space-between">
          <h3 className="s2g-dialog-title">Night Tram</h3>
          <IconButton label="Minimize player" onClick={() => player.current?.close()}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m2 5 6 6 6-6" />
            </svg>
          </IconButton>
        </Stack>
        <div style={{ width: 'min(100%, 34dvh)', marginInline: 'auto' }}>
          <Cover />
        </div>
        <div>
          <Typography as="h4" variant="title">
            Last Car
          </Typography>
          <Typography>Ida Bell</Typography>
        </div>
        <Slider
          label="Position"
          value={Math.min(duration, Math.floor(position))}
          max={duration}
          formatValue={(value) => time(value) + ' / ' + time(duration)}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
        />
        {error}
        <Button variant="primary" onClick={playing ? pause : () => play()}>
          {playing ? 'Pause' : 'Play'}
        </Button>
      </Dialog>
    </div>
  );
}

export default {
  group: 'Actions',
  render: MiniPlayerDemo,
  icon: 'M2 5h20v14H2zM5 10h6M5 14h4M15 9v6l4-3z',
} satisfies Example;
