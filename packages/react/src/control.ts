import type { ComponentPropsWithoutRef, CSSProperties, FocusEvent, JSX, MouseEvent } from 'react';

type HtmlTag = keyof HTMLElementTagNameMap & keyof JSX.IntrinsicElements;

export type ControlProps<Tag extends HtmlTag> = ComponentPropsWithoutRef<Tag> & {
  style?: CSSProperties & { [token: `--s2g-${string}`]: string | number };
};

export function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

/** Safari collapses the selection when the mouse is released. */
export function keepSelection(event: Event) {
  event.preventDefault();
}

export function selectText({ currentTarget }: FocusEvent<HTMLInputElement>) {
  currentTarget.select();
  currentTarget.addEventListener('mouseup', keepSelection, { once: true });
}

export function isTextReadOnly({
  readOnly,
  'aria-disabled': ariaDisabled,
}: Pick<ControlProps<'input'>, 'readOnly' | 'aria-disabled'>) {
  return readOnly || ariaDisabled === true || ariaDisabled === 'true';
}

export function lockedLinkProps({
  'aria-disabled': disabled,
  tabIndex,
}: ControlProps<'a'>): ControlProps<'a'> | undefined {
  if (disabled !== true && disabled !== 'true') return;

  function preventActivation(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    event.stopPropagation();
  }

  return {
    href: undefined,
    role: 'link',
    tabIndex: tabIndex ?? 0,
    onClickCapture: preventActivation,
    onAuxClickCapture: preventActivation,
    onDoubleClickCapture: preventActivation,
  };
}

export function lockedChoiceProps(
  { readOnly, 'aria-disabled': ariaDisabled, onClickCapture, onKeyDown }: ControlProps<'input'>,
  type: 'radio' | 'checkbox',
  indeterminate = false,
): ControlProps<'input'> | undefined {
  if (!readOnly && ariaDisabled !== true && ariaDisabled !== 'true') return;

  // Controlled inputs still need a change handler when only aria-disabled is set.
  const locked = { onChange: () => undefined, onChangeCapture: undefined };
  if (type === 'radio') {
    return {
      ...locked,
      onKeyDown(event) {
        if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
        onKeyDown?.(event);
      },
      onClickCapture(event) {
        // Cancel native selection and keep React from tracking the temporary change on bubble.
        event.preventDefault();
        event.stopPropagation();
        onClickCapture?.(event);
      },
    };
  }

  return {
    ...locked,
    ...(readOnly && { 'aria-readonly': true }),
    onClickCapture(event) {
      event.preventDefault();
      // Browsers toggle before click. Restore both states before React detects a change on bubble.
      event.currentTarget.checked = !event.currentTarget.checked;
      event.currentTarget.indeterminate = indeterminate;
      onClickCapture?.(event);
    },
  };
}
