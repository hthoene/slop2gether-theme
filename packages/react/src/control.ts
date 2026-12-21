import type { ComponentPropsWithoutRef, CSSProperties, JSX } from 'react';

type HtmlTag = keyof HTMLElementTagNameMap & keyof JSX.IntrinsicElements;

export type ControlProps<Tag extends HtmlTag> = ComponentPropsWithoutRef<Tag> & {
  style?: CSSProperties & { [token: `--s2g-${string}`]: string | number };
};

export function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function readOnlyCheckboxProps(
  { readOnly, onClickCapture }: ControlProps<'input'>,
  indeterminate = false,
): ControlProps<'input'> | undefined {
  if (!readOnly) return;

  return {
    'aria-readonly': true,
    onChange: undefined,
    onChangeCapture: undefined,
    onClickCapture(event) {
      event.preventDefault();
      // Browsers toggle before click. Restore both states before React detects a change on bubble.
      event.currentTarget.checked = !event.currentTarget.checked;
      event.currentTarget.indeterminate = indeterminate;
      onClickCapture?.(event);
    },
  };
}
