import { useState } from 'react';
import { AffixField, Button, FormField } from '@slop2gether/react';
import type { Example } from './gallery';

function AffixFieldDemo() {
  const [submitted, setSubmitted] = useState('');

  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(Array.from(data, ([key, value]) => `${key}=${value}`).join(', '));
      }}
    >
      <FormField label="Price (EUR)">
        <AffixField name="price" inputMode="decimal" prefixText="€" defaultValue="24.50" />
      </FormField>
      <FormField label="Weight (kg)">
        <AffixField name="weight" inputMode="decimal" suffixText="kg" defaultValue="1.75" />
      </FormField>
      <FormField label="Website host" hint="Enter the host without https://">
        <AffixField
          name="host"
          inputMode="url"
          prefixText="https://"
          defaultValue="example.org"
          autoCapitalize="none"
          spellCheck={false}
        />
      </FormField>
      <Button type="submit">Show form values</Button>
      <output hidden={!submitted}>
        <strong>Last submission</strong>
        <br />
        {submitted}
      </output>
    </form>
  );
}

export default {
  group: 'Fields',
  render: AffixFieldDemo,
  icon: 'M3 5h18v14H3z M9 5v14 M15 5v14 M5 12h2 M17 12h2',
} satisfies Example;
