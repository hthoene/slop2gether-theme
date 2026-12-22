'use client';

import { forwardRef } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const colorSwatchesTexts = {
  label: 'Colors',
};

export type ColorSwatchesProps = Omit<ControlProps<'div'>, 'children'> & {
  items: readonly { id: string; label: string; color: string; disabled?: boolean }[];
  value: string;
  onValueChange: (id: string) => void;
  disabled?: boolean;
};

export const ColorSwatches = forwardRef<HTMLDivElement, ColorSwatchesProps>(function ColorSwatches(
  { items, value, onValueChange, disabled, className, ...props },
  ref,
) {
  const texts = useTexts('ColorSwatches', colorSwatchesTexts);
  return (
    <div
      role="group"
      aria-label={texts.label}
      {...props}
      ref={ref}
      className={classes('s2g-color-swatches', className)}
    >
      {items.map(({ id, label, color, disabled: unavailable }) => (
        <Button
          key={id}
          disabled={disabled || unavailable}
          aria-pressed={id === value}
          onClick={() => onValueChange(id)}
        >
          <span aria-hidden="true" style={{ backgroundColor: color }}>
            {id === value && (
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 8l3 3 7-7" />
              </svg>
            )}
          </span>
          {label}
        </Button>
      ))}
    </div>
  );
});
