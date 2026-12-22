'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ComponentTexts } from './component-texts.js';

/** Texts for some or all components. Anything left out keeps its English default. */
export type PartialTexts = {
  [Component in keyof ComponentTexts]?: Partial<ComponentTexts[Component]>;
};

export type LanguageProviderProps = {
  /** BCP 47 tag for dates, numbers, units and lists. */
  locale?: string;
  /** Notation in date fields, such as `DD/MM/YYYY`. Follows the locale by default. */
  dateFormat?: string;
  /** Hours in time fields. Follows the locale by default. */
  timeFormat?: '12' | '24';
  texts?: PartialTexts;
  children?: ReactNode;
};

type Language = Pick<LanguageProviderProps, 'locale' | 'dateFormat' | 'timeFormat'> & {
  texts: Record<string, object | undefined>;
};

const LanguageContext = createContext<Language>({ texts: {} });

function mergeTexts<Texts extends object>(defaults: Texts, ...layers: (object | undefined)[]) {
  const merged = { ...defaults };
  for (const layer of layers) {
    for (const [key, text] of Object.entries(layer ?? {})) {
      if (text !== undefined) Object.assign(merged, { [key]: text });
    }
  }
  return merged;
}

/** Set built-in texts and formats for everything inside. Nested providers add to outer ones. */
export function LanguageProvider({
  locale,
  dateFormat,
  timeFormat,
  texts,
  children,
}: LanguageProviderProps) {
  const outer = useContext(LanguageContext);
  const language = useMemo(() => {
    const merged = { ...outer.texts };
    for (const [component, own] of Object.entries(texts ?? {})) {
      merged[component] = mergeTexts(merged[component] ?? {}, own);
    }
    return {
      locale: locale ?? outer.locale,
      // A language of its own also brings its own notation.
      dateFormat: dateFormat ?? (locale ? undefined : outer.dateFormat),
      timeFormat: timeFormat ?? (locale ? undefined : outer.timeFormat),
      texts: merged,
    };
  }, [outer, locale, dateFormat, timeFormat, texts]);

  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}

/** The given locale, else the one from the nearest LanguageProvider. */
export function useLocale(locale?: string) {
  const language = useContext(LanguageContext);
  return locale ?? language.locale;
}

/** Date and time notations from the nearest LanguageProvider. */
export function useNotation() {
  const { dateFormat, timeFormat } = useContext(LanguageContext);
  return { dateFormat, timeFormat };
}

type Merged<Texts, Own> = {
  [Key in keyof Texts]: Texts[Key] | (Key extends keyof Own ? Exclude<Own[Key], undefined> : never);
};

/** Texts from props win over the nearest LanguageProvider, then over the English defaults. */
export function useTexts<
  Texts extends object,
  Own extends { [Key in keyof Texts]?: unknown } = Record<never, never>,
>(component: keyof ComponentTexts, defaults: Texts, own?: Own) {
  const language = useContext(LanguageContext);
  return mergeTexts(defaults, language.texts[component], own) as Merged<Texts, Own>;
}

const percentOptions = { style: 'percent', maximumFractionDigits: 2 } as const;

/** Number formatting for the given or provided locale. Without one, plain digits stay as they are. */
export function useNumbers(locale?: string) {
  const resolved = useLocale(locale);
  return {
    number: (value: number, options?: Intl.NumberFormatOptions) =>
      resolved ? new Intl.NumberFormat(resolved, options).format(value) : String(value),
    percent: (value: number) =>
      resolved ? new Intl.NumberFormat(resolved, percentOptions).format(value / 100) : `${value}%`,
    signed: (value: number) => {
      if (resolved) {
        return new Intl.NumberFormat(resolved, { signDisplay: 'exceptZero' }).format(value);
      }
      return value > 0 ? `+${value}` : String(value);
    },
  };
}
