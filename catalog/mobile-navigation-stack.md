# MobileNavigationStack

Open one screen at a time in a narrow workspace. A fixed [MobileAppBar](mobile-app-bar.md)
keeps the return action visible as each screen scrolls. For switching between independent
top-level destinations, use [BottomNavigation](bottom-navigation.md).

## HTML

Load the base and `mobile-navigation-stack.css`, which imports the app bar styles.
Keep the overview in the DOM while a detail is open.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-mobile-navigation-stack">
    <div
      class="s2g-mobile-navigation-screen"
      role="group"
      aria-label="Sound checks"
      tabindex="-1"
      hidden
    >
      <header class="s2g-mobile-app-bar">
        <div class="s2g-mobile-app-bar-title"><h1>Sound checks</h1></div>
      </header>
      <div class="s2g-mobile-navigation-body" tabindex="0">
        <button type="button">Cedar Trio</button>
      </div>
    </div>
    <div class="s2g-mobile-navigation-screen" role="group" aria-label="Cedar Trio" tabindex="-1">
      <header class="s2g-mobile-app-bar">
        <button type="button" aria-label="Back to Sound checks">Back</button>
        <div class="s2g-mobile-app-bar-title"><h1>Cedar Trio</h1></div>
      </header>
      <div class="s2g-mobile-navigation-body" tabindex="0">
        <p>Keep the piano lid on the short stick.</p>
        <button type="button">Input list</button>
      </div>
    </div>
  </div>
</div>
```

In your navigation handler, store the opener, hide the current screen with `hidden` and
focus the next group. On Back, reveal the previous group and focus its opener with
`preventScroll: true`. Fall back to the group if the opener is gone. Keep each scrolling
body and its controls mounted. Give each screen its own form and unique field IDs.

## React

```tsx
import { useState } from 'react';
import {
  MobileNavigationStack,
  type MobileStackScreen,
} from '@slop2gether/react/mobile-navigation-stack';

export function SoundChecks() {
  const [depth, setDepth] = useState(0);
  const screens: MobileStackScreen[] = [
    {
      id: 'cedar',
      heading: 'Cedar Trio',
      children: (
        <button type="button" onClick={() => setDepth(2)}>
          Input list
        </button>
      ),
    },
    { id: 'channels', heading: 'Input list', children: <p>1. Piano left · 2. Piano right</p> },
  ];
  return (
    <MobileNavigationStack
      root={{
        id: 'schedule',
        heading: 'Sound checks',
        children: (
          <button type="button" onClick={() => setDepth(1)}>
            Cedar Trio
          </button>
        ),
      }}
      path={screens.slice(0, depth)}
      onBack={() => setDepth((level) => Math.max(0, level - 1))}
    />
  );
}
```

- **State** — Supply a permanent `root` and a controlled `path` ordered from parent to child.
  Use stable, distinct screen IDs. Each screen accepts a heading, optional app bar `actions`
  and body `children`. Set `headingAs` to match the surrounding hierarchy (default `h1`).
- **Return** — Back and an unhandled Escape call `onBack` only below the root. Remove the last
  entry. Localize `backLabel` with a function receiving the previous heading. The application
  owns URLs and browser history. Handle system navigation in the same router as the path.
- **Focus** — Only the top screen is visible and reachable. A new screen receives focus on its
  named group. Tab reaches the bar and scrollable body. Returning restores the opener without
  moving the scroll position. Avoid automatic focus on mount in child views.
- **Drafts** — Removing a screen unmounts it. Keep edits that should survive reopening above
  the stack, keyed by record, as in the [sound check schedule](../examples/gallery/MobileNavigationStack.example.tsx).
  Store them separately for persistence across reloads.
- **Sizing** — The outer div accepts native props and the forwarded ref. Set
  `--s2g-mobile-navigation-height` locally for embedded views (default `100dvh`).
  The body accounts for side and bottom safe areas. Motion follows the device preference.
