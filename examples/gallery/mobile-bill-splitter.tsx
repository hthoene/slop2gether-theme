import { useState } from 'react';
import {
  Button,
  IconButton,
  Notice,
  NumericKeypad,
  SegmentedControl,
  Stack,
} from '@slop2gether/react';

const styles = `
  .table-tally {
    container-type: inline-size;
    max-inline-size: 24rem;
    margin-inline: auto;
    font-variant-numeric: tabular-nums;
    --s2g-control-height: 2.75rem;
    --s2g-notice-padding: var(--s2g-space-1) var(--s2g-space-2);
    gap: var(--s2g-space-2);
  }
  .table-tally h3, .table-tally dl, .table-tally dd {
    margin: 0;
  }
  .table-tally h3, .table-tally [data-count], .table-tally dl strong {
    font-size: var(--s2g-font-size-lg);
    font-weight: var(--s2g-weight-semibold);
  }
  .table-tally [data-inputs] {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
  }
  .table-tally [data-inputs] > label {
    flex-direction: column;
    gap: var(--s2g-space-1);
    padding: var(--s2g-space-2) 0;
    font-size: var(--s2g-font-size-sm);
  }
  .table-tally [data-inputs] b {
    font-size: clamp(1rem, 6.7cqi, var(--s2g-font-size-xl));
    font-weight: var(--s2g-weight-semibold);
  }
  .table-tally [data-count] {
    min-inline-size: 3ch;
    text-align: center;
  }
  .table-tally dl {
    display: grid;
    gap: var(--s2g-space-1);
  }
  .table-tally dl > div {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    min-block-size: 1.5em;
    gap: 0 var(--s2g-space-2);
  }
  @container (width < 18rem) {
    .table-tally dl > div {
      font-size: 0.875rem;
    }
  }
  .table-tally dd {
    margin-inline-start: auto;
    font-weight: var(--s2g-weight-medium);
  }
  .table-tally small {
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
  }
  .table-tally [data-total] {
    border-block-end: var(--s2g-border-width) dashed var(--s2g-border-control);
    padding-block-end: var(--s2g-space-1);
  }
  .table-tally [data-total] strong {
    font-size: clamp(var(--s2g-font-size-lg), 7cqi, var(--s2g-font-size-xl));
  }
  .table-tally [data-shares] {
    display: grid;
    gap: 0;
    max-block-size: calc(4.875 * var(--s2g-control-height));
    overflow-y: auto;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
  }
  .table-tally [data-shares] > label {
    display: grid;
    grid-template-columns: 5.5em 1fr auto;
    text-align: start;
    padding-inline: var(--s2g-space-2);
    font-size: clamp(0.8125rem, 5cqi, 1rem);
  }
  .table-tally [data-shares] > label > input:focus-visible {
    color: inherit;
    outline-color: currentColor;
    outline-offset: calc(-2 * var(--s2g-focus-width));
  }
  .table-tally [data-shares] small {
    justify-self: start;
    font-size: 0.875em;
  }
  .table-tally [data-shares] input:checked ~ small {
    color: inherit;
  }
  .table-tally [data-balance] {
    display: grid;
    align-content: center;
    font-size: var(--s2g-font-size-sm);
    min-block-size: calc(2lh + 2 * var(--s2g-space-1) + 2 * var(--s2g-border-width));
  }
`;

