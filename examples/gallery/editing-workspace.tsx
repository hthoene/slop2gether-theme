import { useEffect, useRef, useState } from 'react';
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
  duration,
  Monitor,
  clipFrames,
  frameRate,
  sources,
  tracks,
  type Clip,
} from './editing-clips';

function timelineTime(frame: number) {
  const code = formatTimecode(frame, frameRate);
  return frame % frameRate ? code.slice(4) : code.slice(4, 8);
}

function clipIndex(position: number) {
  return Math.min(Math.floor(position / clipFrames), sources.length - 1);
}

type TransportProps = {
  index: number;
  playing: boolean;
  seek: (time: number) => void;
  toggle: () => void;
  playRange: () => void;
};

function Transport({ index, playing, seek, toggle, playRange }: TransportProps) {
  return (
    <Stack direction="row" justify="center" gap="small">
      <IconButton
        label="Previous clip"
        aria-disabled={!index}
        onClick={() => seek((index - 1) * clipFrames)}
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 5h2v14H4zM20 5v14L8 12Z" />
        </svg>
      </IconButton>
      <IconButton variant="primary" label={playing ? 'Pause' : 'Play sequence'} onClick={toggle}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={playing ? 'M5 5h5v14H5zM14 5h5v14h-5z' : 'M6 4v16l13-8Z'} />
        </svg>
      </IconButton>
      <IconButton
        label="Next clip"
        aria-disabled={index === sources.length - 1}
        onClick={() => seek((index + 1) * clipFrames)}
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 5h2v14h-2zM4 5v14l12-7Z" />
        </svg>
      </IconButton>
      <Button onClick={playRange}>Play In–Out</Button>
    </Stack>
  );
}

export function EditingWorkspace() {
  const root = useRef<HTMLDivElement>(null);
  const [clips, setClips] = useState(sources);
  const [position, setPosition] = useState(13 * frameRate);
  const [selected, setSelected] = useState([sources[clipIndex(position)].id]);
  const [range, setRange] = useState({ start: clipFrames, end: 3 * clipFrames });
  const [playback, setPlayback] = useState<{ start: number; end: number }>();
  const index = clipIndex(position);
  const current = clips[index];

  function seek(frame: number) {
    const time = Math.min(frame, duration - 1);
    setPlayback(undefined);
    setPosition(time);
    setSelected([clips[clipIndex(time)].id]);
  }

  function select(ids: string[]) {
    setPlayback(undefined);
    setSelected(ids);
    const latest = ids.at(-1);
    if (latest && latest !== current.id) {
      setPosition(clips.findIndex((clip) => clip.id === latest) * clipFrames);
    }
  }

  function edit(patch: Partial<Clip>) {
    setPlayback(undefined);
    if (
      patch.title !== undefined &&
      current.hold !== '0' &&
      position >= index * clipFrames + Number(current.hold) * frameRate
    ) {
      setPosition(index * clipFrames);
    }
    setClips(clips.map((clip) => (selected.includes(clip.id) ? { ...clip, ...patch } : clip)));
  }

  function move(offset: number) {
    const next = [...clips];
    next.splice(index, 1);
    next.splice(index + offset, 0, current);
    setClips(next);
    setPlayback(undefined);
    setSelected([current.id]);
    setPosition((index + offset) * clipFrames);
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
      const next = Math.min(start + elapsed, end, duration - 1);
      if (next === previous) return;
      if (clipIndex(next) !== clipIndex(previous)) setSelected([clips[clipIndex(next)].id]);
      previous = next;
      setPosition(next);
    }, 1000 / frameRate);
    return () => window.clearInterval(timer);
  }, [clips, playback]);

  return (
    <Stack ref={root} className="cut-project">
      <style>{styles}</style>
      <Stack direction="row" justify="space-between">
        <Typography as="h3" variant="heading">
          Ink on Water · Exhibition trailer
        </Typography>
        <Typography variant="caption">
          4 stills · {duration / frameRate} seconds · {frameRate} fps · Silent
        </Typography>
      </Stack>
      <div className="cut-layout">
        <MediaBrowser
          items={sources}
          selectedIds={selected}
          onSelectionChange={select}
          labels={{ search: 'Search artwork' }}
        />
        <Stack className="cut-viewer">
          <Monitor clip={current} elapsed={position - index * clipFrames} />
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
            playing={!!playback}
            seek={seek}
            toggle={toggle}
            playRange={() => play(range.start, range.end)}
          />
        </Stack>
        <ClipProperties
          index={index}
          current={current}
          move={move}
          clips={clips.filter((clip) => selected.includes(clip.id))}
          edit={edit}
        />
        <MultitrackTimeline
          label="Ink on Water sequence"
          tracks={tracks(clips)}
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
  .cut-viewer > .s2g-timecode-field { align-self: center; }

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
