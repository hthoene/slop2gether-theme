import { DescriptionList, TextLink, Typography } from '@slop2gether/react';
import { brooms, formatPrice, handles, postage, standardChoice, unitPrice } from './shop-brooms';
import { drawHandles, drawHead } from './shop-drawings';
import { headings, shopLink, type ViewProps } from './shop-state';

const cells = brooms.map((broom) => {
  const choice = standardChoice(broom);
  const price = unitPrice(choice);
  return {
    broom,
    drawing: drawHead(broom, broom.widths.filter(({ reason }) => !reason).at(-1)!.cm, true, true),
    price: formatPrice(price),
    delivered: formatPrice(price + postage([{ ...choice, quantity: 1 }]).amount),
  };
});

function RangeTable() {
  return (
    <table className="marlpit-range" role="table" aria-label="Brooms from softest to stiffest use">
      <thead role="rowgroup">
        <tr role="row">
          {['Drawn to scale', 'Made for', 'Fibre', 'Head widths', 'Water', 'Price'].map((label) => (
            <th key={label} role="columnheader" scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {cells.map(({ broom, drawing, price, delivered }) => (
          <tr key={broom.id} role="row">
            <td role="cell">
              <img src={drawing} width="600" height="300" alt="" />
            </td>
            <th role="rowheader" scope="row">
              <TextLink href={shopLink(broom.id)}>{broom.name}</TextLink>
              <br />
              {broom.use}
            </th>
            <td role="cell">
              <span className="marlpit-label" aria-hidden="true">
                Fibre
              </span>
              {broom.fibre.feel}, {broom.fibre.length}&nbsp;cm
              <small>{broom.fibre.name}</small>
            </td>
            <td role="cell">
              <span className="marlpit-label" aria-hidden="true">
                Head widths
              </span>
              {broom.widths.map(({ cm }) => cm).join(', ')}&nbsp;cm
            </td>
            <td role="cell">
              <span className="marlpit-label" aria-hidden="true">
                Water
              </span>
              {broom.wet}
            </td>
            <td role="cell">
              from <strong>{price}</strong>
              <small>{delivered} delivered</small>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ShopRange({ shop, embedded }: ViewProps) {
  const { title, section } = headings(embedded);
  return (
    <>
      <div className="marlpit-title">
        <Typography as={title} variant="title" ref={shop.heading} tabIndex={-1}>
          Which floor are you sweeping?
        </Typography>
        <p>
          Smooth boards need soft fibre that drags dust along. Rough stone needs stiff fibre that
          digs. Each block on the ruler is 10&nbsp;cm.
        </p>
      </div>
      <RangeTable />
      <div className="marlpit-pair">
        <div>
          <Typography as={section} variant="heading">
            Choose a handle that reaches your chin
          </Typography>
          <p style={{ paddingBlock: 'var(--s2g-space-2) var(--s2g-space-3)' }}>
            You sweep with a straight back and pull the broom towards you. All three lengths cost
            the same.
          </p>
          <img
            src={drawHandles()}
            width="330"
            height="220"
            alt="Three people of different heights, each beside a broom that ends at their chin"
          />
          <ul className="marlpit-heights">
            {handles.slice(0, 3).map(({ value, label, fits }) => (
              <li key={value}>
                <strong>{label}</strong>
                <span>{fits.replace(' tall', '')}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Typography as={section} variant="heading">
            One parcel, one delivery price
          </Typography>
          <p style={{ paddingBlock: 'var(--s2g-space-2) var(--s2g-space-3)' }}>
            Handles travel in one piece, so a broom needs a long parcel. Up to six share it at no
            extra cost.
          </p>
          <DescriptionList
            compact
            items={[
              { id: 'long', label: 'One to six brooms with handles', value: formatPrice(690) },
              { id: 'small', label: 'Bench brushes and heads only', value: formatPrice(340) },
              { id: 'collect', label: 'Collect from Marlpit Lane', value: formatPrice(0) },
              { id: 'days', label: 'Usual delivery', value: '3 to 5 working days' },
              {
                id: 'stable',
                label: 'Stable broom, filled to order',
                value: '8 to 10 working days',
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
