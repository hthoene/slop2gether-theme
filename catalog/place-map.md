# PlaceMap

Help visitors find a place on your own site plan and in a matching list. Both always show the
same places and the same selection. Use [TransitMap](transit-map.md) for stops on a line and
[SeatMap](seat-map.md) for numbered seats. Load the base and `components/place-map.css`.

## HTML

This static plan shows the markers and the list. Use React for search, grouping and zoom.
Position each marker in the coordinates of the drawing.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-place-map" data-view="split">
    <div data-panel>
      <div data-list>
        <ul role="list" aria-label="Places">
          <li>
            <button type="button" data-row="kiln" aria-expanded="true">
              <span data-symbol aria-hidden="true">K</span>
              <strong>Bottle Kiln</strong>
              <span data-summary><span>Workshop</span><span>Open until 16:00</span></span>
            </button>
            <div data-details>Level entrance from the yard.</div>
          </li>
        </ul>
      </div>
    </div>
    <div data-map>
      <div class="s2g-zoomable-canvas">
        <div class="s2g-zoomable-canvas-viewport">
          <div class="s2g-zoomable-canvas-artwork" style="width: 400px; height: 300px">
            <svg viewBox="0 0 400 300" role="img" aria-label="Pottery yard with one kiln">
              <rect width="400" height="300" fill="#dfe3cd" />
              <circle cx="210" cy="140" r="46" fill="#b98d74" />
            </svg>
            <div data-markers>
              <div style="left: 210px; top: 140px">
                <button
                  type="button"
                  data-place="kiln"
                  aria-pressed="true"
                  aria-label="Bottle Kiln, Workshop"
                >
                  <span data-symbol>K</span>
                  <bdi data-name>Bottle Kiln</bdi>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

## React

```tsx
import { useState } from 'react';
import { PlaceMap } from '@slop2gether/react/place-map';

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={path} />
  </svg>
);
const categories = [
  { id: 'workshop', label: 'Workshop', icon: icon('M5 20V10l7-6 7 6v10z') },
  { id: 'food', label: 'Food', icon: icon('M5 8h11v6a5 5 0 0 1-11 0zM16 10h4v4h-4') },
];
const places = [
  {
    id: 'kiln',
    name: 'Bottle Kiln',
    category: 'workshop',
    x: 210,
    y: 140,
    keywords: 'pottery firing',
    summary: 'Open until 16:00',
    details: 'Level entrance from the yard.',
  },
  { id: 'cafe', name: 'Yard Café', category: 'food', x: 320, y: 220, summary: 'Open until 17:00' },
];

export function PotteryYard() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <PlaceMap
      label="Pottery yard"
      width={400}
      height={300}
      places={places}
      categories={categories}
      value={selected}
      onValueChange={setSelected}
    >
      <svg viewBox="0 0 400 300" role="img" aria-label="Pottery yard with a kiln and a café">
        <rect width="400" height="300" fill="#dfe3cd" />
        <circle cx="210" cy="140" r="46" fill="#b98d74" />
        <rect x="280" y="190" width="80" height="60" fill="#8f654e" />
      </svg>
    </PlaceMap>
  );
}
```

- **Drawing** — Pass one image or SVG as the child with its `width` and `height`. The component
  loads no map service. Use drawings and photographs you may publish. To keep SVG labels legible
  at every zoom level, divide their font size by `--s2g-zoomable-canvas-scale`.
- **Places** — Give each place a stable `id` and a position in drawing coordinates. Put the fact
  that decides a visit, such as opening hours, in `summary`. Use `details` for the rest, for
  example a [DescriptionList](description-list.md). `keywords` adds words to the search.
- **Categories** — Choose a distinct symbol for each. With two or more, the category filter pairs
  every symbol with its label and explains the markers without relying on color.
- **Selection** — Control `value` and `onValueChange`. A change from either side or from your
  app marks the place and opens its details in the list. The map moves only if the marker is out
  of view and zooms in if the place shares a marker with others.
- **Groups** — Markers keep a 44 px target. Places that would overlap share a marker with their
  count. Opening it zooms until they separate. Places on the same spot spread around it.
  Escape gathers them again. Plan for up to a few hundred places.
- **Filters** — Search ignores case and accents and needs every word. Add your own controls with
  `filters`, pass only the matching `places` and clear your state in `onFiltersReset`. The
  empty result offers one button that resets everything.
- **Keyboard** — The list offers every place and detail. It comes before the map when both are
  side by side. In the sheet layout, the button that opens it follows the map. Markers are named
  buttons. See [ZoomableCanvas](zoomable-canvas.md) for pan and zoom keys.
- **Phones** — When the component is narrower than 704 px, the list opens in a
  [BottomSheet](bottom-sheet.md) from a marker or the button below the map. A selection from your
  app leaves the sheet closed. The selected marker stays visible above it. Tap another marker
  beside the sheet to switch. On any touchscreen one finger scrolls the page and two fingers move
  the map. Set `view` to `split` or `sheet` to fix a layout.
- **Adaptation** — Translate `labels`, including `labels.sheet` and `labels.canvas`. Set
  `--s2g-place-map-height`, `--s2g-place-map-list-width`, `--s2g-place-map-sheet-height`
  (normally `48dvb`) and `--s2g-place-map-background`.
