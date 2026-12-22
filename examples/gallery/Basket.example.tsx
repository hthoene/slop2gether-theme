import { useState } from 'react';
import { Basket, SegmentedControl, Stack, type BasketItem } from '@slop2gether/react';
import type { Example } from './gallery';

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const formatPrice = (pence: number) => pounds.format(pence / 100);

const seeds: BasketItem[] = [
  {
    id: 'kale',
    name: 'Red Russian kale',
    variant: 'Packet of 200 seeds',
    unitPrice: 260,
    quantity: 2,
    maxQuantity: 5,
  },
  {
    id: 'beans',
    name: 'Climbing French beans',
    variant: 'Packet of 60 seeds',
    unitPrice: 340,
    quantity: 1,
    maxQuantity: 10,
  },
  { id: 'garlic', name: 'Solent Wight garlic', variant: '3 bulbs', unitPrice: 895, quantity: 1 },
];

function SeedBasket() {
  const [items, setItems] = useState(seeds);
  const [view, setView] = useState('edit');
  const editing = view === 'edit';
  const ordered = items.filter(({ removed }) => !removed);

  const change = (id: string, changes: Partial<BasketItem>) =>
    setItems(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  return (
    <Stack>
      <SegmentedControl
        label="Basket view"
        value={view}
        onValueChange={setView}
        items={[
          { value: 'edit', label: 'Edit' },
          { value: 'review', label: 'Review' },
        ]}
      />
      <Basket
        aria-label="Seed order"
        style={{ '--s2g-basket-background': 'var(--s2g-surface)' }}
        items={editing ? items : ordered}
        charges={[
          { id: 'post', label: 'Letter post', amount: 195, note: 'Arrives in 2 to 3 days' },
        ]}
        formatPrice={formatPrice}
        onQuantityChange={editing ? (id, quantity) => change(id, { quantity }) : undefined}
        onRemove={editing ? (id) => change(id, { removed: true }) : undefined}
        onRestore={editing ? (id) => change(id, { removed: false }) : undefined}
      />
      {!ordered.length && <p>Your seed order is empty.</p>}
    </Stack>
  );
}

export default {
  group: 'Data',
  icon: 'M3 9h18l-2 11H5z M8 9l3-6 M16 9l-3-6 M9 13v4 M15 13v4',
  render: SeedBasket,
} satisfies Example;
