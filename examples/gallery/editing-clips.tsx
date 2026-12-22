import {
  Button,
  FormGroup,
  Stack,
  TimecodeField,
  InspectorField,
  PropertyInspector,
  keyframeValue,
  type KeyframeTrack,
  type FocalPoint,
  type CaptionCue,
  type TimelineMarker,
  type TimelineTrack,
} from '@slop2gether/react';
import { Idris, Ruth } from './canal-portraits';
import { Kingfisher } from './kingfisher';
import { NorthPoint } from './north-point';

export const frameRate = 24;
const maxTimecode = 360000 * frameRate - 1;
export const sources = [
  { id: 'Point', thumbnail: <NorthPoint ink="both" />, title: 'Ink on Water' },
  { id: 'Ruth', thumbnail: <Ruth />, title: 'Ruth Dale · Woodcuts' },
  { id: 'Reeds', thumbnail: <Kingfisher />, title: 'After the rain' },
  { id: 'Idris', thumbnail: <Idris />, title: 'Idris Bell · Linocuts' },
].map(({ id, thumbnail, title }) => ({
  id,
  name: id + '.svg',
  thumbnail,
  title,
  format: 'SVG',
  details: 'Vector artwork',
  duration: 'Still',
}));

export type Clip = {
  id: string;
  source: (typeof sources)[number];
  frames: number;
  audioOffset: number;
  markers: TimelineMarker[];
  captions: CaptionCue[];
  title: string;
  hold: number | 'all';
  monochrome: boolean;
  scale: KeyframeTrack;
  focus: FocalPoint;
};

export const initialClips: Clip[] = sources.map((source, index) => ({
  id: 'clip-' + index,
  source,
  title: source.title,
  frames: 6 * frameRate,
  audioOffset: 0,
  markers: [],
  captions: [],
  monochrome: false,
  focus: { x: 50, y: 50 },
  scale: { base: 100, keyframes: [] },
  hold: 4 * frameRate,
}));

export function sequence(clips: Clip[]) {
  let duration = 0;
  const items = clips.map((clip) => {
    const start = duration;
    duration += clip.frames;
    return { ...clip, start, end: duration };
  });
  const markers = items.flatMap((clip) =>
    clip.markers.map((marker) => ({ ...marker, position: clip.start + marker.position })),
  );
  const captions = items.flatMap((clip) =>
    clip.captions.map((cue) => ({
      ...cue,
      start: clip.start + cue.start,
      end: clip.start + cue.end,
    })),
  );
  return { items, markers, captions, duration, remaining: maxTimecode - duration };
}

type Sequence = ReturnType<typeof sequence>;
type Trim = (id: string, frames: number) => void;

export function titleFrames(clip: Clip) {
  return clip.hold === 'all' ? clip.frames : Math.min(clip.frames, clip.hold);
}

export function trimCaptions(clip: Clip, frames: number) {
  return clip.captions
    .filter((cue) => cue.start < frames)
    .map((cue) => ({ ...cue, end: Math.min(cue.end, frames) }));
}

export function sliceScale(track: KeyframeTrack, start: number, end: number) {
  const { base, keyframes } = track;
  if (!keyframes.length) return track;
  const kept = keyframes.filter(({ frame }) => frame >= start && frame < end);
  // Pin the first and last retained samples only where the cut removes a neighbour.
  if (keyframes[0].frame < start && kept[0]?.frame !== start) {
    kept.unshift({ frame: start, value: keyframeValue(track, start) });
  }
  if (keyframes.at(-1)!.frame >= end && kept.at(-1)?.frame !== end - 1) {
    kept.push({ frame: end - 1, value: keyframeValue(track, end - 1) });
  }
  return { base, keyframes: kept.map((point) => ({ ...point, frame: point.frame - start })) };
}

export function splitClip(clips: Clip[], index: number, offset: number, id: string) {
  const clip = clips[index];
  if (offset <= 0 || offset >= clip.frames) return;
  const first: Clip = {
    ...clip,
    frames: offset,
    scale: sliceScale(clip.scale, 0, offset),
    captions: trimCaptions(clip, offset),
    markers: clip.markers.filter((marker) => marker.position < offset),
    hold: clip.hold === 'all' ? clip.hold : Math.min(clip.hold, offset),
  };
  const second: Clip = {
    ...clip,
    id,
    frames: clip.frames - offset,
    scale: sliceScale(clip.scale, offset, clip.frames),
    audioOffset: clip.audioOffset + offset,
    captions: clip.captions
      .filter((cue) => cue.end > offset)
      .map((cue) => ({
        ...cue,
        id: cue.start < offset ? id + '-caption' : cue.id,
        start: Math.max(0, cue.start - offset),
        end: cue.end - offset,
      })),
    markers: clip.markers
      .filter((marker) => marker.position >= offset)
      .map((marker) => ({ ...marker, position: marker.position - offset })),
    hold: clip.hold === 'all' ? clip.hold : Math.max(0, clip.hold - offset),
  };
  const next = [...clips];
  next.splice(index, 1, first, second);
  return { clips: next, selected: second.id };
}

export function insertClips(
  clips: Clip[],
  index: number,
  offset: number,
  additions: Clip[],
  nextId: () => string,
) {
  const split = offset > 0 && splitClip(clips, index, offset, nextId());
  const next = split ? split.clips : [...clips];
  next.splice(split ? index + 1 : index, 0, ...additions);
  return next;
}

