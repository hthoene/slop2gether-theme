'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { classes, lockedChoiceProps, type ControlProps } from './control.js';

export type SegmentItem = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  disabledReason?: string;
};

export type SegmentedControlProps = Omit<
  ControlProps<'div'>,
  'children' | 'defaultValue' | 'role'
> & {
  label: string;
  items: readonly SegmentItem[];
  name?: string;
  form?: string;
  value?: string;
  defaultValue?: string;
  readOnly?: boolean;
  onValueChange?: (value: string) => void;
};

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    { label, items, name, form, value, defaultValue, readOnly, onValueChange, className, ...props },
    ref,
  ) {
    const id = useId();
    const locked = lockedChoiceProps(
      { readOnly, 'aria-disabled': props['aria-disabled'] },
      'radio',
    );
    const initial = defaultValue ?? items.find((item) => !item.disabled)?.value;

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-segmented-control', className)}
        role="radiogroup"
        aria-label={label}
        aria-readonly={readOnly || props['aria-readonly']}
      >
        {items.map((item) => {
          const reason = item.disabled ? item.disabledReason?.trim() : undefined;
          return (
            <label key={item.value}>
              <input
                type="radio"
                name={name ?? id}
                form={form}
                value={item.value}
                disabled={item.disabled}
                aria-description={reason || undefined}
                checked={value === undefined ? undefined : value === item.value}
                defaultChecked={value === undefined ? initial === item.value : undefined}
                readOnly={readOnly}
                onChange={() => onValueChange?.(item.value)}
                {...locked}
              />
              {item.label}
              {reason && (
                <small className="s2g-segment-reason" aria-hidden="true">
                  {reason}
                </small>
              )}
            </label>
          );
        })}
      </div>
    );
  },
);
