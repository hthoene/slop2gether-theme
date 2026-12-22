'use client';

import { forwardRef, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Radio } from './radio.js';
import { sharedLines } from './text-alignment.js';
import { useTexts } from './language.js';

export const conflictReviewTexts = {
  whole: 'Whole record',
  useAll: 'Use all of it',
  keep: 'Keep the record',
  remove: 'Delete the record',
  deleted: 'Deleted',
  both: 'Keep both',
  settled: 'Already settled',
  clear: 'Clear',
  apply: 'Save decision',
  progress: (chosen: number, total: number) => `${chosen} of ${total} chosen`,
  missing: (label: string) => `Choose a version for “${label}”.`,
};

export type ConflictChoice = 'mine' | 'theirs' | 'both';
export type ConflictChoices = Readonly<Partial<Record<string, ConflictChoice>>>;

export type ConflictVersion = {
  label: string;
  person: string;
  time: ReactNode;
  deleted?: boolean;
  note?: ReactNode;
};

export type ConflictField = {
  id: string;
  label: string;
  mine: ReactNode;
  theirs: ReactNode;
  both?: ReactNode;
};

export type ConflictReviewProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  mine: ConflictVersion;
  theirs: ConflictVersion;
  fields: readonly ConflictField[];
  settled?: readonly { id: string; label: string; value: ReactNode; detail?: ReactNode }[];
  choices: ConflictChoices;
  onChoicesChange: (choices: ConflictChoices) => void;
  onApply: () => void;
  labels?: Partial<typeof conflictReviewTexts>;
};

type Side = 'mine' | 'theirs';
const sides = ['mine', 'theirs'] as const;

/** Marks the words that the other version lacks. Entirely different texts stay unmarked. */
function markDifferences(text: string, other: string) {
  const words = text.match(/\S+/g) ?? [];
  const shared = sharedLines(words, other.match(/\S+/g) ?? []);
  if (!shared.length || shared.length === words.length) return text;
  const parts: { text: string; marked: boolean }[] = [];
  let next = 0;
  for (const token of text.match(/\S+|\s+/g) ?? []) {
    const space = !token.trim();
    const last = parts.at(-1);
    const matched = !space && token === shared[next];
    if (matched) next++;
    const marked = !space && !matched;
    if (last && (space || last.marked === marked)) last.text += token;
    else parts.push({ text: token, marked });
  }
  return parts.map(({ text: part, marked }, index) => {
    if (!marked) return part;
    const end = part.trimEnd();
    return [<mark key={index}>{end}</mark>, part.slice(end.length)];
  });
}

function isLong(value: ReactNode) {
  return typeof value === 'string' && value.length > 48;
}

function Value({ field, side }: { field: ConflictField; side: Side }) {
  const value = field[side];
  const other = field[side === 'mine' ? 'theirs' : 'mine'];
  const content = useMemo(
    () =>
      typeof value === 'string' && typeof other === 'string'
        ? markDifferences(value, other)
        : value,
    [value, other],
  );
  return <span dir={typeof value === 'string' ? 'auto' : undefined}>{content}</span>;
}

type RowProps = {
  id: string;
  label: string;
  versions: Record<Side, ConflictVersion>;
  long?: boolean;
  choice?: ConflictChoice;
  onChoose?: (choice: ConflictChoice) => void;
  render: (side: Side) => ReactNode;
  both?: { label: string; detail: ReactNode };
};

function Row({ id, label, versions, long, choice, onChoose, render, both }: RowProps) {
  const name = `${id}-label`;
  return (
    <div
      className="s2g-conflict-review-row"
      role={onChoose ? 'radiogroup' : 'group'}
      aria-labelledby={name}
      data-long={long || undefined}
    >
      <strong id={name}>{label}</strong>
      {sides.map((side) => {
        const content = (
          <>
            <small className="s2g-conflict-review-version">{versions[side].label}</small>
            {render(side)}
          </>
        );
        if (!onChoose) {
          return (
            <div key={side} data-side={side} data-empty={versions[side].deleted || undefined}>
              <span>{!versions[side].deleted && content}</span>
            </div>
          );
        }
        return (
          <label key={side} data-side={side}>
            <Radio
              name={id}
              value={side}
              checked={choice === side}
              onChange={() => onChoose(side)}
            />
            <span>{content}</span>
          </label>
        );
      })}
      {onChoose && both && (
        <label data-side="both">
          <Radio
            name={id}
            value="both"
            checked={choice === 'both'}
            onChange={() => onChoose('both')}
          />
          <span>
            {both.label}
            <small>{both.detail}</small>
          </span>
        </label>
      )}
    </div>
  );
}

