'use client';

import { forwardRef, useId, useState } from 'react';
import { classes, type ControlProps } from './control.js';
import { NumberField } from './number-field.js';
import type { SelectionBox, SelectionSizeProps } from './selection-frame.js';
import { useTexts } from './language.js';

export const transformControlsTexts = {
  x: 'X (px)',
  y: 'Y (px)',
  width: 'Width (px)',
  height: 'Height (px)',
  angle: 'Angle (°)',
  decrease: 'Decrease',
  increase: 'Increase',
  group: 'Transform selection',
  hint: 'Center from top left · Linked dimensions',
  adjust: (action: string, field: string) => `${action} ${field}`,
};

const allFields = ['x', 'y', 'width', 'height', 'angle'] as const;
type Field = (typeof allFields)[number];

function limits(field: Field, box: SelectionBox, min: number, max: number) {
  if (field === 'angle') return {};
  if (field === 'x' || field === 'y') {
    // Keep subpixel offsets representable when computing the transformed frame.
    const limit = Math.floor(Number.MAX_SAFE_INTEGER / 100);
    return { min: -limit, max: limit };
  }
  const ratio = box[field] / box.width;
  return {
    min: Math.max(0.01, Number((min * ratio).toFixed(2))),
    max: Number.isFinite(max) ? Number((max * ratio).toFixed(2)) : undefined,
  };
}

export type TransformControlsProps = Omit<SelectionSizeProps, 'labels'> &
  Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
    labels?: Partial<typeof transformControlsTexts>;
  };

function transform(
  box: SelectionBox,
  field: Field,
  value: number,
  min: number,
  max: number,
): SelectionBox | undefined {
  switch (field) {
    case 'x':
      return { ...box, x: value - box.width / 2 };
    case 'y':
      return { ...box, y: value - box.height / 2 };
    case 'angle':
      if (Math.abs((value - (box.angle ?? 0)) % 360) < 1e-8) return;
      return { ...box, angle: value % 360 };
    default: {
      const requested = field === 'width' ? value : (value / box.height) * box.width;
      const width = Math.max(min, Math.min(max, requested));
      const height = box.height * (width / box.width);
      return {
        ...box,
        x: box.x + (box.width - width) / 2,
        y: box.y + (box.height - height) / 2,
        width,
        height,
      };
    }
  }
}

type FieldProps = Omit<TransformControlsProps, 'labels'> & {
  field: Field;
  value: number;
  labels: typeof transformControlsTexts;
};

function TransformField(props: FieldProps) {
  const {
    field,
    value,
    bounds,
    minWidth = 1,
    maxWidth = Infinity,
    onChange,
    disabled,
    labels,
  } = props;
  const id = useId();
  const [draft, setDraft] = useState<string>();
  const label = labels[field];
  function commit(input: HTMLInputElement) {
    setDraft(undefined);
    if (disabled || !input.validity.valid || input.valueAsNumber === value) return;
    const next = transform(bounds, field, input.valueAsNumber, minWidth, maxWidth);
    if (next) onChange(next);
  }
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <NumberField
        id={id}
        required
        disabled={disabled}
        step={0.01}
        {...limits(field, bounds, minWidth, maxWidth)}
        decreaseLabel={labels.adjust(labels.decrease, label)}
        increaseLabel={labels.adjust(labels.increase, label)}
        value={draft ?? value}
        onChange={({ currentTarget }) => {
          if (currentTarget.matches(':focus')) {
            setDraft(currentTarget.value);
          } else {
            commit(currentTarget);
          }
        }}
        onBlur={({ currentTarget }) => {
          if (draft !== undefined) commit(currentTarget);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setDraft(undefined);
          if (event.key === 'Enter') {
            event.preventDefault();
            if (event.currentTarget.reportValidity()) commit(event.currentTarget);
          }
        }}
      />
    </div>
  );
}

export const TransformControls = forwardRef<HTMLDivElement, TransformControlsProps>(
  function TransformControls(
    { bounds, minWidth, maxWidth, onChange, disabled, labels: customLabels, className, ...props },
    ref,
  ) {
    const labels = useTexts('TransformControls', transformControlsTexts, customLabels);
    const id = useId();
    const values = {
      ...bounds,
      x: bounds.x + bounds.width / 2,
      y: bounds.y + bounds.height / 2,
      angle: bounds.angle ?? 0,
    };
    return (
      <div
        role="group"
        aria-label={labels.group}
        aria-describedby={id}
        {...props}
        ref={ref}
        className={classes('s2g-transform-controls', className)}
      >
        <span id={id}>{labels.hint}</span>
        {allFields.map((field) => (
          <TransformField
            key={field}
            field={field}
            value={Number(values[field].toFixed(2))}
            bounds={bounds}
            minWidth={minWidth}
            maxWidth={maxWidth}
            onChange={onChange}
            disabled={disabled}
            labels={labels}
          />
        ))}
      </div>
    );
  },
);
