'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { FocusArea } from './focus-area.js';
import { useTexts } from './language.js';
import { revision } from './text-revision.js';

export type ProposedChange = {
  id: string;
  /** What the change applies to. */
  label: string;
  /** Current content. Leave out for an addition. */
  before?: string;
  /** Proposed content. Leave out for a removal. */
  after?: string;
  /** Why, ideally with a SourceReference. */
  reason?: ReactNode;
  state: 'pending' | 'accepted' | 'rejected';
  /** Something to know first, such as an edit made since the proposal. */
  note?: ReactNode;
  /** The content has moved on, so this decision can no longer be taken back here. */
  final?: boolean;
};

export const changeProposalTexts = {
  open: (count: number, total: number) =>
    count ? `${count} of ${total} open` : `All ${total} decided`,
  before: 'Before',
  after: 'After',
  adds: 'New entry',
  removes: 'Entry removed',
  accept: 'Accept',
  reject: 'Reject',
  undo: 'Undo',
  accepted: 'Accepted',
  rejected: 'Rejected',
  acceptRest: (count: number) => `Accept remaining ${count}`,
  rejectRest: (count: number) => `Reject remaining ${count}`,
};

export type ChangeProposalProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  changes: readonly ProposedChange[];
  /** `pending` takes an earlier decision back. */
  onDecide: (ids: string[], decision: ProposedChange['state']) => void;
  labels?: Partial<typeof changeProposalTexts>;
};

type Texts = typeof changeProposalTexts;

function Version({
  change,
  side,
  texts,
}: {
  change: ProposedChange;
  side: 'before' | 'after';
  texts: Texts;
}) {
  const text = change[side];
  if (text === undefined) return null;
  const other = change[side === 'before' ? 'after' : 'before'];
  const tag = side === 'before' ? 'del' : 'ins';
  return (
    <div data-side={side}>
      <span aria-hidden="true">{side === 'before' ? '−' : '+'}</span>
      <span className="s2g-change-side">{texts[side]}: </span>
      <span dir="auto">{revision(text, other ?? '', tag)}</span>
    </div>
  );
}

function Change({
  change,
  onDecide,
  texts,
}: Pick<ChangeProposalProps, 'onDecide'> & { change: ProposedChange; texts: Texts }) {
  const { id, label, state, reason, note, final } = change;
  const labelId = useId();
  const kind = change.before === undefined ? 'adds' : change.after === undefined && 'removes';
  function choice(decision: 'accepted' | 'rejected', verb: 'accept' | 'reject') {
    const chosen = state === decision;
    return (
      <Button
        aria-describedby={labelId}
        onClick={() => onDecide([id], chosen ? 'pending' : decision)}
      >
        {chosen ? texts.undo : texts[verb]}
      </Button>
    );
  }
  return (
    <li data-state={state} data-change={id} tabIndex={-1}>
      <div className="s2g-change-text">
        <div className="s2g-change-label">
          <strong id={labelId} dir="auto">
            {label}
          </strong>
          {kind && <small>{texts[kind]}</small>}
        </div>
        <Version change={change} side="before" texts={texts} />
        <Version change={change} side="after" texts={texts} />
        {reason && <div className="s2g-change-reason">{reason}</div>}
        {note && <div className="s2g-change-note">{note}</div>}
      </div>
      <div className="s2g-change-actions">
        {state !== 'pending' && <span>{texts[state]}</span>}
        {!final && choice('accepted', 'accept')}
        {!final && choice('rejected', 'reject')}
      </div>
    </li>
  );
}

export const ChangeProposal = forwardRef<HTMLDivElement, ChangeProposalProps>(
  function ChangeProposal({ label, changes, onDecide, labels, className, ...props }, ref) {
    const texts = useTexts('ChangeProposal', changeProposalTexts, labels);
    const id = useId();
    const pending = changes.filter(({ state }) => state === 'pending').map((change) => change.id);
    return (
      <div
        {...props}
        ref={ref}
        role="group"
        aria-labelledby={id}
        tabIndex={-1}
        data-focus-home=""
        className={classes('s2g-change-proposal', className)}
      >
        <div className="s2g-change-head">
          <strong id={id}>{label}</strong>
          <span role="status">{texts.open(pending.length, changes.length)}</span>
        </div>
        <ul role="list">
          {changes.map((change) => (
            <Change key={change.id} change={change} onDecide={onDecide} texts={texts} />
          ))}
        </ul>
        {pending.length > 1 && (
          <FocusArea className="s2g-change-rest">
            <Button onClick={() => onDecide(pending, 'accepted')}>
              {texts.acceptRest(pending.length)}
            </Button>
            <Button onClick={() => onDecide(pending, 'rejected')}>
              {texts.rejectRest(pending.length)}
            </Button>
          </FocusArea>
        )}
      </div>
    );
  },
);
