'use client';

import {
  forwardRef,
  type ReactNode,
  type RefObject,
  useId,
  useImperativeHandle,
  useRef,
} from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useFilterDisclosure, type FilterDisclosureOptions } from './filter-disclosure.js';
import { useDraftReveal, useTagDrafts, type TagDraftProps } from './tag-drafts.js';
import { tagKey, useTagPaste, type TagPasteProps } from './tag-paste.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

export const tagInputTexts = {
  addLabel: 'Add',
  duplicateMessage: 'This tag already exists.',
  tagsLabel: 'Tags',
  readOnlyLabel: 'Read only',
  removeLabel: (tag: string) => `Remove ${tag}`,
  editLabel: (tag: string) => `Edit ${tag}`,
  saveLabel: 'Save',
  cancelLabel: 'Cancel',
  moreLabel: (count: number) => (count === 1 ? 'Show 1 more tag' : `Show ${count} more tags`),
  moreWithErrorsLabel: (_count: number, errorCount: number, more: string) =>
    `${more} (${errorCount} ${errorCount === 1 ? 'error' : 'errors'})`,
  collapseLabel: 'Show fewer tags',
  tagCount: (count: number, limit: number) =>
    `${count} of ${limit} ${limit === 1 ? 'tag' : 'tags'}`,
  unlimitedCountLabel: (count: number) => (count === 1 ? '1 tag' : `${count} tags`),
  limitMessage: 'Tag limit reached. Remove a tag to add another.',
  noTagsMessage: 'No tags allowed.',
  pasted: (added: number, skipped: number) => {
    const tags = added === 1 ? '1 tag added' : `${added} tags added`;
    return skipped > 0 ? `${tags}, ${skipped} skipped` : tags;
  },
  duplicates: 'Duplicates',
  tooLong: 'Too long',
  overLimit: 'Over the limit',
};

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
  goToDuplicateLabel?: string;
  moreWithErrorsLabel?: (count: number, errorCount: number) => string;
  tagError?: (tag: string) => string | null | undefined;
  readOnlyLabel?: string;
  removeLabel?: (tag: string) => string;
  editLabel?: (tag: string) => string;
  saveLabel?: string;
  cancelLabel?: string;
};

type TagCountProps = {
  maxTags?: number;
  tagCount?: boolean | ((count: number, maxTags: number) => string);
  unlimitedCountLabel?: (count: number) => string;
};

export type TagInputProps = EditorProps &
  TagCountProps &
  Partial<FilterDisclosureOptions> &
  TagLabels &
  TagDraftProps &
  TagPasteProps &
  Pick<ControlProps<'input'>, 'name' | 'className' | 'style' | 'aria-disabled'> & {
    editable?: boolean;
    limitMessage?: string;
  };

function formatTagCount(
  count: number,
  { maxTags, tagCount, unlimitedCountLabel }: TagCountProps,
  texts: typeof tagInputTexts,
) {
  if (!tagCount) return;
  if (maxTags === undefined) {
    if (unlimitedCountLabel) return unlimitedCountLabel(count);
    if (tagCount === true) return texts.unlimitedCountLabel(count);
    return;
  }
  return typeof tagCount === 'function' ? tagCount(count, maxTags) : texts.tagCount(count, maxTags);
}

function validateTag(
  tag: string,
  { value, maxLength = -1, ignoreCase }: TagRules,
  original?: string,
) {
  const changed = tag !== original;
  const key = tagKey(tag, ignoreCase);
  const match = changed
    ? value.find((item) => item !== original && tagKey(item, ignoreCase) === key)
    : undefined;
  const withinLimit = maxLength < 0 || tag.length <= maxLength;
  return { match, canCommit: changed && tag !== '' && match === undefined && withinLimit };
}

type DuplicateAction = (tag: string) => ReactNode;

