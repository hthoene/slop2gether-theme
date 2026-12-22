'use client';

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { classes, lockedChoiceProps, type ControlProps } from './control.js';

export type CheckboxProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'role' | 'aria-checked'
> & {
  indeterminate?: boolean;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { className, indeterminate = false, onChange, ...props },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);
  useImperativeHandle(ref, () => input.current!, []);

  const handleMixedChange: CheckboxProps['onChange'] = (event) => {
    // Native activation clears the mixed state even if the selection stays partial.
    event.currentTarget.indeterminate = true;
    onChange?.(event);
  };

  return (
    <input
      {...props}
      ref={input}
      type="checkbox"
      onChange={indeterminate ? handleMixedChange : onChange}
      {...lockedChoiceProps(props, 'checkbox', indeterminate)}
      className={classes('s2g-checkbox', className)}
    />
  );
});
