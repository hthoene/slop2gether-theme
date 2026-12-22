import {
  Button,
  FormGroup,
  Stack,
  InspectorField,
  PropertyInspector,
  type TimelineTrack,
} from '@slop2gether/react';
import { Idris, Ruth } from './canal-portraits';
import { Kingfisher } from './kingfisher';
import { NorthPoint } from './north-point';

export const frameRate = 24;
export const clipFrames = 6 * frameRate;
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
  monochrome: false,
  scale: '100',
  hold: '4',
}));

export type Clip = (typeof sources)[number];
export const duration = clipFrames * sources.length;

export function tracks(clips: Clip[]): TimelineTrack[] {
  const frames = clips.map(({ id, name, thumbnail }, index) => ({
    id,
    label: name,
    start: index * clipFrames,
    end: (index + 1) * clipFrames,
    preview: <span className="cut-thumbnail">{thumbnail}</span>,
  }));
  const titles = clips.flatMap(({ id, title, hold }, index) => {
    const start = index * clipFrames;
    return title.trim() && Number(hold)
      ? [{ id: id + '-title', label: title, start, end: start + Number(hold) * frameRate }]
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
      {clip.title.trim() && elapsed < Number(clip.hold) * frameRate && (
        <strong>{clip.title}</strong>
      )}
    </div>
  );
}

type PropertiesProps = {
  clips: Clip[];
  current: Clip;
  index: number;
  move: (offset: number) => void;
  edit: (patch: Partial<Clip>) => void;
};

export function ClipProperties({ clips, current, index, move, edit }: PropertiesProps) {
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
            { value: '6', label: 'Entire clip' },
          ]}
          onValueChange={(hold) => edit({ hold })}
        />
      </FormGroup>
    </PropertyInspector>
  );
}
