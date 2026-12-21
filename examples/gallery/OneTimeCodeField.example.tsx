import { useEffect, useRef, useState } from 'react';
import { Button, FormField, OneTimeCodeField, SegmentedControl, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const samples = [
  { value: 'six', label: '6 digits', initial: '024681', digits: '٠١٢٣٤٥٦٧٨٩' },
  { value: 'four', label: '4 digits', initial: '0315', digits: '۰۱۲۳۴۵۶۷۸۹' },
  { value: 'mixed', label: 'Letters & digits', initial: 'A7b2K9', digits: '０１２３４５６７８９' },
];

type SampleRequest = { code: string; retryAt: number };

function useSampleCode() {
  const [selected, setSelected] = useState(samples[0]);
  const [requests, setRequests] = useState<Record<string, SampleRequest>>({});
  const [now, setNow] = useState(Date.now);
  const format = selected.value;
  const current = requests[format];
  const sample = current?.code ?? selected.initial;
  const alternative = sample.replace(/\d/g, (digit) => selected.digits[Number(digit)]);
  const remaining = Math.max(0, (current?.retryAt ?? 0) - now);
  const seconds = Math.ceil(remaining / 1000);

  useEffect(() => {
    if (!remaining) return;
    const timer = window.setTimeout(() => setNow(Date.now()), remaining % 1000 || 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  function selectFormat(value: string) {
    setSelected(samples.find((item) => item.value === value) ?? samples[0]);
    setNow(Date.now());
  }

  function requestCode() {
    const code = sample.replace(/\d/g, (digit) => String((Number(digit) + 1) % 10));
    const requestedAt = Date.now();
    setRequests({ ...requests, [format]: { code, retryAt: requestedAt + 8000 } });
    setNow(requestedAt);
  }

  return { format, sample, alternative, seconds, selectFormat, requestCode };
}

function OneTimeCodeFieldDemo() {
  const input = useRef<HTMLInputElement>(null);
  const { format, sample, alternative, seconds, selectFormat, requestCode } = useSampleCode();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [locked, setLocked] = useState(false);
  const [checked, setChecked] = useState(false);
  const value = drafts[format] ?? '';
  const mixed = format === 'mixed';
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
        value={format}
        onValueChange={(value) => {
          selectFormat(value);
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
          aria-disabled={locked}
          required
          characterCount
          format={mixed ? 'alphanumeric' : undefined}
          length={sample.length}
          value={value}
          onChange={(event) => {
            setDrafts({ ...drafts, [format]: event.currentTarget.value });
            setChecked(false);
          }}
        />
      </FormField>
      <label className="row">
        Lock code entry
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <Button type="submit" variant="primary">
        Check code
      </Button>
      <Button
        disabled={seconds > 0}
        onClick={() => {
          requestCode();
          setChecked(false);
          requestAnimationFrame(() => input.current?.focus());
        }}
      >
        Request new code
      </Button>
      <div className="row">
        <span>Local demo</span>
        {seconds > 0 && <span role="timer">Retry in {seconds}s</span>}
      </div>
      <output hidden={!checked || !matches}>Code matches the example.</output>
    </form>
  );
}

export default {
  group: 'Fields',
  render: OneTimeCodeFieldDemo,
  icon: 'M2 5h20v14H2z M6 10v4 M10 10v4 M14 10v4 M18 10v4',
} satisfies Example;
