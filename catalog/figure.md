# Figure

Keep a photograph or illustration with its explanation and attribution in the reading
flow. For a sequence with thumbnails and a larger view, use [ImageGallery](image-gallery.md).

## HTML

Load `base.css` and `components/figure.css`. Put the caption and credit in a single
`figcaption` after the image. Either can stand alone. Omit `figcaption` when both are absent.

```html
<article data-s2g-theme="daylight">
  <figure class="s2g-figure">
    <img
      src="/weaves/twill.jpg"
      width="1200"
      height="800"
      alt="Each red thread crosses over two blue threads, then under two."
    />
    <figcaption>
      In a 2/2 twill, shifting each row by one thread creates diagonal ribs.
      <span class="s2g-figure-credit">Photograph by the weaving workshop</span>
    </figcaption>
  </figure>
</article>
```

## Charts and tables

Wrap a chart or table to add its source in the same place as on every other figure. Put a
`div.s2g-figure-heading` before a chart that has no visible title, such as
[BarChart](bar-chart.md) or [Histogram](histogram.md). State the measure, unit, place and
period there and leave the finding to the surrounding text. [LineChart](line-chart.md),
[ScatterPlot](scatter-plot.md) and [DataTable](data-table.md) show their own title.

```html
<div data-s2g-theme="daylight">
  <figure class="s2g-figure">
    <div class="s2g-figure-heading">Bread sold per market day, loaves, June 2026</div>
    <dl
      class="s2g-bar-chart"
      aria-label="Bread sold per market day"
      style="--s2g-bar-chart-max: 80"
    >
      <div style="--s2g-bar-chart-value: 64">
        <dt><bdi>Wednesday</bdi></dt>
        <dd><bdi>64 loaves</bdi></dd>
      </div>
      <div style="--s2g-bar-chart-value: 38">
        <dt><bdi>Friday</bdi></dt>
        <dd><bdi>38 loaves</bdi></dd>
      </div>
    </dl>
    <figcaption><span class="s2g-figure-credit">Source: stall ledger</span></figcaption>
  </figure>
</div>
```

## React

```tsx
import { Figure } from '@slop2gether/react/figure';

export function TwillSample({ src }: { src: string }) {
  return (
    <Figure
      caption="In a 2/2 twill, shifting each row by one thread creates diagonal ribs."
      credit="Photograph by the weaving workshop"
    >
      <img
        src={src}
        width={1200}
        height={800}
        alt="Each red thread crosses over two blue threads, then under two."
      />
    </Figure>
  );
}
```

Pass one image, chart or table as the child and inline content for `heading`, `caption` and
`credit`. Native attributes
and the ref target the figure. Use [TextLink](text-link.md) inside the credit to link to a
source. Load its CSS separately.

## Behavior

- Use `img`, `picture` with an `img` fallback, or inline `svg` with a `viewBox`. Include image
  dimensions to reserve space. Media fills the figure width at its natural aspect ratio.
- Describe the visual information in `alt` or name an inline SVG with `role="img"` and
  `aria-label`. Let the caption add context. Keep the credit visible even without a link.
  Only links enter the tab order. Press Enter to follow a focused link.
- Set `--s2g-figure-max-width` (default 100%) to limit a portrait or a small illustration.
  Adjust `--s2g-figure-gap` (default `--s2g-space-2`) for space below the image and
  `--s2g-figure-caption-width` (default 65ch) for line length.
