import { forwardRef, type RefObject, useId, useImperativeHandle, useRef, useState } from 'react';
import { ActiveFilters } from './active-filters.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTagPaste, type TagPasteProps } from './tag-paste.js';
import { TextField } from './text-field.js';

export type { TagPasteResult } from './tag-paste.js';

type DraftFieldProps = Pick<
  ControlProps<'input'>,
  | 'id'
  | 'disabled'
  | 'form'
  | 'placeholder'
  | 'maxLength'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
  | 'onFocus'
  | 'onBlur'
  | 'onKeyDown'
>;

type EditorProps = DraftFieldProps & {
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  addLabel?: string;
};

type TagLabels = {
  tagsLabel?: string;
  removeLabel?: (tag: string) => string;
  editLabel?: (tag: string) => string;
  saveLabel?: string;
  cancelLabel?: string;
};

export type TagInputProps = EditorProps &
  TagLabels &
  TagPasteProps &
  Pick<ControlProps<'input'>, 'name' | 'className' | 'style'> & {
    editable?: boolean;
    maxTags?: number;
    limitMessage?: string;
  };

function canCommit(tag: string, value: readonly string[], maxLength = -1) {
  return tag !== '' && !value.includes(tag) && (maxLength < 0 || tag.length <= maxLength);
}

function TagEditor({
  input,
  value,
  onValueChange,
  addLabel = 'Add',
  remaining,
  ...field
}: EditorProps &
  Pick<ControlProps<'input'>, 'onPaste' | 'onInput'> & {
    remaining: number;
    input: RefObject<HTMLInputElement | null>;
  }) {
  const [draft, setDraft] = useState('');
  const tag = draft.trim();

  const canAdd = remaining > 0 && canCommit(tag, value, field.maxLength);

  function addTag() {
    if (!canAdd) return;
    onValueChange([...value, tag]);
    setDraft('');
    input.current?.focus();
  }

  return (
    <div>
      <TextField
        {...field}
        ref={input}
        autoComplete="off"
        readOnly={remaining <= 0}
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onKeyDown={(event) => {
          field.onKeyDown?.(event);
          if (event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent.isComposing) {
            return;
          }
          event.preventDefault();
          addTag();
        }}
      />
      <Button disabled={!canAdd} onClick={addTag}>
        {addLabel}
      </Button>
    </div>
  );
}

type TagListProps = TagLabels &
  Pick<EditorProps, 'value' | 'onValueChange' | 'maxLength'> & {
    input: RefObject<HTMLInputElement | null>;
    editable?: boolean;
  };

function selectDraft(input: HTMLInputElement | null) {
  input?.focus();
  input?.select();
}

type EditableTagProps = TagListProps & {
  tag: string;
  focusTag: { current: string | null };
};

function TagActions({
  tag,
  value,
  editLabel = (label) => `Edit ${label}`,
  removeLabel = (label) => `Remove ${label}`,
  onValueChange,
  input,
  focusTag,
  onEdit,
}: EditableTagProps & { onEdit: () => void }) {
  return (
    <li>
      <button
        type="button"
        ref={(button) => {
          if (button && focusTag.current === tag) {
            button.focus();
            focusTag.current = null;
          }
        }}
        aria-label={editLabel(tag)}
        onClick={onEdit}
      >
        <span dir="auto">{tag}</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M2 14l1-4 9-9 3 3-9 9zM10 3l3 3" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        aria-label={removeLabel(tag)}
        onClick={(event) => {
          const item = event.currentTarget.parentElement!;
          const neighbor = item.nextElementSibling ?? item.previousElementSibling;
          const target = neighbor?.querySelector<HTMLElement>('input, button:last-child');
          (target ?? input.current)?.focus();
          onValueChange(value.filter((item) => item !== tag));
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  );
}

function EditableTag(props: EditableTagProps) {
  const { tag, value, maxLength, editLabel, saveLabel = 'Save', cancelLabel = 'Cancel' } = props;
  const [draft, setDraft] = useState<string | null>(null);

  function finish(label: string) {
    props.focusTag.current = label;
    setDraft(null);
    if (label !== tag) props.onValueChange(value.map((item) => (item === tag ? label : item)));
  }

  if (draft === null) return <TagActions {...props} onEdit={() => setDraft(tag)} />;

  const next = draft.trim();
  const canSave = canCommit(next, value, maxLength);
  return (
    <li
      data-editing="true"
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.nativeEvent.isComposing) return;
        const enter = event.key === 'Enter' && event.target instanceof HTMLInputElement;
        if (!enter && event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat) return;
        if (!enter) finish(tag);
        else if (canSave) finish(next);
      }}
    >
      <TextField
        ref={selectDraft}
        aria-label={editLabel?.(tag) ?? `Edit ${tag}`}
        autoComplete="off"
        maxLength={maxLength}
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
      />
      <button type="button" disabled={!canSave} onClick={() => finish(next)}>
        {saveLabel}
      </button>
      <button type="button" onClick={() => finish(tag)}>
        {cancelLabel}
      </button>
    </li>
  );
}

