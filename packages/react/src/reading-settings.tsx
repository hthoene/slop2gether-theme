import { forwardRef, type CSSProperties } from 'react';
import { classes, type ControlProps } from './control.js';
import { Slider } from './slider.js';

export type ReadingPreferences = {
  fontSize: number;
  lineHeight: number;
  textWidth: number;
};

type Property = keyof ReadingPreferences;

export type ReadingSettingsProps = Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
  value: ReadingPreferences;
  onChange: (value: ReadingPreferences, property: Property) => void;
  labels?: Partial<Record<Property, string>>;
  ranges?: Partial<Record<Property, { min: number; max: number; step: number }>>;
  disabled?: boolean;
};

const controls = {
  fontSize: { label: 'Text size', min: 100, max: 200, step: 5 },
  lineHeight: { label: 'Line spacing', min: 1.3, max: 2.3, step: 0.1 },
  textWidth: { label: 'Text width', min: 70, max: 100, step: 5 },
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
    return (
      <div
        role="group"
        aria-label="Reading settings"
        {...props}
        ref={ref}
        className={classes('s2g-reading-settings', className)}
      >
        {(Object.keys(controls) as Property[]).map((property) => {
          const { min, max, step } = ranges?.[property] ?? controls[property];
          return (
            <Slider
              key={property}
              label={labels?.[property] ?? controls[property].label}
              value={value[property]}
              min={min}
              max={max}
              step={step}
              disabled={disabled}
              formatValue={(number) => `${number}${property === 'lineHeight' ? '×' : '%'}`}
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
