import { useLayoutEffect, useRef, useState } from 'react';
import {
  BottomNavigation,
  Button,
  FileInput,
  IconButton,
  MiniPlayer,
  MobileAppBar,
  Notice,
  PlaybackQueue,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@slop2gether/react';
import { AudioLoop } from './audio-loop';
import {
  clock,
  type Recording,
  samples,
  timestamp,
  useAmplitudes,
  useDeck,
  useRecordings,
} from './cue-deck';
import { Cover } from './night-tram';

type Deck = ReturnType<typeof useDeck>;
const routes = [
  { label: 'Library', path: 'M4 4v16M9 4v16M14 5l5 15' },
  { label: 'Player', path: 'M3 10v4M8 5v14M13 2v20M18 7v10M22 10v4' },
  { label: 'Queue', path: 'M3 5h18M3 12h9M3 19h9M16 10v10l6-5z' },
];
const touch = { '--s2g-control-height': 'var(--s2g-space-12)', borderColor: 'transparent' };

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function Artwork({ track }: { track: Recording }) {
  if (samples.includes(track)) return <Cover />;
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" style={{ display: 'block', width: '100%' }}>
      <path fill="#374561" d="M0 0h160v160H0z" />
      <rect x="10" y="34" width="140" height="92" rx="6" fill="#131528" />
      <path fill="#ffce88" d="M18 42h124v60H18z" />
      <path fill="#df6140" d="M18 69h124v25H18z" />
      <rect x="31" y="64" width="98" height="33" rx="16" fill="#131528" />
      <g fill="#faf8f3">
        <circle cx="49" cy="80" r="10" />
        <circle cx="111" cy="80" r="10" />
      </g>
      <path fill="#374561" d="M64 75h32v10H64zM33 126l6-17h82l6 17z" />
    </svg>
  );
}

