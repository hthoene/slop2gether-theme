# Slop2gether React components

React 18 and 19 components for the [Slop2gether theme](../theme/README.md). Its guide covers setup,
search, colors and modes. This one adds what is specific to React.

Install both packages in the same version. The theme guide covers
[npm 12 and updates](../theme/README.md#install-and-update).

```sh
npm install --allow-remote=root \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.1.0/slop2gether-theme-0.1.0.tgz \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.1.0/slop2gether-react-0.1.0.tgz
```

```css
@import '@slop2gether/theme';
```

```tsx
import { Button } from '@slop2gether/react/button';
import { PageLayout } from '@slop2gether/react/page-layout';

export function App() {
  return (
    <PageLayout data-s2g-theme="daylight">
      <Button variant="primary">Save draft</Button>
    </PageLayout>
  );
}
```

Import from `@slop2gether/react/<name>` or from the package root. Production builds drop what the app
doesn't use either way. Prefer single modules in pages that load on demand: when esbuild splits an
app, each page that imports from the package root loads the modules of all other pages too. Single
imports also keep the development server faster.

Most components take native attributes, handlers, `className`, `style` and a ref for their main
element. Set component variables with `style={{ '--s2g-card-padding': '1.25rem' }}`.

## Use Next.js and other server renderers

Components work in server and client components. Those with state, effects or handlers carry
`'use client'`. Content components such as Hero, Section, Prose and Card render on the server and
add no JavaScript.

- Import the theme CSS in `app/layout.tsx`, after `globals.css`, and set `data-s2g-theme` on `html`.
- Server components can't pass functions to client components. Put handlers, `format…` props and
  translations with functions into your own file that starts with `'use client'`.
- For [switching modes without a flash](../theme/README.md#switch-between-light-and-dark), place the
  script in `head` with `dangerouslySetInnerHTML` and add `suppressHydrationWarning` to `html`.
- Pass `timeZone` and `locale` to dates so that server and browser render the same text. A
  `LanguageProvider` sets the locale for everything inside.
- Links are plain `a` elements and load the page. To keep navigation in the client, wrap the page in
  an element whose `onClick` calls your router for links to the same site.

## Use another language

Every component has English texts of its own. Set another language once with `LanguageProvider`.
`locale` controls dates, numbers, units and lists. `texts` is grouped by component.

```tsx
'use client';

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
