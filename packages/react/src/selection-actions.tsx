'use client';

import { forwardRef, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useHeldFocus } from './held-focus.js';
import { useTexts } from './language.js';

export const selectionActionsTexts = {
  countLabel: (count: number) => `${count} selected`,
  clearLabel: 'Clear selection',
};

export type SelectionActionsProps = ControlProps<'fieldset'> & {
  'aria-label': string;
  count: number;
  countLabel?: (count: number) => string;
  children: ReactNode;
  clearLabel?: string;
  onClear: () => void;
};

export const SelectionActions = forwardRef<HTMLFieldSetElement, SelectionActionsProps>(
  function SelectionActions(
    { count, countLabel, children, clearLabel, onClear, disabled, className, ...props },
    ref,
  ) {
    const texts = useTexts('SelectionActions', selectionActionsTexts, { countLabel, clearLabel });
    const held = useHeldFocus({ ...props, disabled: disabled || count === 0 });
    return (
      <fieldset
        {...props}
        {...held}
        ref={ref}
        className={classes('s2g-selection-actions', className)}
      >
        <span dir="auto" aria-live="polite" aria-atomic="true">
          {texts.countLabel(count)}
        </span>
        <div>
          {children}
          <Button onClick={onClear}>{texts.clearLabel}</Button>
        </div>
      </fieldset>
    );
  },
);