function Tracks({ tracks, deck }: { tracks: Recording[]; deck: Deck }) {
  return (
    <ul style={{ padding: 0, margin: 0 }}>
      {tracks.map((track) => {
        const { id, label, subtitle } = track;
        const current = track === deck.current;
        const pause = current && deck.playing;
        const queued = deck.queue.some((item) => item.id === id);
        const name = label + ', ' + subtitle;
        const action = queued ? 'Remove ' + name + ' from queue' : 'Add ' + name + ' to queue';
        return (
          <li
            key={id}
            style={{
              display: 'flex',
              alignItems: 'center',
              borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
            }}
          >
            <Button
              style={{
                ...touch,
                flex: 1,
                minInlineSize: 0,
                marginInlineEnd: current ? 'var(--s2g-space-12)' : undefined,
                paddingInline: 'var(--s2g-space-2)',
                background: current ? 'var(--s2g-accent-soft)' : undefined,
              }}
              aria-current={current ? 'true' : undefined}
              aria-label={(pause ? 'Pause ' : 'Play ') + name}
              onClick={current ? (pause ? deck.pause : deck.resume) : () => deck.select(id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d={pause ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3v18l15-9z'} />
              </svg>
              <span style={{ flex: 1, minInlineSize: 0, textAlign: 'start', textWrap: 'wrap' }}>
                {label}
                {!samples.includes(track) && (
                  <Typography as="span" variant="caption" style={{ display: 'block' }}>
                    {subtitle}
                  </Typography>
                )}
              </span>
              {samples.includes(track) && (
                <Typography as="span" variant="caption">
                  {clock(track.duration)}
                </Typography>
              )}
            </Button>
            {!current && (
              <IconButton
                label={action}
                title={action}
                style={touch}
                onClick={() => (queued ? deck.remove(id) : deck.setQueue([...deck.queue, track]))}
              >
                <Icon
                  path={
                    queued
                      ? 'M3 6h15M3 12h8M3 18h6M13 17l3 3 6-7'
                      : 'M3 6h15M3 12h8M3 18h6M13 16h9M17.5 11.5v9'
                  }
                />
              </IconButton>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Library({ deck, library }: { deck: Deck; library: ReturnType<typeof useRecordings> }) {
  const input = useRef<HTMLInputElement>(null);
  const { files, opening, skipped, open } = library;
  return (
    <>
      <MobileAppBar
        heading="Cue deck"
        headingAs="h3"
        actions={
          <Button aria-disabled={opening} onClick={() => input.current?.click()}>
            <Icon path="M12 4v16M4 12h16" />
            Open audio
          </Button>
        }
      />
      <div hidden>
        <FileInput
          ref={input}
          multiple
          accept="audio/*"
          aria-label="Open recordings"
          onChange={({ currentTarget }) => {
            const selection = Array.from(currentTarget.files ?? []);
            currentTarget.value = '';
            if (selection.length) void open(selection);
          }}
        />
      </div>
      <Stack style={{ padding: 'var(--s2g-space-4)' }}>
        <Typography variant="caption" role="status">
          {opening
            ? 'Reading recordings…'
            : files.length
              ? `${files.length} on this device · This session only`
              : 'Open one or more recordings. Files stay on this device.'}
        </Typography>
        {skipped.length > 0 && (
          <Notice variant="error" role="alert" label="Couldn’t open audio">
            {skipped.join(', ')}. Try a playable MP3 or WAV file.
          </Notice>
        )}
        {!!files.length && <Tracks tracks={files} deck={deck} />}
        <Stack direction="row">
          <div
            style={{
              width: '4rem',
              borderRadius: 'var(--s2g-radius-sm)',
              overflow: 'hidden',
            }}
          >
            <Cover />
          </div>
          <div style={{ flex: 1 }}>
            <Typography as="h4" variant="heading">
              Night Tram
            </Typography>
            <Typography variant="caption">Ida Bell · Film score</Typography>
          </div>
        </Stack>
        <Tracks tracks={samples} deck={deck} />
      </Stack>
    </>
  );
}

type Bookmark = {
  id: number;
  track: string;
  seconds: number;
  name: string;
  draft?: string;
};

function Bookmarks({ deck }: { deck: Deck }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const serial = useRef(0);
  const addButton = useRef<HTMLButtonElement>(null);
  const focus = useRef<number | null>(null);
  const track = deck.current.id;
  const items = bookmarks.filter((item) => item.track === track);

  function add() {
    const id = ++serial.current;
    const seconds = deck.currentOffset();
    focus.current = id;
    setBookmarks(
      [...bookmarks, { id, track, seconds, name: 'Bookmark ' + id, draft: '' }].sort(
        (a, b) => a.seconds - b.seconds,
      ),
    );
  }

  function update(item: Bookmark, draft?: string, name = item.name) {
    if (item.draft === undefined || draft === undefined) focus.current = item.id;
    setBookmarks(bookmarks.map((entry) => (entry === item ? { ...item, name, draft } : entry)));
  }

  function restoreFocus(element: HTMLInputElement | HTMLButtonElement | null, id: number) {
    if (!element || focus.current !== id) return;
    focus.current = null;
    element.focus();
    if (element instanceof HTMLInputElement) element.select();
  }

  return (
    <section aria-label="Bookmarks">
      <Stack direction="row" justify="space-between">
        <Typography as="h4" variant="heading">
          Bookmarks
        </Typography>
        <Button ref={addButton} style={touch} aria-label="Add bookmark" onClick={add}>
          <Icon path="M6 3h12v18l-6-4-6 4zM9 10h6M12 7v6" />
          Add
        </Button>
      </Stack>
      {items.map((item, index) => {
        const { id, seconds, name, draft } = item;
        const time = timestamp(seconds);
        const label = name + ' at ' + time;
        const save = () => update(item, undefined, draft?.trim() || name);
        return (
          <div
            key={id}
            style={{
              display: 'flex',
              alignItems: 'center',
              borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {draft !== undefined ? (
              <>
                <Button
                  style={{ ...touch, paddingInline: 'var(--s2g-space-1)', flexShrink: 0 }}
                  aria-label={'Jump to ' + label}
                  onClick={() => deck.jump(seconds)}
                >
                  <Typography as="span" variant="caption">
                    {time}
                  </Typography>
                </Button>
                <TextField
                  ref={(input) => restoreFocus(input, id)}
                  aria-label={'Bookmark name at ' + time}
                  placeholder="Name"
                  value={draft}
                  onChange={(event) => update(item, event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing) return;
                    if (event.key === 'Enter') save();
                    if (event.key === 'Escape') update(item);
                  }}
                />
                <IconButton style={touch} label={'Save bookmark name at ' + time} onClick={save}>
                  <Icon path="M4 12l5 5L20 6" />
                </IconButton>
                <IconButton
                  style={touch}
                  label={'Cancel rename at ' + time}
                  onClick={() => update(item)}
                >
                  <Icon path="M6 6l12 12M6 18L18 6" />
                </IconButton>
              </>
            ) : (
              <>
                <Button
                  ref={(button) => restoreFocus(button, id)}
                  style={{
                    ...touch,
                    flex: 1,
                    minInlineSize: 0,
                    paddingInline: 'var(--s2g-space-1)',
                  }}
                  aria-label={'Jump to ' + label}
                  onClick={() => deck.jump(seconds)}
                >
                  <Typography as="span" variant="caption">
                    {time}
                  </Typography>
                  <span style={{ flex: 1, minInlineSize: 0, textAlign: 'start' }}>{name}</span>
                </Button>
                <IconButton
                  style={touch}
                  label={'Rename ' + label}
                  onClick={() => update(item, name)}
                >
                  <Icon path="M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4" />
                </IconButton>
                <IconButton
                  style={touch}
                  label={'Remove ' + label}
                  onClick={() => {
                    focus.current = (items[index + 1] ?? items[index - 1])?.id ?? null;
                    if (!focus.current) addButton.current?.focus();
                    setBookmarks(bookmarks.filter((entry) => entry !== item));
                  }}
                >
                  <Icon path="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7" />
                </IconButton>
              </>
            )}
          </div>
        );
      })}
    </section>
  );
}

function Player({ deck, visible }: { deck: Deck; visible: boolean }) {
  const { current, playing, queue } = deck;
  const amplitudes = useAmplitudes(current, visible);
  return (
    <Stack style={{ padding: 'var(--s2g-space-4)' }}>
      <Stack direction="row">
        <div
          style={{
            width: 'var(--s2g-space-12)',
            borderRadius: 'var(--s2g-radius-md)',
            overflow: 'hidden',
          }}
        >
          <Artwork track={current} />
        </div>
        <div style={{ flex: 1 }}>
          <Typography as="h3" variant="heading">
            {current.label}
          </Typography>
          <Typography variant="caption">
            {samples.includes(current) ? 'Ida Bell · Night Tram' : current.subtitle}
          </Typography>
        </div>
      </Stack>
      <AudioLoop passage={deck} amplitudes={amplitudes} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) auto',
          alignItems: 'center',
          gap: 'var(--s2g-space-3)',
        }}
      >
        <Slider
          label="Speed"
          min={0.5}
          max={2}
          step={0.05}
          marks={[1]}
          value={deck.speed}
          formatValue={(speed) => speed + '×'}
          onChange={(event) => deck.setSpeed(event.currentTarget.valueAsNumber)}
        />
        <Button
          aria-label="Reset speed to 1×"
          aria-disabled={deck.speed === 1}
          onClick={() => deck.setSpeed(1)}
        >
          <Icon path="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
          1×
        </Button>
      </div>
      <Stack direction="row" justify="center">
        <IconButton
          style={touch}
          label={deck.region ? 'Restart loop' : 'Restart track'}
          onClick={() => deck.seek(0)}
        >
          <Icon path="M5 5v14M19 5v14L8 12z" />
        </IconButton>
        <IconButton
          style={touch}
          variant="primary"
          label={playing ? 'Pause' : 'Play'}
          onClick={playing ? deck.pause : deck.resume}
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d={playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3v18l15-9z'} />
          </svg>
        </IconButton>
        <IconButton
          style={touch}
          label="Next track"
          aria-disabled={!queue.length}
          onClick={() => deck.select(queue[0].id)}
        >
          <Icon path="M19 5v14M5 5v14l11-7z" />
        </IconButton>
      </Stack>
      <Typography variant="caption" style={{ textAlign: 'center' }}>
        {queue.length ? 'Up next · ' + queue[0].label : 'End of queue'}
      </Typography>
      <Bookmarks deck={deck} />
    </Stack>
  );
}

export function MobileAudioPlayer() {
  const library = useRecordings();
  const deck = useDeck(library.files);
  const [page, setPage] = useState(
    () =>
      routes.find((route) => route.label === new URLSearchParams(location.search).get('deck'))
        ?.label ?? 'Library',
  );
  const panel = useRef<HTMLElement>(null);
  const previous = useRef(page);
  useLayoutEffect(() => {
    if (page !== previous.current) panel.current?.focus({ preventScroll: true });
    previous.current = page;
  }, [page]);
  const mini = {
    track: deck.current.label,
    subtitle: [
      deck.speed !== 1 && deck.speed + '×',
      deck.region && 'Looping',
      deck.current.subtitle,
    ]
      .filter(Boolean)
      .join(' · '),
    artwork: <Artwork track={deck.current} />,
    playing: deck.playing,
    progress: deck.elapsed / deck.current.duration,
    onOpen: () => setPage('Player'),
    onPause: deck.pause,
    onPlay: deck.resume,
  };
  return (
    <section
      aria-label="Cue deck"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
        blockSize: 'clamp(24rem, 85dvh, 42rem)',
        maxInlineSize: '25rem',
        marginInline: 'auto',
        background: 'var(--s2g-page)',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    >
      {deck.media}
      {routes.map(({ label }) => (
        <section
          key={label}
          aria-label={label}
          ref={page === label ? panel : null}
          hidden={page !== label}
          tabIndex={0}
          style={{ overflow: 'auto', outlineOffset: 'calc(-1 * var(--s2g-focus-width))' }}
        >
          {label === 'Library' && <Library deck={deck} library={library} />}
          {label === 'Player' && <Player deck={deck} visible={page === label} />}
          {label === 'Queue' && (
            <PlaybackQueue
              aria-label="Cue deck queue"
              style={{ padding: 'var(--s2g-space-4)' }}
              current={mini}
              upcoming={deck.queue}
              onPlayTrack={deck.select}
              onRemove={deck.remove}
              onReorder={deck.setQueue}
              labels={{ empty: 'Add more tracks from the library.' }}
            />
          )}
        </section>
      ))}
      {deck.failed && (
        <Notice variant="error" role="alert" label="Playback failed">
          Press Play to retry or choose another recording.
        </Notice>
      )}
      {page === 'Library' && <MiniPlayer {...mini} />}
      <BottomNavigation aria-label="Cue deck">
        {routes.map(({ label, path }) => (
          <a
            key={label}
            href={`?deck=${label}#example-mobile-audio-player`}
            aria-current={page === label ? 'page' : undefined}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              setPage(label);
            }}
          >
            <Icon path={path} />
            {label}
          </a>
        ))}
      </BottomNavigation>
    </section>
  );
}
