'use client';

import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';
import { SegmentedControl } from './segmented-control.js';

export type ExportSizeProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  label: string;
  width: number;
  height: number;
  scales?: readonly number[];
  scale: number;
  onChange: (scale: number) => void;
};

export function exportPixels(width: number, height: number, scale: number) {
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export const ExportSize = forwardRef<HTMLDivElement, ExportSizeProps>(function ExportSize(
  { label, width, height, scales = [1, 2, 4], scale, onChange, className, ...props },
  ref,
) {
  const id = useId();
  const pixels = exportPixels(width, height, scale);
  return (
    <div {...props} className={classes('s2g-export-size', className)} ref={ref}>
      <div>
        <span>{label}</span>
        <output id={id} aria-label={label}>
          {pixels.width} × {pixels.height} px
        </output>
      </div>
      <SegmentedControl
        label={label}
        aria-describedby={id}
        aria-disabled={props['aria-disabled']}
        items={scales.map((n) => ({ value: String(n), label: n + '×' }))}
        value={String(scale)}
        onValueChange={(value) => onChange(Number(value))}
      />
    </div>
  );
});
