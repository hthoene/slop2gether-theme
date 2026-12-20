import { useState } from 'react';
import { FormField, Select, Textarea, TextField } from '@slop2gether/react';

const fields = {
  TextField: { label: 'Project name', error: 'This name is taken. Try another.' },
  Textarea: { label: 'Description', error: 'Add more detail before publishing.' },
  Select: { label: 'Visibility', error: 'Choose a different audience.' },
};

export function FieldDemo({ type }: { type: keyof typeof fields }) {
  const [state, setState] = useState('Editable');
  const { label, error } = fields[type];
  const props = {
    disabled: state === 'Disabled',
    onChange: () => setState('Editable'),
  };
  return (
    <div className="field-demo">
      <label className="row">
        State
        <Select
          aria-label={type + ' state'}
          value={state}
          onChange={(e) => setState(e.target.value)}
        >
          <option>Editable</option>
          <option>Error</option>
          {type !== 'Select' && <option>Read only</option>}
          <option>Disabled</option>
        </Select>
      </label>
      <FormField label={label} error={state === 'Error' ? error : null}>
        {type === 'TextField' ? (
          <TextField {...props} readOnly={state === 'Read only'} defaultValue="Studio notes" />
        ) : type === 'Textarea' ? (
          <Textarea
            {...props}
            readOnly={state === 'Read only'}
            defaultValue="Weekly sketches and ideas."
            rows={2}
          />
        ) : (
          <Select {...props} defaultValue="Team only">
            <option>Only me</option>
            <option>Team only</option>
            <option>Anyone with the link</option>
          </Select>
        )}
      </FormField>
    </div>
  );
}

export function FormFieldDemo() {
  const [name, setName] = useState('ui');
  return (
    <FormField
      label="Workspace ID"
      hint="Use at least three characters."
      error={name.trim().length < 3 ? 'Enter a longer ID.' : null}
    >
      <TextField value={name} onChange={(e) => setName(e.target.value)} />
    </FormField>
  );
}
