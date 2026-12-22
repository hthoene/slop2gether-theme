'use client';

import { forwardRef } from 'react';
import { classes, lockedChoiceProps, type ControlProps } from './control.js';

export type SwitchProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'role' | 'aria-checked'
>;

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, ...props },
  ref,
) {
  return (
    <input
      {...props}
      {...lockedChoiceProps(props, 'checkbox')}
      ref={ref}
      type="checkbox"
      role="switch"
      className={classes('s2g-switch', className)}
    />
  );
});
