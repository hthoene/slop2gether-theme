const languages = new Map();

/** Use these texts wherever the closest `lang` is this language, such as `de` for `de-AT`. */
export function registerTexts(language, texts) {
  const key = language.toLowerCase();
  const merged = { ...languages.get(key) };
  for (const [component, own] of Object.entries(texts)) {
    merged[component] = { ...merged[component], ...own };
  }
  languages.set(key, merged);
}

function closestLanguage(element) {
  const locale = element?.closest?.('[lang]')?.lang;
  const [language] = locale?.toLowerCase().split('-') ?? [];
  const general = languages.get(language);
  const exact = languages.get(locale?.toLowerCase());
  return general || exact ? { locale, general, exact } : undefined;
}

export function findTexts(element, component, defaults) {
  const language = closestLanguage(element);
  if (!language) return defaults;
  return { ...defaults, ...language.general?.[component], ...language.exact?.[component] };
}

/** The closest `lang` once texts are registered for it, otherwise the browser's own locale. */
export function findLocale(element) {
  return closestLanguage(element)?.locale;
}
