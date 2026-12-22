import { Basket, Select, TextLink, Toast, Typography, type BasketProps } from '@slop2gether/react';
import {
  arrival,
  describe,
  formatPrice,
  handles,
  postage,
  unitPrice,
  type Delivery,
  type Handle,
  type Line,
} from './shop-brooms';
import { drawHead } from './shop-drawings';
import { headings, shopLink, type Shop, type ViewProps } from './shop-state';

function LineOptions({ line, change }: { line: Line; change: Shop['change'] }) {
  const { broom, id } = line;
  return (
    <div className="marlpit-line">
      <Select
        aria-label={`Head width, ${broom.name}`}
        value={line.width}
        onChange={(event) => change(id, { width: Number(event.target.value) })}
      >
        {broom.widths.map(({ cm, reason }) => (
          <option key={cm} value={cm} disabled={!!reason} data-disabled-reason={reason}>
            {cm} cm head
          </option>
        ))}
      </Select>
      {broom.handles && (
        <Select
          aria-label={`Handle, ${broom.name}`}
          value={line.handle}
          onChange={(event) => change(id, { handle: event.target.value as Handle })}
        >
          {handles.map(({ value, label }) => {
            const reason = broom.unavailableHandles?.[value];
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
  lines: readonly Line[];
  delivery: Delivery;
  change?: Shop['change'];
};

export function ShopLines({ lines, delivery, change, ...props }: ShopLinesProps) {
  const parcel = postage(lines);
  return (
    <Basket
      {...props}
      formatPrice={formatPrice}
      items={lines.map((line) => ({
        id: line.id,
        name: line.broom.name,
        variant: describe(line),
        href: change && shopLink(line.broom.id),
        image: <img src={drawHead(line.broom, line.width, line.handle !== 'none')} alt="" />,
        options: change && <LineOptions line={line} change={change} />,
        unitPrice: unitPrice(line),
        quantity: line.quantity,
        maxQuantity: line.broom.ready,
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
  const { lines, heading } = shop;
  const empty = !lines.length;
  return (
    <>
      <div className="marlpit-title">
        <Typography as={title} variant="title" ref={heading} tabIndex={-1}>
          {empty ? 'Your basket is empty' : 'Your basket'}
        </Typography>
        {empty ? (
          <p>
            <TextLink href={shopLink('range')}>Compare brooms by floor</TextLink>
          </p>
        ) : (
          <p>One parcel for everything, sent when the slowest broom is ready.</p>
        )}
      </div>
      {empty ? (
        <Toast {...shop.toast} />
      ) : (
        <ShopLines
          aria-label="Basket"
          lines={lines}
          delivery={shop.delivery}
          change={shop.change}
          onQuantityChange={shop.setQuantity}
          onRemove={(id) => {
            shop.remove(id);
            if (lines.length === 1) heading.current?.focus();
          }}
          feedback={<Toast {...shop.toast} />}
        >
          <a className="s2g-button" data-variant="primary" href={shopLink('delivery')}>
            Enter delivery details
          </a>
        </ShopLines>
      )}
    </>
  );
}
