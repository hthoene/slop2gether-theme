import {
  Button,
  FormGroup,
  Stack,
  TimecodeField,
  InspectorField,
  PropertyInspector,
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
  frames: 6 * frameRate,
  monochrome: false,
  scale: '100',
  hold: '4',
}));

export type Clip = (typeof sources)[number];

export function sequence(clips: Clip[]) {
  let duration = 0;
  const items = clips.map((clip) => {
    const start = duration;
    duration += clip.frames;
    return { ...clip, start, end: duration };
  });
  return { items, duration, remaining: maxTimecode - duration };
}

type Sequence = ReturnType<typeof sequence>;
type Trim = (id: string, frames: number) => void;

export function titleFrames(clip: Clip) {
  return clip.hold === 'all' ? clip.frames : Math.min(clip.frames, Number(clip.hold) * frameRate);
}

export function tracks({ items, remaining }: Sequence, trim: Trim): TimelineTrack[] {
  const frames = items.map(({ id, name, thumbnail, start, end, frames }) => ({
    id,
    label: name,
    start,
    end,
    preview: <span className="cut-thumbnail">{thumbnail}</span>,
    trim: {
      label: name + ' duration',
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
    { id: 'titles', label: 'V2', kind: 'video', clips: titles },
    { id: 'art', label: 'V1', kind: 'video', clips: frames },
  ];
}

export function Monitor({ clip, elapsed }: { clip: Clip; elapsed: number }) {
  return (
    <div className="cut-monitor" role="group" aria-label={'Preview of ' + clip.name}>
      <div
        style={{
          scale: clip.scale + '%',
          filter: clip.monochrome ? 'grayscale(1)' : undefined,
        }}
      >
        {clip.thumbnail}
      </div>
      {clip.title.trim() && elapsed < titleFrames(clip) && <strong>{clip.title}</strong>}
    </div>
  );
}

type PropertiesProps = {
  clips: Clip[];
  current: Clip;
  index: number;
  remaining: number;
  trim: Trim;
  pause: () => void;
  move: (offset: number) => void;
  edit: (patch: Partial<Clip>) => void;
};

export function ClipProperties({
  clips,
  current,
  index,
  move,
  edit,
  remaining,
  trim,
  pause,
}: PropertiesProps) {
  const summary = clips.length ? clips.length + ' selected' : 'At playhead';
  const disabled = !clips.length;
  const values = disabled ? [current] : clips;
  return (
    <PropertyInspector
      summary={
        clips.length === 1
          ? 'Clip ' + (index + 1) + ' of ' + sources.length + ' · ' + current.name
          : summary + ' · ' + current.name
      }
    >
      <FormGroup legend={clips.length > 1 ? current.name + ' duration' : 'Clip duration'}>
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
      <FormGroup legend={clips.length > 1 ? 'Move ' + current.name : 'Move clip'}>
        <Stack direction="row" gap="small">
          <Button style={{ flex: 1 }} aria-disabled={!index} onClick={() => move(-1)}>
            Earlier
          </Button>
          <Button
            style={{ flex: 1 }}
            aria-disabled={index === sources.length - 1}
            onClick={() => move(1)}
          >
            Later
          </Button>
        </Stack>
      </FormGroup>

      <FormGroup legend="Artwork">
        <InspectorField
          label="Scale"
          type="select"
          disabled={disabled}
          values={values.map((clip) => clip.scale)}
          options={['100', '110', '125', '150'].map((value) => ({ value, label: value + '%' }))}
          onValueChange={(scale) => edit({ scale })}
        />
        <InspectorField
          label="Mono"
          type="checkbox"
          disabled={disabled}
          values={values.map((clip) => clip.monochrome)}
          onValueChange={(monochrome) => edit({ monochrome })}
        />
      </FormGroup>
      <FormGroup legend="Title overlay">
        <InspectorField
          label="Text"
          disabled={disabled}
          values={values.map((clip) => clip.title)}
          onValueChange={(title) => edit({ title })}
        />
        <InspectorField
          label="Show for"
          type="select"
          disabled={disabled}
          values={values.map((clip) => clip.hold)}
          options={[
            { value: '0', label: 'Off' },
            { value: '2', label: '2 seconds' },
            { value: '4', label: '4 seconds' },
            { value: 'all', label: 'Entire clip' },
          ]}
          onValueChange={(hold) => edit({ hold })}
        />
      </FormGroup>
    </PropertyInspector>
  );
}
