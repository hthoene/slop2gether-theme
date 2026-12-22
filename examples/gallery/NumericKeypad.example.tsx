import { useState } from 'react';
import { Button, NumericKeypad, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

function KeypadDemo() {
  const [amount, setAmount] = useState('');
  return (
    <NumericKeypad
      label="Delivery fee in euros"
      value={amount}
      onValueChange={setAmount}
      integerDigits={4}
      decimalSeparator=","
    >
      <Stack direction="row" justify="space-between">
        <output>Delivery fee €{amount.replace('.', ',') || '0'}</output>
        <Button onClick={() => setAmount('')}>Clear</Button>
      </Stack>
    </NumericKeypad>
  );
}

export default {
  group: 'Fields',
  render: KeypadDemo,
  icon: 'M4 3h16v18H4z M8 8h.5M12 8h.5M16 8h.5M8 12h.5M12 12h.5M16 12h.5M12 16h.5',
} satisfies Example;
