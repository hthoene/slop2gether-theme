'use client';

import { forwardRef, useEffect, useId, useRef, type ChangeEvent, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import type { CharacterCountProps } from './character-count.js';
import { classes, type ControlProps } from './control.js';
import { FormField } from './form-field.js';
import { Textarea } from './textarea.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

export const inlineEditTexts = {
  editLabel: 'Edit',
  saveLabel: 'Save',
  cancelLabel: 'Cancel',
};

type Field = HTMLInputElement | HTMLTextAreaElement;

type EditorProps = CharacterCountProps & {
  maxLength?: number;
  multiline?: boolean;
  label: string;
  onDraftChange: (draft: string | null) => void;
  onSave: (draft: string) => void;
  hint?: string;
  error?: string | null;
  readOnly?: boolean;
  saving?: boolean;
  saveDisabledReason?: string | null;
  saveLabel?: string;
  cancelLabel?: string;
};

export type InlineEditProps = Omit<ControlProps<'div'>, 'children'> &
  EditorProps & {
    value: string;
    draft: string | null;
    emptyLabel?: string;
    editLabel?: string;
  };

function useEditControls(
  { draft, multiline, error, onSave, onDraftChange, onKeyDown }: InlineEditProps,
  locked: boolean,
  saveDisabled: boolean,
) {
  const editing = draft !== null;
  const edit = useRef<HTMLButtonElement>(null);
  const input = useRef<Field | null>(null);
  const previous = useRef(editing);
  useEffect(() => {
    if (previous.current !== editing) {
      previous.current = editing;
      (editing ? input : edit).current?.focus();
    } else if (error) {
      input.current?.focus();
    }
  }, [editing, error]);

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (draft === null || event.defaultPrevented || event.nativeEvent.isComposing) return;
    const saveShortcut = !event.altKey && !event.shiftKey && event.ctrlKey !== event.metaKey;
    const submit =
      event.key === 'Enter' && event.target === input.current && (!multiline || saveShortcut);
    if (!submit && event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    if (locked || event.repeat || (submit && saveDisabled)) return;
    if (submit) onSave(draft);
    else onDraftChange(null);
  }

  return { edit, input, handleKey };
}

function Editor({
  label,
  multiline,
  maxLength,
  characterCount,
  hint,
  error,
  draft,
  onDraftChange,
  onSave,
  readOnly,
  saving,
  saveDisabledReason,
  saveLabel,
  cancelLabel,
  input,
  ariaDisabled,
}: EditorProps & { draft: string; input: { current: Field | null }; ariaDisabled?: boolean }) {
  const texts = useTexts('InlineEdit', inlineEditTexts, { saveLabel, cancelLabel });
  const reasonId = useId();
  const description = saveDisabledReason ? reasonId : undefined;
  const field = {
    'aria-disabled': ariaDisabled,
    'aria-describedby': description,
    ref: (node: Field | null) => {
      input.current = node;
    },
    value: draft,
    maxLength,
    characterCount,
    readOnly: readOnly || saving,
    onChange: (event: ChangeEvent<Field>) => {
      if (!event.currentTarget.readOnly) onDraftChange(event.currentTarget.value);
    },
  };

  function save() {
    if (error) input.current?.focus();
    onSave(draft);
  }

  return (
    <>
      <FormField label={label} hint={hint} error={error} aria-live="polite">
        {multiline ? <Textarea {...field} autoGrow rows={4} /> : <TextField {...field} />}
      </FormField>
      <div aria-live="polite">
        {saveDisabledReason && <span id={reasonId}>{saveDisabledReason}</span>}
        <Button
          variant="primary"
          disabled={readOnly || !!saveDisabledReason}
          aria-disabled={ariaDisabled}
          aria-describedby={description}
          loading={saving}
          onClick={save}
        >
          {texts.saveLabel}
        </Button>
        <Button
          disabled={readOnly || saving}
          aria-disabled={ariaDisabled}
          onClick={() => onDraftChange(null)}
        >
          {texts.cancelLabel}
        </Button>
      </div>
    </>
  );
}

export const InlineEdit = forwardRef<HTMLDivElement, InlineEditProps>(
  function InlineEdit(props, ref) {
    const valueId = useId();
    const {
      label,
      multiline,
      maxLength,
      characterCount,
      value,
      draft,
      onDraftChange,
      onSave,
      hint,
      error,
      readOnly,
      saving,
      saveDisabledReason,
      emptyLabel,
      editLabel,
      saveLabel,
      cancelLabel,
      className,
      ...group
    } = props;

    const texts = useTexts('InlineEdit', inlineEditTexts, { editLabel });
    const ariaDisabled = group['aria-disabled'] === true || group['aria-disabled'] === 'true';
    const locked = ariaDisabled || !!readOnly || !!saving;
    const reason = locked ? undefined : saveDisabledReason?.trim();
    const { edit, input, handleKey } = useEditControls(props, locked, !!reason);
    const editor = {
      label,
      multiline,
      maxLength,
      characterCount,
      onDraftChange,
      onSave,
      hint,
      error,
      readOnly,
      saving,
      ariaDisabled: ariaDisabled || undefined,
      saveDisabledReason: reason,
      saveLabel,
      cancelLabel,
    };
    return (
      <div
        role="group"
        aria-label={label}
        {...group}
        ref={ref}
        className={classes('s2g-inline-edit', className)}
        data-multiline={multiline || undefined}
        onKeyDown={handleKey}
      >
        {draft === null ? (
          <>
            <strong>{label}</strong>
            <div>
              <span id={valueId} data-empty={(!value && !!emptyLabel) || undefined}>
                {value || emptyLabel}
              </span>
              <Button
                ref={edit}
                aria-describedby={valueId}
                disabled={readOnly}
                aria-disabled={ariaDisabled || undefined}
                onClick={() => onDraftChange(value)}
              >
                {texts.editLabel}
              </Button>
            </div>
          </>
        ) : (
          <Editor {...editor} draft={draft} input={input} />
        )}
      </div>
    );
  },
);
