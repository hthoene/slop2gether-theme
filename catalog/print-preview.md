# PrintPreview

Show the actual page breaks before printing. Use [SlideNavigator](slide-navigator.md) to
reorder the source items and [PageRangeField](page-range-field.md) to select slides before
pagination. Keep controls, speaker notes and private metadata out of the items.

## HTML

Load `base.css` and `components/print-preview.css`. Use one list item per sheet and a direct
div per illustration. Group consecutive items in reading order. Leave unused slots empty
on the final page. Choose `data-per-page="1"` or `"4"` for A4 landscape and `"2"` for portrait.

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-print-preview" aria-label="Field guide" data-per-page="2">
    <li>
      <div><img width="100%" src="shore.jpg" alt="Sandpipers along the tide line" /></div>
      <div><img width="100%" src="nest.jpg" alt="Shallow nest among the pebbles" /></div>
    </li>
    <li>
      <div><img width="100%" src="flight.jpg" alt="Flock taking off over the surf" /></div>
    </li>
  </ol>
</div>
```

Use scalable, noninteractive artwork around 16:10. Size type relative to the illustration,
keep the layout independent of viewport width and check that each item fits its slot.
Adjust `--s2g-preview-width` (default `28rem`) to set the preferred minimum sheet width on screen.

## React

```tsx
import { PrintPreview } from '@slop2gether/react/print-preview';

export function FieldGuide({ photos }: { photos: { src: string; alt: string }[] }) {
  return (
    <PrintPreview
      label="Field guide"
      perPage={2}
      items={photos.map(({ src, alt }) => (
        <img key={src} width="100%" src={src} alt={alt} />
      ))}
    />
  );
}
```

The component groups items by `perPage` (default `1`). An empty array renders nothing.
Native attributes and the ref target the ordered list. Use a labeled
[SegmentedControl](segmented-control.md) for density and announce the page count.

## Printing

Call `window.print()` from a button. For an isolated printout, mount the same preview in a
themed wrapper with `data-s2g-print-root` directly under `body` while the preview is open.
The wrapper is hidden on screen. During printing it hides its siblings, including the editor.
Keep the wrapper empty for an invalid range so browser printing cannot expose the editor.
Mount only one such wrapper and remove it when leaving the preview. Keep the print tree
free of duplicate IDs. See the [handout dialog](../examples/gallery/meridian-handouts.tsx)
for keyboard scrolling, Escape and focus return. Use A4 and the default scale in the print dialog.
