'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { Slider } from './slider.js';
import { useTexts } from './language.js';

export const audioFadeTexts = {
  fadeIn: 'Fade in',
  fadeOut: 'Fade out',
  control: (fade: string, label: string) => `${fade} ${label}`,
};

export type AudioFadeValue = { fadeIn: number; fadeOut: number };

export type AudioFadeProps = Omit<ControlProps<'div'>, 'children' | 'onChange' | 'role'> & {
  label: string;
  duration: number;
  position?: number;
  value: AudioFadeValue;
  onChange: (value: AudioFadeValue) => void;
  formatValue: (time: number) => string;
  labels?: Partial<Record<keyof AudioFadeValue, string>>;
};

export function fitAudioFade(
  { fadeIn, fadeOut }: AudioFadeValue,
  duration: number,
): AudioFadeValue {
  const start = Math.max(0, Math.round(fadeIn));
  const end = Math.max(0, Math.round(fadeOut));
  const length = Math.max(0, Math.round(duration));
  if (start + end <= length) return { fadeIn: start, fadeOut: end };
  const split = Math.round((length * start) / (start + end));
  return { fadeIn: split, fadeOut: length - split };
}

function Curve({
  fadeIn,
  fadeOut,
  duration,
  position,
}: AudioFadeValue & Pick<AudioFadeProps, 'duration' | 'position'>) {
  const x = (time: number) => (100 * time) / duration;
  const points = [
    fadeIn ? '0,32' : '0,0',
    x(fadeIn) + ',0',
    x(duration - fadeOut) + ',0',
    fadeOut ? '100,32' : '100,0',
  ].join(' ');
  return (
    <svg aria-hidden="true" viewBox="0 -2 100 36" preserveAspectRatio="none">
      <polygon points={'0,32 ' + points + ' 100,32'} fill="currentColor" fillOpacity="0.14" />
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {position !== undefined && (
        <line
          x1={x(position)}
          x2={x(position)}
          y1="-2"
          y2="34"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}

export const AudioFade = forwardRef<HTMLDivElement, AudioFadeProps>(function AudioFade(
  { label, labels, value, duration, position, onChange, formatValue, className, ...props },
  ref,
) {
  const texts = useTexts('AudioFade', audioFadeTexts, labels);
  const length = Math.max(0, Math.round(duration));
  const times = fitAudioFade(value, length);
  function control(key: keyof AudioFadeValue, remaining: number) {
    const name = texts[key];
    return (
      <Slider
        label={name}
        aria-label={texts.control(name, label)}
        value={times[key]}
        max={remaining || 1}
        disabled={!remaining}
        formatValue={formatValue}
        onChange={(event) => onChange({ ...times, [key]: event.currentTarget.valueAsNumber })}
      />
    );
  }
  return (
    <div
      aria-label={label}
      {...props}
      ref={ref}
      role="group"
      className={classes('s2g-audio-fade', className)}
    >
      <div>
        {control('fadeIn', length - times.fadeOut)}
        {length > 0 && <Curve {...times} duration={length} position={position} />}
        {control('fadeOut', length - times.fadeIn)}
      </div>
    </div>
  );
});
