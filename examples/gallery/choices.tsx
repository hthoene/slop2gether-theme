import { useId, useState, type ReactNode } from 'react';
import { Button } from '@slop2gether/react/button';
import { Checkbox } from '@slop2gether/react/checkbox';
import { Radio } from '@slop2gether/react/radio';
import { SegmentedControl } from '@slop2gether/react/segmented-control';
import { Switch } from '@slop2gether/react/switch';

export function ChoiceForm({
  label,
  showAriaDisabled,
  children,
}: {
  label: string;
  showAriaDisabled?: boolean;
  children: (readOnly: boolean, ariaDisabled: boolean) => ReactNode;
}) {
  const [mode, setMode] = useState('editable');
  const [submitted, setSubmitted] = useState('—');
  return (
    <div className="field-demo">
      <SegmentedControl
        label={label}
        items={[
          { value: 'editable', label: 'Editable' },
          { value: 'readonly', label: 'Read only' },
          ...(showAriaDisabled ? [{ value: 'locked', label: 'aria-disabled' }] : []),
        ]}
        value={mode}
        onValueChange={setMode}
      />
      <form
        className="field-demo"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setSubmitted([...data.values()].join(', ') || 'No values');
        }}
      >
        {children(mode === 'readonly', mode === 'locked')}
        <div className="row">
          <Button type="submit">Show form values</Button>
          <output>Last submission: {submitted}</output>
        </div>
      </form>
    </div>
  );
}

export function SwitchDemo() {
  return (
    <ChoiceForm label="Switch mode" showAriaDisabled>
      {(readOnly, ariaDisabled) => (
        <div className="settings">
          <label>
            Email updates{' '}
            <Switch
              name="updates"
              value="Email updates"
              readOnly={readOnly}
              aria-disabled={ariaDisabled}
              defaultChecked
            />
          </label>
          <label>
            Weekly digest{' '}
            <Switch
              name="updates"
              value="Weekly digest"
              readOnly={readOnly}
              aria-disabled={ariaDisabled}
            />
          </label>
          <label>
            SMS (no phone number) <Switch disabled />
          </label>
        </div>
      )}
    </ChoiceForm>
  );
}

export function CheckboxDemo() {
  const options = ['Notes', 'Tasks', 'Attachments'];
  const [selected, setSelected] = useState([options[0]]);
  const all = selected.length === options.length;
  return (
    <ChoiceForm label="Checkbox mode" showAriaDisabled>
      {(readOnly, ariaDisabled) => (
        <fieldset className="s2g-choice-group">
          <legend>
            Include in export ({selected.length} of {options.length})
          </legend>
          <label className="s2g-choice">
            <Checkbox
              readOnly={readOnly}
              aria-disabled={ariaDisabled}
              checked={all}
              indeterminate={selected.length > 0 && !all}
              onChange={(event) => setSelected(event.currentTarget.checked ? options : [])}
            />
            Select all
          </label>
          {options.map((option) => (
            <label key={option} className="s2g-choice">
              <Checkbox
                readOnly={readOnly}
                aria-disabled={ariaDisabled}
                name="include"
                value={option}
                checked={selected.includes(option)}
                onChange={(event) =>
                  setSelected(
                    event.currentTarget.checked
                      ? [...selected, option]
                      : selected.filter((item) => item !== option),
                  )
                }
              />
              {option}
            </label>
          ))}
        </fieldset>
      )}
    </ChoiceForm>
  );
}

export function RadioDemo() {
  return (
    <ChoiceForm label="Radio mode" showAriaDisabled>
      {(readOnly, ariaDisabled) => (
        <fieldset className="s2g-choice-group">
          <legend>Export format{readOnly && ' (read only)'}</legend>
          <label className="s2g-choice">
            <Radio
              readOnly={readOnly}
              aria-disabled={ariaDisabled}
              name="format"
              value="pdf"
              defaultChecked
            />
            PDF document
          </label>
          <label className="s2g-choice">
            <Radio readOnly={readOnly} aria-disabled={ariaDisabled} name="format" value="md" />
            Markdown
          </label>
          <label className="s2g-choice">
            <Radio readOnly={readOnly} name="format" value="html" disabled />
            HTML (coming soon)
          </label>
        </fieldset>
      )}
    </ChoiceForm>
  );
}

const ranges = [
  { value: 'day', label: 'Today', downloads: 12 },
  { value: 'week', label: 'Last 7 days', downloads: 86 },
  { value: 'month', label: 'Last 30 days', downloads: 347 },
  { value: 'year', label: 'Last year', disabled: true, disabledReason: 'Requires Pro' },
];

export function SegmentedControlDemo() {
  const formId = useId();
  const initialRange = 'week';
  const [readOnly, setReadOnly] = useState(false);
  const [ariaDisabled, setAriaDisabled] = useState(false);
  const [range, setRange] = useState(initialRange);
  const [submitted, setSubmitted] = useState('');
  const selected = ranges.find((item) => item.value === range);
  return (
    <div className="field-demo">
      <div className="row">
        <label className="row">
          <Switch
            checked={readOnly}
            onChange={(event) => setReadOnly(event.currentTarget.checked)}
          />
          Read only
        </label>
        <label className="row">
          <Switch
            checked={ariaDisabled}
            onChange={(event) => setAriaDisabled(event.currentTarget.checked)}
          />
          aria-disabled
        </label>
      </div>
      <SegmentedControl
        label="Download period"
        readOnly={readOnly}
        aria-disabled={ariaDisabled}
        items={ranges}
        form={formId}
        name="period"
        defaultValue={initialRange}
        onValueChange={setRange}
      />
      <form
        id={formId}
        onSubmit={(event) => {
          event.preventDefault();
          const period = new FormData(event.currentTarget).get('period');
          setSubmitted(ranges.find((item) => item.value === period)?.label ?? '');
        }}
        onReset={() => {
          setRange(initialRange);
          setSubmitted('');
        }}
      >
        <div className="row">
          <Button type="submit" variant="primary">
            Run report
          </Button>
          <Button type="reset" disabled={readOnly || ariaDisabled}>
            Reset
          </Button>
          <output>{selected?.downloads} downloads</output>
        </div>
        <p role="status">Report: {submitted || 'Not run yet'}</p>
      </form>
    </div>
  );
}
