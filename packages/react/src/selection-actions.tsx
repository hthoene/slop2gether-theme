import { forwardRef, type MouseEvent, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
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

function preventActivation(event: MouseEvent<HTMLFieldSetElement>) {
  event.preventDefault();
  event.stopPropagation();
}

export const SelectionActions = forwardRef<HTMLFieldSetElement, SelectionActionsProps>(
  function SelectionActions(
    { count, countLabel, children, clearLabel, onClear, disabled, className, ...props },
    ref,
  ) {
    const texts = useTexts('SelectionActions', selectionActionsTexts, { countLabel, clearLabel });
    const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
    return (
      <fieldset
        {...props}
        ref={ref}
        className={classes('s2g-selection-actions', className)}
        disabled={disabled || count === 0}
        onClickCapture={locked ? preventActivation : props.onClickCapture}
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
