import { useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { ContextMenu } from '@slop2gether/react/context-menu';
import type { Example } from './gallery';

const tracks = ['Tram bell', 'Market voices', 'Rain on canvas'];
const levels = [3, 0, -3, -6, -12].map((gain) => ({
  value: String(gain),
  label: gainLabel(gain),
}));

function gainLabel(gain: number) {
  return `${gain > 0 ? '+' : ''}${gain} dB`;
}

function Waveform({ track, gain }: { track: number; gain: number }) {
  const scale = 10 ** (gain / 20);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 48"
      preserveAspectRatio="none"
      width="100%"
      height="48"
      stroke="currentColor"
      strokeWidth="2"
    >
      {Array.from({ length: 160 }, (_, i) => {
        const envelope = [
          Math.exp(-0.055 * (i % 80)),
          Math.abs(Math.sin(i / 12) * Math.cos(i / 7)),
          0.6 + Math.sin(i / 29) * 0.2,
        ][track];
        const h = 1 + scale * envelope * (4 + 11 * Math.abs(Math.sin(i * 19.7 + track)));
        return <path key={i} d={`M${3 * i + 1} ${24 - h}v${2 * h}`} />;
      })}
    </svg>
  );
}

type Track = { gain: number; muted: boolean };

function TrackButton({
  i,
  gain,
  muted,
  active,
  select,
}: Track & {
  i: number;
  active: boolean;
  select: () => void;
}) {
  return (
    <Button
      aria-pressed={active}
      onClick={select}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        width: '100%',
        textAlign: 'start',
        borderColor: 'transparent',
        background: 'transparent',
        paddingInline: 0,
      }}
    >
      <span style={{ flex: '1 1 9rem', minWidth: 0 }}>
        {tracks[i]}
        <small style={{ display: 'block', color: 'var(--s2g-text-secondary)' }}>
          {muted && 'Muted · '}
          {gainLabel(gain)}
        </small>
      </span>
      <span
        style={{
          display: 'flex',
          flex: '4 1 12rem',
          minWidth: 0,
          opacity: muted ? 0.3 : 1,
        }}
      >
        <Waveform track={i} gain={gain} />
      </span>
    </Button>
  );
}

function commands(name: string, { muted, gain }: Track) {
  return [
    { value: 'mute', label: 'Mute track', checked: muted },
    {
      value: 'gain',
      label: 'Adjust gain',
      backLabel: name,
      children: [
        {
          value: 'levels',
          label: 'Track gain',
          selectedValue: String(gain),
          options: levels,
        },
      ],
    },
    {
      value: 'reset',
      label: 'Reset track',
      separatorBefore: true,
      disabled: !muted && gain === 0,
    },
  ];
}

function ContextMenuDemo() {
  const [selected, setSelected] = useState(0);
  const [mix, setMix] = useState([0, -3, 0].map((gain) => ({ gain, muted: false })));
  return (
    <div style={{ width: '100%', maxWidth: '46rem', marginInline: 'auto' }}>
      <strong>Under the awning · Field mix</strong>
      <p style={{ marginBlock: 'var(--s2g-space-1) var(--s2g-space-3)' }}>
        Right-click a track, press Shift+F10 on it or tap its three dots to change the mix.
      </p>
      {tracks.map((name, i) => {
        const { gain, muted } = mix[i];
        const active = selected === i;
        return (
          <ContextMenu
            key={name}
            label={`Mix options for ${name}`}
            onOpen={() => setSelected(i)}
            items={commands(name, mix[i])}
            onAction={(action) => {
              const next =
                action === 'mute'
                  ? { gain, muted: !muted }
                  : action === 'reset'
                    ? { gain: 0, muted: false }
                    : { gain: Number(action), muted };
              setMix(mix.map((item, index) => (index === i ? next : item)));
            }}
            style={{
              padding: 'var(--s2g-space-2)',
              borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
              background: active ? 'var(--s2g-accent-soft)' : undefined,
            }}
          >
            <TrackButton
              i={i}
              gain={gain}
              muted={muted}
              active={active}
              select={() => setSelected(i)}
            />
          </ContextMenu>
        );
      })}
    </div>
  );
}

export default {
  group: 'Actions',
  render: ContextMenuDemo,
  icon: 'M3 3l5 13 2-6 6-2z M13 12h8v9H9v-6 M13 15h5 M13 18h4',
  fullWidth: true,
} satisfies Example;
