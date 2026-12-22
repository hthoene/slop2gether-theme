# Basket

Show everything someone is about to order with one line per product and variant. Keep delivery
in the total from the first view. Leave out the change and remove handlers to show the same
lines on a review or confirmation page. For a list of offers, use [OfferList](offer-list.md).

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/basket.css`. The latter
includes the [NumberField](number-field.md), [Button](button.md) and [TextLink](text-link.md)
styles. Name each control after its product and variant. Connect the step buttons as described
in NumberField, then update the line amount, the item sum and the total together. Put controls for the variant
in a `div` with `class="s2g-basket-options"` directly after the item.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-basket" role="group" aria-label="Basket" tabindex="-1">
    <ul role="list">
      <li>
        <div class="s2g-basket-image"><img src="/kale.jpg" alt="" /></div>
        <div class="s2g-basket-item">
          <strong><a class="s2g-text-link" href="/kale">Red Russian kale</a></strong>
          <span>Packet of 200 seeds</span>
          <small>£2.60 each</small>
        </div>
        <div class="s2g-basket-controls">
          <div class="s2g-number-field">
            <input
              class="s2g-text-field"
              id="kale-quantity"
              type="number"
              inputmode="numeric"
              min="1"
              max="5"
              value="2"
              aria-label="Quantity, Red Russian kale"
            />
            <div>
              <button
                type="button"
                class="s2g-button"
                aria-label="Decrease quantity, Red Russian kale"
                aria-controls="kale-quantity"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
                  <path d="M3 8h10" stroke-width="1.75" stroke-linecap="round" />
                </svg>
              </button>
              <button
                type="button"
                class="s2g-button"
                aria-label="Increase quantity, Red Russian kale"
                aria-controls="kale-quantity"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
                  <path d="M3 8h10M8 3v10" stroke-width="1.75" stroke-linecap="round" />
                </svg>
              </button>
            </div>
          </div>
          <small role="status"></small>
          <button
            type="button"
            class="s2g-button s2g-basket-remove"
            aria-label="Remove Red Russian kale"
          >
            Remove
          </button>
        </div>
        <bdi class="s2g-basket-amount">£5.20</bdi>
      </li>
    </ul>
    <dl>
      <div>
        <dt>Items</dt>
        <dd><bdi>£5.20</bdi></dd>
      </div>
      <div>
        <dt>Letter post<small>Arrives in 2 to 3 days</small></dt>
        <dd><bdi>£1.95</bdi></dd>
      </div>
    </dl>
    <div class="s2g-basket-total">
      <p aria-live="polite" aria-atomic="true"><span>Total</span> <bdi>£7.15</bdi></p>
      <a class="s2g-button" data-variant="primary" href="/delivery">Enter delivery details</a>
    </div>
  </div>
</div>
```

To offer undo, keep a removed line in place. Set `data-removed="true"` on the `li`, `inert` on
its options and `disabled` on the quantity controls. Replace the price in the `small` with nothing
and write “Removed” into a second `<small role="status"></small>` that is present from the start.
Wrap the amount in `del`, turn the same button into “Undo”
with the accessible name “Undo removing Red Russian kale” and leave the line out of the total.

## React

```tsx
import { useState } from 'react';
import { Basket, type BasketItem } from '@slop2gether/react';

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

export function SeedBasket() {
  const [items, setItems] = useState<BasketItem[]>([
    { id: 'kale', name: 'Red Russian kale', unitPrice: 260, quantity: 2, maxQuantity: 5 },
    { id: 'beans', name: 'Climbing French beans', unitPrice: 340, quantity: 1 },
  ]);
  const change = (id: string, changes: Partial<BasketItem>) =>
    setItems(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  return (
    <>
      <Basket
        aria-label="Basket"
        items={items}
        charges={[
          { id: 'post', label: 'Letter post', amount: 195, note: 'Arrives in 2 to 3 days' },
        ]}
        formatPrice={(pence) => pounds.format(pence / 100)}
        onQuantityChange={(id, quantity) => change(id, { quantity })}
        onRemove={(id) => change(id, { removed: true })}
        onRestore={(id) => change(id, { removed: false })}
      >
        <a className="s2g-button" data-variant="primary" href="/delivery">
          Enter delivery details
        </a>
      </Basket>
      {items.every(({ removed }) => removed) && <a href="/seeds">Browse seeds</a>}
    </>
  );
}
```

- **Prices** — Pass whole minor units such as pence for `unitPrice` and each charge `amount`.
  The basket multiplies, adds and passes the results to `formatPrice`. Use a negative amount
  for a discount and `0` for free delivery. Check prices again on the server.
- **Lines** — Give each line an `id` that stays the same when its variant changes, so focus is
  kept. `variant` appears below the name and in control labels. Pass `options` to replace the
  visible text with controls such as a [Select](select.md). Disable variants that another line
  already has. `image` and `href` are optional.
- **Quantity** — `onQuantityChange` receives whole numbers from 1 to `maxQuantity`. An empty or
  invalid entry stays editable and returns to the last quantity on blur. A larger entry becomes
  the maximum. A note names the limit once it is reached.
- **Remove and undo** — Set `removed: true` on the item in `onRemove` and `false` in `onRestore`.
  The line keeps its place and size, leaves the total and offers Undo where Remove was. Focus
  stays on that button, the removal is announced and nothing covers other lines or the total.
  Filter removed items out before you save, submit or show the order elsewhere, and drop them
  when the visitor leaves the basket. With every item removed, only the lines with Undo stay.
  Show the next step below them.
- **Remove without undo** — Leave out `onRestore` and delete the item in `onRemove`. Focus moves
  to the next line's Remove button, the previous one at the end or the basket itself. An empty
  `items` list renders nothing, so move focus to the heading of the empty page.
- **Total** — The total and the action in `children` stay at the bottom of the viewport while
  the lines scroll. Changes to the total are announced. An ancestor with `overflow: hidden`
  turns this off.
- **Text** — Translate through `labels`. Name the group with `aria-label`. The ref and native
  attributes target the outer div.

## Layout

Quantity and Remove move below the product under `38rem` of available width. Set
`--s2g-basket-image-width` (default `5.5rem`) for the pictures. Match
`--s2g-basket-background` (default `var(--s2g-page)`) to the surface behind the basket.

See the [online shop](../examples/gallery/online-shop.tsx) for options in each line, a review
step and a confirmation.
