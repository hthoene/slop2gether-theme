# StatusBar

Keep document state and background work at the start of the bottom edge of an editor. Put
selection and zoom at the other end. Use [Toolbar](toolbar.md) for editing commands and
[Notice](notice.md) for errors that require a decision. Load the base and `status-bar.css`
or the full theme.

## HTML

Reserve a row below the scrolling canvas so the bar can wrap without covering the document.
Update just the affected fields. Use a named group around the bar and keep the live region
for save state separate from frequent selection changes.

```html
<div
  data-s2g-theme="keynote"
  style="display: grid; grid-template-rows: minmax(0, 1fr) auto; height: 100dvh"
>
  <main style="overflow: auto" tabindex="0" aria-label="Prints">Breakwater prints</main>
  <div class="s2g-status-bar" role="group" aria-label="Workspace status">
    <div class="s2g-status-bar-document">
      <div role="status">Saved</div>
      <div>Exporting print 2 of 3</div>
    </div>
    <div class="s2g-status-bar-view">
      <div>2 selected</div>
      <div class="s2g-status-bar-zoom" role="group" aria-label="Zoom">
        <output aria-label="Zoom">125%</output>
      </div>
    </div>
  </div>
</div>
```

For interactive zoom place two named `type="button"` elements around the output. Use a
minus and a plus SVG, hide both icons with `aria-hidden="true"` and update the canvas
and output together. At a limit, set `aria-disabled="true"` and guard the handler.

## React

```tsx
import { useState } from 'react';
import { StatusBar } from '@slop2gether/react/status-bar';

export function PrintPreview({ exporting }: { exporting: boolean }) {
  const [zoom, setZoom] = useState(100);

  return (
    <div>
      <div style={{ overflow: 'auto' }} tabIndex={0}>
        <img src="/cutter.svg" width={3 * zoom} alt="Red sail on the harbour cutter" />
      </div>
      <StatusBar
        documentStatus="Saved"
        activity={exporting ? 'Exporting SVG…' : undefined}
        selection="1 selected"
        zoom={{
          value: `${zoom}%`,
          controls: {
            onZoomOut: zoom > 50 ? () => setZoom(zoom - 25) : undefined,
            onZoomIn: zoom < 200 ? () => setZoom(zoom + 25) : undefined,
          },
        }}
      />
    </div>
  );
}
```

- **State** — Pass a short `documentStatus` and optional `activity`, `selection` and `zoom`.
  The editor owns the data and any tasks. Name the task in text. For measurable work add a
  named [Progress](progress.md) with a compact width. Announce milestones separately from
  progress ticks. See the [print editor](../examples/gallery/StatusBar.example.tsx) for a
  simulated save that preserves subsequent edits.
- **Zoom** — Supply a formatted `value` with its unit. Omit `controls` for a readout.
  Omit a callback to disable that direction while keeping focus at a limit. Tab and Shift+Tab
  move between buttons. Enter and Space activate them.
- **Localization** — Translate the root `aria-label`, `zoom.label`, `controls.zoomOutLabel`
  and `controls.zoomInLabel`. Native div props and the ref target the outer group.
- **Space** — Both groups wrap as units first, then individual fields wrap inside them.
  Keep essential facts first and reserve room for changing labels. Override
  `--s2g-status-bar-background` locally to match a panel (default `--s2g-surface`).
