'use client';

import { forwardRef, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { DescriptionList, type DescriptionListItem } from './description-list.js';
import { FocusArea } from './focus-area.js';
import { FormField } from './form-field.js';
import { useTexts } from './language.js';
import { Textarea } from './textarea.js';
import { TextField } from './text-field.js';

export type ApprovalField = {
  id: string;
  label: string;
  value: string;
  multiline?: boolean;
  /** Shown but not editable, for example a fixed recipient. */
  fixed?: boolean;
};

export type ApprovalState = 'pending' | 'running' | 'done' | 'failed' | 'declined';

export const actionApprovalTexts = {
  once: 'Approval covers this action once.',
  edit: 'Edit',
  apply: 'Use changes',
  discard: 'Discard changes',
  edited: 'Edited by you',
  decline: 'Decline',
  reason: 'Reason (optional)',
  reasonHint: 'The assistant uses it to suggest something else.',
  confirmDecline: 'Decline action',
  back: 'Back',
  running: 'In progress',
  done: 'Approved and carried out',
  failed: 'Approved, but it failed',
  declined: 'Declined',
};

export type ActionApprovalProps = Omit<ControlProps<'div'>, 'children' | 'title'> & {
  /** What will happen, to what. For example “Send the order to Corrigan Hire”. */
  title: string;
  /** Exactly what the action uses. */
  fields: readonly ApprovalField[];
  /** Consequences the person has to know, such as costs. */
  facts?: readonly DescriptionListItem[];
  /** Whether and how the action can be undone. */
  undo: { possible: boolean; text: string };
  /** Names the action, for example “Send order”. */
  approveLabel: string;
  state?: ApprovalState;
  edited?: boolean;
  onEdit?: (values: Readonly<Record<string, string>>) => void;
  /** Return messages by field id to keep the editor open. */
  validate?: (
    values: Readonly<Record<string, string>>,
  ) => Readonly<Record<string, string>> | undefined;
  onApprove: () => void;
  onDecline: (reason: string) => void;
  /** Given when declining. */
  reason?: string;
  /** What happened, or why it failed. */
  outcome?: ReactNode;
  labels?: Partial<typeof actionApprovalTexts>;
};

type Texts = typeof actionApprovalTexts;

/** A press aimed at whatever was here before must not approve anything. */
const settleTime = 500;

function ApproveButton({ label, onApprove }: { label: string; onApprove: () => void }) {
  const shown = useRef(Infinity);
  useLayoutEffect(() => {
    shown.current = performance.now();
  }, []);
  return (
    <Button
      variant="primary"
      onKeyDown={(event) => {
        // A key held down since the previous control must not reach this one.
        if (event.repeat) event.preventDefault();
      }}
      onClick={() => {
        if (performance.now() - shown.current >= settleTime) onApprove();
      }}
    >
      {label}
    </Button>
  );
}

function Editor({
  fields,
  validate,
  onEdit,
  onClose,
  texts,
}: Pick<ActionApprovalProps, 'fields' | 'validate' | 'onEdit'> & {
  onClose: () => void;
  texts: Texts;
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map(({ id, value }) => [id, value])),
  );
  const [errors, setErrors] = useState<Readonly<Record<string, string>>>({});
  const area = useRef<HTMLDivElement>(null);
  const editable = fields.filter(({ fixed }) => !fixed);

  useLayoutEffect(() => {
    area.current!.querySelector<HTMLElement>('input, textarea')?.focus();
  }, []);

  function apply() {
    const found = validate?.(values);
    if (found && Object.keys(found).length) {
      setErrors(found);
      const index = editable.findIndex(({ id }) => found[id]);
      area.current!.querySelectorAll<HTMLElement>('input, textarea')[index]?.focus();
      return;
    }
    onEdit?.(values);
    onClose();
  }

  return (
    <div ref={area} className="s2g-approval-editor">
      {editable.map(({ id, label, multiline }) => {
        const Field = multiline ? Textarea : TextField;
        return (
          <FormField key={id} label={label} error={errors[id]}>
            <Field
              value={values[id]}
              {...(multiline && { autoGrow: true, rows: 3 })}
              onChange={(event: { currentTarget: { value: string } }) => {
                const { value } = event.currentTarget;
                setValues((all) => ({ ...all, [id]: value }));
              }}
            />
          </FormField>
        );
      })}
      <div className="s2g-approval-actions">
        <Button onClick={apply}>{texts.apply}</Button>
        <Button onClick={onClose}>{texts.discard}</Button>
      </div>
    </div>
  );
}

