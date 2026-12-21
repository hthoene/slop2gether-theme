# PhotoEssay

Let readers scroll through a story in pictures. Give a scene its own row or pair two
related views, such as a print and a detail. Use [Figure](figure.md) for a single image
and [ImageGallery](image-gallery.md) for thumbnails and enlargement.

## HTML

Load `base.css` and `components/photo-essay.css`, which imports Figure. Give the group
a name. Place individual figures directly inside it. Wrap each pair together and set
its column proportions to the two image aspect ratios (width divided by height).

```html
<article data-s2g-theme="daylight">
  <div class="s2g-photo-essay" role="group" aria-label="Making a fern cyanotype">
    <figure class="s2g-figure">
      <img
        src="/fern/paper.jpg"
        width="1200"
        height="600"
        alt="A fern under glass on yellow paper."
      />
    </figure>
    <div class="s2g-photo-essay-pair" style="--s2g-photo-essay-columns: 0.75fr 1.5fr">
      <figure class="s2g-figure">
        <img src="/fern/print.jpg" width="600" height="800" alt="White fern on blue paper." />
        <figcaption>The exposed paper turns blue after rinsing.</figcaption>
      </figure>
      <figure class="s2g-figure">
        <img
          src="/fern/tips.jpg"
          width="900"
          height="600"
          alt="Blue lines between white leaflets."
        />
        <figcaption>Light passed through the gaps between the tips.</figcaption>
      </figure>
    </div>
  </div>
</article>
```

## React

```tsx
import { PhotoEssay } from '@slop2gether/react/photo-essay';

export function FernStudy() {
  return (
    <PhotoEssay
      label="Making a fern cyanotype"
      rows={[
        {
          src: '/fern/paper.jpg',
          width: 1200,
          height: 600,
          alt: 'A fern under glass on yellow paper.',
        },
        [
          {
            src: '/fern/print.jpg',
            width: 600,
            height: 800,
            alt: 'White fern on blue paper.',
            caption: 'The exposed paper turns blue after rinsing.',
          },
          {
            src: '/fern/tips.jpg',
            width: 900,
            height: 600,
            alt: 'Blue lines between white leaflets.',
            caption: 'Light passed through the gaps between the tips.',
          },
        ],
      ]}
    />
  );
}
```

Each row takes a `PhotoEssayImage` or a pair. React calculates column proportions from
the dimensions. Pass optional `caption` and `credit` content as for Figure. Other image
attributes such as `srcSet`, `sizes` and `loading` go to the image. Native attributes and
the ref on PhotoEssay target the group. Empty rows (`rows={[]}`) render nothing.

## Behavior

- Keep images in reading order. Give each a descriptive alternative and positive intrinsic
  dimensions. Keep the first visible image eager and use `loading="lazy"` for distant rows.
- Images retain their proportions without cropping. Pairs stack below 36rem of available
  width. Give extreme panoramas their own row so a neighboring caption has room.
- Only links in captions or credits need keyboard focus. Tab to a link and press Enter to
  follow it. All images and captions stay in the document without scripting.
- Set `--s2g-photo-essay-max-width` (52rem), `--s2g-photo-essay-gap` (row spacing,
  `--s2g-space-6`) and `--s2g-photo-essay-gutter` (column spacing, `--s2g-space-4`) on
  the group. HTML pairs default to equal columns without `--s2g-photo-essay-columns`.
