# PricingSection

Use a [Section](section.md) with one row per offer. State the common price unit and shared
materials in the introduction. Keep the scope of each offer visible in the same order so
readers can compare duration and output. Use [OfferList](offer-list.md) to group several
categories under separate headings. Use a [DataTable](data-table.md) when many features
need separate column headings.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-pricing-section">
    <header>
      <h2 class="s2g-section-title">Print workshops</h2>
      <p class="s2g-section-intro">Prices are per person and include paper, ink and tools.</p>
    </header>
    <div>
      <dl>
        <div>
          <dt>Letterpress</dt>
          <dd>2 hours to set type and print 12 postcards</dd>
          <dd>£45</dd>
        </div>
        <div>
          <dt>Linocut</dt>
          <dd>4 hours to carve a block and pull 6 prints</dd>
          <dd>£75</dd>
        </div>
      </dl>
    </div>
  </section>
</div>
```

Group each offer name (`dt`) with two descriptions (`dd`) for what is included and the
price with currency. Include any different billing unit next to its price. Below a list
width of `36em`, the scope moves below the name and price within the same row. The list
adds no tab stops. Links in descriptions keep their native keyboard behavior.

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/pricing-section.css`.
The latter includes Section styles. Adjust `--s2g-section-max-width` and
`--s2g-pricing-section-row-padding` (vertical spacing, default `var(--s2g-space-4)`) locally.

## React

```tsx
import { PricingSection } from '@slop2gether/react/pricing-section';

<PricingSection
  heading="Print workshops"
  intro="Prices are per person and include paper, ink and tools."
  offers={[
    {
      id: 'type',
      name: 'Letterpress',
      includes: '2 hours to set type and print 12 postcards',
      price: '£45',
    },
    {
      id: 'lino',
      name: 'Linocut',
      includes: '4 hours to carve a block and pull 6 prints',
      price: '£75',
    },
  ]}
/>;
```

Give each offer a stable, unique `id`. Both `includes` and `price` accept React nodes.
Use [FormattedNumber](formatted-number.md) for localized currency amounts. Keep discounts
and calculations in the application. An empty array renders nothing. As in Section,
`intro` is optional and `headingAs` defaults to `h2`. Native attributes and the ref target
the section.
