# MobileAppBar

Keep the current screen title, a way back and one or two frequent actions above a scrolling
phone view. Use [PageHeader](page-header.md) for a page with a description and more commands.
Load the theme or combine the base with `mobile-app-bar.css`.

## HTML

Reserve the first row for the bar so that it stays visible without covering the list.

```html
<div
  data-s2g-theme="keynote"
  style="display: grid; height: 100dvh; grid-template-rows: auto minmax(0, 1fr)"
>
  <header class="s2g-mobile-app-bar">
    <a href="/recordings" aria-label="Back to field recordings">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M11 5l-7 7 7 7M4 12h16" />
      </svg>
    </a>
    <div class="s2g-mobile-app-bar-title">
      <h1>First ferry across the tidal flats</h1>
      <span role="status"></span>
    </div>
    <div class="s2g-mobile-app-bar-actions">
      <a href="/recordings/first-ferry.csv" download>Save all</a>
    </div>
  </header>
  <main style="overflow: auto" tabindex="0" aria-label="Transcript">
    <ol>
      <li>00:08 Lines loose on the quay</li>
      <li>01:15 Two blasts of the horn</li>
    </ol>
  </main>
</div>
```

For selection mode set `data-selection` on the header. Replace the back link with a
`type="button"` clear control with an accessible label and an X icon. Put the count in
the existing status span, keep the same heading and replace the actions with commands
for the selected items. Reverse these changes when the selection empties.

## React

```tsx
import { MobileAppBar } from '@slop2gether/react/mobile-app-bar';

type CueBarProps = {
  selected: string[];
  clear: () => void;
  save: (times: string[]) => void;
};

export function CueBar({ selected, clear, save }: CueBarProps) {
  return (
    <MobileAppBar
      heading="First ferry across the tidal flats"
      back={{ label: 'Back to field recordings', href: '/recordings' }}
      actions={
        <a href="/recordings/first-ferry.csv" download>
          Save all
        </a>
      }
      selection={
        selected.length
          ? {
              label: `${selected.length} selected`,
              clearLabel: 'Clear selection',
              onClear: clear,
              actions: (
                <button type="button" onClick={() => save(selected)}>
                  Save CSV
                </button>
              ),
            }
          : undefined
      }
    />
  );
}
```

- **Navigation** — Omit `back` on a root screen. Supply a destination with `href` or an
  `onClick` callback for in-app history. Identify the destination in `label`. Use `headingAs`
  to match the document hierarchy (default `h1`). Native props and the ref target the header.
- **Actions** — Pass direct links or buttons. Give icon-only actions an accessible name and
  hide decorative SVGs from assistive technology. Tab and Shift+Tab follow document order.
  Enter activates links and buttons. Space also activates buttons.
- **Selection** — The app owns the selected items. Pass a localized count as `selection.label`
  and translate `clearLabel` (default “Clear selection”). Clear selection before navigating
  away. Handle Escape across the whole view and return focus to a surviving control if an
  action disappears. See the [cue sheet](../examples/gallery/MobileAppBar.example.tsx).
- **Space** — Buttons and links have a 48px minimum target at the default root size.
  The title uses up to `--s2g-mobile-app-bar-lines` lines (default 2) or one above the count.
  Keep the full title in the heading and show it in the parent list for touch users.
  Use short action labels so both commands fit beside the title.
- **Insets** — For edge-to-edge screens use `viewport-fit=cover`. Side and top padding account
  for safe areas. Set `--s2g-mobile-app-bar-inset` to `0px` if a parent reserves the top inset.
  Override `--s2g-mobile-app-bar-background` locally (default `--s2g-surface`).
