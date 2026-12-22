import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { NightDay } from './night-plan.js';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type Position = { month: string; atStart: boolean; atEnd: boolean };

/** Keeps track of the first visible date and moves the shared scroll position of all rows. */
export function useNightScroll(
  days: readonly NightDay[],
  initialDate: string,
  onVisibleDateChange?: (date: string) => void,
) {
  const scroller = useRef<HTMLDivElement>(null);
  const report = useRef(onVisibleDateChange);
  const reported = useRef(initialDate);
  const [position, setPosition] = useState<Position>({
    month: initialDate.slice(0, 7),
    atStart: true,
    atEnd: false,
  });
  useEffect(() => {
    report.current = onVisibleDateChange;
  });

  function measure() {
    const element = scroller.current!;
    const header = element.querySelector<HTMLElement>('[role="columnheader"][data-date]')!;
    const width = header.getBoundingClientRect().width;
    const heading = parseFloat(getComputedStyle(element).scrollPaddingInlineStart) || 0;
    const visible = element.clientWidth - heading;
    return { element, width, visible, first: Math.abs(element.scrollLeft) / width };
  }

  function scrollTo(date: string, smooth = true) {
    const { element, width } = measure();
    const index = Math.max(
      0,
      days.findIndex((day) => day.date === date),
    );
    const direction = getComputedStyle(element).direction === 'rtl' ? -1 : 1;
    const still = !smooth || matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollTo({ left: direction * index * width, behavior: still ? 'instant' : 'smooth' });
  }

  function update() {
    const { element, first, width, visible } = measure();
    const day = days[Math.min(days.length - 1, Math.round(first))];
    // The month that fills most of the view gives the name.
    const middle = days[Math.min(days.length - 1, Math.floor(first + visible / width / 2))];
    const next = {
      month: middle.date.slice(0, 7),
      atStart: Math.abs(element.scrollLeft) < 2,
      atEnd: Math.abs(element.scrollLeft) + element.clientWidth > element.scrollWidth - 2,
    };
    setPosition((current) =>
      current.month === next.month &&
      current.atStart === next.atStart &&
      current.atEnd === next.atEnd
        ? current
        : next,
    );
    return day.date;
  }

  useClientLayoutEffect(() => {
    const element = scroller.current!;
    let timer = 0;
    scrollTo(reported.current, false);
    update();
    const onScroll = () => {
      const date = update();
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (date === reported.current) return;
        reported.current = date;
        report.current?.(date);
      }, 120);
    };
    // Columns change their width with the container. Keep the same date at the edge.
    const resize = new ResizeObserver(() => {
      scrollTo(reported.current, false);
      update();
    });
    resize.observe(element);
    element.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      resize.disconnect();
      element.removeEventListener('scroll', onScroll);
    };
  }, [days]);

  return {
    scroller,
    ...position,
    scrollTo,
    page(step: number) {
      const { width, visible, first } = measure();
      const columns = Math.max(1, Math.floor(visible / width) - 1);
      const index = Math.min(days.length - 1, Math.max(0, Math.round(first) + step * columns));
      scrollTo(days[index].date);
    },
    /** Shows a whole stay when it is out of view. */
    reveal(arrival: string, departure: string) {
      const { width, visible, first } = measure();
      const start = days.findIndex(({ date }) => date === arrival);
      const end = days.findIndex(({ date }) => date === departure);
      if (start < 0 || (start >= first && end + 1 <= first + visible / width)) return;
      scrollTo(days[Math.max(0, start - 1)].date);
    },
  };
}
