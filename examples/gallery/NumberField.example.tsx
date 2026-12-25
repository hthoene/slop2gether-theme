import { useState } from 'react';
import { FormField, NumberField, SegmentedControl, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

function NumberFieldDemo() {
  const [locked, setLocked] = useState(false);
  const [countInvalid, setCountInvalid] = useState(false);
  const [weightError, setWeightError] = useState('');
  const [valueError, setValueError] = useState('');
  const [sentError, setSentError] = useState('');
  const [lang, setLang] = useState('en-US');
  const { format } = new Intl.NumberFormat(lang);

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Number format"
        value={lang}
        onValueChange={setLang}
        items={[
          { value: 'en-US', label: `English · ${new Intl.NumberFormat('en-US').format(1234.5)}` },
          { value: 'de', label: `Deutsch · ${new Intl.NumberFormat('de').format(1234.5)}` },
        ]}
      />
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
        hint={`${format(0.25)}–20 kg in ${format(0.25)} kg steps`}
        error={weightError}
      >
        <NumberField
          aria-disabled={locked}
          name="weight"
          lang={lang}
          unit="kg"
          min={0.25}
          max={20}
          step={0.25}
          defaultValue={1.75}
          decreaseLabel="Decrease weight"
          increaseLabel="Increase weight"
          onChange={(event) => setWeightError(event.currentTarget.validationMessage)}
        />
      </FormField>
      <FormField
        label="Declared value per parcel (€)"
        hint={`Up to ${format(50000000)} €. Separators disappear while you type.`}
        error={valueError}
      >
        <NumberField
          aria-disabled={locked}
          name="value"
          lang={lang}
          unit="€"
          grouping
          steppers={false}
          min={0}
          max={50000000}
          step={0.01}
          defaultValue={1250000}
          onChange={(event) => setValueError(event.currentTarget.validationMessage)}
        />
      </FormField>
      <FormField label="Parcels sent this year" hint="All depots together." error={sentError}>
        <NumberField
          aria-disabled={locked}
          name="sent"
          lang={lang}
          grouping
          steppers={false}
          min={0}
          defaultValue={48300}
          onChange={(event) => setSentError(event.currentTarget.validationMessage)}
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
