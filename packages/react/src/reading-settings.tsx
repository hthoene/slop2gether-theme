'use client';

import { forwardRef, type CSSProperties } from 'react';
import { classes, type ControlProps } from './control.js';
import { Slider } from './slider.js';
import { useNumbers, useTexts } from './language.js';

export const readingSettingsTexts = {
  group: 'Reading settings',
  fontSize: 'Text size',
  lineHeight: 'Line spacing',
  textWidth: 'Text width',
};

export type ReadingPreferences = {
  fontSize: number;
  lineHeight: number;
  textWidth: number;
};

type Property = keyof ReadingPreferences;

export type ReadingSettingsProps = Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
  value: ReadingPreferences;
  onChange: (value: ReadingPreferences, property: Property) => void;
  labels?: Partial<typeof readingSettingsTexts>;
  ranges?: Partial<Record<Property, { min: number; max: number; step: number }>>;
  disabled?: boolean;
};

const controls = {
  fontSize: { min: 100, max: 200, step: 5 },
  lineHeight: { min: 1.3, max: 2.3, step: 0.1 },
  textWidth: { min: 70, max: 100, step: 5 },
};

export function readingTextStyle({
  fontSize,
  lineHeight,
  textWidth,
}: ReadingPreferences): CSSProperties {
  return {
    fontSize: `${fontSize / 100}rem`,
    lineHeight,
    inlineSize: `${textWidth}%`,
    marginInline: 'auto',
    overflowWrap: 'anywhere',
  };
}

export const ReadingSettings = forwardRef<HTMLDivElement, ReadingSettingsProps>(
  function ReadingSettings(
    { value, onChange, labels, ranges, disabled, className, ...props },
    ref,
  ) {
    const texts = useTexts('ReadingSettings', readingSettingsTexts, labels);
    const { number, percent } = useNumbers();

    return (
      <div
        role="group"
        aria-label={texts.group}
        {...props}
        ref={ref}
        className={classes('s2g-reading-settings', className)}
      >
        {(Object.keys(controls) as Property[]).map((property) => {
          const { min, max, step } = ranges?.[property] ?? controls[property];
          return (
            <Slider
              key={property}
              label={texts[property]}
              value={value[property]}
              min={min}
              max={max}
              step={step}
              disabled={disabled}
              formatValue={(value) =>
                property === 'lineHeight' ? `${number(value)}×` : percent(value)
              }
              onChange={(event) =>
                onChange({ ...value, [property]: event.currentTarget.valueAsNumber }, property)
              }
            />
          );
        })}
      </div>
    );
  },
);
