'use client';

import { forwardRef } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { Slider } from './slider.js';
import { useNumbers, useTexts } from './language.js';

export const keyframeEditorTexts = {
  position: 'Clip position',
  previous: 'Previous keyframe',
  remove: 'Remove keyframe',
  add: 'Add keyframe',
  next: 'Next keyframe',
};

export type KeyframeTrack = {
  base: number;
  keyframes: readonly { frame: number; value: number }[];
};

export type KeyframeEditorProps = Omit<ControlProps<'div'>, 'children' | 'onChange' | 'role'> & {
  label: string;
  track: KeyframeTrack;
  frame: number;
  duration: number;
  min: number;
  max: number;
  step?: number;
  formatValue?: (value: number) => string;
  formatFrame?: (frame: number) => string;
  labels?: Partial<typeof keyframeEditorTexts>;
  onSeek: (frame: number) => void;
  onChange: (track: KeyframeTrack, action: 'add' | 'remove' | 'adjust') => void;
};

export function keyframeValue({ base, keyframes }: KeyframeTrack, frame: number) {
  const index = keyframes.findIndex((point) => point.frame >= frame);
  if (index < 0) return keyframes.at(-1)?.value ?? base;
  const right = keyframes[index];
  if (!index || right.frame === frame) return right.value;
  const left = keyframes[index - 1];
  const fraction = (frame - left.frame) / (right.frame - left.frame);
  return left.value + fraction * (right.value - left.value);
}

function Curve({
  frame,
  duration,
  min,
  max,
  track,
  labels,
  formatFrame,
  onSeek,
}: Pick<
  KeyframeEditorProps,
  'frame' | 'duration' | 'min' | 'max' | 'track' | 'formatFrame' | 'onSeek'
> & { labels: typeof keyframeEditorTexts }) {
  const last = duration - 1;
  const x = (time: number) => (100 * time) / Math.max(1, last);
  const y = (value: number) => (100 * (max - value)) / (max - min);
  const points = [
    [0, y(keyframeValue(track, 0))],
    ...track.keyframes.map((point) => [x(point.frame), y(point.value)]),
    [100, y(keyframeValue(track, last))],
  ];
  return (
    <div data-curve="" dir="ltr">
      <div aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline points={points.join(' ')} vectorEffect="non-scaling-stroke" />
        </svg>
        {track.keyframes.map((point) => (
          <i key={point.frame} style={{ left: x(point.frame) + '%', top: y(point.value) + '%' }} />
        ))}
      </div>
      <input
        type="range"
        min={0}
        max={Math.max(1, last)}
        disabled={!last}
        value={frame}
        aria-label={labels.position}
        aria-valuetext={formatFrame?.(frame)}
        onChange={(event) => onSeek(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}

export const KeyframeEditor = forwardRef<HTMLDivElement, KeyframeEditorProps>(
  function KeyframeEditor(props, ref) {
    const {
      label,
      track,
      frame,
      duration,
      min,
      max,
      step = 1,
      formatValue,
      formatFrame,
      labels: customLabels,
      onChange,
      onSeek,
      className,
      ...rest
    } = props;
    const labels = useTexts('KeyframeEditor', keyframeEditorTexts, customLabels);
    const { number } = useNumbers();
    const { base, keyframes } = track;
    const value = keyframeValue(track, frame);
    const index = keyframes.findIndex((point) => point.frame >= frame);
    const previous = keyframes[(index < 0 ? keyframes.length : index) - 1];
    const next = keyframes.find((point) => point.frame > frame);
    const active = keyframes[index]?.frame === frame;

    function update(action: 'add' | 'remove' | 'adjust', amount = value) {
      if (!keyframes.length && action === 'adjust') {
        onChange({ base: amount, keyframes }, action);
        return;
      }
      const points = keyframes.filter((point) => point.frame !== frame);
      if (action !== 'remove') {
        points.push({ frame, value: amount });
        points.sort((a, b) => a.frame - b.frame);
      }
      onChange({ base, keyframes: points }, action);
    }

    return (
      <div
        aria-label={label}
        {...rest}
        ref={ref}
        role="group"
        className={classes('s2g-keyframe-editor', className)}
      >
        <Curve {...{ frame, duration, min, max, track, labels, formatFrame, onSeek }} />
        <div data-controls="">
          <Slider
            label={label}
            min={min}
            max={max}
            step={step}
            value={value}
            formatValue={formatValue ?? ((amount) => number(Number(amount.toFixed(2))))}
            onChange={(event) => update('adjust', event.currentTarget.valueAsNumber)}
          />
          <div>
            <IconButton
              label={labels.previous}
              aria-disabled={!previous}
              onClick={() => previous && onSeek(previous.frame)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m15 5-7 7 7 7" />
              </svg>
            </IconButton>
            <Button onClick={() => update(active ? 'remove' : 'add')}>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill={active ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m12 3 9 9-9 9-9-9Z" />
              </svg>
              {active ? labels.remove : labels.add}
            </Button>
            <IconButton
              label={labels.next}
              aria-disabled={!next}
              onClick={() => next && onSeek(next.frame)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 5 7 7-7 7" />
              </svg>
            </IconButton>
          </div>
        </div>
      </div>
    );
  },
);
