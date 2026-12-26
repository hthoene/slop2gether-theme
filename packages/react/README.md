# Slop2gether React components

React 18 and 19 components for the [Slop2gether theme](../theme/README.md). Its guide covers setup,
search, colors and modes. This one adds what is specific to React.

Install both packages in the same version. The theme guide covers
[npm 12 and updates](../theme/README.md#install-and-update).

```sh
npm install --allow-remote=root \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-theme-0.2.0.tgz \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-react-0.2.0.tgz
```

```css
@import '@slop2gether/theme';
```

```tsx
import { Button } from '@slop2gether/react/button';
import { PageLayout } from '@slop2gether/react/page-layout';

export function App() {
  return (
    <div data-s2g-theme="daylight">
      <PageLayout>
        <Button variant="primary">Save draft</Button>
      </PageLayout>
    </div>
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

Every component has English texts of its own. German texts are included. Wrap the app once:

```tsx
import { GermanProvider } from '@slop2gether/react/languages/de-provider';
import type { PropsWithChildren } from 'react';

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="de">
      <body>
        <GermanProvider>{children}</GermanProvider>
      </body>
    </html>
  );
}
```

This also works in a server component, such as a Next.js layout. Dates, numbers and lists follow
German formats. Pass `locale="de-AT"` or `locale="de-CH"` for another region. The texts never address
the reader, so they suit products that use “Sie” as well as those that use “du”.

To replace some texts, for example to address the reader, nest a `LanguageProvider` in a module that
starts with `'use client'`:

```tsx
<GermanProvider>
  <LanguageProvider texts={{ AssistantQuestion: { answered: 'Deine Antwort' } }}>
    {children}
  </LanguageProvider>
</GermanProvider>
```

All German texts take about 14 KB compressed and load only where you import them. To ship just the
components you use, export their texts from a module and pass that instead:

```ts
// german-texts.ts
export { Calendar, DateField, SearchField } from '@slop2gether/react/languages/de';
```

```tsx
import { LanguageProvider } from '@slop2gether/react/language';
import * as texts from './german-texts';

<LanguageProvider locale="de" texts={texts}>
```

Include shared parts such as `Calendar` for DateField. TypeScript can't tell which texts a page needs,
and anything you leave out stays English.

### Write another language

`locale` controls dates, numbers, units and lists. `texts` is grouped by component.

Date, time and number fields show and read the notation of `locale`, such as `24.12.2027`, `9:30 PM`
or `1,75`. Values, change handlers and submitted data stay `YYYY-MM-DD`, 24-hour time and plain
numbers. Set `dateFormat="DD/MM/YYYY"` or `timeFormat="24"` on the provider for a notation of your
own. Without a provider or `lang`, fields use `YYYY-MM-DD` and 24-hour time.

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

export const dutch = {
  SearchField: {
    clearLabel: 'Zoekopdracht wissen',
    loadingMessage: 'Zoeken…',
    formatResults: (count: number) => (count === 1 ? '1 resultaat' : `${count} resultaten`),
  },
} satisfies Pick<ComponentTexts, 'SearchField'>;
```

`componentTexts` from the same module holds the English texts at runtime. It loads every component,
so use it in tests and translation tools and leave it out of the app.
