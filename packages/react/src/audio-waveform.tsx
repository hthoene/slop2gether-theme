import { forwardRef } from 'react';
import type { ControlProps } from './control.js';

export type AudioWaveformProps = Omit<
  ControlProps<'input'>,
  | 'children'
  | 'type'
  | 'role'
  | 'min'
  | 'max'
  | 'value'
  | 'defaultValue'
  | 'readOnly'
  | 'aria-disabled'
  | 'aria-valuemin'
  | 'aria-valuemax'
  | 'aria-valuenow'
> & {
  label: string;
  duration: number;
  value: number;
  amplitudes?: readonly number[];
  formatTime?: (seconds: number) => string;
};

function clock(seconds: number) {
  const tenths = Math.round(seconds * 10);
  const whole = Math.floor(tenths / 10);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0') + '.' + (tenths % 10);
}

export const AudioWaveform = forwardRef<HTMLInputElement, AudioWaveformProps>(
  function AudioWaveform(
    { label, duration, value, amplitudes, formatTime = clock, step = 'any', ...props },
    ref,
  ) {
    const end = Number.isFinite(duration) && duration > 0 ? duration : 0;
    const position = Number.isFinite(value) ? Math.min(end, Math.max(0, value)) : 0;
    const elapsed = formatTime(position);
    const total = formatTime(end);
    return (
      <label className="s2g-audio-waveform" dir={props.dir}>
        <span data-peaks="" aria-hidden="true">
          {amplitudes?.map((peak, index) => (
            <i
              key={index}
              style={{
                blockSize: `${Number.isFinite(peak) ? Math.min(1, Math.abs(peak)) * 100 : 0}%`,
              }}
              data-played={index * end < position * amplitudes.length ? '' : undefined}
            />
          ))}
        </span>
        <input
          aria-valuetext={elapsed + ' / ' + total}
          {...props}
          ref={ref}
          type="range"
          min={0}
          max={end}
          step={step}
          disabled={!end || props.disabled}
          value={position}
        />
        <bdi aria-hidden="true">{elapsed}</bdi>
        <span>{label}</span>
        <bdi aria-hidden="true">{total}</bdi>
      </label>
    );
  },
);
