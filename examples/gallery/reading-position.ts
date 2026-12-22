import { useLayoutEffect, useRef, useState } from 'react';
import { chapters } from './the-bell-below';

const storageKey = 's2g-gallery-the-bell-below-v1';
export const defaults = { fontSize: 120, lineHeight: 1.6, textWidth: 95 };

type Place = { paragraph: number; offset: number; top: number };
type Reading = { chapter: number; value: typeof defaults; places: (Place | null)[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validPlace(place: unknown, paragraphs: string[]): Place | null {
  if (!isRecord(place)) return null;
  const { paragraph, offset, top } = place;
  if (typeof paragraph !== 'number' || !Number.isInteger(paragraph)) return null;
  if (typeof offset !== 'number' || !Number.isInteger(offset) || offset < 0) return null;
  if (typeof top !== 'number' || !Number.isFinite(top) || top < 0) return null;
  if (paragraph === -1 && offset === 0) return { paragraph, offset, top };
  return offset < paragraphs[paragraph]?.length ? { paragraph, offset, top } : null;
}

function setting(value: unknown, min: number, max: number, step: number, fallback: number) {
  if (typeof value !== 'number' || value < min || value > max) return fallback;
  return Number.isInteger(value * (1 / step)) ? value : fallback;
}

function loadReading(persist: boolean): Reading {
  const start = { chapter: 0, value: defaults, places: [] };
  if (!persist) return start;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!isRecord(saved)) return start;
    const { chapter, value, places } = saved;
    const settings = isRecord(value) ? value : {};
    return {
      chapter:
        typeof chapter === 'number' && Number.isInteger(chapter) && chapters[chapter] ? chapter : 0,
      value: {
        fontSize: setting(settings.fontSize, 100, 200, 5, defaults.fontSize),
        lineHeight: setting(settings.lineHeight, 1.3, 2.3, 0.1, defaults.lineHeight),
        textWidth: setting(settings.textWidth, 70, 100, 5, defaults.textWidth),
      },
      places: chapters.map(({ paragraphs }, i) =>
        validPlace(Array.isArray(places) ? places[i] : null, paragraphs),
      ),
    };
  } catch {
    return start;
  }
}

function saveReading(reading: Reading) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(reading));
  } catch {
    // Keep reading in memory when the browser blocks storage or runs out of space.
  }
}

export function resetReading() {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // The gallery also remounts the reader to reset its in-memory state.
  }
}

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

function restorePlace(view: HTMLElement, place: Place | null | undefined) {
  if (!place || place.top >= view.clientHeight) {
    view.scrollTop = 0;
  } else if (place.paragraph >= 0) {
    const text = view.querySelectorAll('p')[place.paragraph].firstChild!;
    view.scrollTop +=
      characterTop(text, place.offset) - view.getBoundingClientRect().top - place.top;
  } else {
    view.scrollTop = place.top;
  }
}

function observePosition(
  view: HTMLElement,
  chapter: number,
  places: Reading['places'],
  save?: () => void,
) {
  let restored = 0;
  let pending: number | undefined;
  function flush() {
    if (pending === undefined) return;
    clearTimeout(pending);
    pending = undefined;
    save?.();
  }

  function remember() {
    // A reflow can move the same word to the middle of a new line. Keep the
    // original anchor until the reader scrolls, even during a long slider drag.
    if (view.scrollTop === restored || !view.clientHeight) return;
    restored = view.scrollTop;
    places[chapter] = restored <= 0 ? null : locate(view);
    if (save) {
      clearTimeout(pending);
      pending = window.setTimeout(flush, 150);
    }
  }

  function restore() {
    if (!view.clientHeight) return;
    restorePlace(view, places[chapter]);
    restored = view.scrollTop;
  }

  restore();
  const observer = new ResizeObserver(restore);
  observer.observe(view);
  observer.observe(view.querySelector('article > div')!);
  view.addEventListener('scroll', remember);
  if (save) {
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
  }
  return () => {
    clearTimeout(pending);
    window.removeEventListener('pagehide', flush);
    document.removeEventListener('visibilitychange', flush);
    observer.disconnect();
    view.removeEventListener('scroll', remember);
  };
}

export function useReadingPosition(persist: boolean) {
  const [initial] = useState(() => loadReading(persist));
  const [chapter, setChapter] = useState(initial.chapter);
  const [value, setValue] = useState(initial.value);
  const viewport = useRef<HTMLDivElement>(null);
  const book = useRef({ ...initial, places: [...initial.places] });

  useLayoutEffect(() => {
    if (!persist || (chapter === book.current.chapter && value === book.current.value)) return;
    book.current = { chapter, value, places: book.current.places };
    saveReading(book.current);
  }, [chapter, value, persist]);

  useLayoutEffect(() => {
    const save = persist ? () => saveReading(book.current) : undefined;
    return observePosition(viewport.current!, chapter, book.current.places, save);
  }, [chapter, persist]);

  return { view: viewport, chapter, setChapter, value, setValue };
}
