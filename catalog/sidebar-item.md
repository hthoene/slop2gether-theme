# SidebarItem

Use a link for a sidebar destination. Use a button for commands such as creating a folder.

```html
<nav data-s2g-theme="daylight" aria-label="Mail">
  <a class="s2g-sidebar-item" href="/inbox" aria-current="page">
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 6 8 6 8-6" />
    </svg>
    <span>Inbox</span>
    <span class="s2g-sidebar-count">12</span>
  </a>
  <a class="s2g-sidebar-item" href="/drafts"><span>Drafts</span></a>
</nav>
```

- **Navigation** — Supply real destinations. Tab moves between links and Enter follows the focused
  link. Preserve opening in a new tab. Move `aria-current="page"` with the route, keeping it on
  only the current destination in the group. The current row uses `--s2g-accent-soft` with
  `--s2g-accent-text` and a heavier label. Keep the focus outline independent of this selection.
- **Unavailable destinations** — Omit `href`, set `role="link"`, `tabindex="0"` and
  `aria-disabled="true"`, and suppress click actions. ARIA alone does not prevent navigation.
- **Content** — Keep the label in its own span. The leading icon and trailing count are optional.
  Hide decorative icons from assistive technology. If the count needs context, give the link a
  name including the visible label and meaning, such as `aria-label="Inbox, 12 unread messages"`.
  Update it with the count.
- **Narrow layouts** — Let rows grow with their labels. The count takes up to 40% of the inner
  width and wraps at the trailing edge. Prefer a short count such as `99+` for large totals and
  include the exact total in the accessible name. Omit decorative icons first when space is tight.
- **Alignment** — Keep tabular digits on the count. Both spans use
  `text-box: trim-both cap alphabetic` to center capital letters and digits against the icon.
  Browsers without support center the normal line boxes. Avoid pixel offsets that break with
  different fonts or zoom levels.

## React

```tsx
import { SidebarItem } from '@slop2gether/react/sidebar-item';

<SidebarItem href="/inbox" aria-current="page" count={12} aria-label="Inbox, 12 unread messages">
  Inbox
</SidebarItem>;
```

Pass a decorative SVG with `aria-hidden="true"` as `icon`. Use the children for the label.
Omit `count` to hide the count. Zero stays visible.

Pass `aria-disabled={true}` or `aria-disabled="true"` to keep the item focusable while blocking
navigation and click handlers. The item retains its label, count and current page state. Pass
`false` or `"false"` to restore the supplied `href` and handlers.
