import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  formatTimecode,
  IconButton,
  MediaBrowser,
  MultitrackTimeline,
  Stack,
  TimecodeField,
  Typography,
} from '@slop2gether/react';
import {
  ClipProperties,
  Monitor,
  sequence,
  frameRate,
  initialClips,
  sources,
  splitClip,
  tracks,
  titleFrames,
  type Clip,
} from './editing-clips';

function timelineTime(frame: number) {
  const code = formatTimecode(frame, frameRate);
  if (frame >= 3600 * frameRate) return code;
  return frame % frameRate ? code.slice(3) : code.slice(3, 8);
}

function clipIndex(items: { end: number }[], position: number) {
  return items.findIndex((clip) => position < clip.end);
}

type TransportProps = {
  index: number;
  last: boolean;
  split: () => void;
  canSplit: boolean;
  playing: boolean;
  navigate: (index: number) => void;
  toggle: () => void;
  playRange: () => void;
};

function Transport({
  index,
  last,
  playing,
  navigate,
  toggle,
  playRange,
  split,
  canSplit,
}: TransportProps) {
  return (
    <Stack direction="row" justify="center" gap="small">
      <IconButton label="Previous clip" aria-disabled={!index} onClick={() => navigate(index - 1)}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 5h2v14H4zM20 5v14L8 12Z" />
        </svg>
      </IconButton>
      <IconButton variant="primary" label={playing ? 'Pause' : 'Play sequence'} onClick={toggle}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={playing ? 'M5 5h5v14H5zM14 5h5v14h-5z' : 'M6 4v16l13-8Z'} />
        </svg>
      </IconButton>
      <IconButton label="Next clip" aria-disabled={last} onClick={() => navigate(index + 1)}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 5h2v14h-2zM4 5v14l12-7Z" />
        </svg>
      </IconButton>
      <Stack direction="row" justify="center" gap="small">
        <Button onClick={playRange}>Play In–Out</Button>
        <Button aria-label="Split clip at playhead" aria-disabled={!canSplit} onClick={split}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="6" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <path d="M8 8l13 13M8 16 21 3" />
          </svg>
          Split clip
        </Button>
      </Stack>
    </Stack>
  );
}

