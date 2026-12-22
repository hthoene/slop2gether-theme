import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';

const defaults = {
  before: 'Before',
  after: 'After',
  previous: 'Previous change',
  next: 'Next change',
  added: 'Added',
  removed: 'Removed',
  changed: 'Changed',
  identical: 'No changes',
  blank: 'Blank line',
  position: (index: number, total: number) => index + ' of ' + total,
};

export type TextDiffProps = Omit<ControlProps<'div'>, 'children'> & {
  before: string;
  after: string;
  label: string;
  labels?: Partial<typeof defaults>;
};

// Length of the longest common subsequence for every prefix of the second draft.
function scores(a: string[], b: string[]) {
  const lengths = new Uint32Array(b.length + 1);
  for (const line of a) {
    let diagonal = 0;
    for (let j = 0; j < b.length; j++) {
      const above = lengths[j + 1];
      lengths[j + 1] = line === b[j] ? diagonal + 1 : Math.max(above, lengths[j]);
      diagonal = above;
    }
  }
  return lengths;
}

// Split at a shared boundary so alignment needs no full matrix of line pairs.
function sharedLines(a: string[], b: string[]): string[] {
  if (!a.length || !b.length) return [];
  if (a.length === 1) return b.includes(a[0]) ? a : [];
  const middle = Math.floor(a.length / 2);
  const left = a.slice(0, middle);
  const right = a.slice(middle);
  const start = scores(left, b);
  const end = scores(right.slice().reverse(), b.slice().reverse());
  let split = 0;
  for (let j = 1; j <= b.length; j++) {
    if (start[j] + end[b.length - j] > start[split] + end[b.length - split]) split = j;
  }
  return sharedLines(left, b.slice(0, split)).concat(sharedLines(right, b.slice(split)));
}

type Line = { text: string; number: number };
type Row = {
  before?: Line;
  after?: Line;
  kind?: 'removed' | 'added' | 'changed';
  change?: number;
};

function lines(text: string) {
  return text ? text.split(/\r\n?|\n/).map((text, index) => ({ text, number: index + 1 })) : [];
}

function compare(before: string, after: string) {
  const a = lines(before);
  const b = lines(after);
  const rows: Row[] = [];
  let i = 0;
  let j = 0;
  let total = 0;
  const shared =
    before === after
      ? a.map((line) => line.text)
      : sharedLines(
          a.map((line) => line.text),
          b.map((line) => line.text),
        );
  for (const match of [...shared, undefined]) {
    while (a[i]?.text !== match || b[j]?.text !== match) {
      const old = a[i]?.text !== match ? a[i++] : undefined;
      const next = b[j]?.text !== match ? b[j++] : undefined;
      const kind = !old ? 'added' : !next ? 'removed' : 'changed';
      rows.push({ before: old, after: next, kind, change: ++total });
    }
    if (match !== undefined) rows.push({ before: a[i++], after: b[j++] });
  }
  return { rows, total };
}

function revision(text: string, other: string, tag: 'del' | 'ins') {
  const Tag = tag;
  const words = text.split(/(\s+)/);
  const previous = other.split(/(\s+)/);
  let start = 0;
  let end = 0;
  const length = Math.min(words.length, previous.length);
  while (start < length && words[start] === previous[start]) start++;
  while (start + end < length && words.at(-1 - end) === previous.at(-1 - end)) end++;
  const stop = words.length - end;
  return (
    <>
      {words.slice(0, start).join('')}
      <Tag>{words.slice(start, stop).join('')}</Tag>
      {words.slice(stop).join('')}
    </>
  );
}

function DiffRow({
  row,
  labels,
  current,
}: {
  row: Row;
  labels: typeof defaults;
  current: boolean;
}) {
  function cell(side: 'before' | 'after') {
    const line = row[side];
    if (!line) return <div data-empty="true" />;
    const old = side === 'before';
    const other = old ? row.after : row.before;
    const text = line.text || labels.blank;
    return (
      <div data-side={side}>
        <span className="s2g-text-diff-number">{line.number}</span>
        <span className="s2g-text-diff-marker" aria-hidden="true">
          {row.kind && (old ? '−' : '+')}
        </span>
        <div>
          <strong>{labels[side]}</strong>
          <span dir="auto">
            {row.kind ? revision(text, other?.text ?? '', old ? 'del' : 'ins') : text}
          </span>
        </div>
      </div>
    );
  }
  return (
    <div
      className="s2g-text-diff-row"
      role="group"
      aria-label={row.kind && labels[row.kind]}
      data-kind={row.kind}
      aria-current={current || undefined}
    >
      {cell('before')}
      {cell('after')}
    </div>
  );
}

function ChangeButtons({
  labels,
  jump,
}: {
  labels: typeof defaults;
  jump: (direction: number) => void;
}) {
  return (['previous', 'next'] as const).map((key) => (
    <IconButton
      key={key}
      label={labels[key]}
      title={labels[key]}
      onClick={() => jump(key === 'previous' ? -1 : 1)}
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={key === 'previous' ? 'M4 13l6-6 6 6' : 'M4 7l6 6 6-6'} />
      </svg>
    </IconButton>
  ));
}

function reveal(view: HTMLDivElement | null, change: number) {
  const row = view?.querySelectorAll<HTMLElement>('[data-kind]')[change - 1];
  if (!view) return;
  if (!row) {
    view.scrollTop = 0;
    return;
  }
  const space = Math.max(0, view.clientHeight - row.offsetHeight);
  view.scrollTop = row.offsetTop - space / 2;
}

export const TextDiff = forwardRef<HTMLDivElement, TextDiffProps>(function TextDiff(
  { before, after, label, labels, className, ...props },
  ref,
) {
  const copy = { ...defaults, ...labels };
  const { rows, total } = useMemo(() => compare(before, after), [before, after]);
  const [position, setPosition] = useState(1);
  const view = useRef<HTMLDivElement>(null);
  const current = Math.min(position, total);
  const active = rows.find((row) => row.change === current);
  useEffect(() => {
    setPosition(1);
    reveal(view.current, 1);
  }, [rows]);

  function jump(direction: number) {
    const next = ((current - 1 + direction + total) % total) + 1;
    setPosition(next);
    reveal(view.current, next);
  }

  return (
    <div {...props} ref={ref} className={classes('s2g-text-diff', className)}>
      <div className="s2g-text-diff-tools">
        <span role="status" aria-atomic="true">
          {active?.kind
            ? copy[active.kind] + ' · ' + copy.position(current, total)
            : copy.identical}
          {active && (
            <span className="s2g-text-diff-description">
              {active.before && ' ' + copy.before + ' · ' + (active.before.text || copy.blank)}
              {active.after && ' ' + copy.after + ' · ' + (active.after.text || copy.blank)}
            </span>
          )}
        </span>
        {active && <ChangeButtons labels={copy} jump={jump} />}
      </div>
      <div className="s2g-text-diff-head" aria-hidden="true">
        <strong>{copy.before}</strong>
        <strong>{copy.after}</strong>
      </div>
      <div className="s2g-text-diff-lines" ref={view} role="region" aria-label={label} tabIndex={0}>
        {rows.map((row, index) => (
          <DiffRow key={index} row={row} labels={copy} current={row.change === current} />
        ))}
      </div>
    </div>
  );
});
