import { useState } from 'react';
import { FormField, NumberField, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

function NumberFieldDemo() {
  const [locked, setLocked] = useState(false);
  const [countInvalid, setCountInvalid] = useState(false);
  const [weightInvalid, setWeightInvalid] = useState(false);

  return (
    <div className="field-demo">
      <FormField
        label="Parcels"
        hint="0–10 parcels in batches of 3. The last step is 9."
        error={countInvalid ? 'Enter 0, 3, 6 or 9 parcels.' : null}
      >
        <NumberField
          aria-disabled={locked}
          name="parcels"
          min={0}
          max={10}
          step={3}
          defaultValue={9}
          decreaseLabel="Decrease parcel count"
          increaseLabel="Increase parcel count"
          onChange={(event) => setCountInvalid(!event.currentTarget.validity.valid)}
        />
      </FormField>
      <FormField
        label="Weight per parcel (kg)"
        hint="0.25–20 kg in 0.25 kg steps"
        error={weightInvalid ? 'Use quarter kilos within the range.' : null}
      >
        <NumberField
          aria-disabled={locked}
          name="weight"
          unit="kg"
          min={0.25}
          max={20}
          step={0.25}
          defaultValue={1.75}
          decreaseLabel="Decrease weight"
          increaseLabel="Increase weight"
          onChange={(event) => setWeightInvalid(!event.currentTarget.validity.valid)}
        />
      </FormField>
      <label className="row">
        Disable but keep focusable
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
    </div>
  );
}

export default {
  group: 'Fields',
  render: NumberFieldDemo,
  icon: 'M3 5h18v14H3z M6 12h4 M14 12h4 M16 10v4',
} satisfies Example;
