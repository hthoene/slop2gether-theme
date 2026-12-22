# ZoomableCanvas

Inspect a fixed-size drawing, map or proof. Keep the whole artwork one action away while
checking details at their original size. The [StatusBar](status-bar.md) stays outside the
moving area. Load the base and `zoomable-canvas.css` or the full theme.

## HTML

This static preview shows the artwork at 100%. For navigation, supply the behavior
described below or use React. Keep the artwork non-interactive and provide a text alternative.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-zoomable-canvas">
    <div class="s2g-zoomable-canvas-viewport">
      <div class="s2g-zoomable-canvas-artwork" style="width: 240px; height: 160px">
        <svg viewBox="0 0 240 160" role="img" aria-label="Red sail on a blue sea">
          <rect width="240" height="160" fill="#fff6db" />
          <path fill="#cc4327" d="M126 12v106H46Z" />
          <path fill="#165470" d="M0 126h240v34H0Z" />
        </svg>
      </div>
    </div>
  </div>
</div>
```

For an interactive version, name the viewport, give it `tabindex="0"` and explain the
shortcuts with `aria-describedby`. Transform the centered artwork with
`translate(x, y) scale(factor)`. Measure the viewport after resizing. For Fit, use 92% of
the smaller of the two viewport-to-artwork ratios and reset both offsets to zero.
Add the status bar with native Fit and 100% [buttons](button.md) in the selection slot,
a named zoom output and zoom buttons. Update the readout and artwork together.

## React

```tsx
import { ZoomableCanvas } from '@slop2gether/react/zoomable-canvas';

export function RailProof() {
  return (
    <ZoomableCanvas width={960} height={540} label="Port Alder rail map">
      <svg viewBox="0 0 960 540" role="img" aria-label="Coast line from Orchard to East Pier">
        <rect width="960" height="540" fill="#fff6db" />
        <path
          stroke="#cc4327"
          strokeWidth="14"
          fill="none"
          d="M74 321H270L345 246H680L757 169H886"
        />
        <g fill="#142f43" fontSize="24">
          <text x="74" y="295">
            Orchard
          </text>
          <text x="886" y="143" textAnchor="end">
            East Pier
          </text>
        </g>
      </svg>
    </ZoomableCanvas>
  );
}
```

- **Artwork** — Provide a short `label` and positive, finite `width` and `height` in CSS pixels.
  A direct image, SVG or canvas fills the plane. Keep links, fields and other focusable
  elements outside it. Use [NodeEditor](node-editor.md) for connected steps with controls
  and [PlaceMap](place-map.md) for places to find on a plan. Give a new document a new React key to start in Fit.
- **Pan** — Drag with a mouse, pen or finger. Click or tap a point to center it without
  dragging. With the viewport focused, arrow keys move the view by 32 pixels or 120 with
  Shift. The view center stays within the artwork.
- **Zoom** — Pinch or use Ctrl or Command with the wheel to zoom around a point.
  An ordinary wheel scrolls the page. Use +, = or − on the focused viewport or the zoom
  buttons for centered steps. Zoom ranges from 12.5% (or Fit if smaller) to 800%.
- **Reset** — Fit (0) centers the complete drawing and follows resizes. 100% (1) shows
  one CSS pixel per artwork unit around the current center. Tab reaches each button,
  including at zoom limits. Enter and Space activate available actions.
- **Adaptation** — Translate `labels.instructions`, `controls`, `fit`, `actualSize`, `zoom`,
  `zoomIn` and `zoomOut`. Standard div props and the ref target the outer container.
  Adjust the viewport with `--s2g-zoomable-canvas-height` and
  `--s2g-zoomable-canvas-background`. Leave page space around touch canvases for scrolling
  or set `pageScroll` to scroll the page with one finger and move the canvas with two.

## Tools in the artwork

Set `artworkGestures` when people draw or select in the artwork, for example with
[PathEditor](path-editor.md) or [DrawingSurface](drawing-surface.md). Clicks and drags with one pointer then belong to the artwork,
which may extend past its edges. Pan with two fingers, the middle mouse button, a drag with
Space held or the arrow keys. Pinch, the wheel and the zoom buttons work as before. Tools
cancel their own gesture on `lostpointercapture`, which arrives when a second finger lands.

Mark an element inside with `data-fingers-move` while even one finger should move the view, for
example next to a pen. Set `floatingControls` to lay Fit and the zoom buttons over the lower right
corner, so the artwork gets the whole area. The 100% button and the document name are left out then.

## Optional rulers and guides

Pass `guides` to show pixel rulers and edit horizontal and vertical lines. Store the array
with the document. Each position is an integer measured from the artwork's top (Y) or
left (X), including both edges. Panning, resizing and zooming only change the view.

```tsx
import { useState } from 'react';
import { ZoomableCanvas, type CanvasGuide } from '@slop2gether/react/zoomable-canvas';

export function Registration() {
  const [guides, setGuides] = useState<CanvasGuide[]>([
    { orientation: 'vertical', position: 120 },
    { orientation: 'horizontal', position: 80 },
  ]);
  return (
    <ZoomableCanvas
      label="Sail emblem"
      width={240}
      height={160}
      guides={{ value: guides, onChange: setGuides }}
    >
      <svg viewBox="0 0 240 160" role="img" aria-label="Red sail on a blue sea">
        <rect width="240" height="160" fill="#fff6db" />
        <path fill="#cc4327" d="M126 12v106H46Z" />
        <path fill="#165470" d="M0 126h240v34H0Z" />
      </svg>
    </ZoomableCanvas>
  );
}
```

- Drag from the top ruler for a horizontal guide or the left ruler for a vertical one.
  Click, tap or press Enter or Space on either ruler to add one at the view center.
- Drag an existing line or enter a position in its field. Arrow keys step by one pixel.
  Each field has a remove button, including for overlapping lines and lines outside the view.
  Dragging previews the position and calls `onChange` once on release.
- Translate `guides.labels.horizontal`, `vertical`, `add` and `remove`. Customize the line
  with `--s2g-zoomable-canvas-guide`, keeping contrast against `--s2g-on-accent`.
- For HTML, place `.s2g-canvas-rulers` immediately before the viewport with a px span and
  two named buttons with `data-ruler="horizontal"` and `data-ruler="vertical"`. Put
  `[data-guide]` lines with the same direction values inside the viewport after the artwork.
  Use the artwork's top or left offset plus the scaled position for each line and tick.
  Provide labeled numeric [AffixField](affix-field.md) controls and remove buttons in
  `.s2g-canvas-guide-fields` after the viewport.
