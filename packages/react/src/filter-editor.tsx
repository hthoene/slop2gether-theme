'use client';

import { forwardRef, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { SegmentedControl } from './segmented-control.js';
import { Select } from './select.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

type Choice = { value: string; label: string };

export type FilterField = Choice & {
  comparisons: readonly Choice[];
  placeholder?: string;
  type?: 'text' | 'number';
  options?: readonly Choice[];
};

export type FilterRule = { id: string; field: string; comparison: string; value: string };

export type FilterGroup = { match: 'all' | 'any'; rules: readonly FilterRule[] };

export const filterEditorTexts = {
  match: 'Match rules',
  all: 'Match all',
  any: 'Match any',
  rule: (number: number) => `Rule ${number}`,
  field: 'Field',
  comparison: 'Comparison',
  value: 'Value',
  add: 'Add rule',
  remove: (number: number) => `Remove rule ${number}`,
  clear: 'Clear all',
};

export type FilterEditorProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  'aria-label': string;
  fields: readonly FilterField[];
  value: FilterGroup;
  onValueChange: (group: FilterGroup) => void;
  labels?: Partial<typeof filterEditorTexts>;
  result?: ReactNode;
};

function emptyRule(id: string, field: FilterField): FilterRule {
  return { id, field: field.value, comparison: field.comparisons[0].value, value: '' };
}

function options(choices: readonly Choice[]) {
  return choices.map(({ value, label }) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}

type RuleValueProps = {
  field: FilterField;
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function RuleValue({ field, label, value, onChange }: RuleValueProps) {
  return (
    <div>
      {field.options ? (
        <Select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
        >
          <option value="">{field.placeholder ?? label}</option>
          {options(field.options)}
        </Select>
      ) : (
        <TextField
          aria-label={label}
          value={value}
          type={field.type}
          placeholder={field.placeholder ?? label}
          step={field.type === 'number' ? 'any' : undefined}
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      )}
    </div>
  );
}

type RuleProps = {
  rule: FilterRule;
  index: number;
  fields: readonly FilterField[];
  labels: typeof filterEditorTexts;
  update: (rule: FilterRule) => void;
  remove: () => void;
};

function Rule({ rule, index, fields, labels, update, remove }: RuleProps) {
  const field = fields.find((item) => item.value === rule.field)!;
  return (
    <div className="s2g-filter-rule" role="group" aria-label={labels.rule(index + 1)}>
      <div>
        <Select
          aria-label={labels.field}
          value={rule.field}
          onChange={(event) =>
            update(emptyRule(rule.id, fields[event.currentTarget.selectedIndex]))
          }
        >
          {options(fields)}
        </Select>
      </div>
      <div>
        <Select
          aria-label={labels.comparison}
          value={rule.comparison}
          onChange={(event) => update({ ...rule, comparison: event.currentTarget.value })}
        >
          {options(field.comparisons)}
        </Select>
      </div>
      <RuleValue
        key={field.value}
        field={field}
        label={labels.value}
        value={rule.value}
        onChange={(value) => update({ ...rule, value })}
      />
      <IconButton label={labels.remove(index + 1)} onClick={remove}>
        <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </IconButton>
    </div>
  );
}

function useRuleActions(
  fields: readonly FilterField[],
  value: FilterGroup,
  onValueChange: FilterEditorProps['onValueChange'],
) {
  const { match, rules } = value;
  const prefix = useId();
  const nextId = useRef(0);
  const rows = useRef<HTMLDivElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const focusIndex = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (focusIndex.current === null) return;
    const row = rows.current?.children[focusIndex.current];
    focusIndex.current = null;
    (row?.querySelector('select') ?? add.current)?.focus();
  }, [rules]);

  function addRule() {
    const id = `${prefix}-${nextId.current++}`;
    focusIndex.current = rules.length;
    onValueChange({ match, rules: [...rules, emptyRule(id, fields[0])] });
  }

  function removeRule(index: number) {
    focusIndex.current = Math.min(index, rules.length - 2);
    onValueChange({ match, rules: rules.filter((_, i) => i !== index) });
  }

  function clear() {
    add.current?.focus();
    onValueChange({ match, rules: [] });
  }

  return { rows, add, addRule, removeRule, clear };
}

export const FilterEditor = forwardRef<HTMLDivElement, FilterEditorProps>(function FilterEditor(
  { fields, value, onValueChange, labels: overrides, result, className, ...props },
  ref,
) {
  const labels = useTexts('FilterEditor', filterEditorTexts, overrides);
  const { match, rules } = value;
  const { rows, add, addRule, removeRule, clear } = useRuleActions(fields, value, onValueChange);
  return (
    <div {...props} ref={ref} role="group" className={classes('s2g-filter-editor', className)}>
      <div className="s2g-filter-bar">
        <SegmentedControl
          label={labels.match}
          value={match}
          items={[
            { value: 'all', label: labels.all },
            { value: 'any', label: labels.any },
          ]}
          onValueChange={(next) => onValueChange({ match: next === 'all' ? 'all' : 'any', rules })}
        />
        {result !== undefined && <span role="status">{result}</span>}
      </div>
      <div ref={rows} className="s2g-filter-rules">
        {rules.map((rule, index) => (
          <Rule
            key={rule.id}
            {...{ rule, index, fields, labels }}
            update={(next) =>
              onValueChange({ match, rules: rules.map((item, i) => (i === index ? next : item)) })
            }
            remove={() => removeRule(index)}
          />
        ))}
      </div>
      <div className="s2g-filter-bar">
        <Button ref={add} disabled={!fields.length} onClick={addRule}>
          <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M8 3v10M3 8h10" />
          </svg>
          {labels.add}
        </Button>
        {rules.length > 1 && <Button onClick={clear}>{labels.clear}</Button>}
      </div>
    </div>
  );
});
