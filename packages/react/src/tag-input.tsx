import { forwardRef, type RefObject, useId, useImperativeHandle, useRef, useState } from 'react';
import { ActiveFilters } from './active-filters.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useFilterDisclosure, type FilterDisclosureOptions } from './filter-disclosure.js';
import { tagKey, useTagPaste, type TagPasteProps } from './tag-paste.js';
import { TextField } from './text-field.js';

export type { TagPasteResult } from './tag-paste.js';

type DraftFieldProps = Pick<
  ControlProps<'input'>,
  | 'id'
  | 'disabled'
  | 'readOnly'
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

type TagRules = Pick<DraftFieldProps, 'maxLength'> &
  Pick<TagPasteProps, 'ignoreCase'> & {
    value: readonly string[];
  };

type EditorProps = DraftFieldProps &
  TagRules & {
    onValueChange: (value: string[]) => void;
    addLabel?: string;
    duplicateMessage?: string;
  };

type TagLabels = {
  tagsLabel?: string;
  readOnlyLabel?: string;
  removeLabel?: (tag: string) => string;
  editLabel?: (tag: string) => string;
  saveLabel?: string;
  cancelLabel?: string;
};

export type TagInputProps = EditorProps &
  Partial<FilterDisclosureOptions> &
  TagLabels &
  TagPasteProps &
  Pick<ControlProps<'input'>, 'name' | 'className' | 'style'> & {
    editable?: boolean;
    maxTags?: number;
    tagCount?: boolean | ((count: number, maxTags: number) => string);
    limitMessage?: string;
  };

function validateTag(
  tag: string,
  { value, maxLength = -1, ignoreCase }: TagRules,
  original?: string,
) {
  const changed = tag !== original;
  const key = tagKey(tag, ignoreCase);
  const duplicate =
    changed && value.some((item) => item !== original && tagKey(item, ignoreCase) === key);
  const withinLimit = maxLength < 0 || tag.length <= maxLength;
  return { duplicate, canCommit: changed && tag !== '' && !duplicate && withinLimit };
}

function TagEditor({
  input,
  value,
  onValueChange,
  addLabel = 'Add',
  duplicateMessage,
  ignoreCase,
  remaining,
  readOnly,
  ...field
}: EditorProps &
  Pick<ControlProps<'input'>, 'onPaste' | 'onInput'> & {
    remaining: number;
    input: RefObject<HTMLInputElement | null>;
  }) {
  const [draft, setDraft] = useState('');
  const duplicateId = useId();
  const text = readOnly ? '' : draft;
  const tag = text.trim();
  const { duplicate, canCommit } = validateTag(tag, {
    value,
    ignoreCase,
    maxLength: field.maxLength,
  });
  const canAdd = remaining > 0 && canCommit;
  const descriptions = [field['aria-describedby'], duplicate && duplicateId];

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
        aria-invalid={duplicate || field['aria-invalid']}
        aria-describedby={descriptions.filter(Boolean).join(' ') || undefined}
        autoComplete="off"
        readOnly={readOnly || remaining <= 0}
        value={text}
        onChange={readOnly ? undefined : (event) => setDraft(event.currentTarget.value)}
        onKeyDown={(event) => {
          field.onKeyDown?.(event);
          if (event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent.isComposing) {
            return;
          }
          event.preventDefault();
          addTag();
        }}
      />
      {!readOnly && (
        <Button disabled={!canAdd} onClick={addTag}>
          {addLabel}
        </Button>
      )}
      <div id={duplicateId} role="status" dir="auto">
        {duplicate && duplicateMessage}
      </div>
    </div>
  );
}

type TagListProps = TagLabels &
  Partial<FilterDisclosureOptions> &
  TagRules &
  Pick<EditorProps, 'onValueChange' | 'duplicateMessage' | 'readOnly'> & {
    input: RefObject<HTMLInputElement | null>;
    editable?: boolean;
  };

type FocusTarget = { tag: string; action: 'edit' | 'remove' };

type EditableTagProps = TagListProps & {
  tag: string;
  hidden: boolean;
  onRemove: () => void;
  focusTag: { current: FocusTarget | null };
};

function TagActions({
  tag,
  editLabel = (label) => `Edit ${label}`,
  removeLabel = (label) => `Remove ${label}`,
  onRemove,
  onEdit,
}: EditableTagProps & { onEdit: () => void }) {
  return (
    <>
      <button type="button" aria-label={editLabel(tag)} onClick={onEdit}>
        <span dir="auto">{tag}</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M2 14l1-4 9-9 3 3-9 9zM10 3l3 3" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </button>
      <button type="button" aria-label={removeLabel(tag)} onClick={onRemove}>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
    </>
  );
}

function EditableTag(props: EditableTagProps) {
  const { tag, value, maxLength, editLabel, saveLabel = 'Save', cancelLabel = 'Cancel' } = props;
  const [draft, setDraft] = useState<string | null>(null);
  const duplicateId = useId();

  if (props.hidden) return null;
  if (props.readOnly) {
    return (
      <li>
        <span data-readonly="" dir="auto">
          {tag}
        </span>
      </li>
    );
  }

  function focusItem(item: HTMLLIElement | null) {
    const target = props.focusTag.current;
    if (!item || target?.tag !== tag) return;
    props.focusTag.current = null;
    const input = item.querySelector('input');
    if (input) {
      input.focus();
      if (target.action === 'edit') input.select();
    } else {
      const selector = target.action === 'edit' ? 'button:first-child' : 'button:last-child';
      item.querySelector<HTMLButtonElement>(selector)?.focus();
    }
  }

  function finish(label: string) {
    props.focusTag.current = { tag: label, action: 'edit' };
    setDraft(null);
    if (label !== tag) props.onValueChange(value.map((item) => (item === tag ? label : item)));
  }

  if (draft === null) {
    function edit() {
      props.focusTag.current = { tag, action: 'edit' };
      setDraft(tag);
    }
    return (
      <li ref={focusItem}>
        <TagActions {...props} onEdit={edit} />
      </li>
    );
  }

  const next = draft.trim();
  const { duplicate, canCommit: canSave } = validateTag(next, props, tag);
  return (
    <li
      ref={focusItem}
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
        aria-invalid={duplicate || undefined}
        aria-describedby={duplicate ? duplicateId : undefined}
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
      {duplicate && (
        <div id={duplicateId} dir="auto">
          {props.duplicateMessage}
        </div>
      )}
    </li>
  );
}

