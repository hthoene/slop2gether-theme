'use client';

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react';

/**
 * Controls that disappear once they are used. Focus moves to the closest `[data-focus-home]`
 * instead of getting lost, whether the person or the project removed them.
 */
export function FocusArea(props: ComponentPropsWithoutRef<'div'>) {
  const area = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = area.current!;
    // React runs this before it removes the element.
    return () => {
      if (!element.contains(element.ownerDocument.activeElement)) return;
      element.closest<HTMLElement>('[data-focus-home]')?.focus({ preventScroll: true });
    };
  }, []);
  return <div {...props} ref={area} />;
}
