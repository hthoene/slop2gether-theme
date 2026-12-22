# NightAvailability

Show several rooms, cabins or pitches with their free nights, prices and minimum stays. Guests choose
arrival and departure in the overview and see the total of every unit at once. For one range of whole
days, use a [DateRangeField](date-range-field.md). For numbered seats, use a [SeatMap](seat-map.md).

Each column is a day and the night that begins on it. Slanted ends show that a departure day can be
the next guest's arrival day.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-night-availability" role="group" aria-label="Free nights in June">
    <div data-scroll role="region" aria-label="Free nights in June" tabindex="0">
      <div role="table" aria-label="Free nights in June">
        <div role="row" data-heading>
          <div role="columnheader">Room</div>
          <div role="presentation" data-nights>
            <div role="columnheader" data-date aria-label="Friday, 4 June 2027">
              <span>Fri</span><strong>4</strong>
            </div>
            <div role="columnheader" data-date aria-label="Saturday, 5 June 2027">
              <span>Sat</span><strong>5</strong>
            </div>
            <div role="columnheader" data-date aria-label="Sunday, 6 June 2027">
              <span>Sun</span><strong>6</strong>
            </div>
          </div>
        </div>
        <div role="row">
          <div role="rowheader">
            <div><strong>Garden room</strong><small>Sleeps 2</small></div>
            <div data-offer>From £70 a night</div>
          </div>
          <div role="presentation" data-nights>
            <i data-block="taken" style="grid-column: 1 / 2"></i>
            <div role="cell" style="grid-column: 1" aria-label="Taken"></div>
            <div role="cell" style="grid-column: 2" aria-label="Free from this day, £80">
              <small>2+</small><span>£80</span>
            </div>
            <div role="cell" style="grid-column: 3" aria-label="Free, £70"><span>£70</span></div>
          </div>
        </div>
      </div>
    </div>
    <ul>
      <li><i data-block="taken"></i>Taken</li>
      <li><strong>2+</strong>Minimum nights when arriving that day</li>
    </ul>
  </div>
</div>
```

- Use the HTML for a printed or read-only overview. A `data-block` spans its nights, from the arrival
  column up to the departure column. Choose `taken`, `chosen`, `possible` or `blocked`.
- Name every cell with its state and price. Hatching, slants and marks carry the state without color.
- The exported functions in `components/night-availability.mjs` work without React. `stayIssue`
  explains why a stay is not possible, `nearestStay` finds the closest one and `sumNights` adds prices.

## React

```tsx
import { useState } from 'react';
import { NightAvailability, type StayChoice } from '@slop2gether/react';

const units = [
  {
    id: 'garden',
    name: 'Garden room',
    details: 'Sleeps 2',
    nights: {
      '2027-06-04': { price: 80, taken: true },
      '2027-06-05': { price: 80, minNights: 2 },
      '2027-06-06': { price: 70 },
      '2027-06-07': { price: 70, noArrival: 'The office is closed on Mondays' },
    },
  },
];

function FreeNights() {
  const [stay, setStay] = useState<StayChoice>({ arrival: '', departure: '' });
  return (
    <NightAvailability
      label="Free nights in June"
      units={units}
      from="2027-06-04"
      to="2027-06-08"
      value={stay}
      onValueChange={setStay}
      formatPrice={(amount) => `£${amount}`}
      getTotal={(unit, { arrival, departure }) => {
        const nights = (Date.parse(departure) - Date.parse(arrival)) / 86_400_000;
        return { amount: 70 * nights + 15, note: 'With £15 cleaning' };
      }}
    />
  );
}
```

- Dates are ISO strings. `from` is the first arrival day and `to` the last departure day. A date
  missing in `nights` is not on offer. `departure` is not a night, so 5 to 7 June is two nights.
- Return every compulsory cost from `getTotal` and name it in `note`. Without `getTotal`, the
  night prices are added up. Offer optional extras elsewhere and leave them unselected.
- Limits belong to the arrival day: `minNights`, `maxNights` and `noArrival`. Use `noDeparture` for
  the day of leaving. Return a reason from `checkStay` for any other rule. The nearest stay obeys it too.
- Set `unavailable` on a unit that does not suit the party, such as “Sleeps 2, you are 3”. Its nights
  stay visible for comparison.
- `value.unit` names the chosen unit while it suits the dates. Clicking a night also picks its row.
  Check price and availability again on the server before confirming.
- Keep `onVisibleDateChange` and pass it back as `initialDate` to return to the same dates later.
- Replace texts with `labels` or a [language provider](../packages/theme/README.md). Set
  `unitHeading` to your own word, such as “Pitch”.

### Keyboard

The grid is one tab stop. Left and Right move by day, Up and Down by unit, Home and End by week,
Page Up and Page Down by month. Enter or Space chooses arrival, then departure. Escape drops an
arrival that has no departure yet. Totals and nearest dates are buttons in each row.

### Space

Below 44rem, names and totals move above their nights and one week of every unit fits side by side.
Set `--s2g-night-width` for longer prices (default `3.125rem`), `--s2g-night-height` for the rows and
`--s2g-night-availability-max-height` to scroll many units under a fixed row of dates. On a card, set
`--s2g-night-availability-background` to its surface, so fixed names match it.
