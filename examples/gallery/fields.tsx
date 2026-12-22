import { useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { FormField } from '@slop2gether/react/form-field';
import { PasswordField } from '@slop2gether/react/password-field';
import { Select } from '@slop2gether/react/select';
import { Switch } from '@slop2gether/react/switch';
import { TextField } from '@slop2gether/react/text-field';
import { Textarea } from '@slop2gether/react/textarea';

const fields = {
  TextField: {
    name: 'projectName',
    label: 'Project name',
    error: 'This name is taken. Try another.',
  },
  PasswordField: { name: undefined, label: 'Demo password', error: 'Choose a different password.' },
  Textarea: {
    name: 'description',
    label: 'Description',
    error: 'Add more detail before publishing.',
  },
  Select: { name: 'visibility', label: 'Visibility', error: 'Choose a different audience.' },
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
        <option>Read only</option>
        <option>Locked</option>
        <option>Disabled</option>
      </Select>
    </label>
  );
}

export function FieldDemo({ type }: { type: keyof typeof fields }) {
  const [state, setState] = useState('Editable');
  const [hideOnBlur, setHideOnBlur] = useState(true);
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [submitted, setSubmitted] = useState<string>();
  const [maxHeight, setMaxHeight] = useState('8rem');
  const [countMode, setCountMode] = useState('5');
  const countProps =
    countMode === 'entered'
      ? { characterCount: { entered: true as const } }
      : {
          maxLength: type === 'TextField' ? 20 : 90,
          characterCount: countMode === 'remaining' || { warnAt: Number(countMode) },
        };
  const { name, label, error } = fields[type];
  const props = {
    name,
    'aria-disabled': state === 'Locked' || undefined,
    readOnly: state === 'Read only',
    disabled: state === 'Disabled',
    onChange: () => setState('Editable'),
  };
  const controls = (
    <div className="field-demo">
      <StateSelect type={type} state={state} setState={setState} />
      {type === 'PasswordField' && (
        <label className="row">
          Hide on blur
          <Switch
            checked={hideOnBlur}
            onChange={(event) => setHideOnBlur(event.currentTarget.checked)}
          />
        </label>
      )}
      {type === 'Select' && (
        <>
          <label className="row">
            Ignore accents
            <Switch
              checked={ignoreAccents}
              onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
            />
          </label>
          <p>
            {state === 'Locked'
              ? 'You can focus the locked field and submit its value, but cannot change it.'
              : 'Turn on “Ignore accents” and type “mal” in the dropdown to reach Málaga.'}
          </p>
        </>
      )}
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
          Character count
          <Select value={countMode} onChange={(event) => setCountMode(event.target.value)}>
            <option value="entered">No limit</option>
            <option value="remaining">Remaining</option>
            <option value="5">Warn at 5</option>
            <option value="10">Warn at 10</option>
          </Select>
        </label>
      )}
      <FormField
        label={label}
        hint={
          type === 'PasswordField'
            ? 'Use fictional data only. Turn off “Hide on blur”, show the password, then choose ' +
              '“Locked” to hide it and disable the eye button. Try Caps Lock while editing.'
            : undefined
        }
        error={state === 'Error' ? error : null}
      >
        {type === 'TextField' ? (
          <TextField {...props} defaultValue="Studio notes" {...countProps} />
        ) : type === 'PasswordField' ? (
          <PasswordField
            {...props}
            autoComplete="new-password"
            hideOnBlur={hideOnBlur}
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
            {...props}
            autoGrow
            style={{ '--s2g-textarea-max-height': maxHeight }}
            defaultValue="Weekly sketches and notes from the studio, collected in one place for the whole team."
            {...countProps}
          />
        ) : (
          <Select {...props} defaultValue="team" ignoreAccents={ignoreAccents}>
            <optgroup label="Workspace">
              <option value="private">Only me</option>
              <option value="team">Team only</option>
            </optgroup>
            <optgroup label="Regional teams">
              <option value="madrid">Madrid</option>
              <option value="malaga">Málaga</option>
              <option value="montreal">Montréal</option>
            </optgroup>
            <optgroup label="External">
              <option value="guests" disabled data-disabled-reason="Invite a guest first.">
                Invited guests
              </option>
              <option value="link">Anyone with the link</option>
            </optgroup>
          </Select>
        )}
      </FormField>
    </div>
  );
  if (!name) return controls;
  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get(name);
        setSubmitted(value === null ? 'No value submitted' : `${name}=${value}`);
      }}
    >
      {controls}
      <Button type="submit">Show form value</Button>
      {submitted && <output>Last submission: {submitted}</output>}
    </form>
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
