import type { calendarMonth } from './calendar.mjs';

export function connectCalendarNavigation(
  header: HTMLElement,
  month: ReturnType<typeof calendarMonth>,
  browse: (date: string, focusDay: boolean) => void,
  todayButton?: HTMLButtonElement | null,
): () => void;
