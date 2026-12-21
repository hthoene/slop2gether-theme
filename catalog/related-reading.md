# RelatedReading

At the end of an article, help readers pick the next story or project. Name the shared
subject in the heading. Put the closest match first and make each linked title clear on
its own. Add a short summary only when it helps distinguish the destinations.
Use [MagazineIndex](magazine-index.md) to feature a lead story on a publication page.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-related-reading">
    <header>
      <h2 class="s2g-section-title">More from the tide pools</h2>
    </header>
    <div>
      <ul role="list">
        <li>
          <a href="/field-notes/limpets">
            <span>
              <strong>How limpets find their way home</strong>
              Follow a grazing trail back to a shell-shaped hollow in the rock.
            </span>
            <img src="/limpet.jpg" width="240" height="160" alt="" loading="lazy" />
          </a>
        </li>
        <li>
          <a href="/projects/shore-survey">
            <span><strong>Map the high tide line with the shore survey</strong></span>
          </a>
        </li>
      </ul>
    </div>
  </section>
</div>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/related-reading.css`.
The latter includes [Section](section.md). Match the heading level to the page outline.
Wrap the title and optional summary together in a span. Follow it with an optional
`img`, `picture` or `svg` inside the same link. Reserve image dimensions. Use empty alt
text for a redundant thumbnail or describe any additional information. Keep controls
outside the link. Tab visits each destination once and Enter follows the focused link.

Text wraps without truncation. Images keep their proportions and take at most 26% of
the row. Omitting an image leaves the full reading width available. Set these locally
alongside the Section spacing and width variables.

- `--s2g-related-reading-image-width` limits thumbnail width (default `8rem`).
- `--s2g-related-reading-title-size` sets the link title size (default `var(--s2g-font-size-lg)`).
- `--s2g-related-reading-padding` sets block padding per link (default `var(--s2g-space-4)`).

## React

```tsx
import { RelatedReading } from '@slop2gether/react/related-reading';

<RelatedReading
  heading="More from the tide pools"
  items={[
    {
      title: 'How limpets find their way home',
      href: '/field-notes/limpets',
      summary: 'Follow a grazing trail back to a shell-shaped hollow in the rock.',
      image: <img src="/limpet.jpg" width="240" height="160" alt="" loading="lazy" />,
    },
    {
      title: 'Map the high tide line with the shore survey',
      href: '/projects/shore-survey',
    },
  ]}
/>;
```

Give each item a unique `href` and a `title`. Both `summary` and `image` are optional.
An empty array renders nothing. The component accepts Section props including `headingAs`
(default `h2`) and `intro`. Native attributes and the ref target the section.
