export type WebVttCue = { start: number; end: number; text: string; speaker?: string };

/** Reads timed text or chapters. Drops cue markup and joins line breaks with a space. */
export function parseWebVtt(source: string): WebVttCue[];
