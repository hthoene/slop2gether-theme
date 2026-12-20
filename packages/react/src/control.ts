import type { ComponentPropsWithoutRef, CSSProperties } from 'react';

export type ControlProps<
  Tag extends
    | 'a'
    | 'button'
    | 'dialog'
    | 'div'
    | 'input'
    | 'nav'
    | 'progress'
    | 'select'
    | 'span'
    | 'textarea',
> = ComponentPropsWithoutRef<Tag> & {
  style?: CSSProperties & { [token: `--s2g-${string}`]: string | number };
};

export function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}