function holdOptions(hold: Clip['hold']) {
  const options = [
    { value: '0', label: 'Off' },
    { value: String(2 * frameRate), label: '2 seconds' },
    { value: String(4 * frameRate), label: '4 seconds' },
    { value: 'all', label: 'Entire clip' },
  ];
  if (hold !== 'all' && !options.some((option) => option.value === String(hold))) {
    const seconds = Math.floor(hold / frameRate);
    const frames = hold % frameRate;
    const label = [seconds && seconds + 's', frames && frames + 'f'].filter(Boolean).join(' ');
    options.push({ value: String(hold), label });
  }
  return options;
}

export function tracks(
  { items, remaining, captions }: Sequence,
  trim: Trim,
  reorder: TimelineTrack['reorder'],
): TimelineTrack[] {
  const frames = items.map(({ id, source, start, end, frames }, index) => ({
    id,
    label: source.name,
    start,
    end,
    preview: <span className="cut-thumbnail">{source.thumbnail}</span>,
    trim: {
      label: source.name + ' duration · Clip ' + (index + 1),
      maxDuration: frames + remaining,
      onDurationChange: (value: number) => trim(id, value),
    },
  }));
  const titles = items.flatMap((clip) => {
    const { id, title, start } = clip;
    const length = titleFrames(clip);
    return title.trim() && length
      ? [{ id: id + '-title', label: title, start, end: start + length }]
      : [];
  });
  return [
    {
      id: 'captions',
      label: 'C1',
      kind: 'captions',
      clips: captions.map((cue) => ({ ...cue, label: cue.text.trim() || 'Empty caption' })),
    },
    { id: 'titles', label: 'V2', kind: 'video', clips: titles },
    { id: 'art', label: 'V1', kind: 'video', clips: frames, reorder },
  ];
}

export function Monitor({ clip, elapsed }: { clip: Clip; elapsed: number }) {
  const caption = clip.captions.find((cue) => cue.start <= elapsed && elapsed < cue.end);
  return (
    <div className="cut-monitor" role="group" aria-label={'Preview of ' + clip.source.name}>
      <div
        className="cut-art"
        style={{
          transformOrigin: clip.focus.x + '% ' + clip.focus.y + '%',
          scale: keyframeValue(clip.scale, elapsed) + '%',
          filter: clip.monochrome ? 'grayscale(1)' : undefined,
        }}
      >
        {clip.source.thumbnail}
      </div>
      {caption?.text.trim() && <span dir="auto">{caption.text}</span>}
      {clip.title.trim() && elapsed < titleFrames(clip) && <strong>{clip.title}</strong>}
    </div>
  );
}

type PropertiesProps = {
  clips: Clip[];
  current: Clip;
  index: number;
  count: number;
  remaining: number;
  trim: Trim;
  pause: () => void;
  earlier?: () => void;
  later?: () => void;
  edit: (label: string, patch: Partial<Clip>) => void;
};

export function ClipProperties({
  clips,
  current,
  index,
  count,
  earlier,
  later,
  edit,
  remaining,
  trim,
  pause,
}: PropertiesProps) {
  const summary = clips.length ? clips.length + ' selected' : 'At playhead';
  const disabled = !clips.length;
  const values = disabled ? [current] : clips;
  const animated = values.some((clip) => clip.scale.keyframes.length);
  const scales = values.map((clip) => String(clip.scale.base));
  return (
    <PropertyInspector
      summary={
        clips.length === 1
          ? 'Clip ' + (index + 1) + ' of ' + count + ' · ' + current.source.name
          : summary + ' · ' + current.source.name
      }
    >
      <FormGroup legend={clips.length > 1 ? current.source.name + ' duration' : 'Clip duration'}>
        <TimecodeField
          key={current.id}
          label="Clip duration"
          labels={{ previous: 'Shorten by one frame', next: 'Extend by one frame' }}
          frame={current.frames}
          frameRate={frameRate}
          minFrame={1}
          maxFrame={current.frames + remaining}
          onFocus={pause}
          onFrameChange={(frames) => trim(current.id, frames)}
        />
      </FormGroup>
      <FormGroup legend={clips.length > 1 ? 'Move ' + clips.length + ' clips' : 'Move clip'}>
        <Stack direction="row" gap="small">
          <Button style={{ flex: 1 }} aria-disabled={!earlier} onClick={earlier}>
            Earlier
          </Button>
          <Button style={{ flex: 1 }} aria-disabled={!later} onClick={later}>
            Later
          </Button>
        </Stack>
      </FormGroup>

      <FormGroup legend="Artwork">
        <InspectorField
          label="Scale"
          type="select"
          disabled={disabled || animated}
          values={animated ? ['animated'] : scales}
          options={
            animated
              ? [{ value: 'animated', label: 'Keyframed' }]
              : [...new Set(['100', '110', '125', '150', ...scales])]
                  .sort((a, b) => Number(a) - Number(b))
                  .map((value) => ({ value, label: value + '%' }))
          }
          onValueChange={(value) =>
            edit('Scale', { scale: { base: Number(value), keyframes: [] } })
          }
        />
        <InspectorField
          label="Mono"
          type="checkbox"
          disabled={disabled}
          values={values.map((clip) => clip.monochrome)}
          onValueChange={(monochrome) => edit('Monochrome', { monochrome })}
        />
      </FormGroup>
      <FormGroup legend="Title overlay">
        <InspectorField
          label="Text"
          disabled={disabled}
          values={values.map((clip) => clip.title)}
          onValueChange={(title) => edit('Edit title', { title })}
        />
        <InspectorField
          label="Show for"
          type="select"
          disabled={disabled}
          values={values.map((clip) => String(clip.hold))}
          options={holdOptions(current.hold)}
          onValueChange={(hold) =>
            edit('Title duration', { hold: hold === 'all' ? hold : Number(hold) })
          }
        />
      </FormGroup>
    </PropertyInspector>
  );
}
