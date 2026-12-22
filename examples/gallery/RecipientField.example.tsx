import { useState } from 'react';
import { FormField, RecipientField } from '@slop2gether/react';
import type { Example } from './gallery';

const contacts = [
  { name: 'Nora Bell', email: 'nora@courier.example' },
  { name: 'June Talbot', email: 'june@booth.example' },
  { name: 'Box office', email: 'tickets@booth.example' },
];

function RecipientFieldDemo() {
  const [recipients, setRecipients] = useState(['projection@booth.example']);
  const [query, setQuery] = useState('');

  return (
    <FormField label="Send the cue sheet to" hint="Pick a contact or press Enter to add an email.">
      <RecipientField
        contacts={contacts}
        value={recipients}
        onValueChange={setRecipients}
        query={query}
        onQueryChange={setQuery}
      />
    </FormField>
  );
}

export default {
  group: 'Fields',
  render: RecipientFieldDemo,
  icon: 'M3 5h18v14H3z M3 6l9 7 9-7',
} satisfies Example;
