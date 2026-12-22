# Slop2gether React components

React 18 and 19 components for the [Slop2gether theme](../theme/README.md). Load the theme's styles
in your app and import components one by one or from the package root.

```tsx
import { Button } from '@slop2gether/react/button';
```

Prefer the single modules in pages that load on demand. When esbuild splits an app, each page that
imports from the package root loads the modules of all other pages too.

## Use another language

Every component has English texts of its own. Set another language once with `LanguageProvider`.
`locale` controls dates, numbers, units and lists. `texts` is grouped by component.

```tsx
import type { PropsWithChildren } from 'react';
import { LanguageProvider, type PartialTexts } from '@slop2gether/react/language';

const plural = new Intl.PluralRules('pl');
const files = { one: 'plik', few: 'pliki', many: 'plików', other: 'pliku' };

const polish: PartialTexts = {
  SearchField: { clearLabel: 'Wyczyść wyszukiwanie' },
  FileInput: {
    unlimitedCountLabel: (count) => `${count} ${files[plural.select(count) as keyof typeof files]}`,
  },
};

export function PolishArea({ children }: PropsWithChildren) {
  return (
    <div lang="pl">
      <LanguageProvider locale="pl" texts={polish}>
        {children}
      </LanguageProvider>
    </div>
  );
}
```

- A text passed to a component comes first, then the nearest provider, then English. Providers can
  be nested, and an inner one only replaces what it sets.
- Texts with counts or names are functions. They receive the values, so each language can choose its
  own plural forms and word order.
- Define `texts` outside the component, or memoize it. A new object on every render updates every
  component inside.
- Set `lang` on the page or area as well. Screen readers and hyphenation depend on it.
- Optional texts without an English default, such as `todayLabel`, stay props. The related control
  only appears once you pass one.

Without a provider, components show their English texts, and dates and numbers follow their
documented defaults.

### Find missing translations

`ComponentTexts` describes every text. Check a complete translation against it, and TypeScript
reports missing entries, also after an update. For only the components you use, pick their names.

```ts
import type { ComponentTexts } from '@slop2gether/react/component-texts';

export const german = {
  SearchField: {
    clearLabel: 'Suche leeren',
    loadingMessage: 'Suche läuft …',
    formatResults: (count: number) => (count === 1 ? '1 Treffer' : `${count} Treffer`),
  },
} satisfies Pick<ComponentTexts, 'SearchField'>;
```

`componentTexts` from the same module holds the English texts at runtime. It loads every component,
so use it in tests and translation tools and leave it out of the app.