function Decline({
  onDecline,
  onBack,
  texts,
}: Pick<ActionApprovalProps, 'onDecline'> & { onBack: () => void; texts: Texts }) {
  const [reason, setReason] = useState('');
  const area = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    area.current!.querySelector('textarea')?.focus();
  }, []);
  return (
    <div ref={area} className="s2g-approval-editor">
      <FormField label={texts.reason} hint={texts.reasonHint}>
        <Textarea
          rows={2}
          autoGrow
          value={reason}
          onChange={(event) => setReason(event.currentTarget.value)}
        />
      </FormField>
      <div className="s2g-approval-actions">
        <Button onClick={() => onDecline(reason.trim())}>{texts.confirmDecline}</Button>
        <Button onClick={onBack}>{texts.back}</Button>
      </div>
    </div>
  );
}

function UndoIcon({ possible }: { possible: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
      <path
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d={
          possible ? 'M6 3 3 6l3 3M3 6h6a4 4 0 0 1 0 8H7' : 'M8 2.5 14.5 13.5H1.5zM8 7v3M8 11.9v.1'
        }
      />
    </svg>
  );
}

function Outcome({
  state,
  reason,
  outcome,
  texts,
}: Pick<ActionApprovalProps, 'reason' | 'outcome'> & {
  state: Exclude<ApprovalState, 'pending'>;
  texts: Texts;
}) {
  return (
    <div className="s2g-approval-outcome">
      <strong>{texts[state]}</strong>
      {reason && <q dir="auto">{reason}</q>}
      {outcome && <div>{outcome}</div>}
    </div>
  );
}

function useMode(state: ApprovalState) {
  const [mode, setMode] = useState<'review' | 'edit' | 'decline'>('review');
  return [state === 'pending' ? mode : 'review', setMode] as const;
}

export const ActionApproval = forwardRef<HTMLDivElement, ActionApprovalProps>(
  function ActionApproval(
    {
      title,
      fields,
      facts = [],
      undo,
      approveLabel,
      state = 'pending',
      edited,
      onEdit,
      validate,
      onApprove,
      onDecline,
      reason,
      outcome,
      labels,
      className,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('ActionApproval', actionApprovalTexts, labels);
    const id = useId();
    const [mode, setMode] = useMode(state);
    const shown = mode === 'edit' ? fields.filter(({ fixed }) => fixed) : fields;
    const items = [
      ...shown.map(({ id, label, value }) => ({
        id,
        label,
        value: <span dir="auto">{value}</span>,
      })),
      ...facts,
    ];

    return (
      <div
        {...props}
        ref={ref}
        role="group"
        aria-labelledby={id}
        tabIndex={-1}
        data-focus-home=""
        data-state={state}
        className={classes('s2g-action-approval', className)}
      >
        <strong id={id}>{title}</strong>
        <DescriptionList items={items} />
        {edited && mode !== 'edit' && <small>{texts.edited}</small>}
        {state === 'pending' && (
          <p className="s2g-approval-undo" data-possible={undo.possible}>
            <UndoIcon possible={undo.possible} />
            <span>{undo.text}</span>
          </p>
        )}
        {state !== 'pending' && (
          <Outcome state={state} reason={reason} outcome={outcome} texts={texts} />
        )}
        {state === 'pending' && (
          <FocusArea key={mode}>
            {mode === 'edit' && (
              <Editor
                fields={fields}
                validate={validate}
                onEdit={onEdit}
                onClose={() => setMode('review')}
                texts={texts}
              />
            )}
            {mode === 'decline' && (
              <Decline onDecline={onDecline} onBack={() => setMode('review')} texts={texts} />
            )}
            {mode === 'review' && (
              <>
                <div className="s2g-approval-actions">
                  <ApproveButton label={approveLabel} onApprove={onApprove} />
                  {onEdit && fields.some(({ fixed }) => !fixed) && (
                    <Button onClick={() => setMode('edit')}>{texts.edit}</Button>
                  )}
                  <Button onClick={() => setMode('decline')}>{texts.decline}</Button>
                </div>
                <small>{texts.once}</small>
              </>
            )}
          </FocusArea>
        )}
      </div>
    );
  },
);
