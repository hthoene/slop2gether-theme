import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** On a phone, the chapter list and the text take turns. Move the focus along with them. */
export function useViews(onResize: () => void) {
  const [view, setView] = useState<'chapters' | 'text'>('chapters');
  const root = useRef<HTMLDivElement>(null);
  const appBar = useRef<HTMLElement>(null);
  const focus = useRef('');

  useEffect(() => {
    if (!focus.current) return;
    root.current!.querySelector<HTMLElement>(focus.current)?.focus({ preventScroll: true });
    focus.current = '';
  });

  const resized = useRef(onResize);
  useLayoutEffect(() => {
    resized.current = onResize;
  });

  // Fit the window above the on-screen keyboard. Both word counts and the last line stay in view.
  // Register before the editor does, so that it scrolls to the cursor in the new layout.
  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    function fit() {
      const element = root.current!;
      const covered = document.documentElement.clientHeight - viewport!.height * viewport!.scale;
      const open = covered > 120 && element.contains(document.activeElement);
      element.toggleAttribute('data-keyboard', open);
      if (!open) return element.style.removeProperty('--writing-space');
      const setSpace = (space: number) =>
        element.style.setProperty('--writing-space', Math.max(space, 240) + 'px');
      setSpace(viewport!.height);
      element.scrollIntoView({ block: 'start' });
      const above = element.getBoundingClientRect().top - viewport!.offsetTop;
      if (above > 0) setSpace(viewport!.height - above);
      resized.current();
    }
    viewport.addEventListener('resize', fit);
    return () => viewport.removeEventListener('resize', fit);
  }, []);

  function show(next: typeof view, selector: string, always = false) {
    if (always || appBar.current!.checkVisibility()) focus.current = selector;
    setView(next);
  }
  return { view, show, root, appBar };
}
