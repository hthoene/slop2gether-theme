# PullToRefresh

Use for a scrollable mobile list that people check for changes. Keep the last good data
visible while refreshing and after a failure. Load the base and `pull-to-refresh.css`,
which includes [Button](button.md). Use a standalone button for a page without a list.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-pull-to-refresh" data-state="idle">
    <div class="s2g-pull-to-refresh-bar">
      <span role="status">Pull down to refresh</span>
      <button class="s2g-button" type="button"><span>Refresh</span></button>
    </div>
    <div class="s2g-pull-to-refresh-list" role="region" aria-label="Tide gauges" tabindex="0">
      <ul>
        <li>North weir · 162 cm</li>
        <li>Swan steps · 141 cm</li>
      </ul>
    </div>
  </div>
</div>
```

CSS supplies the layout. In your script, track a single downward touch starting at the top
of the region. Set `--s2g-pull-progress` on the bar from 0 to 1 as the finger moves.
Update the status and `data-state` from `pulling` to `ready` at the threshold. Only prevent
default scrolling for that downward gesture. Reset on cancellation or release.
Route a qualifying release and a button click to the same operation.

While `refreshing`, guard against duplicate requests, set `aria-busy="true"` on the region
and button and `aria-disabled="true"` on the button. Keep focus in place. Update the status
outside the busy region. Remove these attributes once settled, announce `success` or `error`
in plain language and change the action to Retry after a failure.

## React

```tsx
import { useState } from 'react';
import { PullToRefresh } from '@slop2gether/react/pull-to-refresh';

type Gauge = { name: string; level: number };

export function TideGauges({ initial, load }: { initial: Gauge[]; load: () => Promise<Gauge[]> }) {
  const [gauges, setGauges] = useState(initial);
  return (
    <PullToRefresh
      label="Tide gauges"
      onRefresh={async () => setGauges(await load())}
      labels={{ error: 'Station link lost' }}
    >
      <ul>
        {gauges.map(({ name, level }) => (
          <li key={name}>
            {name} · {level} cm
          </li>
        ))}
      </ul>
    </PullToRefresh>
  );
}
```

- Give the scroll region a unique accessible `label`. The ref and native attributes target
  the outer div. Put the list directly inside the region without a nested scroll area.
  Adjust `--s2g-pull-to-refresh-height` to change the maximum list height (default
  `min(55dvh, 24rem)`).
- At the top, pull down and release after `threshold` CSS pixels (default 72). Pull back
  below the threshold to cancel. A gesture that starts farther down scrolls normally.
  Mouse and touch users can press the button at any position. Tab to it and press Enter
  or Space to refresh, or Tab to the list and scroll with the arrow keys.
- Return a promise from `onRefresh`. Resolve after updating the data, reject on failure.
  Keep stable item keys to preserve input and focus. Localize the `idle`, `pulling`, `ready`,
  `refreshing`, `success`, `error`, `refresh` and `retry` strings through `labels`.