function TagList({ editable, tagsLabel = 'Tags', ...props }: TagListProps) {
  const focusTag = useRef<string | null>(null);
  const { value, input, onValueChange, removeLabel = (tag) => `Remove ${tag}` } = props;
  if (!value.length) return null;
  if (!editable) {
    return (
      <ActiveFilters
        aria-label={tagsLabel}
        filters={value.map((label) => ({ id: label, label }))}
        emptyFocusRef={input}
        removeLabel={({ label }) => removeLabel(label)}
        onRemove={(id) => onValueChange(value.filter((item) => item !== id))}
      />
    );
  }
  return (
    <ul className="s2g-active-filters" role="list" aria-label={tagsLabel} data-editable="true">
      {value.map((tag) => (
        <EditableTag key={tag} {...props} tag={tag} focusTag={focusTag} />
      ))}
    </ul>
  );
}

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  {
    value,
    onValueChange,
    tagsLabel,
    removeLabel,
    editable,
    editLabel,
    saveLabel,
    cancelLabel,
    pasteLines,
    pasteFeedback,
    maxTags,
    limitMessage = maxTags === 0
      ? 'No tags allowed.'
      : 'Tag limit reached. Remove a tag to add another.',
    name,
    className,
    style,
    ...field
  },
  ref,
) {
  const limitId = useId();
  const remaining = (maxTags ?? Infinity) - value.length;
  const { onPaste, clearFeedback, feedback } = useTagPaste(
    { pasteLines, pasteFeedback },
    value,
    onValueChange,
    remaining,
  );
  function updateTags(tags: string[]) {
    clearFeedback();
    onValueChange(tags);
  }

  const atLimit = remaining <= 0;
  const description = field['aria-describedby'];
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  return (
    <fieldset
      className={classes('s2g-tag-input', className)}
      style={style}
      disabled={field.disabled}
    >
      <TagEditor
        {...field}
        input={input}
        remaining={remaining}
        onPaste={onPaste}
        onInput={clearFeedback}
        placeholder={atLimit ? `${value.length} / ${maxTags}` : field.placeholder}
        aria-describedby={atLimit ? [description, limitId].filter(Boolean).join(' ') : description}
        value={value}
        onValueChange={updateTags}
      />
      <div aria-live="polite">
        <TagList
          input={input}
          value={value}
          onValueChange={updateTags}
          maxLength={field.maxLength}
          editable={editable}
          tagsLabel={tagsLabel}
          removeLabel={removeLabel}
          editLabel={editLabel}
          saveLabel={saveLabel}
          cancelLabel={cancelLabel}
        />
      </div>
      {feedback}
      {maxTags !== undefined && (
        <div id={limitId} role="status" dir="auto">
          {atLimit && limitMessage}
        </div>
      )}
      {name &&
        value.map((item) => (
          <input key={item} type="hidden" name={name} value={item} form={field.form} />
        ))}
    </fieldset>
  );
});
