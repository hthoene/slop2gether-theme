# ImageGallery

Show a short series of related images. Give the series a name and each image a distinct
alternative text. Use captions for titles or context that would interrupt the description.

## HTML

Load `base.css` and `components/image-gallery.css`. The latter imports [Dialog](dialog.md)
and [IconButton](icon-button.md) styles. Use the same structure for each gallery.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-image-gallery" role="group" aria-label="Swallows of Suwa">
    <div class="s2g-image-gallery-view">
      <div class="s2g-image-gallery-frame">
        <img src="/lake.jpg" alt="Swallows cross a red sun above a lake" />
        <button type="button" class="s2g-button" aria-haspopup="dialog">Enlarge</button>
      </div>
      <div role="status" aria-atomic="true">
        <span>First light</span>
        <span>1 / 2</span>
      </div>
      <div class="s2g-image-gallery-thumbnails">
        <button type="button" data-src="/lake.jpg" aria-label="First light">
          <img src="/lake-small.jpg" alt="Swallows cross a red sun above a lake" />
        </button>
        <button type="button" data-src="/pass.jpg" aria-label="Beyond the pass">
          <img src="/pass-small.jpg" alt="Three swallows pass a snowy peak" />
        </button>
      </div>
    </div>
    <dialog class="s2g-dialog" closedby="any" aria-label="Swallows of Suwa">
      <div class="s2g-dialog-header">
        <span class="s2g-dialog-title">Swallows of Suwa</span>
        <button type="button" class="s2g-button" data-close>Close</button>
      </div>
    </dialog>
  </div>
</div>
<script type="module">
  import { connectImageGallery } from '@slop2gether/theme/components/image-gallery.mjs';

  const disconnect = connectImageGallery(document.querySelector('.s2g-image-gallery'));
</script>
```

Connect once after rendering. The helper copies the view into the dialog, so keep IDs out
of the view. Each thumbnail provides the full image's alternative text, optional caption
(`aria-label`) and optional full source (`data-src`, defaults to the thumbnail source).
Call `disconnect()` before replacing or removing the gallery.

## React

```tsx
import { ImageGallery } from '@slop2gether/react/image-gallery';

export function PrintSeries() {
  return (
    <ImageGallery
      label="Swallows of Suwa"
      images={[
        {
          src: '/lake.jpg',
          thumbnailSrc: '/lake-small.jpg',
          caption: 'First light',
          alt: 'Swallows cross a red sun above a lake',
        },
        {
          src: '/pass.jpg',
          thumbnailSrc: '/pass-small.jpg',
          caption: 'Beyond the pass',
          alt: 'Three swallows pass a snowy peak',
        },
      ]}
    />
  );
}
```

Use unique full image sources. Omit `thumbnailSrc` to reuse the original or `caption` to show
the alternative text. Translate `openLabel` (“Enlarge image”) and `closeLabel` (“Close”).
Native attributes and the ref target the group. An empty array renders nothing.

## Behavior

- Choose a thumbnail, swipe horizontally on the image or press Left or Right while focus
  is inside either view. Navigation wraps and respects text direction. Tab reaches the
  selected thumbnail. The status announces the caption and position. A single image hides
  the thumbnail row.
- Activate the image to open the [Dialog](dialog.md). Close it with Escape, the backdrop
  or the close button. Focus returns to the opener and the last image stays selected.
- Set `aria-disabled="true"` on the group to block opening and switching images. A dialog
  that is already open can still be closed.
- Set `--s2g-image-gallery-ratio` (default `3 / 2`) for a stable frame across images of
  different shapes. Full images fit without cropping. Thumbnails crop to fill their buttons.
  Set `--s2g-image-gallery-thumbnail-width` (default `4.5rem`) or `--s2g-dialog-width` locally.

## Optional slideshow

Automatic rotation is off by default. In React set `autoPlayInterval={6000}` to advance
every six seconds. Translate `startLabel` (“Start”) and `pauseLabel` (“Pause”). In HTML
insert this row before the view, inside the group, for a series of two or more images.

```html
<div class="s2g-image-gallery-playback">
  <span>Swallows of Suwa</span>
  <button type="button" class="s2g-button" data-interval="6000">
    <span>Start</span>
    <span>Pause</span>
  </button>
</div>
```

Choose an interval in milliseconds long enough to read each caption. Positive intervals
have a one-second minimum. Reduced motion requires an explicit start. Focus or manual
navigation stops rotation until Start is activated again. Hovering, scrolling the image
out of view or hiding the tab suspends rotation. Opening the dialog moves focus inside,
so rotation stays stopped after closing. Automatic changes are silent for screen readers.
