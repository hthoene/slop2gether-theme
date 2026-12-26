# PageLayout

Use the layout once per page for websites, articles and forms. It gives the header, content and
footer one shared left edge and keeps the footer at the end of the window on short pages. For work
apps that fill the window, use [AppShell](app-shell.md).

## React

```tsx
import { Hero, PageLayout, Section, SiteFooter, SiteHeader } from '@slop2gether/react';

export function FerryPage() {
  return (
    <div data-s2g-theme="daylight">
      <PageLayout
        header={
          <SiteHeader
            brand={{ href: '/', label: 'Sandholm Ferry' }}
            navigationLabel="Main"
            menuLabel="Menu"
            links={[
              { href: '/times', label: 'Sailing times' },
              { href: '/bikes', label: 'Bringing a bike' },
            ]}
          />
        }
        footer={
          <SiteFooter
            navigationLabel="Sandholm Ferry"
            groups={[
              { heading: 'On the day', links: [{ href: '/pier', children: 'Find the pier' }] },
            ]}
          />
        }
      >
        <Hero
          heading="Eight minutes to the island"
          description="The first boat leaves Sandholm pier at 06:20."
        />
        <Section heading="Before you board">Pay on the boat, by card or in cash.</Section>
      </PageLayout>
    </div>
  );
}
```

- Pass whole blocks such as [Hero](hero.md), [Section](section.md), [PageHeader](page-header.md) or a
  form as direct children. The layout sets the space between them, so
  leave out margins and wrappers. Sections use its full width.
- Set `width="narrow"` for forms and single articles. Use a [Stack](stack.md) for the fields.
- In frameworks with shared layouts, such as the Next.js `app/layout.tsx`, render PageLayout there
  and pass the page as `children`.
- Set `mainId` as the target of a [SkipLink](skip-link.md) placed before the layout.

## HTML

Load `base.css` and `components/page-layout.css`. Use `header`, `main` and `footer` as direct
children. The header and footer are optional.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-page-layout" data-width="narrow">
    <main>
      <h1 class="s2g-typography" data-variant="title">Report a lost item</h1>
      <form class="s2g-stack">
        <div class="s2g-form-field">
          <label for="item">What did you lose?</label>
          <input class="s2g-text-field" id="item" name="item" required />
        </div>
        <button class="s2g-button" type="submit" data-variant="primary">Send report</button>
      </form>
    </main>
  </div>
</div>
```

## Adjust the layout

| CSS variable                   | Default                     | Purpose                             |
| ------------------------------ | --------------------------- | ----------------------------------- |
| `--s2g-page-layout-width`      | `72rem`, or `42rem` narrow  | Maximum content width               |
| `--s2g-page-layout-gutter`     | `clamp(1rem, 4vw, 3rem)`    | Smallest space at both sides        |
| `--s2g-page-layout-gap`        | `clamp(2rem, 5vw, 4rem)`    | Space between blocks                |
| `--s2g-page-layout-padding`    | `2rem 3rem` (start and end) | Space above and below the content   |
| `--s2g-page-layout-min-height` | `100dvh`                    | Lowest height, `auto` inside a card |
