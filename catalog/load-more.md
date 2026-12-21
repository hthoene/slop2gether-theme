# LoadMore

Append batches when people need to keep earlier results in view. Use [Pagination](pagination.md)
for direct access to numbered pages. Load the base and `components/load-more.css`, which includes
[Button](button.md) and [Notice](notice.md).

```html
<div data-s2g-theme="keynote">
  <div class="s2g-load-more" style="--s2g-load-more-padding: var(--s2g-space-3)">
    <ul role="list" aria-label="Workshops" id="workshops">
      <li tabindex="-1">Sketching outdoors</li>
      <li tabindex="-1">Mixing watercolors</li>
    </ul>
    <button
      type="button"
      class="s2g-button"
      aria-controls="workshops"
      aria-describedby="workshop-status"
    >
      <span aria-hidden="false">Load more</span>
      <span aria-hidden="true">Try again</span>
    </button>
    <div role="status" aria-atomic="true" id="workshop-status">Showing 2 of 6 workshops</div>
  </div>
</div>
```

- **Request** — Listen for a click, including native Enter and Space activation. Set
  `aria-disabled="true"` and `aria-busy="true"` on the button and ignore further clicks until
  the request settles. Keep both labels in the grid to reserve space for the longer translation.
- **Feedback** — Keep the status mounted. Announce loading, then the number added and the new
  total shown. Keep the list outside the live region to avoid reading every result again.
- **Success** — Append list items in order. If focus is still on the button, focus the first
  new item with `focus({ preventScroll: true })`. Clear both button attributes. After the last
  batch remove the button and include completion in the message.
- **Error** — Keep the results and cursor. Clear both button attributes, swap the labels'
  `aria-hidden` values and put an error [Notice](notice.md) inside the status. Retry the same
  request. Discard outdated responses when the search changes.

## React

```tsx
import { LoadMore, type LoadMoreProps } from '@slop2gether/react/load-more';

type WorkshopResultsProps = Pick<LoadMoreProps, 'state' | 'message' | 'onLoadMore'> & {
  workshops: { id: string; title: string }[];
};

export function WorkshopResults({ workshops, ...request }: WorkshopResultsProps) {
  return (
    <LoadMore
      {...request}
      aria-label="Workshops"
      items={workshops.map(({ id, title }) => ({ id, content: title }))}
      labels={{ load: 'More workshops', retry: 'Try again', error: 'Could not load workshops' }}
    />
  );
}
```

Pass the complete visible array with stable IDs. Each `content` accepts a React node.
In `onLoadMore`, set `state` to `loading` immediately. On success append the batch and set
`ready` or `complete` together. On failure set `error`. Supply a localized `message` for each
state, such as “2 added · Showing 4 of 6 workshops”. The list receives `aria-label`. The ref,
class and style target the wrapper. See the [interactive example](../examples/gallery/LoadMore.example.tsx)
for a local request with an optional one-time failure.
