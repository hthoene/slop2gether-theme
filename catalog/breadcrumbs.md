# Breadcrumbs

Show the page's place in a hierarchy. Use a named navigation landmark with an ordered list,
starting at the root. Give each available parent a real destination. Mark only the current page with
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

- Tab and Shift+Tab move between links. Enter follows an enabled link.
- For an unavailable parent, use `<a role="link" tabindex="0" aria-disabled="true">` without
  an `href`. Block click handlers and delegated navigation in both the path and the popover.
- Keep labels complete. Each separator wraps with its item and long words break within the
  available width. CSS draws the separators so screen readers hear only the labels.
- Use distinct, localized landmark names when the page contains other navigation.

## Compact paths

Keep the root, nearest parent and current page visible. Replace consecutive middle items with
one list item containing a [Popover](popover.md). The breadcrumbs stylesheet includes its styles.
Add `data-s2g-popover-anchor` to the `ol` to keep the panel clear of wrapped items. Use unique
IDs and a localized button label. Keep the links in path order.

```html
<li>
  <button
    class="s2g-button"
    type="button"
    id="more-parents"
    aria-label="More parent pages"
    popovertarget="parent-links"
  >
    ⋯
  </button>
  <div
    class="s2g-popover"
    id="parent-links"
    popover="auto"
    role="group"
    aria-labelledby="more-parents"
  >
    <a href="/library/projects">Projects</a>
    <a href="/library/projects/audio">Audio</a>
  </div>
</li>
```

Connect the panel after rendering and call `disconnect()` before removing it.

```js
import { connectPopover } from '@slop2gether/theme/components/popover.mjs';

const trigger = document.querySelector('#more-parents');
const panel = document.querySelector('#parent-links');
const disconnect = connectPopover(trigger, panel);
```

Click, tap or press Enter or Space on the button. Tab through the links or use Shift+Tab to
go back. Escape returns focus to the button. Moving focus or clicking outside closes the panel.

## React

```tsx
import { Breadcrumbs } from '@slop2gether/react/breadcrumbs';

<Breadcrumbs
  aria-label="Breadcrumb"
  parents={[
    { label: 'Library', href: '/library' },
    { label: 'Projects', href: '/library/projects', 'aria-disabled': true },
    { label: 'Audio', href: '/library/projects/audio' },
    { label: 'Field recordings', href: '/library/projects/audio/recordings' },
  ]}
  fitToWidth
  moreLabel={(count) => (count === 1 ? 'Show 1 more folder' : `Show ${count} more folders`)}
  current="North Atlantic"
  style={{ '--s2g-space-2': '0.625rem' }}
/>;
```

By default the full path wraps. Use `fitToWidth` to move middle links into the popover as
the container narrows and restore them as it widens. The root, nearest parent and current page
stay visible and can still wrap. When a focused link moves into the popover, focus moves to
the button. If the button disappears while focused, focus moves to the first restored link.

Set `maxVisibleParents` alone or alongside `fitToWidth` to cap the number of inline parents.
A limit of two keeps the root and nearest parent inline. Higher limits keep additional parents
closest to the current page. The current page never counts toward the limit. Integers below
two use two.

The button's accessible name defaults to “More parent pages”. Pass a string to `moreLabel`
for a fixed translation or a function to include the number of links in the popover. The count
updates as the width, parent limit or path changes.

Each `BreadcrumbLink` takes a label, a unique `href` and native link attributes or handlers.
Set `aria-disabled` to `true` or `'true'` to keep a parent focusable while blocking navigation
and click handlers. React omits the rendered `href` until the link is enabled again. Activating
a disabled link in the popover leaves it open.

Use `parents={[]}` at the root to show only the current page. The ref and other navigation
attributes apply to the `nav`. Adjust `--s2g-space-2` there to change spacing around separators.
