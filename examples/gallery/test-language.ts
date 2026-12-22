import { componentTexts } from '@slop2gether/react/component-texts';
import type { LanguageProviderProps } from '@slop2gether/react/language';

const accents: Record<string, string> = {
  a: 'åå',
  e: 'éé',
  i: 'îî',
  o: 'öö',
  u: 'ûû',
  y: 'ý',
  c: 'ç',
  n: 'ñ',
  s: 'š',
  A: 'Åå',
  E: 'Éé',
  I: 'Îî',
  O: 'Öö',
  U: 'Ûû',
  C: 'Ç',
  N: 'Ñ',
  S: 'Š',
};

/** Accents show which texts can be replaced. Doubled vowels leave room for longer languages. */
function translate(text: string) {
  return text.length > 1 ? text.replace(/[a-z]/gi, (letter) => accents[letter] ?? letter) : text;
}

function contentIn(value: unknown): string[] {
  if (typeof value === 'string') return value ? [value] : [];
  return value && typeof value === 'object' ? Object.values(value).flatMap(contentIn) : [];
}

/** Names and values that an example passes in are content and stay readable. */
function translateAround(text: string, args: unknown[]) {
  const content = [...new Set(contentIn(args))].sort((a, b) => b.length - a.length);
  if (!content.length) return translate(text);
  const pattern = content.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return text
    .split(new RegExp(`(${pattern})`))
    .map((part, index) => (index % 2 ? part : translate(part)))
    .join('');
}

function convert(text: unknown): unknown {
  if (typeof text === 'string') return translate(text);
  if (typeof text === 'function') {
    return (...args: unknown[]) => translateAround(String(text(...args)), args);
  }
  if (Array.isArray(text)) return text.map(convert);
  if (!text || typeof text !== 'object') return text;
  return Object.fromEntries(Object.entries(text).map(([key, part]) => [key, convert(part)]));
}

/** Polish number and date formats differ clearly from English. */
export const testLanguage: Pick<LanguageProviderProps, 'locale' | 'texts'> = {
  locale: 'pl-PL',
  texts: convert(componentTexts) as LanguageProviderProps['texts'],
};
