# Pagination

Place a named navigation region next to a list or table with a known page count. Use
`components/pagination.css` with the base. Keep filters, sort order and edits in the application.

```html
<div data-s2g-theme="daylight">
  <nav class="s2g-pagination" aria-label="Issue archive">
    <button type="button" aria-label="First page" aria-disabled="true">«</button>
    <button type="button" aria-label="Previous page" aria-disabled="true">‹</button>
    <span class="s2g-pagination-pages">
      <span>
        <button type="button" aria-label="Page 1" aria-current="page">1</button>
        <button type="button" aria-label="Page 2">2</button>
        <button type="button" aria-label="Page 3">3</button>
        <button type="button" aria-label="Page 4">4</button>
        <button type="button" aria-label="Page 5">5</button>
        <span aria-hidden="true">…</span>
        <button type="button" aria-label="Page 24">24</button>
      </span>
    </span>
    <span dir="ltr">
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
    <span id="page-error" class="s2g-pagination-error" aria-live="polite"></span>
    <button type="button" aria-label="Next page">›</button>
    <button type="button" aria-label="Last page">»</button>
  </nav>
  <p role="status">Showing 1–3 of 72 issues</p>
</div>
```

- **State** — Number pages from 1. Hide page controls for zero or one page. After filtering, reset
  or clamp the page before reading results. Keep the field, its maximum, the total and the
  result status in sync. Place the navigation outside other forms to isolate validation.
- **Interaction** — Wire the four directional buttons. Keep unavailable actions focusable
  with `aria-disabled="true"` and guard their handlers. Tab moves between controls. Enter or
  Space activates a button. In the field, type a page or use Up and Down, then press Enter.
  Escape or leaving the field cancels an uncommitted edit.
- **Validation** — On Enter, read `input.validity.valid` without opening a browser prompt. If the
  field is empty, fractional or out of range, keep focus, the draft and the current results.
  Set `aria-invalid="true"` and `aria-describedby="page-error"` on the input. Insert the following
  message into the existing live region, using the current maximum and a unique ID per navigation.
  Clear the message and both attributes on edit, cancellation or successful submission.

  ```html
  <span class="s2g-notice" data-variant="error" dir="auto">Enter a whole number from 1 to 24.</span>
  ```

- **Layout** — Below 18rem of available width, the first and last arrows disappear. The field
  still reaches any page. Set its width for the longest page number. The current page follows
  `--s2g-accent` on the theme container, along with primary actions and other selections.

## Items per page

To offer page sizes, wrap the existing page controls inside the nav in a
`.s2g-pagination-controls` div. Insert this group before that div, using a unique ID.
Connect the [Select](select.md) with `connectSelect` for themed keyboard and pointer selection.
The groups wrap independently when space is limited.

```html
<div class="s2g-pagination-size">
  <label for="issue-size">Issues per page</label>
  <select id="issue-size" class="s2g-select">
    <option value="3">3</option>
    <option value="5">5</option>
    <option value="10">10</option>
  </select>
</div>
```

On change, recalculate the page count, links and visible range together. Keep the size selector
available on a single page so users can switch back. Hide the whole nav for empty results.

## Numbered pages

The `.s2g-pagination-pages` group is optional. Omit it for field-only navigation. To enable it,
call `connectPageNumbers(group)` from `@slop2gether/theme/components/pagination.mjs` after
mounting and call its returned cleanup on removal. It shows the numbers in place of the field
and outer arrows only when the full row fits. While the field has focus, widening the layout
keeps the draft and any validation message visible. After a valid Enter or Escape, focus moves
to the current page if the numbers fit. Leaving the field also restores the responsive layout
without taking focus away from the next control.

Show up to seven slots. Keep both ends and the immediate neighbors visible, with a noninteractive
ellipsis for each omitted range. Mark the current page control with `aria-current="page"` and ignore
repeat activation. Keep focus on the chosen page as the range shifts.

## Page links

When results have stable URLs, replace the number and arrow buttons with anchors. Include
active filters and sorting in each URL. Keep the current page link copyable. For unavailable
arrows, omit `href` and retain keyboard focus with `role="link"`, `tabindex="0"` and
`aria-disabled="true"`. Enter follows an available link.

```html
<a role="link" tabindex="0" aria-label="Previous page" aria-disabled="true">‹</a>
<a href="?page=1" aria-label="Page 1" aria-current="page">1</a>
<a href="?page=2" aria-label="Page 2">2</a>
<a href="?page=2" aria-label="Next page">›</a>
```

## React

```tsx
import { useState } from 'react';
import { Pagination } from '@slop2gether/react/pagination';

export function Archive({ issues }: { issues: string[] }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const pageCount = Math.ceil(issues.length / size);
  const current = Math.min(page, pageCount || 1);
  const start = (current - 1) * size;

  function changeSize(next: number) {
    setSize(next);
    setPage(Math.floor(start / next) + 1);
  }

  return (
    <>
      <ul>
        {issues.slice(start, start + size).map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
      <Pagination
        aria-label="Issue archive"
        page={current}
        pageCount={pageCount}
        onPageChange={setPage}
        pageSize={{ value: size, options: [10, 25, 50], onChange: changeSize }}
        labels={{ pageSize: 'Issues per page' }}
      />
      <p role="status">{pageCount ? `Page ${current} of ${pageCount}` : 'No issues'}</p>
    </>
  );
}
```

Set `aria-disabled="true"` on `Pagination` to lock the page and page size while keeping the
controls focusable. The field becomes read-only and links lose their destinations until unlocked.

The optional `pageSize` is controlled. Supply distinct positive integer options including the
current value. Its `onChange` receives the new size. The example keeps the first visible issue
on the new page. Translate “Items per page” with `labels.pageSize`.

Set `showPageNumbers` to offer page numbers when they fit. Set `pageLabel` to translate
their accessible names, for example `pageLabel={(number) => "Go to page " + number}`.

Pass `pageHref={(number) => "/archive?page=" + number}` to render links for numbers and
arrows. Read the initial page from the URL so a copied link opens the same results. Plain
clicks and Enter still use `onPageChange` for in-place navigation, including jumps from the
field. Update the URL there if needed. Modified clicks, middle clicks and the context menu
keep their browser behavior. Omit `pageHref` to use buttons.

`page` is controlled. `onPageChange` receives a different, valid page number. Use the optional
`labels` object to translate `first`, `previous`, `page`, `next` and `last`. Include the Enter
instruction in the field label. Use `labels.rangeError` to translate the inline validation message,
for example `labels={{ rangeError: (max) => "Choose a whole number from 1 to " + max + "." }}`.
Native props, local token overrides and the ref target the nav.
