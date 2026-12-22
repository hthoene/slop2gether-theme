import { useId, useRef, useState } from 'react';
import {
  BudgetComparison,
  TextField,
  type BudgetComparisonRow,
  type TextFieldProps,
} from '@slop2gether/react';
import { money } from './workshop-materials';

type BudgetFieldProps = {
  row: BudgetComparisonRow;
  formatted: string;
  onCommit: (budget?: number) => void;
};

function useBudgetDraft({ row, onCommit }: BudgetFieldProps) {
  const hint = useId();
  const [draft, setDraft] = useState<string>();
  const cancel = useRef(false);
  const entered = draft?.trim().replace(',', '.') ?? '';
  const invalid = entered !== '' && !/^(?:\d{1,9}(?:\.\d{0,2})?|\.\d{1,2})$/.test(entered);
  function finish() {
    if (!cancel.current) {
      if (invalid || draft === undefined) return;
      onCommit(entered === '' ? undefined : Math.round(Number(entered) * 100));
    }
    setDraft(undefined);
  }

  return {
    draft,
    invalid,
    hint,
    field: {
      onChange: (event) => setDraft(event.currentTarget.value),
      onBlur: finish,
      onFocus(event) {
        cancel.current = false;
        if (draft === undefined && row.budget != null) {
          setDraft((row.budget / 100).toFixed(2));
        }
        const field = event.currentTarget;
        requestAnimationFrame(() => {
          if (field.matches(':focus')) field.select();
        });
      },
      onKeyDown(event) {
        if (event.nativeEvent.isComposing) return;
        if (event.key !== 'Escape' && event.key !== 'Enter') return;
        event.stopPropagation();
        event.preventDefault();
        cancel.current = event.key === 'Escape';
        if (cancel.current || !invalid) event.currentTarget.blur();
      },
    } satisfies TextFieldProps,
  };
}

function BudgetField(props: BudgetFieldProps) {
  const { row, formatted } = props;
  const { draft, invalid, hint, field } = useBudgetDraft(props);
  const value = row.budget == null ? '' : formatted;
  const showAmount = draft === undefined && value !== '';

  return (
    <>
      <label style={{ display: 'grid' }}>
        <TextField
          aria-label={row.label + ' budget (USD)'}
          inputMode="decimal"
          placeholder="Not set"
          value={draft ?? value}
          aria-invalid={invalid}
          aria-describedby={invalid ? hint : undefined}
          style={{
            gridArea: '1 / 1',
            textAlign: 'end',
            paddingInline: 'var(--s2g-space-1)',
            color: showAmount ? 'transparent' : undefined,
          }}
          {...field}
        />
        {showAmount && (
          <span
            aria-hidden="true"
            style={{
              gridArea: '1 / 1',
              alignSelf: 'center',
              paddingInline: 'var(--s2g-space-1)',
              pointerEvents: 'none',
            }}
          >
            {value}
          </span>
        )}
      </label>
      {invalid && (
        <small id={hint} role="alert">
          Use up to 9 digits and 2 decimals, e.g. 250.50. Still {value || 'unset'}.
        </small>
      )}
    </>
  );
}

type WorkshopBudgetsProps = {
  rows: BudgetComparisonRow[];
  onBudget: (id: string, budget?: number) => void;
};

export function WorkshopBudgets({ rows, onBudget }: WorkshopBudgetsProps) {
  return (
    <BudgetComparison
      caption="Alder Street workshop · Materials (USD)"
      rows={rows}
      format={money}
      labels={{ total: 'Total cost (USD)' }}
      renderBudget={(row, formatted) => (
        <BudgetField
          row={row}
          formatted={formatted}
          onCommit={(budget) => onBudget(row.id, budget)}
        />
      )}
    />
  );
}
