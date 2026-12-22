# LinkedImages

Decide between near-identical pictures by looking at the same detail in all of them. Zooming or
panning one image moves the others with it. Use [ImageComparison](image-comparison.md) for a before
and after in one frame and [ZoomableCanvas](zoomable-canvas.md) for a single drawing.

## HTML

Load `base.css` and `components/linked-images.css`. This static version shows two fitted images.
Use React for zooming and panning.

```html
<div data-s2g-theme="keynote">
  <div
    class="s2g-linked-images"
    role="group"
    aria-label="Kiln tests"
    data-count="2"
    style="--s2g-linked-images-height: 16rem"
  >
    <div class="s2g-linked-images-grid" style="grid-template-columns: repeat(2, 1fr)">
      <figure data-current>
        <div data-stage>
          <div style="width: 100%; height: 100%">
            <img src="/tile-a.jpg" alt="Tile with even glaze" style="object-fit: contain" />
          </div>
        </div>
        <figcaption>Tile A, 1240 °C</figcaption>
      </figure>
      <figure>
        <div data-stage>
          <div style="width: 100%; height: 100%">
            <img
              src="/tile-b.jpg"
              alt="Tile with a crack in the glaze"
              style="object-fit: contain"
            />
          </div>
        </div>
        <figcaption>Tile B, 1260 °C</figcaption>
      </figure>
    </div>
  </div>
</div>
```

## React

```tsx
import { LinkedImages } from '@slop2gether/react/linked-images';

export function KilnTests() {
  return (
    <LinkedImages
      aria-label="Kiln tests"
      items={[
        {
          id: 'a',
          label: 'Tile A',
          width: 3000,
          height: 2000,
          image: <img src="/tile-a.jpg" alt="Tile with even glaze" />,
          caption: '1240 °C',
        },
        {
          id: 'b',
          label: 'Tile B',
          width: 3000,
          height: 2000,
          image: <img src="/tile-b.jpg" alt="Tile with a crack in the glaze" />,
          caption: '1260 °C',
        },
      ]}
    />
  );
}
```

- **Images** — Pass one non-interactive image, SVG or canvas per item with its pixel dimensions.
  The component picks the number of columns that shows all of them as large as possible. Up to eight
  stay useful on a desktop. Captions may contain controls.
- **Current image** — Clicking or focusing an image calls `onCurrentChange`. Pass `currentId` to
  outline it and to move focus along when the application steps to another one.
- **View** — Omit `view` to keep zoom and position inside the component. To keep the same detail in
  sight while replacing the image, store the `LinkedImagesView` from `onViewChange` and pass it back.
  Start and reset with `fittedView`. A single item works as a loupe without the link button.
- **Tools** — `tools` places your own controls before the zoom buttons. Translate `labels`.

## Behavior

- **Zoom** — Click, tap or press Enter to magnify that point to 100%, or twice the fitted size if that
  is larger. Do it again to fit. Pinch, use Ctrl or Command with the wheel or press plus and minus.
  The percentage compares screen pixels with the pixels of the current image.
- **Pan** — Drag or use the arrow keys, with Shift for larger steps. All images show the same relative
  position. None moves past its edge.
- **Line up a detail** — Turn off **Move together** and drag one image. Turn it on again to keep the
  correction while everything moves. **Fit** or 0 resets zoom, position and corrections.
- **Size** — Set `--s2g-linked-images-height` (the default follows the page width) and
  `--s2g-linked-images-background`.

See the [photo series editor](../examples/gallery/tideline-library.tsx) for ratings beside the zoom.
