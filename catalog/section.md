# Section

Use a section for one topic on a website or landing page. Lead with the specific activity,
then give readers the details they need. The section has no background or border. Use
[Card](card.md) for a self-contained item or [PageHeader](page-header.md) for page actions.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section">
    <header>
      <h2 class="s2g-section-title">Fold a pocket zine</h2>
      <p class="s2g-section-intro">Turn one sheet of A4 into an eight-page zine.</p>
    </header>
    <div>
      <time datetime="2027-03-06T10:00">Saturday 6 March, 10 am–noon</time>
      at North Pier Print Room
    </div>
  </section>
</div>
```

Choose the heading level from the document outline. Omit the introductory paragraph when
the heading is enough. Its line length is capped at 65ch even when the body is wider.
Keep the body in a single wrapper. Use [Stack](stack.md) or [ResponsiveGrid](responsive-grid.md)
inside it for more complex layouts. Let wide images shrink with `max-inline-size: 100%`.
The section adds no tab stops or keyboard commands. Keep controls in reading order.

## Local sizing

Set these properties on the section or an ancestor in either mode. The section centers
within the available width and includes padding in its width limit.

- `--s2g-section-max-width` limits the section width (default `64rem`).
- `--s2g-section-padding` sets the inner spacing (default `var(--s2g-space-8) 0`).
- `--s2g-section-intro-gap` separates the heading and introduction (default `var(--s2g-space-2)`).
- `--s2g-section-gap` separates the header and body (default `var(--s2g-space-5)`).

## React

`headingAs` accepts `h1` through `h6` and defaults to `h2`. Pass inline content to `heading`
and optional `intro`. Children go inside the body wrapper. Native attributes and the ref
target the `section`.

```tsx
import { Section } from '@slop2gether/react/section';

<Section
  heading="Fold a pocket zine"
  headingAs="h3"
  intro="Turn one sheet of A4 into an eight-page zine."
  style={{ '--s2g-section-max-width': '36rem', '--s2g-section-gap': 'var(--s2g-space-3)' }}
>
  <time dateTime="2027-03-06T10:00">Saturday 6 March, 10 am–noon</time> at North Pier Print Room
</Section>;
```

For standalone use, load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/section.css` plus the styles for any nested components.
