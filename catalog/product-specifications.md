# ProductSpecifications

Help a visitor check whether one product fits their space, equipment or intended use.
Put decisive measurements first. Keep labels, units and measurement conditions consistent
across models. Use [DescriptionList](description-list.md) for a single set of facts or
[DataTable](data-table.md) to compare several products side by side.

## HTML

Load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/product-specifications.css`. The latter includes
[Section](section.md) and DescriptionList. Repeat the group heading and description list
in a separate wrapper for each topic. Keep a measurement and unit in the same definition
with a nonbreaking space and isolate their text direction with `bdi`.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-product-specifications">
    <header>
      <h2 class="s2g-section-title">Ridge 4 travel tripod</h2>
    </header>
    <div>
      <div>
        <h3>In the bag</h3>
        <dl class="s2g-description-list">
          <div>
            <dt>Folded length</dt>
            <dd><bdi>39&nbsp;cm</bdi></dd>
          </div>
          <div>
            <dt>Weight with head</dt>
            <dd><bdi>1.28&nbsp;kg</bdi></dd>
          </div>
        </dl>
      </div>
      <div>
        <h3>Camera mount</h3>
        <dl class="s2g-description-list">
          <div>
            <dt>Quick release</dt>
            <dd>Arca-style plate</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</div>
```

## React

```tsx
import { ProductSpecifications } from '@slop2gether/react/product-specifications';

<ProductSpecifications
  heading="Ridge 4 travel tripod"
  groups={[
    {
      id: 'packed',
      heading: 'In the bag',
      items: [
        { id: 'length', label: 'Folded length', value: 39, unit: 'cm' },
        { id: 'weight', label: 'Weight with head', value: '1.28', unit: 'kg' },
      ],
    },
    {
      id: 'mount',
      heading: 'Camera mount',
      items: [{ id: 'plate', label: 'Quick release', value: 'Arca-style plate' }],
    },
  ]}
/>;
```

- Supply groups and items in reading order with stable IDs unique among siblings.
  Empty groups are omitted. An entirely empty sheet renders nothing.
- Give each item a label and a string or number. The optional `unit` follows the value
  with a nonbreaking space. For localized precision, symbols that touch the number or
  different unit placement, pass a preformatted string as `value` and omit `unit`.
  Write “Not measured” for unavailable readings and reserve zero for an actual result.
- Use `intro` for shared conditions. Choose `headingAs` from `h1` through `h5` (default
  `h2`). Group headings follow one level deeper. The ref and native attributes target
  the section. The lists add no keyboard stops.

## Layout

Group headings move above their lists below `42em` of available width. Below `16em` of
list width each value sits directly under its label. Adjust the Section tokens for
outer spacing and width, `--s2g-product-specifications-group-gap` for group spacing,
and `--s2g-product-specifications-heading-width` and `--s2g-description-list-label-width`
for the two label columns. Both default to `14rem` and are capped to leave room for values.
