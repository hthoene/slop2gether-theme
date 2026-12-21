import { useId, useState } from 'react';
import { Button, Checkbox, Radio, SegmentedControl, Switch } from '@slop2gether/react';

export function SwitchDemo() {
  return (
    <div className="settings">
      <label>
        Email updates <Switch defaultChecked />
      </label>
      <label>
        Weekly digest <Switch />
      </label>
      <label>
        SMS (no phone number) <Switch disabled />
      </label>
    </div>
  );
}

export function CheckboxDemo() {
  const options = ['Notes', 'Tasks', 'Attachments'];
  const [selected, setSelected] = useState([options[0]]);
  const all = selected.length === options.length;
  return (
    <fieldset className="s2g-choice-group">
      <legend>
        Include in export ({selected.length} of {options.length})
      </legend>
      <label className="s2g-choice">
        <Checkbox
          checked={all}
          indeterminate={selected.length > 0 && !all}
          onChange={(event) => setSelected(event.currentTarget.checked ? options : [])}
        />
        Select all
      </label>
      {options.map((option) => (
        <label key={option} className="s2g-choice">
          <Checkbox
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
  );
}

export function RadioDemo() {
  return (
    <fieldset className="s2g-choice-group">
      <legend>Export format</legend>
      <label className="s2g-choice">
        <Radio name="format" value="pdf" defaultChecked />
        PDF document
      </label>
      <label className="s2g-choice">
        <Radio name="format" value="md" />
        Markdown
      </label>
      <label className="s2g-choice">
        <Radio name="format" value="html" disabled />
        HTML (coming soon)
      </label>
    </fieldset>
  );
}

const ranges = [
  { value: 'day', label: 'Today', downloads: 12 },
  { value: 'week', label: 'Last 7 days', downloads: 86 },
  { value: 'month', label: 'Last 30 days', downloads: 347 },
];

export function SegmentedControlDemo() {
  const formId = useId();
  const initialRange = 'week';
  const [range, setRange] = useState(initialRange);
  const [submitted, setSubmitted] = useState('');
  const selected = ranges.find((item) => item.value === range);
  return (
    <>
      <SegmentedControl
        label="Download period"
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
        <div className="row" style={{ marginBlockStart: 'var(--s2g-space-3)' }}>
          <Button type="submit" variant="primary">
            Run report
          </Button>
          <Button type="reset">Reset</Button>
          <output>{selected?.downloads} downloads</output>
        </div>
        <p role="status">Report: {submitted || 'Not run yet'}</p>
      </form>
    </>
  );
}
