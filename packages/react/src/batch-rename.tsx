'use client';

import { forwardRef, useId, type Ref } from 'react';
import { classes, type ControlProps } from './control.js';
import { SegmentedControl } from './segmented-control.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

export type BatchRenameItem = {
  id: string;
  name: string;
  parent: string;
  folder?: boolean;
  location?: string;
};

export type BatchRenameRule = {
  mode: 'number' | 'replace';
  base: string;
  start: string;
  find: string;
  replacement: string;
};

export const initialRenameRule: BatchRenameRule = {
  mode: 'number',
  base: '',
  start: '01',
  find: '',
  replacement: '',
};

function invalid(name: string) {
  return !name || name === '.' || name === '..' || /[\\/]/.test(name);
}

function propose(item: BatchRenameItem, rule: BatchRenameRule, index: number) {
  const dot = item.name.lastIndexOf('.');
  const split = !item.folder && dot > 0 && dot < item.name.length - 1 ? dot : item.name.length;
  const stem = item.name.slice(0, split);
  if (rule.mode === 'replace' && !stem.includes(rule.find)) {
    return { name: item.name, invalid: false };
  }
  const number = String(Number(rule.start) + index).padStart(rule.start.length, '0');
  const next =
    rule.mode === 'number'
      ? rule.base.trim() + ' ' + number
      : stem.replaceAll(rule.find, () => rule.replacement).trim();
  return { name: next + item.name.slice(split), invalid: invalid(next) };
}

function target(parent: string, name: string) {
  return JSON.stringify([parent, name.normalize().toLowerCase()]);
}

function ruleProblem(rule: BatchRenameRule) {
  if (rule.mode === 'replace') return rule.find ? undefined : 'missingFind';
  if (!rule.base.trim()) return 'missingBase';
  if (invalid(rule.base.trim())) return 'invalid';
  if (!/^\d{1,9}$/.test(rule.start)) return 'badStart';
}

/** Check the final namespace in each folder, including unchanged selected items. */
export function planBatchRename(
  items: readonly BatchRenameItem[],
  rule: BatchRenameRule,
  entries: readonly BatchRenameItem[] = [],
) {
  const issue = ruleProblem(rule);
  const selected = new Set(items.map((item) => item.id));
  const occupied = new Set(
    entries.filter((item) => !selected.has(item.id)).map((item) => target(item.parent, item.name)),
  );
  const counts = new Map<string, number>();
  const proposals = items.map((item, index) => {
    const next = issue ? { name: item.name, invalid: false } : propose(item, rule, index);
    const key = target(item.parent, next.name);
    counts.set(key, (counts.get(key) ?? 0) + 1);
    return { item, key, ...next };
  });
  const rows = proposals.map(({ item, key, name, invalid }) => {
    const problem = invalid
      ? 'invalid'
      : counts.get(key)! > 1
        ? 'duplicate'
        : occupied.has(key)
          ? 'occupied'
          : undefined;
    return { item, name, problem } as const;
  });
  const errors = rows.filter((row) => row.problem).length;
  const changes = new Map<string, string>();
  if (!issue && !errors) {
    for (const { item, name } of rows) {
      if (item.name !== name) changes.set(item.id, name);
    }
  }
  return { rule, rows, changes, errors, issue } as const;
}

export const batchRenameTexts = {
  mode: 'Rename method',
  number: 'Number',
  replace: 'Replace text',
  base: 'Shared name',
  start: 'Start at',
  find: 'Find (case-sensitive)',
  replacement: 'Replace with',
  current: 'Current name',
  next: 'New name',
  hint: 'File extensions stay the same.',
  missingFind: 'Enter text to find.',
  missingBase: 'Enter a shared name.',
  badStart: 'Use 1 to 9 digits for the first number.',
  invalid: 'Use a name other than “.” or “..” without slashes or backslashes.',
  duplicate: 'Two or more items here would share this name.',
  occupied: 'Already used by another item in this folder.',
  unchanged: 'No names would change.',
  summary: (changes: number, errors: number) =>
    errors ? 'Names to fix · ' + errors : 'Names to change · ' + changes,
};

export type BatchRenameProps = Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
  plan: ReturnType<typeof planBatchRename>;
  onChange: (rule: BatchRenameRule) => void;
  labels?: Partial<typeof batchRenameTexts>;
  inputRef?: Ref<HTMLInputElement>;
};

export const BatchRename = forwardRef<HTMLDivElement, BatchRenameProps>(function BatchRename(
  { plan, onChange, labels, inputRef, className, ...props },
  ref,
) {
  const { rule, rows, changes, errors, issue } = plan;
  const text = useTexts('BatchRename', batchRenameTexts, labels);
  const id = useId();
  const numbering = rule.mode === 'number';
  const first: 'base' | 'find' = numbering ? 'base' : 'find';
  const second: 'start' | 'replacement' = numbering ? 'start' : 'replacement';
  const status = issue
    ? text[issue]
    : errors || changes.size
      ? text.summary(changes.size, errors)
      : text.unchanged;
  return (
    <div {...props} className={classes('s2g-batch-rename', className)} ref={ref}>
      <SegmentedControl
        label={text.mode}
        items={[
          { value: 'number', label: text.number },
          { value: 'replace', label: text.replace },
        ]}
        value={rule.mode}
        onValueChange={(mode) => onChange({ ...rule, mode: mode === 'number' ? mode : 'replace' })}
      />
      <div className="s2g-batch-rename-fields" data-mode={rule.mode}>
        {([first, second] as const).map((key) => (
          <label key={key}>
            {text[key]}
            <TextField
              ref={key === first ? inputRef : undefined}
              inputMode={key === 'start' ? 'numeric' : 'text'}
              value={rule[key]}
              spellCheck={false}
              autoCapitalize="none"
              aria-describedby={id}
              aria-invalid={
                (key === 'start' && issue === 'badStart') ||
                (key === 'base' && issue === 'invalid') ||
                undefined
              }
              onChange={(event) => onChange({ ...rule, [key]: event.target.value })}
            />
          </label>
        ))}
      </div>
      <div className="s2g-batch-rename-summary" id={id}>
        <span>{text.hint}</span>
        <span role="status" data-error={!!errors || issue === 'invalid' || issue === 'badStart'}>
          {status}
        </span>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">{text.current}</th>
            <th scope="col">{text.next}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ item, name, problem }) => (
            <tr key={item.id}>
              <th scope="row">
                <bdi>{item.name}</bdi>
                {item.location && <small>{item.location}</small>}
              </th>
              <td data-changed={item.name !== name}>
                <bdi>{name}</bdi>
                {problem && <small data-error="true">{text[problem]}</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
