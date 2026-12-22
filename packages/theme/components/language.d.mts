import type { calendarTexts } from './calendar.mjs';
import type { consentChoicesTexts } from './consent-choices.mjs';
import type { dateFieldTexts } from './date-field.mjs';
import type { fileInputTexts } from './file-input.mjs';
import type { footnotesTexts } from './footnotes.mjs';
import type { liveReportTexts } from './live-report.mjs';
import type { numberFieldTexts } from './number-field.mjs';
import type { timeFieldTexts } from './time-field.mjs';
import type { TranscriptTexts } from './transcript.mjs';
import type { VideoPlayerTexts } from './video-player.mjs';

/** All built-in texts of the component scripts, keyed by component name. */
export type ThemeTexts = {
  Calendar: typeof calendarTexts;
  ConsentChoices: typeof consentChoicesTexts;
  DateField: typeof dateFieldTexts;
  FileInput: typeof fileInputTexts;
  Footnotes: typeof footnotesTexts;
  LiveReport: typeof liveReportTexts;
  NumberField: typeof numberFieldTexts;
  TimeField: typeof timeFieldTexts;
  Transcript: TranscriptTexts;
  VideoPlayer: VideoPlayerTexts;
};

export function registerTexts(
  language: string,
  texts: { [Component in keyof ThemeTexts]?: Partial<ThemeTexts[Component]> },
): void;
export function findTexts<Component extends keyof ThemeTexts>(
  element: Element | null | undefined,
  component: Component,
  defaults: ThemeTexts[Component],
): ThemeTexts[Component];
export function findLocale(element: Element | null | undefined): string | undefined;
