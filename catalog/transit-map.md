# TransitMap

Trace a small network in stop order. Each column follows one line. Linked circles show where
riders can change lines. Offer [DepartureBoard](departure-board.md) or trip planning actions for
the chosen stop. Pair the map with [JourneyTimeline](journey-timeline.md) for a trip with times.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-transit-map" role="radiogroup" aria-label="Choose a stop">
    <div aria-hidden="true"><span>Tram 4</span><span>Ferry F2</span></div>
    <label>
      <input type="radio" name="stop" value="ropewalk" aria-label="Ropewalk, Tram 4" />
      <span aria-hidden="true">
        <span data-track="start"><i></i></span>
        <span></span>
      </span>
      <strong>Ropewalk</strong>
    </label>
    <label>
      <input
        type="radio"
        name="stop"
        value="market"
        aria-label="Fish Market, Tram 4, Ferry F2"
        checked
      />
      <span aria-hidden="true">
        <span data-track="end"><i></i></span>
        <span data-track="start"><i></i></span>
      </span>
      <strong>Fish Market</strong>
    </label>
    <label>
      <input type="radio" name="stop" value="pier" aria-label="East Pier, Ferry F2" />
      <span aria-hidden="true">
        <span></span>
        <span data-track="end"><i></i></span>
      </span>
      <strong>East Pier</strong>
    </label>
  </div>
</div>
```

- Use one radio name per map. Include the stop and its lines in each accessible name.
  Tap anywhere on a row or tab to the group and use the arrow keys to change stops.
  Keep navigation separate so riders can explore without leaving the map.
- Reserve a span per line in heading order. Draw each line from `data-track="start"` through
  `data-track="through"` to `data-track="end"`. Add an `i` marker only where the service stops.
- For a journey, set `data-journey` on the map. Inside each ridden track cell, place a
  `<span data-ride="through"></span>` before the optional marker. Use `start` for the top
  half-length segment and `end` for the bottom one, regardless of travel direction. Keep the
  full network in `data-track`. Thick strokes and filled circles trace the journey independently
  of the checked stop. Add a `small` inside the stop's `strong` for the start, each change and
  the destination. Include those instructions in the radio names.
- Set `--s2g-transit-map-width` to the share of the row reserved for line columns (default 54%).
  Keep line labels short and leave room for stop names and the focus outline.

## React

```tsx
import { useState } from 'react';
import { TransitMap } from '@slop2gether/react';

function HarbourMap() {
  const [stop, setStop] = useState('market');
  return (
    <TransitMap
      label="Choose a stop"
      lines={[
        { id: 'tram', label: 'Tram 4' },
        { id: 'ferry', label: 'Ferry F2' },
      ]}
      stops={[
        { id: 'ropewalk', label: 'Ropewalk', lines: ['tram'] },
        { id: 'market', label: 'Fish Market', lines: ['tram', 'ferry'] },
        { id: 'pier', label: 'East Pier', lines: ['ferry'] },
      ]}
      journey={[
        { line: 'tram', from: 'ropewalk', to: 'market' },
        { line: 'ferry', from: 'market', to: 'pier' },
      ]}
      value={stop}
      onValueChange={setStop}
    />
  );
}
```

Supply unique line and stop IDs. List stops in a shared order for all lines, including branches.
Each line runs between its first and last listed stop, passing intermediate rows without a
marker if the line ID is absent. The parent owns the selected stop ID.

Pass optional `journey` legs in travel order, using line and stop IDs. Each line must serve both
ends of its leg. Change lines at the same stop, with one visit per stop. The map traces each leg
in either direction. Localize `startLabel`, `changeLabel` and `endLabel` as needed. Selecting
a different stop leaves the journey intact.
