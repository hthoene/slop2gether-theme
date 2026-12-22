import { useLayoutEffect, useRef } from 'react';

type Place = { paragraph: number; offset: number; top: number };

function characterTop(text: Node, offset: number) {
  const range = document.createRange();
  range.setStart(text, offset);
  range.setEnd(text, offset + 1);
  return range.getBoundingClientRect().top;
}

// Each paragraph in the story contains a single text node.
function locate(view: HTMLElement): Place {
  const edge = view.getBoundingClientRect().top;
  const paragraphs = Array.from(view.querySelectorAll('p'));
  for (const [paragraph, element] of paragraphs.entries()) {
    if (element.getBoundingClientRect().bottom <= edge) continue;
    const text = element.firstChild!;
    let low = 0;
    let high = text.textContent!.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (characterTop(text, middle) < edge) low = middle + 1;
      else high = middle;
    }
    if (low < text.textContent!.length) {
      return { paragraph, offset: low, top: characterTop(text, low) - edge };
    }
  }
  return { paragraph: -1, offset: 0, top: view.scrollTop };
}

export function useReadingPosition(chapter: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const places = useRef(new Map<number, Place>());

  useLayoutEffect(() => {
    const view = viewport.current!;
    let restored = 0;
    function remember() {
      // A reflow can move the same word to the middle of a new line. Keep the
      // original anchor until the reader scrolls, even during a long slider drag.
      if (view.scrollTop === restored || !view.clientHeight) return;
      restored = view.scrollTop;
      if (restored <= 0) places.current.delete(chapter);
      else places.current.set(chapter, locate(view));
    }

    function restore() {
      if (!view.clientHeight) return;
      const place = places.current.get(chapter);
      if (place && place.paragraph >= 0) {
        const text = view.querySelectorAll('p')[place.paragraph].firstChild!;
        view.scrollTop +=
          characterTop(text, place.offset) - view.getBoundingClientRect().top - place.top;
      } else {
        view.scrollTop = place?.top ?? 0;
      }
      restored = view.scrollTop;
    }

    restore();
    const observer = new ResizeObserver(restore);
    observer.observe(view);
    observer.observe(view.querySelector('article > div')!);
    view.addEventListener('scroll', remember);
    return () => {
      observer.disconnect();
      view.removeEventListener('scroll', remember);
    };
  }, [chapter]);

  return viewport;
}
