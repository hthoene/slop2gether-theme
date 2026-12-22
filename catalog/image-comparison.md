# ImageComparison

Compare an original and an edit at the same scale. Supply two images with matching crops,
orientation and aspect ratio. Describe what changed in their alternative text. Use
[ImageGallery](image-gallery.md) for a series of different subjects.

## HTML

Load `base.css` and `components/image-comparison.css`. The latter imports
[SegmentedControl](segmented-control.md). Use a unique radio name for each comparison.
Keep the order of the three views and their values when translating the labels.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-image-comparison" role="group" aria-label="Kingfisher postcard restoration">
    <div data-frame>
      <div data-original>
        <img src="/scan.jpg" alt="Faded brown print of a kingfisher among reeds" />
      </div>
      <div data-edited>
        <img src="/proof.jpg" alt="Blue kingfisher with an orange breast among teal reeds" />
      </div>
      <input type="range" aria-label="Image divider" value="50" />
      <span data-divider="" aria-hidden="true">
        <svg viewBox="0 0 20 20"><path d="M7 5l-5 5 5 5 M13 5l5 5-5 5" /></svg>
      </span>
    </div>
    <div class="s2g-segmented-control" role="radiogroup" aria-label="Comparison view">
      <label>
        <input type="radio" name="postcard" value="original" />
        <span>Original</span>
      </label>
      <label>
        <input type="radio" name="postcard" value="split" checked />
        <span>Split</span>
      </label>
      <label>
        <input type="radio" name="postcard" value="edited" />
        <span>Edited</span>
      </label>
    </div>
  </div>
</div>
<script type="module">
  for (const range of document.querySelectorAll('.s2g-image-comparison [type="range"]')) {
    function update() {
      const value = range.valueAsNumber;
      range.parentElement.style.setProperty('--s2g-image-comparison-position', value + '%');
      range.setAttribute('aria-valuetext', `Original ${value}%, Edited ${100 - value}%`);
    }
    range.addEventListener('input', update);
    update();
  }
</script>
```

## React

```tsx
import { ImageComparison } from '@slop2gether/react/image-comparison';

export function PostcardProof() {
  return (
    <ImageComparison
      label="Kingfisher postcard restoration"
      original={<img src="/scan.jpg" alt="Faded brown print of a kingfisher among reeds" />}
      edited={<img src="/proof.jpg" alt="Blue kingfisher with an orange breast among teal reeds" />}
      defaultPosition={40}
    />
  );
}
```

Pass a non-interactive image or SVG for each layer. Native attributes and the ref target the
group. Set `defaultPosition` for the initial percentage of the original (default 50), or
control `position` with `onPositionChange`. Values round to whole percentages from 0 to 100.
Translate `viewLabel`, `dividerLabel`, `originalLabel`, `splitLabel` and `editedLabel` as needed.

## Behavior

- Set `--s2g-image-comparison-ratio` on the group to match the images (default `3 / 2`).
  Both layers fit the same frame without cropping. The original starts on the left in
  left-to-right layouts and on the right in right-to-left layouts.
- In Split, click, tap or drag horizontally anywhere on the image. Tab to the range and
  use arrow keys for one percentage point at a time. Home shows the edit and End the original.
- Select Original or Edited to remove the divider and examine the entire image. Use arrow
  keys inside the view selector. Returning to Split restores the last divider position.
