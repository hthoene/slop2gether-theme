import { useState } from 'react';
import { FormField, NumberField } from '@slop2gether/react';
import type { Example } from './gallery';

function NumberFieldDemo() {
  const [countInvalid, setCountInvalid] = useState(false);
  const [weightInvalid, setWeightInvalid] = useState(false);

  return (
    <div className="field-demo">
      <FormField
        label="Parcels"
        hint="1–12 parcels"
        error={countInvalid ? 'Enter a whole number from 1 to 12.' : null}
      >
        <NumberField
          name="parcels"
          min={1}
          max={12}
          defaultValue={3}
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
          name="weight"
          min={0.25}
          max={20}
          step={0.25}
          defaultValue={1.75}
          decreaseLabel="Decrease weight"
          increaseLabel="Increase weight"
          onChange={(event) => setWeightInvalid(!event.currentTarget.validity.valid)}
        />
      </FormField>
    </div>
  );
}

export default {
  group: 'Fields',
  render: NumberFieldDemo,
  icon: 'M3 5h18v14H3z M6 12h4 M14 12h4 M16 10v4',
} satisfies Example;
