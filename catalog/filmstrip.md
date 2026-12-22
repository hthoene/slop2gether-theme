# Filmstrip

Choose a photo while keeping an editor or preview in place. Use [ImageGallery](image-gallery.md)
for a complete viewer with captions and enlargement. Keep each photo's edits keyed by its stable
value, including adjustments and crop settings used to render the thumbnail.

## HTML

Load `base.css` and `components/filmstrip.css`, which imports [IconButton](icon-button.md).
Place a track of named buttons between the previous and next buttons.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-filmstrip" role="group" aria-label="Apollo photographs">
    <button type="button" class="s2g-button s2g-icon-button" aria-label="Previous photo">
      <span aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </span>
    </button>
    <div class="s2g-filmstrip-track">
      <button type="button" value="orbit" aria-label="In orbit" aria-current="true">
        <img src="/orbit.jpg" alt="" />
      </button>
      <button type="button" value="soil" aria-label="Bootprint" tabindex="-1">
        <img src="/soil.jpg" alt="" />
      </button>
    </div>
    <button type="button" class="s2g-button s2g-icon-button" aria-label="Next photo">
      <span aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </span>
    </button>
  </div>
  <p role="status" id="photo-title">In orbit</p>
</div>
<script type="module">
  import { connectFilmstrip } from '@slop2gether/theme/components/filmstrip.mjs';

  const titles = { orbit: 'In orbit', soil: 'Bootprint' };
  const disconnect = connectFilmstrip(document.querySelector('.s2g-filmstrip'), (value) => {
    document.getElementById('photo-title').textContent = titles[value];
  });
</script>
```

Connect once after rendering one or more items. The helper manages `tabindex` and `aria-current`
and reports the selected button's value. Call `disconnect()` before removing the strip.

## React

```tsx
import { useState } from 'react';
import { Filmstrip } from '@slop2gether/react/filmstrip';

const items = [
  { value: 'orbit', label: 'In orbit', preview: <img src="/orbit.jpg" alt="" /> },
  { value: 'soil', label: 'Bootprint', preview: <img src="/soil.jpg" alt="" /> },
];

export function ApolloPhotos() {
  const [value, select] = useState('orbit');
  return (
    <>
      <Filmstrip label="Apollo photographs" items={items} value={value} onValueChange={select} />
      <p role="status">{items.find((item) => item.value === value)?.label}</p>
    </>
  );
}
```

Use a unique string per item and update `value` in `onValueChange`. The first item is current
if the value is missing. An empty list renders nothing. Native attributes and the ref target the
group. Translate `previousLabel` and `nextLabel` (defaults “Previous photo” and “Next photo”).

## Behavior

- Click or tap a thumbnail. Swipe the row to browse without changing the selection. When the
  row overflows, previous and next controls step through the photos and keep focus.
- Tab reaches the current thumbnail. Left and Right select and focus adjacent photos in visual
  order, wrapping at either end. Home and End select the first and last. The solid inner border
  marks the selection. An outer outline marks keyboard focus.
- Selection changes and resizing reveal the current thumbnail within the row. Set
  `aria-disabled="true"` on the group to block changes.
- Set `--s2g-filmstrip-size` (default `--s2g-space-12`) for square buttons. Use one image or a
  non-interactive preview element per button. Include relevant states such as “edited” in the
  label. See [Lunar proofs](../examples/gallery/mobile-photo-editor.tsx) for custom previews.
