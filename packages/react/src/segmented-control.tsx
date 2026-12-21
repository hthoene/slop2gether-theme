import { forwardRef, useId, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type SegmentItem = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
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
  onValueChange?: (value: string) => void;
};

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    { label, items, name, form, value, defaultValue, onValueChange, className, ...props },
    ref,
  ) {
    const id = useId();
    const initial = defaultValue ?? items.find((item) => !item.disabled)?.value;

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-segmented-control', className)}
        role="radiogroup"
        aria-label={label}
      >
        {items.map((item) => (
          <label key={item.value}>
            <input
              type="radio"
              name={name ?? id}
              form={form}
              value={item.value}
              disabled={item.disabled}
              checked={value === undefined ? undefined : value === item.value}
              defaultChecked={value === undefined ? initial === item.value : undefined}
              onChange={() => onValueChange?.(item.value)}
            />
            {item.label}
          </label>
        ))}
      </div>
    );
  },
);
