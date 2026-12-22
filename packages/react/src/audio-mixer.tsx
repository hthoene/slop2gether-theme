'use client';

import { forwardRef, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Meter } from './meter.js';
import { Slider } from './slider.js';
import { useNumbers, useTexts } from './language.js';

export const audioMixerTexts = {
  group: 'Audio mixer',
  mute: 'Mute',
  solo: 'Solo',
  volume: 'Volume',
  peak: 'Peak',
  control: (action: string, track: string) => `${action} ${track}`,
};

export type AudioMixerTrack = {
  id: string;
  label: string;
  volume: number;
  muted?: boolean;
  solo?: boolean;
};

export type AudioMixerProps = Omit<ControlProps<'div'>, 'children' | 'onChange' | 'role'> & {
  tracks: readonly AudioMixerTrack[];
  onChange: (track: AudioMixerTrack) => void;
  renderTrackControls?: (track: AudioMixerTrack) => ReactNode;
  peaks: Readonly<Record<string, number | undefined>>;
  labels?: Partial<typeof audioMixerTexts>;
};

function volumePercent(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function audioMixerGains(tracks: readonly AudioMixerTrack[]) {
  const solo = tracks.some((track) => track.solo);
  return Object.fromEntries(
    tracks.map((track) => [
      track.id,
      track.muted || (solo && !track.solo) ? 0 : volumePercent(track.volume) / 100,
    ]),
  );
}

function decibels(value: number) {
  if (value === -Infinity) return '−∞ dBFS';
  if (value < -60) return '<−60 dBFS';
  return Math.round(value).toString().replace('-', '−') + ' dBFS';
}

function Channel({
  track,
  peak,
  renderTrackControls,
  labels,
  onChange,
}: Pick<AudioMixerProps, 'renderTrackControls' | 'onChange'> & {
  labels: typeof audioMixerTexts;
  track: AudioMixerTrack;
  peak: number;
}) {
  const { mute, solo, volume, peak: level } = labels;
  const { percent } = useNumbers();
  const name = (action: string) => labels.control(action, track.label);
  return (
    <div role="group" aria-label={track.label}>
      <strong>
        <bdi>{track.label}</bdi>
      </strong>
      <Button
        aria-label={name(mute)}
        aria-pressed={!!track.muted}
        onClick={() => onChange({ ...track, muted: !track.muted })}
      >
        {mute}
      </Button>
      <Button
        aria-label={name(solo)}
        aria-pressed={!!track.solo}
        onClick={() => onChange({ ...track, solo: !track.solo })}
      >
        {solo}
      </Button>
      <Slider
        label={volume}
        aria-label={name(volume)}
        value={volumePercent(track.volume)}
        formatValue={percent}
        onChange={(event) => onChange({ ...track, volume: event.currentTarget.valueAsNumber })}
      />
      <Meter
        label={level}
        aria-label={name(level)}
        min={-60}
        max={0}
        value={peak}
        formatValue={() => decibels(peak)}
        aria-valuetext={decibels(peak)}
      />
      {renderTrackControls && <div data-controls="">{renderTrackControls(track)}</div>}
    </div>
  );
}

export const AudioMixer = forwardRef<HTMLDivElement, AudioMixerProps>(function AudioMixer(
  { tracks, peaks, labels: customLabels, renderTrackControls, onChange, className, ...props },
  ref,
) {
  const labels = useTexts('AudioMixer', audioMixerTexts, customLabels);
  return (
    <div
      aria-label={labels.group}
      {...props}
      ref={ref}
      role="group"
      className={classes('s2g-audio-mixer', className)}
    >
      {tracks.map((track) => (
        <Channel
          key={track.id}
          track={track}
          renderTrackControls={renderTrackControls}
          peak={peaks[track.id] ?? -Infinity}
          labels={labels}
          onChange={onChange}
        />
      ))}
    </div>
  );
});
