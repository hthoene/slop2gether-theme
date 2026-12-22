import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { Slider } from './slider.js';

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
  labels?: Partial<Record<FontProperty, string>>;
  ranges?: Partial<Record<FontProperty, Range>>;
};

const defaults = {
  fontSize: { label: 'Font size', min: 8, max: 96, step: 1 },
  fontWeight: { label: 'Weight', min: 200, max: 900, step: 100 },
  letterSpacing: { label: 'Letter spacing', min: -2, max: 8, step: 0.5 },
};

function pixels(value: number) {
  return `${value} px`;
}

export const FontControls = forwardRef<HTMLDivElement, FontControlsProps>(function FontControls(
  { value, onChange, disabled, labels, ranges, className, ...props },
  ref,
) {
  return (
    <div
      role="group"
      aria-label="Typography"
      {...props}
      ref={ref}
      className={classes('s2g-font-controls', className)}
    >
      {(Object.keys(defaults) as FontProperty[]).map((property) => {
        const { min, max, step } = ranges?.[property] ?? defaults[property];
        return (
          <Slider
            key={property}
            label={labels?.[property] ?? defaults[property].label}
            min={min}
            max={max}
            step={step}
            value={value[property]}
            disabled={disabled}
            formatValue={property === 'fontWeight' ? undefined : pixels}
            onChange={(event) =>
              onChange({ ...value, [property]: event.currentTarget.valueAsNumber }, property)
            }
          />
        );
      })}
    </div>
  );
});
