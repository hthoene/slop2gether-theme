# Histogram

Use adjacent bars for counts in equal-width intervals. Keep empty bins in place. Use
[BarChart](bar-chart.md) for separate categories or [Sparkline](sparkline.md) for a trend over time.

## HTML

Load `base.css` and `components/histogram.css`. The SVG view box spans one unit per bin and
100 units vertically. Update the description whenever the distribution changes.

```html
<div data-s2g-theme="keynote">
  <div
    class="s2g-histogram"
    role="img"
    aria-label="Brightness from black to white. Half the pixels are in the darkest quarter."
  >
    <svg viewBox="0 0 4 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 100V0h1V50h1V75h1V75h1V100Z" />
    </svg>
    <bdi>Black</bdi>
    <bdi>White</bdi>
  </div>
</div>
```

For dynamic data, import `histogramPath` from `@slop2gether/theme/components/histogram.mjs`.
Set the path's `d` to `histogramPath([4, 2, 1, 1])`. Keep the view box width in sync with
the bin count (use 1 for an empty array).

To print every count and interval, replace the two end labels with a `data-counts` row and a
`data-bins` row. Repeat one equal column per bin on both. Set `--s2g-histogram-value` on each
count to its share of the highest bar, from 0 to 1. `histogramHeights` from the same module
returns these shares.

```html
<div data-s2g-theme="daylight">
  <div
    class="s2g-histogram"
    role="img"
    aria-label="Phone calls by length in minutes. Under 1: 12. 1 to 2: 24. 2 to 3: 6."
  >
    <svg viewBox="0 0 3 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 100V50h1V0h1V75h1V100Z" />
    </svg>
    <div data-counts style="grid-template-columns: repeat(3, minmax(0, 1fr))">
      <bdi style="--s2g-histogram-value: 0.5">12</bdi>
      <bdi style="--s2g-histogram-value: 1">24</bdi>
      <bdi style="--s2g-histogram-value: 0.25">6</bdi>
    </div>
    <div data-bins style="grid-template-columns: repeat(3, minmax(0, 1fr))">
      <bdi>0–1</bdi>
      <bdi>1–2</bdi>
      <bdi>2–3</bdi>
    </div>
  </div>
</div>
```

## React

```tsx
import { Histogram } from '@slop2gether/react/histogram';

export function PrintProof() {
  return (
    <Histogram
      bins={[4, 2, 1, 1]}
      startLabel="Black"
      endLabel="White"
      label="Brightness from black to white. Half the pixels are in the darkest quarter."
    />
  );
}
```

In a report or article, pass one `binLabels` entry per bin instead of the end labels. The
counts then appear above the bars. Use `formatCount` for their number format.

```tsx
import { Histogram } from '@slop2gether/react/histogram';

export function CallLengths() {
  return (
    <Histogram
      bins={[12, 24, 6]}
      binLabels={['0–1', '1–2', '2–3']}
      label="Phone calls by length in minutes. Under 1: 12. 1 to 2: 24. 2 to 3: 6."
    />
  );
}
```

## Behavior

- Keep printed intervals short and use about ten bins or fewer so the labels fit on a phone.
  Put the unit in a heading above the chart, for example with [Figure](figure.md).

- Pass counts in left-to-right order, including in right-to-left layouts. Translate both
  endpoints and provide a `label` summarizing the range and the distribution. The chart is
  read-only. Native attributes and the ref target the outer div.
- The highest count fills the plot. Negative and non-finite counts become zero. An empty
  distribution leaves the axis visible. Describe missing data in the label.
- Heights are linear by default. For photos with a dominant peak, use `scale="log"` or
  `histogramPath(bins, 'log')` to make smaller peaks easier to see. Set
  `--s2g-histogram-height` and `--s2g-histogram-color` to customize the plot.
- Both modules export `brightnessBins(imageData.data)` for 8-bit RGBA samples. It returns
  96 bins from black to white using weighted RGB brightness and weights each pixel by opacity.
  With [PhotoCrop](photo-crop.md) and [PhotoAdjustments](photo-adjustments.md), sample the
  edited crop locally and keep the sample small. See [Lunar proofs](../examples/gallery/photo-histogram.tsx).