function Version({ version, deleted }: { version: ConflictVersion; deleted: string }) {
  return (
    <div>
      <strong>{version.label}</strong>
      <span>
        <bdi>{version.person}</bdi> · {version.time}
      </span>
      {version.deleted && <b>{deleted}</b>}
      {version.note && <span>{version.note}</span>}
    </div>
  );
}

function Settled({
  heading,
  items,
}: {
  heading: string;
  items: NonNullable<ConflictReviewProps['settled']>;
}) {
  return (
    <div className="s2g-conflict-review-settled">
      <strong>{heading}</strong>
      <dl>
        {items.map(({ id, label, value, detail }) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>
              {value}
              {detail && <small>{detail}</small>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export const ConflictReview = forwardRef<HTMLDivElement, ConflictReviewProps>(
  function ConflictReview(
    {
      label,
      mine,
      theirs,
      fields,
      settled,
      choices,
      onChoicesChange,
      onApply,
      labels,
      className,
      ...props
    },
    ref,
  ) {
    const copy = useTexts('ConflictReview', conflictReviewTexts, labels);
    const id = useId();
    const rows = useRef<HTMLDivElement>(null);
    const [missing, setMissing] = useState<string>();
    const versions = { mine, theirs };
    const deletion = mine.deleted || theirs.deleted;
    const open = fields.filter((field) => !choices[field.id]);
    const total = deletion ? 1 : fields.length;
    const chosen = deletion ? Number(!open.length) : total - open.length;
    const whole = sides.find((side) => fields.every((field) => choices[field.id] === side));

    function change(next: ConflictChoices) {
      setMissing(undefined);
      onChoicesChange(next);
    }

    function chooseAll(choice: ConflictChoice) {
      change(Object.fromEntries(fields.map((field) => [field.id, choice])));
    }

    function apply() {
      if (!open.length) return onApply();
      setMissing(deletion ? copy.whole : open[0].label);
      const group = deletion ? `${id}-whole` : `${id}-${open[0].id}`;
      const radios = rows.current!.querySelectorAll<HTMLInputElement>('input[type="radio"]');
      Array.from(radios)
        .find((radio) => radio.name === group)
        ?.focus();
    }

    return (
      <div
        role="group"
        aria-label={label}
        {...props}
        ref={ref}
        className={classes('s2g-conflict-review', className)}
      >
        <div className="s2g-conflict-review-head">
          <Version version={mine} deleted={copy.deleted} />
          <Version version={theirs} deleted={copy.deleted} />
        </div>
        <div className="s2g-conflict-review-rows" ref={rows}>
          {(deletion || fields.length > 1) && (
            <Row
              id={`${id}-whole`}
              label={copy.whole}
              versions={versions}
              choice={whole}
              onChoose={chooseAll}
              render={(side) => {
                if (!deletion) return copy.useAll;
                return versions[side].deleted ? copy.remove : copy.keep;
              }}
            />
          )}
          {fields.map((field) => (
            <Row
              key={field.id}
              id={`${id}-${field.id}`}
              label={field.label}
              versions={versions}
              long={isLong(field.mine) || isLong(field.theirs)}
              choice={choices[field.id]}
              onChoose={
                deletion ? undefined : (choice) => change({ ...choices, [field.id]: choice })
              }
              render={(side) => (deletion ? field[side] : <Value field={field} side={side} />)}
              both={field.both == null ? undefined : { label: copy.both, detail: field.both }}
            />
          ))}
        </div>
        {settled && settled.length > 0 && <Settled heading={copy.settled} items={settled} />}
        <div className="s2g-conflict-review-actions">
          <span role="status">
            {missing ? copy.missing(missing) : copy.progress(chosen, total)}
          </span>
          <Button
            aria-disabled={open.length === fields.length}
            onClick={() => open.length < fields.length && change({})}
          >
            {copy.clear}
          </Button>
          <Button variant="primary" onClick={apply}>
            {copy.apply}
          </Button>
        </div>
      </div>
    );
  },
);
