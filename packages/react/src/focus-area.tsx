'use client';

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react';

/**
 * Controls that disappear once they are used. Focus moves to the closest `[data-focus-home]`
 * instead of getting lost, whether the person or the project removed them. Pass the ID of an
 * element outside the closest home as `home` to use that instead.
 */
export function FocusArea({ home, ...props }: ComponentPropsWithoutRef<'div'> & { home?: string }) {
  const area = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = area.current!;
    // React runs this before it removes the element.
    return () => {
      if (!element.contains(element.ownerDocument.activeElement)) return;
      const target = home
        ? element.ownerDocument.getElementById(home)
        : element.closest<HTMLElement>('[data-focus-home]');
      target?.focus({ preventScroll: true });
    };
  }, [home]);
  return <div {...props} ref={area} />;
}
