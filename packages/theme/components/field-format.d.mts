export type FieldKind = 'date' | 'time' | 'number';

/** Own notation instead of the one for the language. */
export type FieldFormatOptions = {
  /** BCP 47 tag, such as `de` or `en-US`. */
  locale?: string;
  /** Dates such as `DD/MM/YYYY`, times as `12` or `24` hours, numbers as `grouped`. */
  format?: string;
};

export type FieldFormat = {
  /** Names the notation in the letters of the language, such as TT.MM.JJJJ. Empty for numbers. */
  label?: string;
  /** The same, but no wider than a value. */
  placeholder?: string;
  example: string;
  show: (value: string) => string;
  /** With thousands separators, for a number that is not being edited. */
  group?: (value: string) => string;
  read: (text: string) => string | undefined;
  direction?: 'ltr' | 'rtl';
};

export function isCalendarDate(value: string): boolean;
export function getFieldFormat(kind: FieldKind, options?: FieldFormatOptions): FieldFormat;
