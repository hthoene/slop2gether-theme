# Newsletter settings

From the repository root, run `npm ci --ignore-scripts` and `npm run example`. Open
`examples/newsletters/dist/keynote.html` or `daylight.html` directly. Both pages render the
same React tree. Each list keeps its own draft when you switch lists or toggle **Dark mode**.
**Save changes** updates only the current list. **Reset** restores its last saved details or
the initial values if you haven't saved yet. Reloading the page clears both drafts and saves.

## Reuse in a React app

1. [Install the two packages](../../AGENTS.md#install-local-packages). Bring
   [Newsletters.tsx](Newsletters.tsx), [Landscape.tsx](Landscape.tsx) and
   [newsletters.css](newsletters.css) into your app. Import the stylesheet once through a bundler
   that resolves npm CSS imports. It loads `@slop2gether/theme`.
2. Render `<Newsletters initialMode="daylight" />` or pass `"keynote"`. Keep the shared
   `data-s2g-theme` wrapper. Adjust `--s2g-control-height` on `.dispatch` to change the height of
   sidebar links, fields and buttons only within this screen.
3. Replace the sample lists, hash navigation and in-memory save handler with your app's data,
   routes and persistence. Keep `aria-current` and subscriber counts in sync with navigation.
   Report success only after saving.

The build pre-renders both states so the screenshot tool can capture them without running scripts.

```sh
node tools/screenshot/index.mjs examples/newsletters/dist/keynote.html --width 1056 --height 768
node tools/screenshot/index.mjs examples/newsletters/dist/daylight.html --width 1056 --height 768
```
