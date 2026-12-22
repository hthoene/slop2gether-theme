'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { Radio } from './radio.js';

export type LayoutPickerItem = {
  value: string;
  label: string;
  preview: ReactNode;
  disabled?: boolean;
};

export type LayoutPickerProps = Omit<ControlProps<'fieldset'>, 'children'> & {
  label: string;
  items: readonly LayoutPickerItem[];
  value: string;
  onValueChange: (value: string) => void;
};

export const LayoutPicker = forwardRef<HTMLFieldSetElement, LayoutPickerProps>(
  function LayoutPicker(
    { label, items, value, onValueChange, name, form, className, ...props },
    ref,
  ) {
    const id = useId();
    if (!items.length) return null;
    return (
      <fieldset
        {...props}
        ref={ref}
        form={form}
        className={classes('s2g-layout-picker', className)}
      >
        <legend>{label}</legend>
        <div>
          {items.map((item) => (
            <label key={item.value}>
              <Radio
                name={name ?? id}
                form={form}
                value={item.value}
                checked={value === item.value}
                disabled={item.disabled}
                aria-disabled={props['aria-disabled']}
                onChange={() => onValueChange(item.value)}
              />
              <span aria-hidden="true">{item.preview}</span>
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  },
);
