import { useRef, useState } from 'react';
import { Button, FormField, OneTimeCodeField, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';

const mixedCode = 'A7b2K9';
const samples = [
  { value: '024681', label: '6 digits', alternative: '٠٢٤٦٨١' },
  { value: '0315', label: '4 digits', alternative: '۰۳۱۵' },
  { value: mixedCode, label: 'Letters & digits', alternative: 'A７b２K９' },
];

function OneTimeCodeFieldDemo() {
  const input = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState(samples[0]);
  const { value: sample, alternative } = selected;
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const value = drafts[sample] ?? '';
  const mixed = sample === mixedCode;
  const matches = value === sample;
  const error =
    value.length < sample.length
      ? `Enter all ${sample.length} ${mixed ? 'characters' : 'digits'}.`
      : 'The code does not match the example.';

  return (
    <form
      className="field-demo"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setChecked(true);
        if (!matches) input.current?.focus();
      }}
    >
      <SegmentedControl
        label="Code format"
        items={samples}
        value={sample}
        onValueChange={(code) => {
          setSelected(samples.find((item) => item.value === code) ?? samples[0]);
          setChecked(false);
        }}
      />
      <FormField
        label="Verification code"
        hint={`Try ${sample} or ${alternative}.`}
        error={checked && !matches ? error : null}
      >
        <OneTimeCodeField
          ref={input}
          name="code"
          required
          characterCount
          format={mixed ? 'alphanumeric' : undefined}
          length={sample.length}
          value={value}
          onChange={(event) => {
            setDrafts({ ...drafts, [sample]: event.currentTarget.value });
            setChecked(false);
          }}
        />
      </FormField>
      <Button type="submit" variant="primary">
        Check code
      </Button>
      <output hidden={!checked || !matches}>Code matches the example.</output>
    </form>
  );
}

export default {
  group: 'Fields',
  render: OneTimeCodeFieldDemo,
  icon: 'M2 5h20v14H2z M6 10v4 M10 10v4 M14 10v4 M18 10v4',
} satisfies Example;
