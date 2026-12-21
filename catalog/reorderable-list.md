# ReorderableList

Use for a short ordered collection whose sequence the user controls, such as newsletter
sections. Load `components/reorderable-list.css` with `base.css`. Keep the DOM, numbers and
saved order in sync. Give each list a name and each entry a distinct label.

## HTML

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-reorderable-list" role="list" aria-label="Newsletter sections" id="sections">
    <li>
      <span>1</span>
      <span>Studio news</span>
      <div>
        <button type="button" aria-label="Move Studio news up" aria-disabled="true">↑</button>
        <button type="button" aria-label="Move Studio news down">↓</button>
      </div>
    </li>
    <li>
      <span>2</span>
      <span>Artist interview</span>
      <div>
        <button type="button" aria-label="Move Artist interview up">↑</button>
        <button type="button" aria-label="Move Artist interview down" aria-disabled="true">
          ↓
        </button>
      </div>
    </li>
  </ol>
  <span class="s2g-reorderable-list-status" role="status" aria-atomic="true"></span>
</div>
<script>
  const list = document.getElementById('sections');
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const row = button.closest('li');
    if (button === button.parentElement.querySelector('button')) {
      row.previousElementSibling.before(row);
    } else {
      row.nextElementSibling.after(row);
    }
    const rows = [...list.children];
    rows.forEach((entry, index) => {
      entry.firstElementChild.textContent = index + 1;
      const [up, down] = entry.querySelectorAll('button');
      up.setAttribute('aria-disabled', String(index === 0));
      down.setAttribute('aria-disabled', String(index === rows.length - 1));
    });
    button.focus();
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const label = row.children[1].textContent;
    list.nextElementSibling.textContent = `${label} moved to position ${rows.indexOf(row) + 1} of ${rows.length}.`;
  });
</script>
```

- Tab or Shift+Tab between controls. Press Enter or Space, or tap an arrow, to move one place.
  Keep focus on the same action for the same entry and announce its new position.
- Mark unavailable directions with `aria-disabled="true"` and guard activation in code so the
  button stays focusable at the boundary. For one entry, disable both directions. Omit empty lists.
- The focused row highlights its position. Below 18em of list width the buttons move below the
  label. Adjust `--s2g-reorderable-list-gap` and `--s2g-reorderable-list-radius` locally.

For pointer dragging, add an `aria-hidden="true"` SVG with class `.s2g-reorderable-list-grip`
before the two buttons in each group. Keep the buttons as the keyboard and single-tap alternative.
Capture the primary pointer on the grip only so the rest of the row still scrolls. Mark the source `li` with
`data-dragging` and the target `li` with `data-drop="before"` or `data-drop="after"`. Clear both
on release, Escape, pointer cancellation or lost capture. Only commit and announce a changed
position on release inside the list.

## React

```tsx
import { useState } from 'react';
import { ReorderableList } from '@slop2gether/react/reorderable-list';

export function SectionOrder() {
  const [sections, setSections] = useState([
    { id: 'news', label: 'Studio news' },
    { id: 'interview', label: 'Artist interview' },
  ]);

  return (
    <ReorderableList aria-label="Newsletter sections" items={sections} onReorder={setSections} />
  );
}
```

React adds a six-dot grip when there are at least two entries. Drag it past another row’s
midpoint and release at the highlighted position. Escape or releasing outside the list cancels
the move. Both dragging and the buttons use the same `onReorder` and `moveMessage` callbacks.

Use a unique, stable string `id` for each entry. Apply the new array from `onReorder` immediately
and persist the sequence of IDs in the application. The original array is unchanged. Localize
button names with `moveLabel(item, direction)` (`up` or `down`) and announcements with
`moveMessage(item, position, total)` (one-based position). Native props and the forwarded ref
target the ordered list. An empty array renders nothing.
