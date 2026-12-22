import { useState, type FocusEvent, type MouseEvent } from 'react';

type Handlers<T extends HTMLElement> = {
  onFocus?: (event: FocusEvent<T>) => void;
  onBlur?: (event: FocusEvent<T>) => void;
  onClickCapture?: (event: MouseEvent<T>) => void;
  disabled?: boolean;
  'aria-disabled'?: boolean | 'true' | 'false';
};

function preventActivation(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/**
 * Browsers drop the focus of a control that becomes disabled, which sends keyboard and screen
 * reader users back to the top of the page. Keep it focusable until the focus moves on.
 */
export function useHeldFocus<T extends HTMLElement>(props: Handlers<T>) {
  const [focused, setFocused] = useState(false);
  const held = focused && !!props.disabled;
  const locked = held || props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  return {
    disabled: held ? undefined : props.disabled,
    'aria-disabled': held || props['aria-disabled'],
    onClickCapture: locked ? preventActivation : props.onClickCapture,
    onFocus(event: FocusEvent<T>) {
      setFocused(true);
      props.onFocus?.(event);
    },
    onBlur(event: FocusEvent<T>) {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      props.onBlur?.(event);
    },
  };
}
