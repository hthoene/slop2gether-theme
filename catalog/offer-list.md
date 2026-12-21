# OfferList

Use one [PricingSection](pricing-section.md) per category so readers can compare dishes or
services without switching views. For a single category, use PricingSection alone. For
multiple rates per item, use a [DataTable](data-table.md) with a heading for each rate.

Name each group with a heading at the same level. Put shared conditions in its optional
introduction. Keep each name, description and price together in one description list group.
Show currency and consistent precision. Keep a short unit with the amount using a nonbreaking
space when it differs between rows.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-offer-list">
    <section class="s2g-section s2g-pricing-section">
      <header>
        <h2 class="s2g-section-title">Film processing</h2>
        <p class="s2g-section-intro">Per roll of 35 mm film, including negative sleeves.</p>
      </header>
      <div>
        <dl>
          <div>
            <dt>Colour negative</dt>
            <dd>C-41 process, ready next day</dd>
            <dd>£6.50</dd>
          </div>
          <div>
            <dt>Black and white</dt>
            <dd>Developed by hand in three working days</dd>
            <dd>£9.00</dd>
          </div>
        </dl>
      </div>
    </section>
    <section class="s2g-section s2g-pricing-section">
      <header>
        <h2 class="s2g-section-title">Darkroom hire</h2>
      </header>
      <div>
        <dl>
          <div>
            <dt>Print bench</dt>
            <dd>Enlarger and chemistry included, bring your own paper</dd>
            <dd>£15.00&nbsp;/&nbsp;h</dd>
          </div>
        </dl>
      </div>
    </section>
  </div>
</div>
```

Below a list width of `36em`, descriptions move under the name and price. Prices stay
aligned at the end of each row. The list adds no tab stops. Links in descriptions retain
native keyboard behavior.

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/offer-list.css`.
The latter includes PricingSection and Section styles. Adjust `--s2g-offer-list-group-gap`
(default `var(--s2g-space-8)`), `--s2g-pricing-section-row-padding` (here `var(--s2g-space-3)`)
and `--s2g-section-max-width` (default `64rem`) on the list.

## React

```tsx
import { OfferList } from '@slop2gether/react/offer-list';

<OfferList
  groups={[
    {
      id: 'film',
      heading: 'Film processing',
      intro: 'Per roll of 35 mm film, including negative sleeves.',
      offers: [
        {
          id: 'colour',
          name: 'Colour negative',
          includes: 'C-41 process, ready next day',
          price: '£6.50',
        },
        {
          id: 'mono',
          name: 'Black and white',
          includes: 'Developed by hand in three working days',
          price: '£9.00',
        },
      ],
    },
    {
      id: 'hire',
      heading: 'Darkroom hire',
      offers: [
        {
          id: 'bench',
          name: 'Print bench',
          includes: 'Enlarger and chemistry included, bring your own paper',
          price: '£15.00\u00a0/\u00a0h',
        },
      ],
    },
  ]}
/>;
```

Give each `OfferGroup` a stable `id` and each offer a unique `id` within its group. The
`offers` array uses the same `PricingOffer` type as PricingSection. Both `includes` and
`price` accept React nodes. Set `headingAs` on OfferList for all groups (default `h2`).
Empty groups are omitted. An entirely empty list renders nothing. Native attributes and
the ref target the outer div.
