# PartnerCredits

Help visitors identify who supported a project and what each partner contributed. Name the
project in the heading or introduction. Keep credits together in reading order. Group separate
funding tiers under their own headings only when the distinction matters.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/partner-credits.css`.
The latter includes [Section](section.md).

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-partner-credits">
    <header>
      <h2 class="s2g-section-title">Midnight cinema at the lido</h2>
    </header>
    <div>
      <ul role="list">
        <li style="--s2g-partner-ratio: 5">
          <div aria-hidden="true">
            <img src="/reelbank.svg" width="200" height="40" alt="" />
          </div>
          <strong>Reelbank</strong>
          <span>35 mm print</span>
        </li>
        <li style="--s2g-partner-ratio: 0.625">
          <div aria-hidden="true">
            <img src="/reed.svg" width="50" height="80" alt="" />
          </div>
          <strong>Reed Hall</strong>
          <span>Live organ score</span>
        </li>
      </ul>
    </div>
  </section>
</div>
```

Replace the paths with approved artwork. Use an image with empty alt text or an inline SVG
with a viewBox and `currentColor` for a monochrome mark. Check contrast in each theme and
supply mode-specific files if needed. Keep logos and backgrounds free of gradients. The
visible name identifies the partner even if the image fails. Keep the hidden logo wrapper
free of controls. For a real destination, put a [TextLink](text-link.md) inside the name
and load its CSS. Tab focuses links and Enter opens them.

Set `--s2g-partner-ratio` on each list item to the artwork width divided by its height.
The target width is the square root of that ratio times `--s2g-partner-size` (3.25rem),
giving marks similar areas before fitting within the column and `--s2g-partner-height`
(4rem). Omitting the ratio allows a wide mark (ratio 6). Adjust the size per item for heavy
lettering or extra whitespace. Entries wrap at `--s2g-partner-min-width` (7.25rem) and
shrink further on narrow screens. Set `--s2g-partner-gap` and `--s2g-partner-row-gap`
for horizontal and vertical spacing.

## React

```tsx
import { PartnerCredits } from '@slop2gether/react/partner-credits';

<PartnerCredits
  heading="Midnight cinema at the lido"
  partners={[
    {
      id: 'reelbank',
      name: 'Reelbank',
      logo: <img src="/reelbank.svg" width="200" height="40" alt="" />,
      ratio: 200 / 40,
      contribution: '35 mm print',
    },
    {
      id: 'reed',
      name: 'Reed Hall',
      logo: <img src="/reed.svg" width="50" height="80" alt="" />,
      ratio: 50 / 80,
      contribution: 'Live organ score',
    },
  ]}
/>;
```

Give each partner a stable unique `id`, a visible `name` and a `logo` element. The positive
`ratio` and inline `contribution` are optional. An empty array renders nothing. Section
accepts `headingAs` (default `h2`), `intro`, native attributes and a ref.
