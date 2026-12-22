'use client';

import { forwardRef } from 'react';
import { ColorSwatches, type ColorSwatchesProps } from './color-swatches.js';
import { classes, type ControlProps } from './control.js';
import { Slider } from './slider.js';
import { useNumbers, useTexts } from './language.js';

export type ShapePaint = {
  fill: string | null;
  stroke: string | null;
  strokeWidth: number;
};

export type FillStrokeControlsProps = Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
  items: ColorSwatchesProps['items'];
  value: ShapePaint;
  onChange: (value: ShapePaint, property: keyof ShapePaint) => void;
  disabled?: boolean;
  labels?: Partial<typeof fillStrokeControlsTexts>;
  range?: { min: number; max: number; step: number };
  formatWidth?: (width: number) => string;
};

const channels = ['fill', 'stroke'] as const;
export const fillStrokeControlsTexts = {
  label: 'Fill and stroke',
  fill: 'Fill',
  stroke: 'Stroke',
  strokeWidth: 'Stroke width',
  none: 'None',
};

export const FillStrokeControls = forwardRef<HTMLDivElement, FillStrokeControlsProps>(
  function FillStrokeControls(
    {
      items,
      value,
      onChange,
      disabled,
      labels,
      range = { min: 1, max: 24, step: 1 },
      formatWidth,
      className,
      ...props
    },
    ref,
  ) {
    const names = useTexts('FillStrokeControls', fillStrokeControlsTexts, labels);
    const { number } = useNumbers();
    return (
      <div
        role="group"
        aria-label={names.label}
        {...props}
        ref={ref}
        className={classes('s2g-fill-stroke-controls', className)}
      >
        {channels.map((channel) => {
          const other = channel === 'fill' ? 'stroke' : 'fill';
          const none = {
            id: '',
            label: names.none,
            color: 'transparent',
            disabled: value[other] === null,
          };
          return (
            <div key={channel}>
              <strong>{names[channel]}</strong>
              <ColorSwatches
                aria-label={names[channel]}
                items={[none, ...items]}
                value={value[channel] ?? ''}
                disabled={disabled}
                onValueChange={(id) => {
                  const ink = id || null;
                  if (ink !== value[channel]) onChange({ ...value, [channel]: ink }, channel);
                }}
              />
            </div>
          );
        })}
        <Slider
          label={names.strokeWidth}
          {...range}
          value={value.strokeWidth}
          formatValue={formatWidth ?? ((width) => number(width) + ' px')}
          disabled={disabled || value.stroke === null}
          onChange={(event) =>
            onChange({ ...value, strokeWidth: event.currentTarget.valueAsNumber }, 'strokeWidth')
          }
        />
      </div>
    );
  },
);