function TagEditor({
  input,
  value,
  onValueChange,
  texts,
  duplicateAction,
  ignoreCase,
  remaining,
  locked,
  readOnly,
  draft,
  onDraftChange,
  ...field
}: Omit<EditorProps, 'addLabel' | 'duplicateMessage'> &
  Pick<ControlProps<'input'>, 'onPaste' | 'onInput'> & {
    remaining: number;
    locked: boolean;
    draft: string;
    onDraftChange: (draft: string) => void;
    duplicateAction: DuplicateAction;
    input: RefObject<HTMLInputElement | null>;
    texts: typeof tagInputTexts;
  }) {
  const duplicateId = useId();
  const text = readOnly ? '' : draft;
  const tag = text.trim();
  const { match, canCommit } = validateTag(tag, {
    value,
    ignoreCase,
    maxLength: field.maxLength,
  });
  const duplicate = match !== undefined;
  const canAdd = remaining > 0 && canCommit;
  const descriptions = [field['aria-describedby'], duplicate && duplicateId];

  function addTag() {
    if (locked || !canAdd) return;
    onValueChange([...value, tag]);
    onDraftChange('');
    input.current?.focus();
  }

  return (
    <div>
      <TextField
        {...field}
        ref={input}
        aria-disabled={locked || undefined}
        aria-invalid={duplicate || field['aria-invalid']}
        aria-describedby={descriptions.filter(Boolean).join(' ') || undefined}
        autoComplete="off"
        readOnly={readOnly || remaining <= 0}
        value={text}
        onChange={
          readOnly || locked ? undefined : (event) => onDraftChange(event.currentTarget.value)
        }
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
        <Button disabled={!canAdd} aria-disabled={locked || undefined} onClick={addTag}>
          {texts.addLabel}
        </Button>
      )}
      <div role="status">
        {duplicate && (
          <span id={duplicateId} dir="auto">
            {texts.duplicateMessage}
          </span>
        )}
        {duplicate && duplicateAction(match)}
      </div>
    </div>
  );
}

type TagListProps = Pick<TagLabels, 'firstErrorLabel' | 'goToDuplicateLabel' | 'tagError'> &
  Pick<Partial<FilterDisclosureOptions>, 'maxVisible'> &
  TagRules &
  Pick<EditorProps, 'onValueChange' | 'readOnly'> & {
    texts: typeof tagInputTexts;
    input: RefObject<HTMLInputElement | null>;
    locked: boolean;
    editable?: boolean;
    edits: Readonly<Record<string, string>>;
    onEdit: (tag: string, text: string | null) => void;
  };

type FocusTarget = { tag: string; action: 'edit' | 'remove' };

type TagItemProps = TagListProps & {
  tag: string;
  hidden: boolean;
  error?: string | null;
  onRemove: () => void;
  focusTag: { current: FocusTarget | null };
  registerTarget?: (item: HTMLLIElement | null) => void;
  duplicateAction: DuplicateAction;
};

