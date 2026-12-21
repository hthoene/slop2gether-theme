import { useState } from 'react';
import { FormField, PasswordField, Select, Textarea, TextField } from '@slop2gether/react';

const fields = {
  TextField: { label: 'Project name', error: 'This name is taken. Try another.' },
  PasswordField: { label: 'Demo password', error: 'Choose a different password.' },
  Textarea: { label: 'Description', error: 'Add more detail before publishing.' },
  Select: { label: 'Visibility', error: 'Choose a different audience.' },
};

type StateSelectProps = {
  type: keyof typeof fields;
  state: string;
  setState: (state: string) => void;
};

function StateSelect({ type, state, setState }: StateSelectProps) {
  return (
    <label className="row">
      State
      <Select aria-label={type + ' state'} value={state} onChange={(e) => setState(e.target.value)}>
        <option>Editable</option>
        <option>Error</option>
        {type !== 'Select' && <option>Read only</option>}
        <option>Disabled</option>
      </Select>
    </label>
  );
}

export function FieldDemo({ type }: { type: keyof typeof fields }) {
  const [state, setState] = useState('Editable');
  const [maxHeight, setMaxHeight] = useState('8rem');
  const [threshold, setThreshold] = useState('5');
  const characterCount = threshold === 'off' || { warnAt: Number(threshold) };
  const { label, error } = fields[type];
  const props = {
    disabled: state === 'Disabled',
    onChange: () => setState('Editable'),
  };
  const textProps = { ...props, readOnly: state === 'Read only' };
  return (
    <div className="field-demo">
      <StateSelect type={type} state={state} setState={setState} />
      {type === 'Textarea' && (
        <label className="row">
          Max height
          <Select value={maxHeight} onChange={(event) => setMaxHeight(event.target.value)}>
            <option value="8rem">&lrm;8 rem</option>
            <option value="16rem">&lrm;16 rem</option>
          </Select>
        </label>
      )}
      {(type === 'TextField' || type === 'Textarea') && (
        <label className="row">
          Warn at
          <Select value={threshold} onChange={(event) => setThreshold(event.target.value)}>
            <option value="off">Off</option>
            <option value="5">5 left</option>
            <option value="10">10 left</option>
          </Select>
        </label>
      )}
      <FormField
        label={label}
        hint={
          type === 'PasswordField'
            ? 'Use fictional data only. Try typing with Caps Lock on.'
            : undefined
        }
        error={state === 'Error' ? error : null}
      >
        {type === 'TextField' ? (
          <TextField
            {...textProps}
            defaultValue="Studio notes"
            maxLength={20}
            characterCount={characterCount}
          />
        ) : type === 'PasswordField' ? (
          <PasswordField
            {...textProps}
            autoComplete="new-password"
            capsLockHint="Caps Lock is on"
            defaultValue="Studio-42"
            requirements={[
              { label: 'At least 12 characters', test: (value) => value.length >= 12 },
              { label: 'A number', test: (value) => /[0-9]/.test(value) },
              { label: 'A punctuation mark', test: (value) => /\p{P}/u.test(value) },
            ]}
          />
        ) : type === 'Textarea' ? (
          <Textarea
            {...textProps}
            autoGrow
            style={{ '--s2g-textarea-max-height': maxHeight }}
            defaultValue="Weekly sketches and notes from the studio, collected in one place for the whole team."
            maxLength={90}
            characterCount={characterCount}
          />
        ) : (
          <Select {...props} defaultValue="Team only">
            <option>Only me</option>
            <option>Team only</option>
            <option disabled>Invited guests</option>
            <option>Anyone with the link</option>
          </Select>
        )}
      </FormField>
    </div>
  );
}

export function FormFieldDemo() {
  const [name, setName] = useState('2A');
  const errors = [];
  if (name.length < 3) errors.push('Use at least three characters.');
  if (name && !/^[a-z]/i.test(name)) errors.push('Start with a letter.');
  if (/[^a-z0-9-]/.test(name)) errors.push('Use only lowercase letters, digits and hyphens.');

  return (
    <FormField label="Workspace ID" hint="This appears in your URL. Try studio-42." error={errors}>
      <TextField value={name} onChange={(e) => setName(e.target.value)} />
    </FormField>
  );
}
