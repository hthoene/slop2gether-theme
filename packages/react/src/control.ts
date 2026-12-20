import type { ComponentPropsWithoutRef, CSSProperties, JSX } from 'react';

type HtmlTag = keyof HTMLElementTagNameMap & keyof JSX.IntrinsicElements;

export type ControlProps<Tag extends HtmlTag> = ComponentPropsWithoutRef<Tag> & {
  style?: CSSProperties & { [token: `--s2g-${string}`]: string | number };
};

export function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}
