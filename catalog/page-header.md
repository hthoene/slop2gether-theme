# PageHeader

Use a page header inside `main` to introduce the current page. Keep actions here when they
apply to the whole page. Place item-specific actions next to their item.

## HTML

```html
<main data-s2g-theme="daylight">
  <header class="s2g-page-header">
    <div class="s2g-page-header-content">
      <h1 class="s2g-page-header-title">Community workshop schedule</h1>
      <p class="s2g-page-header-description">September 2026 · Riverside Arts Center</p>
    </div>
    <div class="s2g-page-header-actions">
      <button class="s2g-button" type="button">Previous month</button>
      <button class="s2g-button" type="button">Next month</button>
    </div>
  </header>
</main>
```

Omit the description or actions wrapper when unused. Load `base.css` and
`components/page-header.css` plus the styles for any nested controls, such as
`components/button.css`.

## React

```tsx
import { Button, PageHeader } from '@slop2gether/react';

export function ScheduleHeader({
  month,
  changeMonth,
}: {
  month: string;
  changeMonth: (delta: number) => void;
}) {
  return (
    <PageHeader
      heading="Community workshop schedule"
      description={<span aria-live="polite">{month}</span>}
      actions={
        <>
          <Button onClick={() => changeMonth(-1)}>Previous month</Button>
          <Button onClick={() => changeMonth(1)}>Next month</Button>
        </>
      }
    />
  );
}
```

Pass inline content for `heading` and `description`. The heading defaults to `h1`. Set
`headingAs` to the appropriate level (`h1` through `h6`) for nested sections. Native attributes
and the ref target the `header`.

## Behavior

- The header has no interactive state or tab stop. Tab reaches each action in document order.
  Use links for navigation and buttons for commands. Keep labels meaningful when actions wrap.
- Actions move below the text when the group and the preferred text width no longer fit side
  by side. Individual actions wrap again as needed. Long titles and button labels stay visible.
- Adjust `--s2g-page-header-content-basis` (default 18rem) to reserve more or less space for
  text before wrapping. Set `--s2g-page-header-gap` (default `--s2g-space-4`) to change the
  space between text and actions.
