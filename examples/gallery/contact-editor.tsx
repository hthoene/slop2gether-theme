import { useState } from 'react';
import { FormField, Stack, TextField } from '@slop2gether/react';
import type { Contact } from './orchard-crew';

const fields = {
  first: 'First name',
  surname: 'Surname',
  role: 'Role',
  extension: 'Extension',
};

export function ContactEditor({
  formId,
  draft,
  change,
  save,
}: {
  formId: string;
  draft: Contact;
  change: (contact: Contact) => void;
  save: (contact: Contact) => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const keys = Object.keys(fields) as (keyof typeof fields)[];
  const clean = { ...draft };
  for (const key of keys) clean[key] = draft[key].trim();

  function error(key: keyof typeof fields) {
    if (key === 'extension')
      return /^\d{3}$/.test(clean.extension) ? undefined : 'Enter three digits.';
    if (!clean[key]) return `Enter a ${fields[key].toLowerCase()}.`;
  }

  return (
    <form
      id={formId}
      noValidate
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        const invalid = keys.find(error);
        if (invalid)
          event.currentTarget.querySelector<HTMLInputElement>(`[name="${invalid}"]`)?.focus();
        else save(clean);
      }}
    >
      <Stack style={{ padding: 'var(--s2g-space-4)' }}>
        {keys.map((key) => (
          <FormField
            key={key}
            label={fields[key]}
            hint={key === 'extension' ? 'Three digits, including any leading zero.' : undefined}
            error={submitted ? error(key) : undefined}
          >
            <TextField
              name={key}
              required
              inputMode={key === 'extension' ? 'numeric' : 'text'}
              value={draft[key]}
              onChange={(event) => change({ ...draft, [key]: event.target.value })}
            />
          </FormField>
        ))}
      </Stack>
    </form>
  );
}
