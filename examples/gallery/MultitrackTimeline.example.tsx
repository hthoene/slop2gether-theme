import { useState } from 'react';
import { MultitrackTimeline, Stack, type TimelineTrack } from '@slop2gether/react';
import type { Example } from './gallery';

function waveform(beats: number, decay: number) {
  const bars = Array.from({ length: 240 }, (_, index) => {
    const peak = Math.pow(1 - ((index * beats) % 240) / 240, decay);
    const height = 1 + peak * (6 + 4 * Math.sin(index * 31.7) * Math.cos(index));
    return 'M' + index + ' ' + (10 - height) + 'v' + 2 * height;
  });
  return (
    <svg viewBox="0 0 240 20" width="100%" height="100%" preserveAspectRatio="none">
      <path d={bars.join('')} stroke="currentColor" strokeWidth="0.75" />
    </svg>
  );
}

const tracks: TimelineTrack[] = [
  {
    id: 'wide',
    label: 'V1',
    kind: 'video',
    clips: [
      { id: 'fog', label: 'Fog', start: 0, end: 8 },
      { id: 'wake', label: 'Wake', start: 8, end: 16 },
      { id: 'pier', label: 'Pier', start: 16, end: 24 },
    ],
  },
  {
    id: 'deck',
    label: 'A1',
    kind: 'audio',
    clips: [
      { id: 'engine', label: 'Engine', start: 0, end: 18, preview: waveform(18, 0.65) },
      { id: 'wash', label: 'Wash', start: 18, end: 24, preview: waveform(3, 1) },
    ],
  },
  {
    id: 'signal',
    label: 'A2',
    kind: 'audio',
    clips: [
      { id: 'horn', label: 'Horn', start: 2, end: 9, preview: waveform(2, 2) },
      { id: 'bell', label: 'Bell', start: 14, end: 23, preview: waveform(4, 4) },
    ],
  },
];

function FerryEdit() {
  const [wide, ...sound] = tracks;
  const [order, setOrder] = useState(wide.clips.map((clip) => clip.id));
  const [selectedIds, onSelectionChange] = useState(['wake']);
  const shots: TimelineTrack = {
    ...wide,
    clips: order.map((id, i) => ({
      ...wide.clips.find((clip) => clip.id === id)!,
      start: i * 8,
      end: (i + 1) * 8,
    })),
    reorder: { selectedIds, onSelectionChange, onMove: setOrder },
  };
  const [lamp, setLamp] = useState(6);
  const [rope, setRope] = useState(6);
  const details: TimelineTrack = {
    id: 'details',
    label: 'V2',
    kind: 'video',
    clips: [
      {
        id: 'lamp',
        label: 'Lamp',
        start: 4,
        end: 4 + lamp,
        trim: { label: 'Lamp duration', maxDuration: 12, onDurationChange: setLamp },
      },
      {
        id: 'rope',
        label: 'Rope',
        start: 16,
        end: 16 + rope,
        trim: { label: 'Rope duration', maxDuration: 8, onDurationChange: setRope },
      },
    ],
  };
  const [position, setPosition] = useState(11);
  const [selection, setSelection] = useState({ start: 6, end: 16 });
  return (
    <Stack gap="small">
      <strong>Night ferry · Sound edit</strong>
      <MultitrackTimeline
        zoomable
        label="Night ferry"
        tracks={[details, shots, ...sound]}
        markers={[
          { id: 'horn', label: 'Fog signal', position: 2 },
          { id: 'lamp', label: 'Lamp flicker', position: 13 },
          { id: 'bell', label: 'First chime', position: 14 },
          { id: 'wash', label: 'Water at the pier', position: 18 },
        ]}
        duration={24}
        position={position}
        selection={selection}
        onPositionChange={setPosition}
        onSelectionChange={setSelection}
      />
      <span>
        Drag Wake to a cut or use Move clip. Choose V1 · Select to move several shots together. Jump
        to Lamp flicker and zoom in to compare it with First chime. Use the scroll bar to move along
        the tracks or Fit to see the whole crossing. Drag the right edge of Lamp or Rope, or focus
        it and use the arrow keys. Scrub across the tracks and press I or O on the playhead to mark
        the range.
      </span>
    </Stack>
  );
}

export default {
  group: 'Data',
  render: FerryEdit,
  fullWidth: true,
  icon: 'M3 5h8v5H3zM14 5h7v5h-7zM3 14h18v5H3zM9 2v20',
} satisfies Example;
