# SeatMap

Let people choose several numbered seats in one section. Order rows from the stage towards the
back and keep the price next to each row. Use [Checkbox](checkbox.md) for independent choices
without a spatial relationship.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-seat-map">
    <div data-stage>Stage</div>
    <div role="grid" aria-label="Choose seats">
      <div role="row">
        <strong role="rowheader">A</strong>
        <div role="gridcell">
          <button type="button" aria-label="A, 1, Wheelchair space, £20" aria-pressed="false">
            <span><small aria-hidden="true">W</small>1</span>
          </button>
        </div>
        <div role="gridcell">
          <button
            type="button"
            aria-label="A, 2, Companion seat, £20"
            aria-pressed="true"
            tabindex="-1"
          >
            <span><small aria-hidden="true">C</small>2</span>
          </button>
        </div>
        <div role="gridcell">
          <button
            type="button"
            aria-label="A, 3, £20"
            aria-disabled="true"
            aria-pressed="false"
            tabindex="-1"
          >
            <span>3</span>
          </button>
        </div>
        <span role="gridcell">£20</span>
      </div>
    </div>
    <div data-legend>
      <span><i></i>Available</span>
      <span><i data-selected></i>Selected</span>
      <span><i data-unavailable></i>Taken</span>
      <span><strong>W</strong> Wheelchair space</span>
      <span><strong>C</strong> Companion seat</span>
    </div>
  </div>
</div>
```

- In HTML, wire one tab stop per grid. Move it with focus. Use arrows to move between seats,
  Home and End for the row edges and Ctrl+Home and Ctrl+End for the grid edges.
- Toggle `aria-pressed` on click, Enter or Space. Keep taken seats reachable for inspection
  and block activation when `aria-disabled="true"`. Include row, number and price in each name.
- Use short row and seat labels. Increase `--s2g-seat-map-price-width` (default `4ch`) for longer
  prices. Add `data-aisle` to the first row behind a walkway. Split large venues into sections
  so people can compare prices and positions without scrolling sideways.

## React

```tsx
import { useState } from 'react';
import { SeatMap } from '@slop2gether/react';

function Stalls() {
  const [ids, setIds] = useState<string[]>([]);
  return (
    <>
      <SeatMap
        label="Choose seats"
        rows={[
          {
            label: 'A',
            price: '£20',
            seats: [
              { id: 'A1', label: '1', kind: 'wheelchair' },
              { id: 'A2', label: '2', kind: 'companion' },
              { id: 'A3', label: '3', unavailable: true },
            ],
          },
        ]}
        value={ids}
        onValueChange={setIds}
      />
      <output>
        {ids.join(', ')} Total £{ids.length * 20}
      </output>
    </>
  );
}
```

Supply unique row labels and seat IDs. Set `aisleBefore` for the first row after an aisle.
Translate the stage name with `stage` and the legend with `labels` (`available`, `selected`,
`unavailable`, optional `wheelchair` and `companion`). Set `kind` to show W or C above the number
and include its meaning in both the legend and the button name. Keep pairing rules in the
application. For group searches, count both places in the group size and check that the
associated seat and space are adjacent and available for the same performance.

Keep selected IDs in the parent and derive the total from current prices.
Reconcile the selection when availability changes. Selecting a seat does not reserve it.