function EditableTags({
  tagsLabel,
  maxVisible,
  moreLabel,
  collapseLabel,
  ...props
}: TagListProps & FilterDisclosureOptions) {
  const focusTag = useRef<FocusTarget | null>(null);
  const { value, input, onValueChange } = props;
  const { visibleCount, withToggle } = useFilterDisclosure(value.length, {
    maxVisible,
    moreLabel,
    collapseLabel,
  });

  function remove(index: number) {
    const neighbor = value[index + 1] ?? value[index - 1];
    if (neighbor) focusTag.current = { tag: neighbor, action: 'remove' };
    else input.current?.focus();
    onValueChange(value.filter((_, position) => position !== index));
  }

  const items = value.map((tag, index) => (
    <EditableTag
      key={`tag-${tag}`}
      {...props}
      tag={tag}
      hidden={index >= visibleCount}
      focusTag={focusTag}
      onRemove={() => remove(index)}
    />
  ));
  return (
    <ul className="s2g-active-filters" role="list" aria-label={tagsLabel} data-editable="true">
      {withToggle(items)}
    </ul>
  );
}

function TagList({
  editable,
  tagsLabel = 'Tags',
  maxVisible,
  moreLabel = (count) => (count === 1 ? 'Show 1 more tag' : `Show ${count} more tags`),
  collapseLabel = 'Show fewer tags',
  ...props
}: TagListProps) {
  const disclosure = { maxVisible, moreLabel, collapseLabel };
  const { value, input, onValueChange, removeLabel = (tag) => `Remove ${tag}` } = props;
  if (!value.length) return null;
  if (editable) return <EditableTags {...props} {...disclosure} tagsLabel={tagsLabel} />;
  return (
    <ActiveFilters
      {...disclosure}
      aria-label={tagsLabel}
      readOnly={props.readOnly}
      filters={value.map((label) => ({ id: label, label }))}
      emptyFocusRef={input}
      removeLabel={({ label }) => removeLabel(label)}
      onRemove={(id) => onValueChange(value.filter((item) => item !== id))}
    />
  );
}

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  {
    value,
    onValueChange,
    tagsLabel,
    readOnlyLabel = 'Read only',
    removeLabel,
    editable,
    editLabel,
    saveLabel,
    cancelLabel,
    ignoreCase,
    pasteLines,
    pasteSeparators,
    pasteFeedback,
    maxTags,
    tagCount,
    maxVisible,
    moreLabel,
    collapseLabel,
    duplicateMessage = 'This tag already exists.',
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
  const countId = useId();
  const remaining = (maxTags ?? Infinity) - value.length;
  const { onPaste, clearFeedback, feedback } = useTagPaste(
    { pasteLines, pasteSeparators, pasteFeedback, ignoreCase },
    value,
    onValueChange,
    remaining,
  );
  function updateTags(tags: string[]) {
    clearFeedback();
    onValueChange(tags);
  }

  const showLimit = !field.readOnly && remaining <= 0;
  const placeholder = field.readOnly
    ? readOnlyLabel
    : showLimit
      ? `${value.length} / ${maxTags}`
      : field.placeholder;
  const showCount = tagCount && maxTags !== undefined;
  const descriptions = [field['aria-describedby'], showCount && countId, showLimit && limitId];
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
        ignoreCase={ignoreCase}
        duplicateMessage={duplicateMessage}
        onPaste={field.readOnly ? undefined : onPaste}
        onInput={clearFeedback}
        placeholder={placeholder}
        aria-describedby={descriptions.filter(Boolean).join(' ') || undefined}
        value={value}
        onValueChange={updateTags}
      />
      {showCount && (
        <div id={countId} role="status">
          <bdi>
            {typeof tagCount === 'function'
              ? tagCount(value.length, maxTags)
              : `${value.length} of ${maxTags} ${maxTags === 1 ? 'tag' : 'tags'}`}
          </bdi>
        </div>
      )}
      <div aria-live="polite">
        <TagList
          input={input}
          value={value}
          onValueChange={updateTags}
          maxLength={field.maxLength}
          editable={editable}
          readOnly={field.readOnly}
          maxVisible={maxVisible}
          moreLabel={moreLabel}
          collapseLabel={collapseLabel}
          ignoreCase={ignoreCase}
          duplicateMessage={duplicateMessage}
          tagsLabel={tagsLabel}
          removeLabel={removeLabel}
          editLabel={editLabel}
          saveLabel={saveLabel}
          cancelLabel={cancelLabel}
        />
      </div>
      {!field.readOnly && feedback}
      {maxTags !== undefined && (
        <div id={limitId} role="status" dir="auto">
          {showLimit && limitMessage}
        </div>
      )}
      {name &&
        value.map((item) => (
          <input key={item} type="hidden" name={name} value={item} form={field.form} />
        ))}
    </fieldset>
  );
});
