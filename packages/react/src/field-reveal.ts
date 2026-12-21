import { useEffect, useLayoutEffect, useRef } from 'react';

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useFieldReveal(hidden: boolean, open?: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const focusField = useRef<(() => void) | null>(null);

  useFocusEffect(() => {
    const panel = ref.current!;
    if (!hidden) {
      focusField.current?.();
      focusField.current = null;
      return;
    }

    if (!open) return;

    const reveal = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLElement)) return;
      const origin = panel.ownerDocument.activeElement;
      focusField.current = () => {
        if (
          panel.ownerDocument.activeElement === origin ||
          origin?.closest('[role="tabpanel"][hidden]')
        ) {
          field.focus();
        }
      };
      open();
    };

    panel.addEventListener('s2g:reveal-field', reveal);
    return () => panel.removeEventListener('s2g:reveal-field', reveal);
  }, [hidden, open]);

  return ref;
}
