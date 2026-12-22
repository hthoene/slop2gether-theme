import { Basket, Select, TextLink, Typography, type BasketProps } from '@slop2gether/react';
import {
  arrival,
  describe,
  formatPrice,
  handles,
  postage,
  sameChoice,
  unitPrice,
  type Delivery,
  type Handle,
  type Choice,
} from './shop-brooms';
import { drawHead } from './shop-drawings';
import { headings, shopLink, type Shop, type ViewProps } from './shop-state';
import type { Row } from './shop-storage';

type LineOptionsProps = { line: Row; rows: readonly Row[]; edit: Shop['edit'] };

function LineOptions({ line, rows, edit }: LineOptionsProps) {
  const { broom, id } = line;
  function taken(changes: Partial<Choice>) {
    const twin = rows.find((row) => row !== line && sameChoice(row, { ...line, ...changes }));
    return twin && (twin.removed ? 'On the removed line. Undo it there.' : 'On another line.');
  }
  return (
    <div className="marlpit-line">
      <Select
        aria-label={`Head width, ${broom.name}`}
        value={line.width}
        onChange={(event) => edit(id, { width: Number(event.target.value) })}
      >
        {broom.widths.map((width) => {
          const { cm } = width;
          const reason = width.reason ?? taken({ width: cm });
          return (
            <option key={cm} value={cm} disabled={!!reason} data-disabled-reason={reason}>
              {cm} cm head
            </option>
          );
        })}
      </Select>
      {broom.handles && (
        <Select
          aria-label={`Handle, ${broom.name}`}
          value={line.handle}
          onChange={(event) => edit(id, { handle: event.target.value as Handle })}
        >
          {handles.map(({ value, label }) => {
            const reason = broom.unavailableHandles?.[value] ?? taken({ handle: value });
            return (
              <option key={value} value={value} disabled={!!reason} data-disabled-reason={reason}>
                {value === 'none' ? label : `${label} handle`}
              </option>
            );
          })}
        </Select>
      )}
    </div>
  );
}

type ShopLinesProps = Omit<BasketProps, 'items' | 'charges' | 'formatPrice'> & {
  rows: readonly Row[];
  delivery: Delivery;
  edit?: Shop['edit'];
};

export function ShopLines({ rows, delivery, edit, ...props }: ShopLinesProps) {
  const lines = rows.filter(({ removed }) => !removed);
  const parcel = postage(lines);
  return (
    <Basket
      {...props}
      formatPrice={formatPrice}
      items={rows.map((line) => ({
        id: line.id,
        name: line.broom.name,
        variant: describe(line),
        href: edit && shopLink(line.broom.id),
        image: <img src={drawHead(line.broom, line.width, line.handle !== 'none')} alt="" />,
        options: edit && <LineOptions line={line} rows={rows} edit={edit} />,
        unitPrice: unitPrice(line),
        quantity: line.quantity,
        maxQuantity: line.broom.ready,
        removed: line.removed,
      }))}
      charges={[
        {
          id: 'delivery',
          label: delivery === 'post' ? parcel.label : 'Collection from Marlpit Lane',
          amount: delivery === 'post' ? parcel.amount : 0,
          note: arrival(lines, delivery),
        },
      ]}
    />
  );
}

export function ShopBasket({ shop, embedded }: ViewProps) {
  const { title } = headings(embedded);
  const { rows, edit } = shop;
  const empty = !shop.lines.length;
  return (
    <>
      <div className="marlpit-title">
        <Typography as={title} variant="title" ref={shop.heading} tabIndex={-1}>
          {empty ? 'Your basket is empty' : 'Your basket'}
        </Typography>
        {rows.length > 0 && (
          <p>
            {empty
              ? 'Undo puts a broom back. This list clears when you leave the page.'
              : 'One parcel for everything, sent when the slowest broom is ready.'}
          </p>
        )}
      </div>
      <ShopLines
        aria-label="Basket"
        rows={rows}
        delivery={shop.delivery}
        edit={edit}
        onQuantityChange={(id, quantity) => edit(id, { quantity })}
        onRemove={(id) => edit(id, { removed: true })}
        onRestore={(id) => edit(id, { removed: false })}
      >
        <a className="s2g-button" data-variant="primary" href={shopLink('delivery')}>
          Enter delivery details
        </a>
      </ShopLines>
      {empty && (
        <p>
          <TextLink href={shopLink('range')}>Compare brooms by floor</TextLink>
        </p>
      )}
    </>
  );
}
