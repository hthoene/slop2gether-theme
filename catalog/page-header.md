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
      <button class="s2g-button" type="button" data-variant="primary">Next month</button>
      <button class="s2g-button" type="button">Previous month</button>
    </div>
  </header>
</main>
```

Omit the description or actions wrapper when unused. Load `base.css` and
`components/page-header.css`, which includes the Button and ActionMenu styles.

For optional overflow, keep the main action in place. Wrap the other buttons in
`<div class="s2g-page-header-secondary"><div>…</div></div>` and put an
[ActionMenu](action-menu.md) immediately after that wrapper inside the actions group.
Give each button and its matching menu item the same unique `value`, label, availability
and handler. For destructive actions, set `data-variant="destructive"` on both elements.
Once the menu supports keyboard interaction, connect the wrapper:

```js
import { connectPageHeaderActions } from '@slop2gether/theme/components/page-header.mjs';

const secondary = document.querySelector('.s2g-page-header-secondary');
const disconnect = connectPageHeaderActions(secondary);
```

Call `disconnect()` when removing the header.

## React

```tsx
import { Button, PageHeader } from '@slop2gether/react';

export function ScheduleHeader({
  month,
  onAction,
}: {
  month: string;
  onAction: (action: string) => void;
}) {
  return (
    <PageHeader
      heading="Community workshop schedule"
      description={<span aria-live="polite">{month}</span>}
      actions={
        <Button variant="primary" onClick={() => onAction('next')}>
          Next month
        </Button>
      }
      secondaryActions={{
        label: 'More',
        items: [
          { value: 'previous', label: 'Previous month' },
          { value: 'start', label: 'First month' },
        ],
        onAction,
      }}
    />
  );
}
```

Pass inline content for `heading` and `description`. The heading defaults to `h1`. Set
`headingAs` to the appropriate level (`h1` through `h6`) for nested sections. Native attributes
and the ref target the `header`.

Keep the main action in `actions`. Pass a flat list of commands with stable, unique values
in `secondaryActions.items`. Both presentations use the same `onAction` and `disabled` flags.
Set `variant: 'destructive'` on an item to mark both its button and its menu entry.
Use `iconOnly: true` for a compact trigger with an accessible `label`. Omit `secondaryActions`
to keep the normal wrapping layout.

Accents matter by default. Set `secondaryActions.ignoreAccents` to `true` to type
`ev` to focus Évora studio in the open menu. Typing moves focus without running the command.

For items with a `shortcut`, pass `secondaryActions.shortcutLabels` to customize spoken key
names in the compact [ActionMenu](action-menu.md). The inline buttons keep their plain labels.

## Behavior

- The header has no interactive state or tab stop. Tab reaches each action in document order.
  Use links for navigation and buttons for commands. Keep labels meaningful when actions wrap.
- Actions move below the text when the group and the preferred text width no longer fit side
  by side. Individual actions wrap again as needed. Long titles and button labels stay visible.
- When the full action row exceeds the header width, the secondary buttons move into the
  menu. A focused secondary button transfers focus to its trigger. When the row fits again,
  the menu closes and focus returns to the matching available button or the first enabled one.
  Resizing never runs a command. See [ActionMenu](action-menu.md) for keyboard controls.
- Adjust `--s2g-page-header-content-basis` (default 18rem) to reserve more or less space for
  text before wrapping. Set `--s2g-page-header-gap` (default `--s2g-space-4`) to change the
  space between text and actions.
