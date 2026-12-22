# DrawingSurface

Draw with a finger, pen or mouse. Pencil, ink, wash and eraser, layers and undo work per stroke,
and the drawing stays plain data. Try the [leaf study](../examples/gallery/DrawingSurface.example.tsx)
or the [sketchbook](../examples/gallery/mobile-sketchbook.tsx). For a signature use
[SignatureField](signature-field.md). For exact outlines use [PathEditor](path-editor.md).

**Drawing needs a pointer** — Choosing tools, color, size and layers, undo, zoom and export all work
with a keyboard. Drawing a stroke does not, and a screen reader learns only the `label`. Never make a
drawing the only way to complete a task. Offer one of these next to it:

- a text field for what the sketch should explain, which also serves as its description
- an upload for a picture or scan made elsewhere
- [PathEditor](path-editor.md) when exact shapes with coordinates do the job, or a set of ready symbols

## React

The parent needs `position: relative` and the proportions of the drawing.

```tsx
import { useState } from 'react';
import {
  createDrawing,
  defaultDrawingTools,
  DrawingSurface,
  DrawingTools,
  useDrawingHistory,
} from '@slop2gether/react';

export function GardenPlan() {
  const history = useDrawingHistory(() => createDrawing({ width: 1200, height: 900 }));
  const { drawing, change, undo, redo, canUndo, canRedo } = history;
  const [tools, setTools] = useState(defaultDrawingTools);
  return (
    <>
      <div style={{ position: 'relative', aspectRatio: '1200 / 900', background: '#fff' }}>
        <DrawingSurface
          label="Garden plan"
          drawing={drawing}
          onChange={(next) => change(next)}
          tools={tools}
          onUndo={undo}
          onRedo={redo}
        />
      </div>
      <DrawingTools
        {...{ tools, onUndo: undo, onRedo: redo, canUndo, canRedo }}
        onToolsChange={setTools}
      />
    </>
  );
}
```

To draw on a large page, put the surface into a [ZoomableCanvas](zoomable-canvas.md) of the same size
with `artworkGestures`. Add `floatingControls` to give the page the whole area. A picture, ruled lines
or a form to fill in goes into the same artwork before the surface.

- **Drawing** — `{ width, height, layers }`. The first layer lies on top. A layer has `id`, `label`
  and `strokes` and may be `hidden`, `locked` or have an `opacity`. A stroke has `tool`, `color`,
  `size`, `opacity` and `points`, a flat list of x, y and pressure from 0 to 1. Units are your own,
  about 1000 for the longer side suits the default sizes. Treat everything as read-only and replace
  what changes. The surface then repaints only that part.
- **Layers** — `layerId` picks the one to draw on, otherwise the top one. Erasing affects this layer
  only. Pair it with [LayerList](layer-list.md), `flat` for short stacks, and `DrawingImage` as the
  thumbnail. `onBlocked(reason, layer)` runs when someone draws on a hidden or locked layer. Say why
  nothing appeared.
- **Tools** — `DrawingTools` shows the four tools, their color, size, strength and shape, and the
  history when `onUndo` and `onRedo` are set. `orientation="vertical"` puts it beside the page,
  `mirrored` turns a horizontal bar around for the left hand. `colors` replaces the palette with your
  own `{ label, value }` list. Drive `tools` from your own controls when you need fewer.
- **History** — `useDrawingHistory(initial, limit)` keeps up to 200 steps. Give `change` a second
  argument to join steps, for example while a slider moves.
- **Controls out of the way** — `onDrawingChange(drawing)` tells you when a stroke starts and ends.
  Fade floating controls with a short delay and bring them back after the last stroke.
- **Finished drawings** — `DrawingImage` paints a drawing without input at any size. Give it a `label`
  or leave it out beside a visible title.

## HTML

```html
<div style="position: relative; aspect-ratio: 4 / 3">
  <div class="s2g-drawing-surface" role="img" aria-label="Garden plan"></div>
</div>
<button type="button" id="undo">Undo</button>
<script type="module">
  import {
    addStrokes,
    connectDrawingSurface,
    createDrawing,
    defaultDrawingTools,
  } from '@slop2gether/theme/components/drawing-surface.mjs';

  const steps = [createDrawing({ width: 1200, height: 900 })];
  const surface = connectDrawingSurface(document.querySelector('.s2g-drawing-surface'), {
    drawing: steps[0],
    tools: defaultDrawingTools,
    onStroke(stroke, layerId) {
      steps.push(addStrokes(steps.at(-1), [stroke], layerId));
      surface.update({ drawing: steps.at(-1) });
    },
    onUndo: undo,
  });
  function undo() {
    if (steps.length > 1) steps.pop();
    surface.update({ drawing: steps.at(-1) });
  }
  document.querySelector('#undo').addEventListener('click', undo);
</script>
```

Pass changed `tools`, `layerId` or `fingers` to `update`. Call `refresh()` after you move or scale the
surface yourself and `destroy()` when it leaves the page.

## Store and export

`serializeDrawing` returns compact JSON. `parseDrawing` restores it and returns `null` for damaged
text. A full page with a thousand strokes takes about 250 KB, too much for several pages in
`localStorage`. Use IndexedDB, store only pages that changed and tell people when saving fails.

`drawingPng(drawing, { width, background, under })` resolves to a Blob, `drawingSvg(drawing, { background, under })`
returns markup. Hidden layers stay out. The paper is transparent unless you pass `background`. `under`
adds a photo or lines below the strokes: a function that paints on the canvas for PNG, markup for SVG.
Embed photos in SVG as `data:` URLs.

## Interaction

- **Strokes** follow the pointer closely, even out small jitters and change their width with pen
  pressure or, for finger and mouse, with speed. Escape drops the stroke in progress.
- **Straight lines and shapes** — Hold still at the end of a stroke to straighten a line, box or oval.
  Or choose the shape in the tool options and drag. Shift keeps angles and proportions even.
- **Two fingers** move and zoom inside a ZoomableCanvas. A short mark left by the first finger goes
  away. Tap with two fingers for `onUndo`, with three for `onRedo`. Always show buttons too.
- **Pen** — With `fingers="auto"` fingers draw until a pen touches the surface. After that they only move the
  page, and a resting hand leaves no mark. `onPen` runs once so you can say so. Offer a setting with
  `draw` and `move`, because not everyone with a pen wants this. The eraser end of a pen erases.
- The surface takes over touches, so the page does not scroll from it. Leave a margin when the page
  is longer than the screen.
- Offer shortcuts for frequent tools. The surface sets none of its own except Escape.

Set `--s2g-drawing-tools-size` for the buttons of the bar and `--s2g-drawing-paper` for the color behind
the samples. Translate `label` in
your app and the texts of `DrawingTools` with `labels` or `LanguageProvider`.
