import { forwardRef, useEffect, useId, useRef, type ChangeEvent, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import type { CharacterCountProps } from './character-count.js';
import { classes, type ControlProps } from './control.js';
import { FormField } from './form-field.js';
import { Textarea } from './textarea.js';
import { TextField } from './text-field.js';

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
  saveLabel?: string;
  cancelLabel?: string;
};

export type InlineEditProps = Omit<ControlProps<'div'>, 'children'> &
  EditorProps & {
    value: string;
    draft: string | null;
    editLabel?: string;
  };

function useEditControls({
  draft,
  multiline,
  error,
  readOnly,
  saving,
  onSave,
  onDraftChange,
  onKeyDown,
}: InlineEditProps) {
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
    if (readOnly || saving || event.repeat) return;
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
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  input,
}: EditorProps & { draft: string; input: { current: Field | null } }) {
  const field = {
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
      <div>
        <Button variant="primary" disabled={readOnly} loading={saving} onClick={save}>
          {saveLabel}
        </Button>
        <Button disabled={readOnly || saving} onClick={() => onDraftChange(null)}>
          {cancelLabel}
        </Button>
      </div>
    </>
  );
}

export const InlineEdit = forwardRef<HTMLDivElement, InlineEditProps>(
  function InlineEdit(props, ref) {
    const { edit, input, handleKey } = useEditControls(props);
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
      editLabel = 'Edit',
      saveLabel,
      cancelLabel,
      className,
      ...group
    } = props;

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
              <span id={valueId}>{value}</span>
              <Button
                ref={edit}
                aria-describedby={valueId}
                disabled={readOnly}
                onClick={() => onDraftChange(value)}
              >
                {editLabel}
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
