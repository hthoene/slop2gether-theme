import { useEffect, useRef, useState } from 'react';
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

const sceneLength = 9;
const scenes = ['Doors closing', 'River crossing', 'Into the tunnel', 'Terminus'];
const duration = scenes.length * sceneLength;

function time(seconds: number) {
  return '0:' + String(Math.floor(seconds)).padStart(2, '0');
}

function Cover() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" style={{ display: 'block', width: '100%' }}>
      <path fill="#374561" d="M0 0h160v160H0z" />
      <circle cx="112" cy="50" r="32" fill="#ffce88" />
      <path fill="#202138" d="M0 70h24V50h14v30h8V62h18v20h50V68h12V56h26v12h8v92H0z" />
      <path fill="none" stroke="#131528" d="M0 15l160 40M0 40l160-20M31 70l24-38 23 38" />
      <path fill="#df6140" d="M0 77q0-12 12-12h63q19 0 19 18v55L0 150z" />
      <path fill="#131528" d="M0 78h12v28H0zM18 78h30v28H18zM55 78h31v28H55z" />
      <path fill="#ffce88" d="M0 81h9v21H0zM21 81h24v21H21zM58 81h25v21H58zM0 113h94v4H0z" />
      <circle cx="76" cy="127" r="5" fill="#fff5bf" />
      <circle cx="30" cy="127" r="5" fill="#fff5bf" />
      <path fill="#131528" d="M0 142l94-9 66-29v56H0z" />
    </svg>
  );
}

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

function useScore() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = audio.current!;
    const card = media.closest('article');
    const observer = new MutationObserver(() => {
      if (card?.hidden) media.pause();
    });
    if (card) observer.observe(card, { attributes: true, attributeFilter: ['hidden'] });
    return () => {
      observer.disconnect();
      media.pause();
    };
  }, []);

  function seek(seconds: number) {
    audio.current!.currentTime = seconds;
    setPosition(seconds);
  }

  function play(offset?: number) {
    const media = audio.current!;
    if (media.error) media.load();
    if (offset !== undefined) seek(offset);
    setFailed(false);
    media.play().catch((error) => {
      if (error.name !== 'AbortError') setFailed(true);
    });
  }

  const pause = () => audio.current!.pause();
  const media = (
    <audio
      ref={audio}
      src="last-car.mp3"
      preload="none"
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
      onError={() => {
        setPlaying(false);
        setFailed(true);
      }}
    />
  );
  return { media, playing, position, failed, seek, play, pause };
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
