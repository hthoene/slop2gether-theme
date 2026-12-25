import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from 'react';

/** Time in milliseconds to notice that arriving results changed the active entry. */
const noticeTime = 300;

/** Report the kept query whenever the dialog opens, so its results can be refreshed. */
export function useOpening(dialog: RefObject<HTMLDialogElement | null>, onOpen: () => void) {
  const latest = useRef(onOpen);
  useLayoutEffect(() => {
    latest.current = onOpen;
  });
  useEffect(() => {
    const element = dialog.current!;
    const observer = new MutationObserver(() => {
      if (element.open) latest.current();
    });
    observer.observe(element, { attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, [dialog]);
}

/** Tell whether a key was pressed before anyone could see that results moved the selection. */
export function useArrival(active: string | undefined, query: string, chosen: string | undefined) {
  const last = useRef({ active, query, chosen, at: -Infinity });
  useLayoutEffect(() => {
    const { current } = last;
    let { at } = current;
    if (current.query !== query || current.chosen !== chosen) at = -Infinity;
    else if (current.active !== active) at = performance.now();
    last.current = { active, query, chosen, at };
  }, [active, query, chosen]);
  return (event: KeyboardEvent) => event.nativeEvent.timeStamp - last.current.at < noticeTime;
}
