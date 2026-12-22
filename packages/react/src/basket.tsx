import { forwardRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { NumberField } from './number-field.js';
import { TextLink } from './text-link.js';

export type BasketItem = {
  id: string;
  name: string;
  variant?: string;
  href?: string;
  image?: ReactNode;
  options?: ReactNode;
  unitPrice: number;
  quantity: number;
  maxQuantity?: number;
};

export type BasketCharge = {
  id: string;
  label: string;
  amount: number;
  note?: string;
};

const defaultLabels = {
  subtotal: 'Items',
  total: 'Total',
  each: (price: string) => `${price} each`,
  multiple: (quantity: number, price: string) => `${quantity} × ${price}`,
  quantity: (item: string) => `Quantity, ${item}`,
  decrease: (item: string) => `Decrease quantity, ${item}`,
  increase: (item: string) => `Increase quantity, ${item}`,
  limit: (quantity: number) => `${quantity} is the most you can order.`,
  remove: 'Remove',
  removeItem: (item: string) => `Remove ${item}`,
};

export type BasketLabels = typeof defaultLabels;

export type BasketProps = ControlProps<'div'> & {
  items: readonly BasketItem[];
  charges?: readonly BasketCharge[];
  formatPrice: (amount: number) => string;
  onQuantityChange?: (id: string, quantity: number) => void;
  onRemove?: (id: string) => void;
  feedback?: ReactNode;
  labels?: Partial<BasketLabels>;
};

type LineProps = Pick<BasketProps, 'formatPrice' | 'onQuantityChange' | 'onRemove'> & {
  item: BasketItem;
  labels: BasketLabels;
};

function itemLabel({ name, variant }: BasketItem) {
  return variant ? `${name}, ${variant}` : name;
}

function QuantityField({ item, labels, onQuantityChange }: LineProps) {
  const { id, quantity, maxQuantity = Infinity } = item;
  const [draft, setDraft] = useState<string | null>(null);
  const label = itemLabel(item);

  function change(text: string) {
    const next = Number(text);
    const valid = Number.isInteger(next) && next >= 1 && next <= maxQuantity;
    setDraft(valid ? null : text);
    if (valid) onQuantityChange?.(id, next);
  }

  function finish() {
    if (draft !== null && Number(draft) > maxQuantity) onQuantityChange?.(id, maxQuantity);
    setDraft(null);
  }

  return (
    <>
      <NumberField
        aria-label={labels.quantity(label)}
        decreaseLabel={labels.decrease(label)}
        increaseLabel={labels.increase(label)}
        inputMode="numeric"
        min={1}
        max={item.maxQuantity}
        value={draft ?? quantity}
        onChange={(event) => change(event.currentTarget.value)}
        onBlur={finish}
      />
      <small role="status">
        {Math.max(quantity, Number(draft)) >= maxQuantity && labels.limit(maxQuantity)}
      </small>
    </>
  );
}

function focusNeighbor({ currentTarget }: MouseEvent<HTMLButtonElement>) {
  const line = currentTarget.closest('li');
  const neighbor = line?.nextElementSibling ?? line?.previousElementSibling;
  const target =
    neighbor?.querySelector<HTMLElement>('.s2g-basket-remove') ??
    currentTarget.closest<HTMLElement>('.s2g-basket');
  target?.focus({ preventScroll: true });
}

function BasketLine(props: LineProps) {
  const { item, labels, formatPrice, onQuantityChange, onRemove } = props;
  const price = formatPrice(item.unitPrice);

  return (
    <li>
      {item.image && <div className="s2g-basket-image">{item.image}</div>}
      <div className="s2g-basket-item">
        <strong>{item.href ? <TextLink href={item.href}>{item.name}</TextLink> : item.name}</strong>
        {!item.options && item.variant && <span>{item.variant}</span>}
        <small>
          {onQuantityChange ? labels.each(price) : labels.multiple(item.quantity, price)}
        </small>
      </div>
      {item.options && <div className="s2g-basket-options">{item.options}</div>}
      {(onQuantityChange || onRemove) && (
        <div className="s2g-basket-controls">
          {onQuantityChange && <QuantityField {...props} />}
          {onRemove && (
            <Button
              className="s2g-basket-remove"
              aria-label={labels.removeItem(itemLabel(item))}
              onClick={(event) => {
                focusNeighbor(event);
                onRemove(item.id);
              }}
            >
              {labels.remove}
            </Button>
          )}
        </div>
      )}
      <bdi className="s2g-basket-amount">{formatPrice(item.unitPrice * item.quantity)}</bdi>
    </li>
  );
}

export const Basket = forwardRef<HTMLDivElement, BasketProps>(function Basket(
  {
    items,
    charges = [],
    formatPrice,
    onQuantityChange,
    onRemove,
    feedback,
    labels: customLabels,
    className,
    children,
    ...props
  },
  ref,
) {
  if (!items.length) return null;
  const labels = { ...defaultLabels, ...customLabels };
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const total = charges.reduce((sum, charge) => sum + charge.amount, subtotal);

  return (
    <div
      role="group"
      tabIndex={-1}
      {...props}
      ref={ref}
      className={classes('s2g-basket', className)}
    >
      <ul role="list">
        {items.map((item) => (
          <BasketLine
            key={item.id}
            {...{ item, labels, formatPrice, onQuantityChange, onRemove }}
          />
        ))}
      </ul>
      {charges.length > 0 && (
        <dl>
          <div>
            <dt>{labels.subtotal}</dt>
            <dd>
              <bdi>{formatPrice(subtotal)}</bdi>
            </dd>
          </div>
          {charges.map(({ id, label, amount, note }) => (
            <div key={id}>
              <dt>
                {label}
                {note && <small>{note}</small>}
              </dt>
              <dd>
                <bdi>{formatPrice(amount)}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="s2g-basket-total">
        {feedback && <div className="s2g-basket-feedback">{feedback}</div>}
        <p aria-live="polite" aria-atomic="true">
          <span>{labels.total}</span> <bdi>{formatPrice(total)}</bdi>
        </p>
        {children}
      </div>
    </div>
  );
});
