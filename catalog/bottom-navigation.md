# BottomNavigation

Give three to five frequently visited app sections a stable place at the bottom of a phone
screen. Use [SideNavigation](side-navigation.md) for a larger hierarchy and [Tabs](tabs.md)
for panels within one page. Load the theme or combine the base with `bottom-navigation.css`.

## HTML

Keep the navigation in its own grid row. Only the content above it scrolls. This reserves the
actual height of the bar, including wrapped labels and safe area padding, for every route.

```html
<div
  data-s2g-theme="keynote"
  style="display: grid; height: 100dvh; grid-template-rows: minmax(0, 1fr) auto"
>
  <main style="overflow: auto" tabindex="0" aria-label="Set list">
    <h1>Set list</h1>
    <ol>
      <li>Jetty lights</li>
      <li>Over the breakwater</li>
    </ol>
  </main>
  <nav class="s2g-bottom-navigation" aria-label="Concert">
    <a href="/set" aria-current="page">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M3 5h10M3 10h8M3 15h5M17 17V4l5 2M17 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0" />
      </svg>
      Set list
    </a>
    <a href="/setup">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M4 3v9m0 5v4M12 3v4m0 5v9M20 3v11m0 5v2M2 12h4v5H2zM10 7h4v5h-4zM18 14h4v5h-4z" />
      </svg>
      Setup
    </a>
    <a href="/notes">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M5 3h14v14l-4 4H5zM15 21v-5h4M9 8h6M9 12h4" />
      </svg>
      Notes
    </a>
  </nav>
</div>
```

## React

```tsx
import { BottomNavigation } from '@slop2gether/react/bottom-navigation';

const destinations = [
  {
    href: '/set',
    label: 'Set list',
    path: 'M3 5h10M3 10h8M3 15h5M17 17V4l5 2M17 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  },
  {
    href: '/setup',
    label: 'Setup',
    path: 'M4 3v9m0 5v4M12 3v4m0 5v9M20 3v11m0 5v2M2 12h4v5H2zM10 7h4v5h-4zM18 14h4v5h-4z',
  },
  { href: '/notes', label: 'Notes', path: 'M5 3h14v14l-4 4H5zM15 21v-5h4M9 8h6M9 12h4' },
];

export function ConcertNavigation({ current }: { current: string }) {
  return (
    <BottomNavigation aria-label="Concert">
      {destinations.map(({ href, label, path }) => (
        <a key={href} href={href} aria-current={current === href ? 'page' : undefined}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d={path} />
          </svg>
          {label}
        </a>
      ))}
    </BottomNavigation>
  );
}
```

- **Routing** — Pass native links or router links that render anchors directly inside the
  named navigation. Mark one destination with `aria-current="page"` for the current page or
  `aria-current="location"` for its parent section. Update it on back and forward navigation too.
  The bar adds a line above the current icon. Keep labels short, visible and in a stable order.
- **Interaction** — Tab and Shift+Tab move between links. Enter, click or tap follows a link.
  Preserve modified clicks and opening in a new tab. Keep checkboxes, commands and menus in the view.
- **Return visits** — Keep each scroll container mounted and hide inactive views with `hidden`,
  as in the [concert example](../examples/gallery/BottomNavigation.example.tsx). If views unmount,
  store scroll positions and drafts by route in the app and restore them after the content loads.
- **Insets** — For edge-to-edge layouts include `viewport-fit=cover` in the viewport meta tag.
  The bar accounts for left, right and bottom safe areas. Set `--s2g-bottom-navigation-inset`
  to `0px` if a parent already reserves the bottom inset.
- **Appearance** — Override `--s2g-bottom-navigation-background` (default `--s2g-surface`) and
  `--s2g-bottom-navigation-icon-size` (default `--s2g-space-5`) locally. The current link and
  focus outline follow the theme accent. Native props and the forwarded ref target the nav.
