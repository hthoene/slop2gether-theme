'use client';

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type ReactNode } from 'react';
import { connectPopover } from '@slop2gether/theme/components/popover.mjs';
import { Button, type ButtonProps } from './button.js';
import { classes, type ControlProps } from './control.js';

export type PopoverProps = Omit<ControlProps<'div'>, 'popover' | 'role' | 'aria-labelledby'> & {
  label: ReactNode;
  triggerProps?: Omit<ButtonProps, 'children' | 'type' | 'popoverTarget' | 'popoverTargetAction'>;
};

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  { label, triggerProps, className, id, ...props },
  ref,
) {
  const generated = useId();
  const panelId = id ?? generated;
  const triggerId = triggerProps?.id ?? generated + '-trigger';
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panel.current!, []);
  useEffect(() => connectPopover(trigger.current!, panel.current!), []);

  return (
    <>
      <Button {...triggerProps} id={triggerId} ref={trigger} popoverTarget={panelId}>
        {label}
      </Button>
      <div
        {...props}
        id={panelId}
        ref={panel}
        className={classes('s2g-popover', className)}
        role="group"
        aria-labelledby={triggerId}
        popover="auto"
      />
    </>
  );
});
