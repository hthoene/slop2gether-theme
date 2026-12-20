# Pagination

Place a named navigation region next to a list or table with a known page count. Use
`components/pagination.css` with the base. Keep filters, sort order and edits in the application.

```html
<div data-s2g-theme="daylight">
  <nav class="s2g-pagination" aria-label="Issue archive">
    <button type="button" aria-label="First page" aria-disabled="true">«</button>
    <button type="button" aria-label="Previous page" aria-disabled="true">‹</button>
    <span>
      <input
        type="number"
        inputmode="numeric"
        enterkeyhint="go"
        aria-label="Page number, press Enter to go"
        aria-current="page"
        min="1"
        max="24"
        required
        value="1"
      />
      <span>/ 24</span>
    </span>
    <button type="button" aria-label="Next page">›</button>
    <button type="button" aria-label="Last page">»</button>
  </nav>
  <p role="status">Showing 1–3 of 72 issues</p>
</div>
```

- **State** — Number pages from 1. Hide navigation for zero or one page. After filtering, reset
  or clamp the page before reading results. Keep the field, its maximum, the total and the
  result status in sync. Place the navigation outside other forms to isolate validation.
- **Interaction** — Wire the four buttons in the order shown. Keep unavailable actions focusable
  with `aria-disabled="true"` and guard their handlers. Tab moves between controls. Enter or
  Space activates a button. In the field, type a page or use Up and Down, then press Enter.
  Validate the range before updating results. Escape or leaving the field cancels an uncommitted edit.
- **Layout** — Below 18rem of available width, the first and last buttons disappear. The field
  still reaches any page. Set its width for the longest page number. Override `--s2g-primary`
  and `--s2g-on-primary` together on the navigation to change the current page treatment locally.

## React

```tsx
import { useState } from 'react';
import { Pagination } from '@slop2gether/react/pagination';

export function Archive({ issues }: { issues: string[] }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(issues.length / 10);
  const current = Math.min(page, pageCount || 1);
  const start = (current - 1) * 10;

  return (
    <>
      <ul>
        {issues.slice(start, start + 10).map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
      <Pagination
        aria-label="Issue archive"
        page={current}
        pageCount={pageCount}
        onPageChange={setPage}
      />
      <p role="status">{pageCount ? `Page ${current} of ${pageCount}` : 'No issues'}</p>
    </>
  );
}
```

`page` is controlled. `onPageChange` receives a different, valid page number. Use the optional
`labels` object to translate `first`, `previous`, `page`, `next` and `last`. Include the Enter
instruction in the field label. Native props, local token overrides and the ref target the nav.
