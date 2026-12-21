import { forwardRef, type RefObject, useId, useImperativeHandle, useRef, useState } from 'react';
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
  firstErrorLabel?: string;
  moreWithErrorsLabel?: (count: number, errorCount: number) => string;
  tagError?: (tag: string) => string | null | undefined;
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

type TagItemProps = TagListProps & {
  tag: string;
  hidden: boolean;
  error?: string | null;
  onRemove: () => void;
  focusTag: { current: FocusTarget | null };
  firstErrorRef?: (item: HTMLLIElement | null) => void;
};

function TagActions({
  tag,
  editable,
  readOnly,
  error,
  editLabel = (label) => `Edit ${label}`,
  removeLabel = (label) => `Remove ${label}`,
  onRemove,
  onEdit,
}: TagItemProps & { onEdit: () => void }) {
  const id = useId();
  const description = error ? id : undefined;
  const label = (
    <span dir="auto">
      {tag}
      {error && (
        <span data-error="" id={id} dir="auto">
          {error}
        </span>
      )}
    </span>
  );
  if (readOnly) {
    return (
      <span data-readonly="" dir="auto">
        {error ? label : tag}
      </span>
    );
  }
  return (
    <>
      {editable && (
        <button
          type="button"
          aria-label={editLabel(tag)}
          aria-describedby={description}
          onClick={onEdit}
        >
          {label}
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
            <path d="M2 14l1-4 9-9 3 3-9 9zM10 3l3 3" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <button
        type="button"
        aria-label={removeLabel(tag)}
        aria-describedby={description}
        onClick={onRemove}
      >
        {!editable && label}
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
    </>
  );
}

function TagItem(props: TagItemProps) {
  const { tag, value, maxLength, editLabel, saveLabel = 'Save', cancelLabel = 'Cancel' } = props;
  const [draft, setDraft] = useState<string | null>(null);
  const errorId = useId();

  if (props.hidden) return null;

  function focusItem(item: HTMLLIElement | null) {
    props.firstErrorRef?.(item);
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

  if (draft === null || !props.editable || props.readOnly) {
    function edit() {
      props.focusTag.current = { tag, action: 'edit' };
      setDraft(tag);
    }
    return (
      <li
        ref={focusItem}
        tabIndex={props.firstErrorRef && (!props.editable || props.readOnly) ? -1 : undefined}
      >
        <TagActions {...props} onEdit={edit} />
      </li>
    );
  }

  const next = draft.trim();
  const { duplicate, canCommit: canSave } = validateTag(next, props, tag);
  const error = duplicate ? props.duplicateMessage : next && props.tagError?.(next);
  const invalid = duplicate || Boolean(error);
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
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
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
      {invalid && (
        <div id={errorId} dir="auto">
          {error}
        </div>
      )}
    </li>
  );
}

function TagList({
  tagsLabel = 'Tags',
  firstErrorLabel,
  maxVisible,
  moreLabel = (count) => (count === 1 ? 'Show 1 more tag' : `Show ${count} more tags`),
  moreWithErrorsLabel = (count, errorCount) =>
    `${moreLabel(count)} (${errorCount} ${errorCount === 1 ? 'error' : 'errors'})`,
  collapseLabel = 'Show fewer tags',
  ...props
}: TagListProps) {
  const focusTag = useRef<FocusTarget | null>(null);
  const { value, input, onValueChange, tagError } = props;
  const errors = tagError && value.map((tag) => tagError(tag));
  const firstError = firstErrorLabel && errors ? errors.findIndex(Boolean) : -1;
  const errorTarget = useRef<HTMLElement | null>(null);
  const pendingJump = useRef(false);
  const { visibleCount, withToggle, expand } = useFilterDisclosure(value.length, {
    maxVisible,
    moreLabel(count) {
      const errorCount = errors?.slice(-count).filter(Boolean).length;
      return errorCount ? moreWithErrorsLabel(count, errorCount) : moreLabel(count);
    },
    collapseLabel,
  });

  function registerError(item: HTMLLIElement | null) {
    errorTarget.current =
      item && props.editable && !props.readOnly
        ? item.querySelector<HTMLElement>('input, button')
        : item;
    if (pendingJump.current && errorTarget.current) {
      pendingJump.current = false;
      errorTarget.current.focus();
    }
  }

  function jumpToError() {
    if (errorTarget.current) errorTarget.current.focus();
    else {
      pendingJump.current = true;
      expand();
    }
  }

  function remove(index: number) {
    const neighbor = value[index + 1] ?? value[index - 1];
    if (neighbor) focusTag.current = { tag: neighbor, action: 'remove' };
    else input.current?.focus();
    onValueChange(value.filter((_, position) => position !== index));
  }

  if (!value.length) return null;
  const items = value.map((tag, index) => (
    <TagItem
      key={`tag-${tag}`}
      {...props}
      tag={tag}
      error={errors?.[index]}
      hidden={index >= visibleCount}
      focusTag={focusTag}
      firstErrorRef={index === firstError ? registerError : undefined}
      onRemove={() => remove(index)}
    />
  ));
  return (
    <>
      {firstError >= 0 && <Button onClick={jumpToError}>{firstErrorLabel}</Button>}
      <ul
        className="s2g-active-filters"
        role="list"
        aria-label={tagsLabel}
        data-editable={props.editable || undefined}
      >
        {withToggle(items)}
      </ul>
    </>
  );
}

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  {
    value,
    onValueChange,
    tagsLabel,
    firstErrorLabel,
    tagError,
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
    undoPasteLabel,
    maxTags,
    tagCount,
    maxVisible,
    moreLabel,
    moreWithErrorsLabel,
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
  const { onPaste, clearFeedback, feedback, beforePaste } = useTagPaste(
    { pasteLines, pasteSeparators, pasteFeedback, ignoreCase },
    value,
    onValueChange,
    remaining,
  );
  function updateTags(tags: string[]) {
    clearFeedback();
    onValueChange(tags);
  }

  const undoTags = !field.readOnly && undoPasteLabel && beforePaste;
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
        onInput={undoTags ? undefined : clearFeedback}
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
          moreWithErrorsLabel={moreWithErrorsLabel}
          collapseLabel={collapseLabel}
          ignoreCase={ignoreCase}
          duplicateMessage={duplicateMessage}
          tagsLabel={tagsLabel}
          firstErrorLabel={firstErrorLabel}
          tagError={tagError}
          removeLabel={removeLabel}
          editLabel={editLabel}
          saveLabel={saveLabel}
          cancelLabel={cancelLabel}
        />
      </div>
      {!field.readOnly && feedback}
      {undoTags && (
        <Button
          onClick={() => {
            updateTags(undoTags);
            input.current?.focus();
          }}
        >
          {undoPasteLabel}
        </Button>
      )}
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
