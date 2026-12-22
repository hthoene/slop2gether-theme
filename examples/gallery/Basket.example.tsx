import { useState } from 'react';
import { Basket, Button, SegmentedControl, Stack, Toast } from '@slop2gether/react';
import type { Example } from './gallery';

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const formatPrice = (pence: number) => pounds.format(pence / 100);

const seeds = [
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
  const [removed, setRemoved] = useState({ open: false, name: '', items });
  const [view, setView] = useState('edit');
  const editing = view === 'edit';

  function remove(id: string) {
    const { name } = items.find((item) => item.id === id)!;
    setRemoved({ open: true, name, items });
    setItems(items.filter((item) => item.id !== id));
  }

  const toast = (
    <Toast
      open={removed.open}
      onDismiss={() => setRemoved({ ...removed, open: false })}
      action={{ label: 'Undo', onClick: () => setItems(removed.items) }}
    >
      {`${removed.name} removed.`}
    </Toast>
  );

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
      {items.length ? (
        <Basket
          aria-label="Seed order"
          style={{ '--s2g-basket-background': 'var(--s2g-surface)' }}
          items={items}
          charges={[
            { id: 'post', label: 'Letter post', amount: 195, note: 'Arrives in 2 to 3 days' },
          ]}
          formatPrice={formatPrice}
          onQuantityChange={
            editing
              ? (id, quantity) =>
                  setItems(items.map((item) => (item.id === id ? { ...item, quantity } : item)))
              : undefined
          }
          onRemove={editing ? remove : undefined}
          feedback={editing && toast}
        />
      ) : (
        <>
          <p>Your seed order is empty.</p>
          {toast}
          <Stack direction="row">
            <Button onClick={() => setItems(seeds)}>Restore sample</Button>
          </Stack>
        </>
      )}
    </Stack>
  );
}

export default {
  group: 'Data',
  icon: 'M3 9h18l-2 11H5z M8 9l3-6 M16 9l-3-6 M9 13v4 M15 13v4',
  render: SeedBasket,
} satisfies Example;
