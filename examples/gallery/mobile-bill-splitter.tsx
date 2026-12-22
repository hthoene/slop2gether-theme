import { useState } from 'react';
import { Button, IconButton, NumericKeypad, SegmentedControl, Stack } from '@slop2gether/react';

const styles = `
  .table-tally {
    container-type: inline-size;
    max-inline-size: 24rem;
    margin-inline: auto;
    font-variant-numeric: tabular-nums;
    --s2g-control-height: 2.75rem;
  }
  .table-tally h3, .table-tally dl, .table-tally dd {
    margin: 0;
  }
  .table-tally h3, .table-tally strong {
    font-size: var(--s2g-font-size-lg);
    font-weight: var(--s2g-weight-semibold);
  }
  .table-tally .s2g-segmented-control {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
  }
  .table-tally .s2g-segmented-control > label {
    flex-direction: column;
    gap: var(--s2g-space-1);
    padding: var(--s2g-space-2) 0;
    font-size: var(--s2g-font-size-sm);
  }
  .table-tally .s2g-segmented-control b {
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
    padding-block-end: var(--s2g-space-2);
    margin-block-end: var(--s2g-space-1);
  }
  .table-tally [data-total] strong {
    font-size: clamp(var(--s2g-font-size-lg), 7cqi, var(--s2g-font-size-xl));
  }
`;

function hundredths(value: string) {
  const [whole, fraction = ''] = value.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

function dollars(cents: number) {
  return '$' + (cents / 100).toFixed(2);
}

function Shares({
  first,
  last,
  cents,
  extra = false,
}: {
  first: number;
  last: number;
  cents: number;
  extra?: boolean;
}) {
  return (
    <div>
      <dt>
        {first === last ? `Person ${first}` : `People ${first}–${last}`}
        {extra && <small> (+1¢)</small>}
      </dt>
      <dd>
        <small>{last - first + 1} × </small>
        {dollars(cents)}
      </dd>
    </div>
  );
}

function Receipt({ bill, tip, people }: { bill: string; tip: string; people: number }) {
  const amount = hundredths(bill);
  const added = Math.round((amount * hundredths(tip)) / 10000);
  const total = amount + added;
  const share = Math.floor(total / people);
  const extra = total % people;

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
        {extra > 0 && <Shares first={1} last={extra} cents={share + 1} extra />}
        <Shares first={extra + 1} last={people} cents={share} />
        {!extra && (
          <div>
            <dt>
              <small>Extra cents</small>
            </dt>
            <dd>
              <small>None</small>
            </dd>
          </div>
        )}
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

export function MobileBillSplitter() {
  const [people, setPeople] = useState(4);
  const [bill, setBill] = useState('84.50');
  const [tip, setTip] = useState('15');
  const [field, setField] = useState('bill');
  const [replace, setReplace] = useState(true);
  const editingBill = field === 'bill';

  function update(value: string) {
    if (editingBill) setBill(value);
    else setTip(value);
    setReplace(false);
  }

  return (
    <NumericKeypad
      className="table-tally"
      label={editingBill ? 'Bill in dollars' : 'Tip percentage'}
      value={editingBill ? bill : tip}
      onValueChange={update}
      replaceOnInput={replace}
      integerDigits={editingBill ? 5 : 2}
    >
      <style>{styles}</style>
      <Stack direction="row" justify="space-between">
        <h3>Table Tally</h3>
        <Button onClick={() => update('')}>Clear {field}</Button>
      </Stack>
      <SegmentedControl
        label="Edit with keypad"
        value={field}
        onValueChange={(next) => {
          setField(next);
          setReplace(true);
        }}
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
      <People count={people} change={setPeople} />
      <Receipt bill={bill} tip={tip} people={people} />
    </NumericKeypad>
  );
}