export function EditingWorkspace() {
  const root = useRef<HTMLDivElement>(null);
  const [clips, setClips] = useState(initialClips);
  const cut = useMemo(() => sequence(clips), [clips]);
  const { items, duration, remaining } = cut;
  const [position, setPosition] = useState(items[2].start + frameRate);
  const index = clipIndex(items, position);
  const current = items[index];
  const [selected, setSelected] = useState([current.id]);
  const selectedClips = selected.map((id) => items.find((item) => item.id === id)!);
  const [range, setRange] = useState({ start: items[1].start, end: items[2].end });
  const [playback, setPlayback] = useState<{ start: number; end: number }>();

  function seek(frame: number) {
    const time = Math.min(frame, duration - 1);
    setPlayback(undefined);
    setPosition(time);
    setSelected([items[clipIndex(items, time)].id]);
  }

  function select(sourceIds: string[]) {
    const selection = sourceIds.map(
      (id) =>
        selectedClips.find((clip) => clip.source.id === id) ??
        (current.source.id === id ? current : items.find((clip) => clip.source.id === id)!),
    );
    setPlayback(undefined);
    setSelected(selection.map((clip) => clip.id));
    const latest = selection.at(-1);
    if (latest && latest.id !== current.id) setPosition(latest.start);
  }

  function split() {
    const next = splitClip(clips, index, position - current.start);
    if (!next) return;
    setPlayback(undefined);
    setClips(next.clips);
    setSelected([next.selected]);
  }

  function edit(patch: Partial<Clip>) {
    setPlayback(undefined);
    if (
      patch.title !== undefined &&
      current.hold !== 0 &&
      position >= current.start + titleFrames(current)
    ) {
      setPosition(current.start);
    }
    setClips(clips.map((clip) => (selected.includes(clip.id) ? { ...clip, ...patch } : clip)));
  }

  function trim(id: string, frames: number) {
    const clip = items.find((item) => item.id === id)!;
    const total = duration + frames - clip.frames;
    setPlayback(undefined);
    setSelected([id]);
    setPosition(clip.start + (id === current.id ? Math.min(position - clip.start, frames - 1) : 0));
    setClips(clips.map((item) => (item.id === id ? { ...item, frames } : item)));
    setRange({
      start: Math.min(range.start, total - 1),
      end: range.end === duration ? total : Math.min(range.end, total),
    });
  }

  function move(offset: number) {
    const next = [...clips];
    next.splice(index, 1);
    next.splice(index + offset, 0, clips[index]);
    setClips(next);
    setPlayback(undefined);
    setSelected([current.id]);
    setPosition(sequence(next).items[index + offset].start + position - current.start);
  }

  function play(start: number, end: number) {
    seek(start);
    setPlayback({ start, end });
  }

  function toggle() {
    if (playback) setPlayback(undefined);
    else play(position === duration - 1 ? 0 : position, duration);
  }

  useEffect(() => {
    if (!playback) return;
    const { start, end } = playback;
    const origin = performance.now();
    let previous = start;
    const timer = window.setInterval(() => {
      if (root.current?.closest('[hidden]') || document.hidden) {
        setPlayback(undefined);
        return;
      }
      const elapsed = Math.floor(((performance.now() - origin) * frameRate) / 1000);
      if (start + elapsed >= end) setPlayback(undefined);
      const next = Math.min(start + elapsed, end - 1);
      if (next === previous) return;
      if (clipIndex(items, next) !== clipIndex(items, previous)) {
        setSelected([items[clipIndex(items, next)].id]);
      }
      previous = next;
      setPosition(next);
    }, 1000 / frameRate);
    return () => window.clearInterval(timer);
  }, [items, playback]);

  return (
    <Stack ref={root} className="cut-project">
      <style>{styles}</style>
      <Stack direction="row" justify="space-between">
        <Typography as="h3" variant="heading">
          Ink on Water · Exhibition trailer
        </Typography>
        <Typography variant="caption">
          {items.length} clips · {formatTimecode(duration, frameRate)} · {frameRate} fps · Silent
        </Typography>
      </Stack>
      <div className="cut-layout">
        <MediaBrowser
          items={sources}
          selectedIds={selectedClips.map((clip) => clip.source.id)}
          onSelectionChange={select}
          labels={{ search: 'Search artwork' }}
        />
        <Stack className="cut-viewer">
          <Monitor clip={current} elapsed={position - current.start} />
          <TimecodeField
            label="Playhead timecode"
            frame={position}
            frameRate={frameRate}
            maxFrame={duration - 1}
            onFocus={() => setPlayback(undefined)}
            onFrameChange={seek}
          />
          <Transport
            index={index}
            last={index === items.length - 1}
            split={split}
            canSplit={position > current.start}
            playing={!!playback}
            navigate={(next) => seek(items[next].start)}
            toggle={toggle}
            playRange={() => play(range.start, range.end)}
          />
        </Stack>
        <ClipProperties
          index={index}
          count={items.length}
          current={current}
          remaining={remaining}
          trim={trim}
          pause={() => setPlayback(undefined)}
          move={move}
          clips={selectedClips}
          edit={edit}
        />
        <MultitrackTimeline
          label="Ink on Water sequence"
          tracks={tracks(cut, trim)}
          formatTime={timelineTime}
          position={position}
          selection={range}
          duration={duration}
          onPositionChange={seek}
          onSelectionChange={(value) => {
            setPlayback(undefined);
            setRange(value);
          }}
          onKeyDown={(event) => {
            if (event.key === ' ') {
              event.preventDefault();
              if (!event.repeat) toggle();
            }
          }}
        />
      </div>
    </Stack>
  );
}

const styles = `
  .cut-project {
    container: cut / inline-size;
    --s2g-inspector-padding: var(--s2g-space-3);
    --s2g-media-min: 7.5rem;
  }

  .cut-layout {
    display: grid;
    gap: var(--s2g-space-4);
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "viewer" "timeline" "properties" "media";
    align-items: start;
  }

  .cut-layout > .s2g-media-browser { grid-area: media; }
  .cut-layout > .s2g-property-inspector { grid-area: properties; }
  .cut-layout > .s2g-multitrack-timeline { grid-area: timeline; }

  .cut-viewer { grid-area: viewer; }
  .cut-project .s2g-timecode-field { margin-inline: auto; }

  @container cut (width >= 40rem) {
    .cut-viewer { align-self: center; }
    .cut-layout {
      grid-template-columns: minmax(0, 1fr) 18rem;
      grid-template-areas: "viewer properties" "timeline timeline" "media media";
    }
  }

  @container cut (width >= 62rem) {
    .cut-layout {
      grid-template-columns: 18.5rem minmax(0, 1fr) 17rem;
      grid-template-areas: "media viewer properties" "timeline timeline timeline";
    }
  }

  .cut-monitor {
    position: relative;
    aspect-ratio: 3 / 2;
    display: grid;
    place-items: center;
    overflow: hidden;
    container-type: inline-size;
    background: var(--s2g-page);
  }

  .cut-monitor > div {
    position: absolute;
    width: 100%;
  }

  .cut-monitor svg {
    display: block;
    width: 100%;
  }

  .cut-monitor strong {
    position: absolute;
    inset: auto auto 6% 5%;
    max-width: 84%;
    padding: 1.2% 3%;
    background: #132e3c;
    color: #fff0cc;
    font-size: clamp(0.875rem, 5cqi, 2rem);
    line-height: var(--s2g-line-height-tight);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cut-thumbnail svg {
    display: block;
    height: 100%;
    margin-inline: var(--s2g-space-2);
  }
`;
