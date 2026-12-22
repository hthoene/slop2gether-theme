'use client';

import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ReactElement,
} from 'react';
import { connectTooltip } from '@slop2gether/theme/components/tooltip.mjs';
import { classes, type ControlProps } from './control.js';

export type TooltipProps = Omit<
  ControlProps<'span'>,
  'children' | 'popover' | 'role' | 'tabIndex'
> & {
  hint: string;
  children: ReactElement<{ 'aria-describedby'?: string }>;
};

export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(
  { hint, children, className, id, ...props },
  ref,
) {
  const generated = useId();
  const description = id ?? generated;
  const panel = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => panel.current!, []);
  useEffect(() => {
    const tooltip = panel.current;
    const trigger = tooltip?.previousElementSibling;
    if (tooltip && trigger instanceof HTMLElement) return connectTooltip(trigger, tooltip);
  }, [children.type, children.key]);

  return (
    <>
      {cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], description]
          .filter(Boolean)
          .join(' '),
      })}
      <span
        {...props}
        id={description}
        ref={panel}
        role="tooltip"
        popover="manual"
        className={classes('s2g-tooltip', className)}
      >
        <span>{hint}</span>
      </span>
    </>
  );
});
