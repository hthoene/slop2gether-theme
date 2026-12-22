'use client';

import { forwardRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { NumberField } from './number-field.js';
import { TextLink } from './text-link.js';
import { useTexts } from './language.js';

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
  removed?: boolean;
};

export type BasketCharge = {
  id: string;
  label: string;
  amount: number;
  note?: string;
};

export const basketTexts = {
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
  removed: 'Removed',
  restore: 'Undo',
  restoreItem: (item: string) => `Undo removing ${item}`,
};

export type BasketLabels = typeof basketTexts;

export type BasketProps = ControlProps<'div'> & {
  items: readonly BasketItem[];
  charges?: readonly BasketCharge[];
  formatPrice: (amount: number) => string;
  onQuantityChange?: (id: string, quantity: number) => void;
  onRemove?: (id: string) => void;
  onRestore?: (id: string) => void;
  labels?: Partial<BasketLabels>;
};

type Handlers = Pick<BasketProps, 'onQuantityChange' | 'onRemove' | 'onRestore'>;

type LineProps = Handlers & {
  formatPrice: BasketProps['formatPrice'];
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
        disabled={item.removed}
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

function RemoveButton({ item, labels, onRemove, onRestore }: LineProps) {
  const { id, removed } = item;
  const label = itemLabel(item);
  if (!(removed ? onRestore : onRemove)) return null;

  return (
    <Button
      className="s2g-basket-remove"
      aria-label={removed ? labels.restoreItem(label) : labels.removeItem(label)}
      onClick={(event) => {
        // Undo takes the place of Remove, so the second half of a double click must not restore.
        if (event.detail > 1 && onRestore) return;
        if (removed) return onRestore?.(id);
        if (!onRestore) focusNeighbor(event);
        onRemove?.(id);
      }}
    >
      {removed ? labels.restore : labels.remove}
    </Button>
  );
}

function BasketLine(props: LineProps) {
  const { item, labels, formatPrice, onQuantityChange, onRemove, onRestore } = props;
  const { removed } = item;
  const price = formatPrice(item.unitPrice);
  const amount = formatPrice(item.unitPrice * item.quantity);

  return (
    <li data-removed={removed || undefined}>
      {item.image && <div className="s2g-basket-image">{item.image}</div>}
      <div className="s2g-basket-item">
        <strong>{item.href ? <TextLink href={item.href}>{item.name}</TextLink> : item.name}</strong>
        {!item.options && item.variant && <span>{item.variant}</span>}
        {!removed && (
          <small>
            {onQuantityChange ? labels.each(price) : labels.multiple(item.quantity, price)}
          </small>
        )}
        {(removed || onRestore) && <small role="status">{removed && labels.removed}</small>}
      </div>
      {item.options && (
        <div className="s2g-basket-options" inert={removed}>
          {item.options}
        </div>
      )}
      {(onQuantityChange || onRemove || onRestore) && (
        <div className="s2g-basket-controls">
          {onQuantityChange && <QuantityField {...props} />}
          <RemoveButton {...props} />
        </div>
      )}
      <bdi className="s2g-basket-amount">{removed ? <del>{amount}</del> : amount}</bdi>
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
    onRestore,
    labels: customLabels,
    className,
    children,
    ...props
  },
  ref,
) {
  const labels = useTexts('Basket', basketTexts, customLabels);
  if (!items.length) return null;
  const ordered = items.filter(({ removed }) => !removed);
  const subtotal = ordered.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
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
            {...{ item, labels, formatPrice, onQuantityChange, onRemove, onRestore }}
          />
        ))}
      </ul>
      {ordered.length > 0 && charges.length > 0 && (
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
      {ordered.length > 0 && (
        <div className="s2g-basket-total">
          <p aria-live="polite" aria-atomic="true">
            <span>{labels.total}</span> <bdi>{formatPrice(total)}</bdi>
          </p>
          {children}
        </div>
      )}
    </div>
  );
});