function TagActions({
  tag,
  editable,
  locked,
  readOnly,
  error,
  texts,
  onRemove,
  onEdit,
}: Omit<TagItemProps, 'onEdit'> & { onEdit: () => void }) {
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
          aria-label={texts.editLabel(tag)}
          aria-describedby={description}
          aria-disabled={locked || undefined}
          onClick={locked ? undefined : onEdit}
        >
          {label}
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
            <path d="M2 14l1-4 9-9 3 3-9 9zM10 3l3 3" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <button
        type="button"
        aria-label={texts.removeLabel(tag)}
        aria-describedby={description}
        aria-disabled={locked || undefined}
        onClick={locked ? undefined : onRemove}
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
  const { tag, value, locked, maxLength, texts } = props;
  const draft = Object.hasOwn(props.edits, tag) ? props.edits[tag] : null;
  const errorId = useId();

  if (props.hidden) return null;

  function focusItem(item: HTMLLIElement | null) {
    props.registerTarget?.(item);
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
    if (locked) return;
    props.focusTag.current = { tag: label, action: 'edit' };
    if (label === tag) props.onEdit(tag, null);
    else props.onValueChange(value.map((item) => (item === tag ? label : item)));
  }

  if (draft === null || !props.editable || props.readOnly) {
    function edit() {
      props.focusTag.current = { tag, action: 'edit' };
      props.onEdit(tag, tag);
    }
    return (
      <li
        ref={focusItem}
        tabIndex={props.registerTarget && (!props.editable || props.readOnly) ? -1 : undefined}
      >
        <TagActions {...props} onEdit={edit} />
      </li>
    );
  }

  const next = draft.trim();
  const { match, canCommit: canSave } = validateTag(next, props, tag);
  const duplicate = match !== undefined;
  const error = duplicate ? texts.duplicateMessage : next && props.tagError?.(next);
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
        aria-disabled={locked || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        aria-label={texts.editLabel(tag)}
        autoComplete="off"
        maxLength={maxLength}
        value={draft}
        onChange={locked ? undefined : (event) => props.onEdit(tag, event.currentTarget.value)}
      />
      <button
        type="button"
        aria-disabled={locked || undefined}
        disabled={!canSave}
        onClick={() => finish(next)}
      >
        {texts.saveLabel}
      </button>
      <button type="button" aria-disabled={locked || undefined} onClick={() => finish(tag)}>
        {texts.cancelLabel}
      </button>
      {invalid && (
        <div>
          <span id={errorId} dir="auto">
            {error}
          </span>
          {duplicate && props.duplicateAction(match)}
        </div>
      )}
    </li>
  );
}

