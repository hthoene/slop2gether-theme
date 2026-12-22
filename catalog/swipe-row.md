# SwipeRow

Use a swipe row for secondary actions on an item in a mobile list. Keep the primary task
visible. Use [ResultRow](result-row.md) for a direct link and an independent save action,
or [ReorderableList](reorderable-list.md) to move items.

```html
<div data-s2g-theme="daylight">
  <ul class="s2g-swipe-list" aria-label="Harbour recordings">
    <li class="s2g-swipe-row">
      <div class="s2g-swipe-row-track">
        <div class="s2g-swipe-row-content">Bell buoy</div>
        <div class="s2g-swipe-row-controls">
          <button
            type="button"
            class="s2g-button s2g-icon-button"
            aria-label="Actions for Bell buoy"
            aria-expanded="false"
            aria-controls="buoy-actions"
          >
            <span aria-hidden="true">…</span>
          </button>
          <div class="s2g-swipe-row-actions" id="buoy-actions">
            <button type="button" class="s2g-button" aria-label="Archive Bell buoy">Archive</button>
          </div>
        </div>
      </div>
    </li>
  </ul>
</div>
```

- Keep the toggle visible. Give it a localized name that identifies the item. Use a unique
  ID for its actions. Keep labels short and limit each row to one or two actions.
- In plain HTML, wire the toggle's click to change `aria-expanded`. CSS reserves space and
  hides closed actions from view, assistive technology and Tab navigation. Focus the toggle
  on Escape and collapse the actions. Keep native button behavior for Enter and Space.
- On the track, handle a primary pointer moving mainly horizontally. Reveal on release
  toward the start of the line (left in English), close in reverse and ignore cancellation,
  small movements and vertical drags. Leave scrolling and pinch zoom to the browser.
  Never run the action from the swipe. Keep text selection and editing outside the track.
- Use stable keys. When an item leaves the list, keep an undo button in its place and move
  focus to it. Restore the original item and focus its toggle on undo. Keep recovery available
  long enough to act and show failures in place.

## React

```tsx
import { useState } from 'react';
import { Button, SwipeRow } from '@slop2gether/react';

export function TakeList({ archive }: { archive: (title: string) => void }) {
  const [open, setOpen] = useState<string>();

  return (
    <ul className="s2g-swipe-list" aria-label="Harbour recordings">
      {['Bell buoy', 'Fog horn'].map((title) => (
        <SwipeRow
          key={title}
          actionsLabel={`Actions for ${title}`}
          open={open === title}
          onOpenChange={(next) => setOpen(next ? title : undefined)}
          actions={
            <Button aria-label={`Archive ${title}`} onClick={() => archive(title)}>
              Archive
            </Button>
          }
        >
          {title}
        </SwipeRow>
      ))}
    </ul>
  );
}
```

React handles swipes, the toggle and Escape. Use one open item ID to close any previous
row. The application owns the action, its result and undo. Native attributes and the ref
target the `li`. Set `--s2g-swipe-row-padding` for local block padding. Load
`@slop2gether/theme/base.css` and `@slop2gether/theme/components/swipe-row.css`
for standalone use. The latter includes [IconButton](icon-button.md) and [Button](button.md).
