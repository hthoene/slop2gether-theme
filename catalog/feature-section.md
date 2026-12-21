# FeatureSection

Help readers choose a service or understand a product feature. Name each option and
explain what it lets someone do. Add a diagram or photo only where it shows a useful
detail. Keep the deciding information in the text.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-feature-section">
    <header>
      <h2 class="s2g-section-title">Choosing a binding</h2>
    </header>
    <div>
      <dl>
        <div>
          <dt>Pamphlet stitch</dt>
          <dd>We sew through the fold so the centre spread of your zine opens flat.</dd>
          <dd class="s2g-feature-media">
            <img src="/fold.jpg" width="600" height="300" alt="Thread knotted inside the fold" />
          </dd>
        </div>
        <div>
          <dt>Japanese stab binding</dt>
          <dd>We stitch loose prints along one edge without folding them.</dd>
        </div>
      </dl>
    </div>
  </section>
</div>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/feature-section.css`.
The latter includes [Section](section.md). Group each term and its descriptions in one
`div`. Omit the media `dd` for text alone. Replace the sample path, dimensions and alt
text with your own. For a purely decorative image use `alt=""`.

Media follows the description below a list width of `34rem` and sits beside it at wider
sizes. Adjust `--s2g-feature-section-media-width` (maximum `22rem` by default) and
`--s2g-feature-section-gap` (space on each side of a divider) locally in either mode.
The list adds no tab stops. Use descriptive [links](text-link.md) in the description for
further reading. Tab focuses each link and Enter follows it.

## React

```tsx
import { FeatureSection } from '@slop2gether/react/feature-section';

<FeatureSection
  heading="Choosing a binding"
  items={[
    {
      id: 'pamphlet',
      name: 'Pamphlet stitch',
      description: 'We sew through the fold so the centre spread of your zine opens flat.',
      media: <img src="/fold.jpg" width="600" height="300" alt="Thread knotted inside the fold" />,
    },
    {
      id: 'side',
      name: 'Japanese stab binding',
      description: 'We stitch loose prints along one edge without folding them.',
    },
  ]}
/>;
```

Choose `headingAs` for the page outline (default `h2`) and pass an optional `intro` as
in Section. Native attributes and the ref target the section. Give each item a stable,
unique `id` for React. Both `description` and optional `media` accept React content.
An empty array renders nothing.