function useTagList({ firstErrorLabel, goToDuplicateLabel, maxVisible, ...props }: TagListProps) {
  const focusTag = useRef<FocusTarget | null>(null);
  const { value, input, onValueChange, tagError, texts } = props;
  const errors = tagError && value.map((tag) => tagError(tag));
  const firstError = firstErrorLabel && errors ? errors.findIndex(Boolean) : -1;
  const targets = useRef(new Map<string, HTMLElement>());
  const pendingJump = useRef<string | null>(null);
  const { visibleCount, withToggle, expand } = useFilterDisclosure(value.length, {
    maxVisible,
    moreLabel(count) {
      const errorCount = errors?.slice(-count).filter(Boolean).length;
      const more = texts.moreLabel(count);
      return errorCount ? texts.moreWithErrorsLabel(count, errorCount, more) : more;
    },
    collapseLabel: texts.collapseLabel,
  });
  const editing = !!props.editable && !props.readOnly;
  useDraftReveal(value, props.edits, editing, visibleCount, expand);

  function registerTarget(tag: string, item: HTMLLIElement | null) {
    if (!item) {
      targets.current.delete(tag);
      return;
    }
    const target = editing ? (item.querySelector<HTMLElement>('input, button') ?? item) : item;
    targets.current.set(tag, target);
    if (pendingJump.current === tag) {
      pendingJump.current = null;
      target.focus();
    }
  }

  function jumpToTag(tag: string) {
    const target = targets.current.get(tag);
    if (target) target.focus();
    else {
      pendingJump.current = tag;
      expand();
    }
  }

  function duplicateAction(tag: string) {
    return (
      goToDuplicateLabel && <Button onClick={() => jumpToTag(tag)}>{goToDuplicateLabel}</Button>
    );
  }

  function remove(index: number) {
    const neighbor = value[index + 1] ?? value[index - 1];
    if (neighbor) focusTag.current = { tag: neighbor, action: 'remove' };
    else input.current?.focus();
    onValueChange(value.filter((_, position) => position !== index));
  }

  if (!value.length) return { list: null, duplicateAction };
  const items = value.map((tag, index) => (
    <TagItem
      key={`tag-${tag}`}
      {...props}
      tag={tag}
      error={errors?.[index]}
      hidden={index >= visibleCount}
      focusTag={focusTag}
      duplicateAction={duplicateAction}
      registerTarget={
        goToDuplicateLabel || index === firstError ? (item) => registerTarget(tag, item) : undefined
      }
      onRemove={() => remove(index)}
    />
  ));
  const list = (
    <>
      {firstError >= 0 && (
        <Button onClick={() => jumpToTag(value[firstError])}>{firstErrorLabel}</Button>
      )}
      <ul
        className="s2g-active-filters"
        role="list"
        aria-label={texts.tagsLabel}
        data-editable={props.editable || undefined}
      >
        {withToggle(items)}
      </ul>
    </>
  );
  return { list, duplicateAction };
}

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  {
    value,
    onValueChange,
    draft,
    onDraftChange,
    editDrafts,
    onEditDraftsChange,
    tagsLabel,
    firstErrorLabel,
    goToDuplicateLabel,
    tagError,
    readOnlyLabel,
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
    unlimitedCountLabel,
    maxVisible,
    moreLabel,
    moreWithErrorsLabel,
    collapseLabel,
    duplicateMessage,
    limitMessage,
    addLabel,
    name,
    'aria-disabled': ariaDisabled,
    className,
    style,
    ...field
  },
  ref,
) {
  const locked = ariaDisabled === true || ariaDisabled === 'true';
  const texts = useTexts('TagInput', tagInputTexts, {
    addLabel,
    duplicateMessage,
    tagsLabel,
    readOnlyLabel,
    removeLabel,
    editLabel,
    saveLabel,
    cancelLabel,
    moreLabel,
    moreWithErrorsLabel,
    collapseLabel,
  });
  const limitText = maxTags === 0 ? texts.noTagsMessage : texts.limitMessage;
  const limitId = useId();
  const countId = useId();
  const remaining = (maxTags ?? Infinity) - value.length;
  const { onPaste, clearFeedback, feedback, beforePaste } = useTagPaste(
    { pasteLines, pasteSeparators, pasteFeedback, ignoreCase },
    value,
    onValueChange,
    remaining,
    texts,
  );
  const drafts = useTagDrafts({ draft, onDraftChange, editDrafts, onEditDraftsChange }, value);
  function updateTags(tags: string[]) {
    clearFeedback();
    onValueChange(tags);
    drafts.endEdits(tags);
  }

  const undoTags = !field.readOnly && undoPasteLabel && beforePaste;
  const showLimit = !field.readOnly && remaining <= 0;
  const placeholder = field.readOnly
    ? texts.readOnlyLabel
    : showLimit
      ? `${value.length} / ${maxTags}`
      : field.placeholder;
  const count = formatTagCount(value.length, { maxTags, tagCount, unlimitedCountLabel }, texts);
  const descriptions = [
    field['aria-describedby'],
    count !== undefined && countId,
    showLimit && limitId,
  ];
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const { list, duplicateAction } = useTagList({
    input,
    value,
    onValueChange: updateTags,
    edits: drafts.edits,
    onEdit: drafts.changeEdit,
    maxLength: field.maxLength,
    editable,
    readOnly: field.readOnly,
    locked,
    maxVisible,
    ignoreCase,
    goToDuplicateLabel,
    firstErrorLabel,
    tagError,
    texts,
  });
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
        locked={locked}
        ignoreCase={ignoreCase}
        texts={texts}
        duplicateAction={duplicateAction}
        onPaste={locked || field.readOnly ? undefined : onPaste}
        onInput={locked || undoTags ? undefined : clearFeedback}
        placeholder={placeholder}
        aria-describedby={descriptions.filter(Boolean).join(' ') || undefined}
        value={value}
        onValueChange={updateTags}
        draft={drafts.draft}
        onDraftChange={drafts.changeDraft}
      />
      {count !== undefined && (
        <div id={countId} role="status">
          <bdi>{count}</bdi>
        </div>
      )}
      <div aria-live="polite">{list}</div>
      {!field.readOnly && feedback}
      {undoTags && (
        <Button
          aria-disabled={locked || undefined}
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
          {showLimit && (limitMessage ?? limitText)}
        </div>
      )}
      {name &&
        value.map((item) => (
          <input key={item} type="hidden" name={name} value={item} form={field.form} />
        ))}
    </fieldset>
  );
});
