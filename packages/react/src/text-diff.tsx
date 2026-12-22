import { forwardRef, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { compare, type Row } from './text-alignment.js';
import { useTexts } from './language.js';

export const textDiffTexts = {
  before: 'Before',
  after: 'After',
  previous: 'Previous change',
  next: 'Next change',
  added: 'Added',
  removed: 'Removed',
  changed: 'Changed',
  identical: 'No changes',
  blank: 'Blank line',
  decision: 'Decision',
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  accept: 'Accept',
  reject: 'Reject',
  undo: 'Undo',
  nextPending: (count: number) => 'Next pending (' + count + ')',
  complete: 'All reviewed',
  preview: 'Preview',
  changes: 'Changes',
  pendingHint: 'Pending changes keep the original text.',
  empty: 'Empty draft',
  position: (index: number, total: number) => index + ' of ' + total,
};

export type TextDiffDecisions = Readonly<Partial<Record<number, 'accepted' | 'rejected'>>>;

type Review = {
  decisions: TextDiffDecisions;
  onChange: (decisions: TextDiffDecisions) => void;
};

export type TextDiffProps = Omit<ControlProps<'div'>, 'children'> & {
  before: string;
  after: string;
  label: string;
  labels?: Partial<typeof textDiffTexts>;
  review?: Review;
  renderDiscussion?: (change: number) => ReactNode;
};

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

function Decision({
  change,
  review,
  labels,
}: {
  change: number;
  review: Review;
  labels: typeof textDiffTexts;
}) {
  const decision = review.decisions[change];
  function choose(value: 'accepted' | 'rejected') {
    const next = { ...review.decisions };
    if (value === decision) delete next[change];
    else next[change] = value;
    review.onChange(next);
  }
  return (
    <div className="s2g-text-diff-decision">
      <strong>{labels[decision ?? 'pending']}</strong>
      <Button onClick={() => choose('accepted')}>
        {decision === 'accepted' ? labels.undo : labels.accept}
      </Button>
      <Button onClick={() => choose('rejected')}>
        {decision === 'rejected' ? labels.undo : labels.reject}
      </Button>
    </div>
  );
}

function DiffRow({
  row,
  labels,
  current,
  review,
  renderDiscussion,
  onSelect,
}: {
  row: Row;
  labels: typeof textDiffTexts;
  current: boolean;
  review?: Review;
  renderDiscussion?: TextDiffProps['renderDiscussion'];
  onSelect: () => void;
}) {
  const discussion = row.change && renderDiscussion?.(row.change);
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
      aria-label={row.kind && labels[row.kind] + (review || discussion ? ' · ' + row.change : '')}
      onFocus={onSelect}
      onClick={(review || discussion) && row.change ? onSelect : undefined}
      data-kind={row.kind}
      aria-current={current || undefined}
    >
      {cell('before')}
      {cell('after')}
      {review && row.change && <Decision change={row.change} labels={labels} review={review} />}
      {discussion && <div className="s2g-text-diff-discussion">{discussion}</div>}
    </div>
  );
}

