# Breadcrumbs

Show the page's place in a hierarchy. Use a named navigation landmark with an ordered list,
starting at the root. Give each parent a real destination. Mark only the current page with
`aria-current="page"` and leave it out of the Tab order.

```html
<div data-s2g-theme="daylight">
  <nav class="s2g-breadcrumbs" aria-label="Breadcrumb">
    <ol role="list">
      <li><a href="/library">Library</a></li>
      <li><a href="/library/recordings">Field recordings</a></li>
      <li><span aria-current="page">North Atlantic</span></li>
    </ol>
  </nav>
</div>
```

- Tab and Shift+Tab move between links. Enter follows the focused link.
- Keep labels complete. Each separator wraps with its item and long words break within the
  available width. CSS draws the separators so screen readers hear only the labels.
- Use distinct, localized landmark names when the page contains other navigation.

## React

```tsx
import { Breadcrumbs } from '@slop2gether/react/breadcrumbs';

<Breadcrumbs
  aria-label="Breadcrumb"
  parents={[
    { label: 'Library', href: '/library' },
    { label: 'Field recordings', href: '/library/recordings' },
  ]}
  current="North Atlantic"
  style={{ '--s2g-space-2': '0.625rem' }}
/>;
```

Each `BreadcrumbLink` takes a label, a unique `href` and native link attributes or handlers.
Use `parents={[]}` at the root to show only the current page. The ref and other navigation
attributes apply to the `nav`. Adjust `--s2g-space-2` there to change spacing around separators.
