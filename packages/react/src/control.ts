import type { ComponentPropsWithoutRef, CSSProperties, JSX } from 'react';

type HtmlTag = keyof HTMLElementTagNameMap & keyof JSX.IntrinsicElements;

export type ControlProps<Tag extends HtmlTag> = ComponentPropsWithoutRef<Tag> & {
  style?: CSSProperties & { [token: `--s2g-${string}`]: string | number };
};

export function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function readOnlyChoiceProps(
  { readOnly, onClickCapture, onKeyDown }: ControlProps<'input'>,
  type: 'radio' | 'checkbox',
  indeterminate = false,
): ControlProps<'input'> | undefined {
  if (!readOnly) return;

  const locked = { onChange: undefined, onChangeCapture: undefined };
  if (type === 'radio') {
    return {
      ...locked,
      // aria-readonly applies to a radiogroup, not its individual radios.
      'aria-disabled': true,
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
    'aria-readonly': true,
    onClickCapture(event) {
      event.preventDefault();
      // Browsers toggle before click. Restore both states before React detects a change on bubble.
      event.currentTarget.checked = !event.currentTarget.checked;
      event.currentTarget.indeterminate = indeterminate;
      onClickCapture?.(event);
    },
  };
}