function ChangeButtons({
  labels,
  jump,
}: {
  labels: typeof textDiffTexts;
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

function reveal(view: HTMLDivElement | null, change: number, focus = false) {
  const row = view?.querySelectorAll<HTMLElement>(':scope > .s2g-text-diff-row[data-kind]')[
    change - 1
  ];
  if (!view) return;
  if (!row) {
    view.scrollTop = 0;
    return;
  }
  if (focus) {
    row.querySelector('button')?.focus();
    if (row.offsetHeight > view.clientHeight) return;
  }
  const space = Math.max(0, view.clientHeight - row.offsetHeight);
  view.scrollTop = row.offsetTop - space / 2;
}

function Preview({
  rows,
  decisions,
  labels,
}: {
  rows: Row[];
  decisions: TextDiffDecisions;
  labels: typeof textDiffTexts;
}) {
  const draft = rows.flatMap((row) => {
    const line = row.change && decisions[row.change] === 'accepted' ? row.after : row.before;
    return line ? [line.text] : [];
  });
  return (
    <div
      className="s2g-text-diff-lines s2g-text-diff-preview"
      role="region"
      aria-label={labels.preview}
      tabIndex={0}
    >
      <div dir="auto">{draft.join('\n') || labels.empty}</div>
    </div>
  );
}

export const TextDiff = forwardRef<HTMLDivElement, TextDiffProps>(function TextDiff(
  { before, after, label, labels, review, renderDiscussion, className, ...props },
  ref,
) {
  const copy = useTexts('TextDiff', textDiffTexts, labels);
  const { rows, total } = useMemo(() => compare(before, after), [before, after]);
  const [preview, setPreview] = useState(false);
  const [position, setPosition] = useState(1);
  const view = useRef<HTMLDivElement>(null);
  const current = Math.min(position, total);
  const active = rows.find((row) => row.change === current);
  const pending = review
    ? rows.flatMap(({ change }) => (change && !review.decisions[change] ? [change] : []))
    : [];
  const showingPreview = review && total > 0 && preview;
  useEffect(() => {
    setPreview(false);
    setPosition(1);
    reveal(view.current, 1);
  }, [rows]);

  function jump(direction: number) {
    const next = ((current - 1 + direction + total) % total) + 1;
    setPosition(next);
    reveal(view.current, next);
  }

  function jumpPending() {
    const next = pending.find((change) => change > current) ?? pending[0];
    setPreview(false);
    setPosition(next);
    // Allow the comparison to become visible before focusing its action.
    requestAnimationFrame(() => reveal(view.current, next, true));
  }

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-text-diff', className)}
      data-review={review && total > 0}
      data-preview={showingPreview}
    >
      <div className="s2g-text-diff-tools">
        {showingPreview ? (
          <span role="status" className="s2g-text-diff-summary">
            {pending.length ? copy.pendingHint : copy.preview}
          </span>
        ) : (
          <div className="s2g-text-diff-navigation">
            <span role="status" aria-atomic="true">
              {active?.kind
                ? copy[active.kind] + ' · ' + copy.position(current, total)
                : copy.identical}
              {review && active && (
                <span className="s2g-text-diff-description">
                  {' · ' + copy[review.decisions[current] ?? 'pending']}
                </span>
              )}
              {active && (
                <span className="s2g-text-diff-description">
                  {active.before && ' ' + copy.before + ' · ' + (active.before.text || copy.blank)}
                  {active.after && ' ' + copy.after + ' · ' + (active.after.text || copy.blank)}
                </span>
              )}
            </span>
            {active && <ChangeButtons labels={copy} jump={jump} />}
          </div>
        )}
        {review && active && (
          <div className="s2g-text-diff-actions">
            <Button disabled={!pending.length} onClick={jumpPending}>
              {pending.length ? copy.nextPending(pending.length) : copy.complete}
            </Button>
            <Button onClick={() => setPreview(!preview)}>
              {preview ? copy.changes : copy.preview}
            </Button>
          </div>
        )}
      </div>
      <div className="s2g-text-diff-content">
        <div className="s2g-text-diff-comparison" inert={showingPreview}>
          <div className="s2g-text-diff-head" aria-hidden="true">
            <strong>{copy.before}</strong>
            <strong>{copy.after}</strong>
            {review && active && <strong>{copy.decision}</strong>}
          </div>
          <div
            className="s2g-text-diff-lines"
            ref={view}
            role="region"
            aria-label={label}
            tabIndex={0}
          >
            {rows.map((row, index) => (
              <DiffRow
                key={index}
                row={row}
                labels={copy}
                current={row.change === current}
                review={review}
                renderDiscussion={renderDiscussion}
                onSelect={() => row.change && setPosition(row.change)}
              />
            ))}
          </div>
        </div>
        {showingPreview && <Preview rows={rows} decisions={review.decisions} labels={copy} />}
      </div>
    </div>
  );
});
