import type { LanguageProviderProps } from '@slop2gether/react/language';

/** Translations and the list of all texts are large, so they load on demand. */
export async function loadLanguage(language: string | null): Promise<LanguageProviderProps> {
  if (language === 'de') {
    return { locale: 'de', texts: await import('@slop2gether/react/languages/de') };
  }
  return language === 'test' ? (await import('./test-language')).testLanguage : {};
}
