# PreviousNext

Close a chapter, an entry or a search result with its neighbors. Name both destinations so
people can decide before they leave. Use [Pagination](pagination.md) for numbered pages of a
list and [RelatedReading](related-reading.md) for links chosen by subject.

```html
<div data-s2g-theme="daylight">
  <nav class="s2g-previous-next" aria-label="Walks near the station">
    <div>
      <p>2 of 5 walks</p>
      <a rel="prev" href="/walks/mill-lane"
        ><span>Previous</span> <strong>Mill Lane loop</strong></a
      >
      <a rel="next" href="/walks/old-quarry">
        <span>Next</span> <strong>Down to the old quarry</strong>
      </a>
    </div>
  </nav>
</div>
```

Load the base and `components/previous-next.css`.

- Keep the order people came with. After a search, step through the matches and say so in the
  position, such as “3 of 7 matches for slate”. Carry the search in each `href`.
- Leave out the link at either end. The other one keeps its side.
- On narrow screens the position moves above the two links. Long names wrap.
- Set `--s2g-previous-next-title-size` (default `var(--s2g-font-size-lg)`) or
  `--s2g-previous-next-padding` (default `var(--s2g-space-4)`) to fit the page.
- When a link replaces the page without a reload, move focus to the new heading and update
  the document title.

## React

```tsx
import { PreviousNext } from '@slop2gether/react/previous-next';

<PreviousNext
  aria-label="Walks near the station"
  position="2 of 5 walks"
  previous={{ href: '/walks/mill-lane', title: 'Mill Lane loop' }}
  next={{ href: '/walks/old-quarry', title: 'Down to the old quarry' }}
/>;
```

`previous` and `next` accept native link attributes. Translate the captions with
`previousLabel` and `nextLabel`. Without either link the component renders nothing.
Other native attributes and the ref target the navigation.
