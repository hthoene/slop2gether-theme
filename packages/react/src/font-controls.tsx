'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { Slider } from './slider.js';
import { useNumbers, useTexts } from './language.js';

export type FontSettings = {
  fontSize: number;
  fontWeight: number;
  letterSpacing: number;
};

type FontProperty = keyof FontSettings;
type Range = { min: number; max: number; step: number };

export type FontControlsProps = Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
  value: FontSettings;
  onChange: (value: FontSettings, property: FontProperty) => void;
  disabled?: boolean;
  labels?: Partial<typeof fontControlsTexts>;
  ranges?: Partial<Record<FontProperty, Range>>;
};

export const fontControlsTexts = {
  group: 'Typography',
  fontSize: 'Font size',
  fontWeight: 'Weight',
  letterSpacing: 'Letter spacing',
};

const defaultRanges = {
  fontSize: { min: 8, max: 96, step: 1 },
  fontWeight: { min: 200, max: 900, step: 100 },
  letterSpacing: { min: -2, max: 8, step: 0.5 },
};

export const FontControls = forwardRef<HTMLDivElement, FontControlsProps>(function FontControls(
  { value, onChange, disabled, labels, ranges, className, ...props },
  ref,
) {
  const texts = useTexts('FontControls', fontControlsTexts, labels);
  const { number } = useNumbers();

  return (
    <div
      role="group"
      aria-label={texts.group}
      {...props}
      ref={ref}
      className={classes('s2g-font-controls', className)}
    >
      {(Object.keys(defaultRanges) as FontProperty[]).map((property) => {
        const { min, max, step } = ranges?.[property] ?? defaultRanges[property];
        return (
          <Slider
            key={property}
            label={texts[property]}
            min={min}
            max={max}
            step={step}
            value={value[property]}
            disabled={disabled}
            formatValue={property === 'fontWeight' ? undefined : (size) => `${number(size)} px`}
            onChange={(event) =>
              onChange({ ...value, [property]: event.currentTarget.valueAsNumber }, property)
            }
          />
        );
      })}
    </div>
  );
});
