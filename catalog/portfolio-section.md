# PortfolioSection

Show readers who made the work and let them compare formats, techniques or years at a glance.
Start with the project that best introduces the collection. Keep titles and facts below each
image. Use [ImageGallery](image-gallery.md) for a sequence that needs enlargement or playback.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/portfolio-section.css`.
The latter includes [Section](section.md) and [Figure](figure.md).

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-portfolio-section">
    <header>
      <h2 class="s2g-section-title">Estuary prints by Mara Bell</h2>
    </header>
    <div>
      <ul role="list">
        <li style="--s2g-portfolio-weight: 1.5">
          <figure class="s2g-figure">
            <img src="/boat.jpg" width="900" height="600" alt="A fishing boat crossing the inlet" />
            <figcaption>
              <strong>Last Boat In</strong>
              <span class="s2g-figure-credit">Linocut, 45 × 30 cm, 2026</span>
            </figcaption>
          </figure>
        </li>
        <li style="--s2g-portfolio-weight: 0.75">
          <figure class="s2g-figure">
            <img src="/bird.jpg" width="450" height="600" alt="An oystercatcher on the rocks" />
            <figcaption>
              <strong>Oystercatcher</strong>
              <span class="s2g-figure-credit">Woodcut, 18 × 24 cm, 2025</span>
            </figcaption>
          </figure>
        </li>
      </ul>
    </div>
  </section>
</div>
```

Replace the sample paths and dimensions. Provide descriptive alt text for each work or a
labelled inline SVG with a viewBox. Images keep their proportions. Set each item's positive
`--s2g-portfolio-weight` (default 1) to image width divided by height for aligned captions
when space permits. Increase it to give one work more room.

Each row fits as many projects in source order as their weights times
`--s2g-portfolio-size` (default 16rem) allow, with a minimum of 10rem per project or the
available width if smaller. Projects share spare space by weight. Adjust the horizontal
`--s2g-portfolio-gap` and vertical `--s2g-portfolio-row-gap` locally. Keep short measurements
together with nonbreaking spaces. For a real project page, put a [TextLink](text-link.md)
inside the title and load its CSS. Tab focuses links and Enter opens them.

## React

```tsx
import { PortfolioSection } from '@slop2gether/react/portfolio-section';

<PortfolioSection
  heading="Estuary prints by Mara Bell"
  projects={[
    {
      id: 'boat',
      image: (
        <img src="/boat.jpg" width="900" height="600" alt="A fishing boat crossing the inlet" />
      ),
      title: 'Last Boat In',
      details: 'Linocut, 45 × 30 cm, 2026',
      weight: 1.5,
    },
    {
      id: 'bird',
      image: <img src="/bird.jpg" width="450" height="600" alt="An oystercatcher on the rocks" />,
      title: 'Oystercatcher',
      details: 'Woodcut, 18 × 24 cm, 2025',
      weight: 0.75,
    },
  ]}
/>;
```

Pass a stable unique `id`, one Figure-compatible `image`, inline `title` and `details`
for each project. Optional `weight` sets the item's CSS weight. An empty array renders
nothing. Section accepts `headingAs` (default `h2`), `intro`, native attributes and a ref.