function hundredths(value: string) {
  const [whole, fraction = ''] = value.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

function dollars(cents: number) {
  return '$' + (cents / 100).toFixed(2);
}

type Amounts = Record<string, string>;

function split(values: Amounts, people: number) {
  const { bill, tip } = values;
  const amount = hundredths(bill);
  const added = Math.round((amount * hundredths(tip)) / 10000);
  const total = amount + added;
  const ids = Array.from({ length: people }, (_, index) => String(index + 1));
  const remaining = ids.reduce((sum, id) => sum - hundredths(values[id] ?? ''), total);
  const automatic = ids.filter((id) => !values[id]).length;
  const available = Math.max(remaining, 0);
  const share = automatic ? Math.floor(available / automatic) : 0;
  let extra = automatic ? available % automatic : 0;

  const shares = ids.map((id) => {
    if (values[id]) return { id, cents: hundredths(values[id]), mode: 'Fixed' };
    if (extra > 0) {
      extra--;
      return { id, cents: share + 1, mode: 'Auto +1¢' };
    }
    return { id, cents: share, mode: 'Auto' };
  });
  return { added, total, remaining, automatic, shares };
}

type Split = ReturnType<typeof split>;

function Balance({ remaining, automatic, shares }: Split) {
  if (remaining < 0) {
    return (
      <Notice variant="error" label={`Over by ${dollars(-remaining)}`}>
        Reduce a fixed share.
      </Notice>
    );
  }
  if (!automatic && remaining > 0) {
    return (
      <Notice variant="warning" label={`${dollars(remaining)} unassigned`}>
        Increase a share or use auto.
      </Notice>
    );
  }
  if (automatic === shares.length) return <small>Select a share to set it, tip included.</small>;
  if (!automatic) return <small>All shares add up to the total.</small>;
  return (
    <small>
      {dollars(remaining)} {automatic === 1 ? 'for the last person' : `split among ${automatic}`} ·
      Tip included
    </small>
  );
}

function Receipt({ added, total }: Split) {
  return (
    <div role="status" aria-atomic="true">
      <dl>
        <div>
          <dt>Tip</dt>
          <dd>+ {dollars(added)}</dd>
        </div>
        <div data-total="">
          <dt>
            <strong>Total</strong>
          </dt>
          <dd>
            <strong>{dollars(total)}</strong>
          </dd>
        </div>
      </dl>
    </div>
  );
}

function People({ count, change }: { count: number; change: (value: number) => void }) {
  return (
    <Stack direction="row" justify="space-between">
      People
      <Stack direction="row" gap="small">
        <IconButton
          label="One fewer person"
          aria-disabled={count === 1}
          onClick={() => change(count - 1)}
        >
          <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.75">
            <path d="M2 8h12" />
          </svg>
        </IconButton>
        <strong data-count="">{count}</strong>
        <IconButton
          label="One more person"
          aria-disabled={count === 99}
          onClick={() => change(count + 1)}
        >
          <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.75">
            <path d="M2 8h12M8 2v12" />
          </svg>
        </IconButton>
      </Stack>
    </Stack>
  );
}

type Editor = {
  field: string;
  select: (next: string) => void;
  values: Amounts;
};

function Inputs({ field, select, values: { bill, tip } }: Editor) {
  return (
    <SegmentedControl
      data-inputs=""
      label="Edit with keypad"
      value={field}
      onValueChange={select}
      items={[
        {
          value: 'bill',
          label: (
            <>
              Bill<b>${bill || '0'}</b>
            </>
          ),
        },
        {
          value: 'tip',
          label: (
            <>
              Tip<b>{tip || '0'}%</b>
            </>
          ),
        },
      ]}
    />
  );
}

function Shares({ field, select, values, shares }: Editor & Pick<Split, 'shares'>) {
  return (
    <SegmentedControl
      data-shares=""
      label="Edit a share including tip"
      value={field}
      onValueChange={select}
      items={shares.map(({ id, cents, mode }) => ({
        value: id,
        label: (
          <>
            <span>Person {id}</span>
            <small>{mode}</small>
            <span>{id === field && values[id] ? '$' + values[id] : dollars(cents)}</span>
          </>
        ),
      }))}
    />
  );
}

function keypadInput(field: string) {
  if (field === 'bill') return { label: 'Bill in dollars', integerDigits: 5 };
  if (field === 'tip') return { label: 'Tip percentage', integerDigits: 2 };
  return { label: `Person ${field} in dollars including tip`, integerDigits: 6 };
}

export function MobileBillSplitter() {
  const [people, setPeople] = useState(4);
  const [values, setValues] = useState<Amounts>({ bill: '84.50', tip: '15' });
  const [field, setField] = useState('bill');
  const [replace, setReplace] = useState(true);
  const result = split(values, people);
  const person = field !== 'bill' && field !== 'tip';

  function select(next: string) {
    setField(next);
    setReplace(true);
  }

  function update(value: string) {
    setValues({ ...values, [field]: value });
    setReplace(false);
  }

  function changePeople(count: number) {
    if (Number(field) > count) select('bill');
    setPeople(count);
  }

  const editor = { field, select, values };
  return (
    <NumericKeypad
      className="table-tally"
      {...keypadInput(field)}
      value={values[field] ?? ''}
      onValueChange={update}
      replaceOnInput={replace}
    >
      <style>{styles}</style>
      <Stack direction="row" justify="space-between">
        <h3>Table Tally</h3>
        <Button onClick={() => update('')} aria-disabled={person && !values[field]}>
          {person ? `Auto for #${field}` : `Clear ${field}`}
        </Button>
      </Stack>
      <Inputs {...editor} />
      <People count={people} change={changePeople} />
      <Receipt {...result} />
      <Shares {...editor} shares={result.shares} />
      <div data-balance="" role="status" aria-atomic="true">
        <Balance {...result} />
      </div>
    </NumericKeypad>
  );
}
