'use client';

import {
  type DragEvent,
  type SyntheticEvent,
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  clearFileSelection,
  fileInputTexts as themeTexts,
  formatFileSize,
  getDuplicateFileIndices,
  getFileCountError,
  pasteFileSelection,
} from '@slop2gether/theme/components/file-input.mjs';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import { Button } from './button.js';
import type { ControlProps } from './control.js';
import { CopyButton } from './copy-button.js';
import { FileSize } from './file-size.js';
import { FormField } from './form-field.js';
import { Highlight } from './highlight.js';
import { IconButton } from './icon-button.js';
import { SearchField } from './search-field.js';
import { useLocale, useTexts } from './language.js';

export const fileInputTexts = {
  ...themeTexts,
  totalSizeLabel: 'Total size',
  remainingSizeLabel: 'Remaining',
  excessSizeLabel: 'Over limit',
  removeLabel: ((name) => `Remove ${name}`) as (name: string, index: number) => string,
  fileCount: (count: number, limit: number) =>
    limit === 1 ? `${count} of 1 file` : `${count} of ${limit} files`,
  unlimitedCountLabel: (count: number) =>
    count === 1 ? '1 file selected' : `${count} files selected`,
  formatError: (formats: string) => `Unsupported format. Choose ${formats}.`,
  minSizeError: (size: string) => `File must be at least ${size}.`,
  sizeError: (size: string) => `File exceeds the limit of ${size}.`,
  totalSizeError: (size: string) => `Total size exceeds the limit of ${size}.`,
};

type FileValidation = {
  validateAccept?: boolean;
  maxFiles?: number;
  fileCountError?: string;
  minFileSize?: number;
  maxFileSize?: number;
  maxTotalSize?: number;
  totalSizeError?: string;
  formatError?: string;
  minSizeError?: string;
  sizeError?: string;
};

export type FileInputProps = FileValidation &
  Omit<ControlProps<'input'>, 'children' | 'type' | 'value' | 'defaultValue' | 'readOnly'> & {
    appendFiles?: boolean;
    pasteFiles?: boolean;
    duplicateHint?: string;
    duplicatesOnlyLabel?: string;
    fileCount?: boolean | ((count: number, limit: number) => string);
    unlimitedCountLabel?: (count: number) => string;
    dropLabel?: string;
    previewImages?: boolean;
    showFileSize?: boolean;
    showTotalSize?: boolean;
    totalSizeLabel?: string;
    showRemainingSize?: boolean;
    remainingSizeLabel?: string;
    excessSizeLabel?: string;
    locale?: string;
    binary?: boolean;
    clearLabel?: string;
    clearAllLabel?: string;
    firstErrorLabel?: string;
    invalidOnlyLabel?: string;
    largestFirstLabel?: string;
    searchLabel?: string;
    ignoreAccents?: boolean;
    clearSearchLabel?: string;
    formatResults?: (count: number) => string;
    copyInvalidLabel?: string;
    copySuccessMessage?: string;
    copyErrorMessage?: string;
    removeInvalidLabel?: string;
    undoRemovalLabel?: string;
    removeLabel?: (name: string, index: number) => string;
  };

function matchesFormat(file: File, format: string) {
  if (format.startsWith('.')) return file.name.toLowerCase().endsWith(format);
  if (!file.type) return false;
  const type = file.type.toLowerCase();
  return format.endsWith('/*') ? type.startsWith(format.slice(0, -1)) : type === format;
}

type FileRules = FileInputProps & { texts: typeof fileInputTexts };

function fileError(file: File, formats: string[], rules: FileRules) {
  const { minFileSize, maxFileSize, minSizeError, sizeError, binary, texts } = rules;
  const size = (bytes: number) => formatFileSize(bytes, rules.locale, { binary });
  const errors = [];
  if (formats.length && !formats.some((format) => matchesFormat(file, format))) {
    errors.push(rules.formatError || texts.formatError(formats.join(', ')));
  }
  if (minFileSize !== undefined && file.size < minFileSize) {
    errors.push(minSizeError || texts.minSizeError(size(minFileSize)));
  }
  if (maxFileSize !== undefined && file.size > maxFileSize) {
    errors.push(sizeError || texts.sizeError(size(maxFileSize)));
  }
  return errors.join(' ');
}

function selectionCount(count: number, rules: FileRules, id: string) {
  const { maxFiles, fileCount, unlimitedCountLabel, fileCountError, texts } = rules;
  let label: string | false | undefined;
  if (maxFiles === undefined) {
    if (!fileCount) return;
    if (unlimitedCountLabel) label = unlimitedCountLabel(count);
    else if (fileCount === true) label = texts.unlimitedCountLabel(count);
    else return;
  } else {
    if (!Number.isInteger(maxFiles) || maxFiles < 1) return;
    label =
      typeof fileCount === 'function'
        ? fileCount(count, maxFiles)
        : fileCount && texts.fileCount(count, maxFiles);
  }
  const error = getFileCountError(count, maxFiles, fileCountError || texts.fileCountError);
  return {
    error,
    description: label || error ? id : undefined,
    status: (
      <div className="s2g-file-count" id={id} role="status">
        {label && <bdi aria-hidden={!!error && !fileCountError}>{label}</bdi>}
        {error && <span className="s2g-file-error">{error}</span>}
      </div>
    ),
  };
}

function selectionTotal(files: File[], rules: FileRules, id: string) {
  const { maxTotalSize, showTotalSize, totalSizeError, binary, texts } = rules;
  const format = (bytes: number) => formatFileSize(bytes, rules.locale, { binary });
  const bytes = files.reduce((sum, file) => sum + file.size, 0);
  const size = showTotalSize && files.length ? format(bytes) : undefined;
  const remaining =
    rules.showRemainingSize && maxTotalSize !== undefined && Number.isFinite(maxTotalSize)
      ? maxTotalSize - bytes
      : undefined;
  const error =
    maxTotalSize !== undefined && bytes > maxTotalSize
      ? totalSizeError || texts.totalSizeError(format(maxTotalSize))
      : '';
  return { id, size, remaining, error };
}

function ImagePreview({ file }: { file: File }) {
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreview({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (preview?.file !== file) return null;
  return <img alt="" src={preview.url} onError={() => setPreview(null)} />;
}

function replaceFiles(field: HTMLInputElement, files: File[]) {
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  field.files = transfer.files;
  return field.files;
}

function preventSelection(event: SyntheticEvent<HTMLInputElement>) {
  event.preventDefault();
  event.stopPropagation();
}

function useDropZone({ dropLabel, ...props }: FileInputProps, locked: boolean) {
  const dropId = useId();
  const [dragging, setDragging] = useState(false);
  if (locked && dragging) setDragging(false);
  if (!dropLabel) return { inputProps: props };

  const inputProps = {
    ...props,
    'aria-describedby': [dropId, props['aria-describedby']].filter(Boolean).join(' '),
    'data-dragging': dragging ? '' : undefined,
    onDragEnter(event: DragEvent<HTMLInputElement>) {
      if (!locked && event.dataTransfer.types.includes('Files')) setDragging(true);
      props.onDragEnter?.(event);
    },
    onDragLeave(event: DragEvent<HTMLInputElement>) {
      setDragging(false);
      props.onDragLeave?.(event);
    },
    onDrop(event: DragEvent<HTMLInputElement>) {
      setDragging(false);
      props.onDrop?.(event);
    },
  };

  const prompt = (
    <span className="s2g-file-drop" id={dropId}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path
          d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {dropLabel}
    </span>
  );
  return { inputProps, prompt };
}

type FileRow = { file: File; index: number; error: string; duplicate: boolean };
type Removal = { files: File[]; removed: FileRow[] };

function useFileList(formId: string | undefined, appendFiles?: boolean, allowUndo?: boolean) {
  const input = useRef<HTMLInputElement>(null);
  const lastSelection = useRef<FileList | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [beforeRemoval, setBeforeRemoval] = useState<Removal | null>(null);

  function sync(field: HTMLInputElement) {
    setBeforeRemoval(null);
    lastSelection.current = field.files;
    setFiles(Array.from(field.files ?? []));
  }

  useEffect(() => {
    const field = input.current!;
    const form = field.form;
    if (!form) return;
    function reset(event: Event) {
      // The browser clears the FileList after dispatching the cancelable reset event.
      setTimeout(() => {
        if (!event.defaultPrevented) sync(field);
      }, 0);
    }
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [formId]);

  function restore(event: SyntheticEvent<HTMLInputElement>) {
    // A native picker opened before the field was locked can still return a new selection.
    event.stopPropagation();
    const field = event.currentTarget;
    if (!files.length) field.value = '';
    else if (lastSelection.current?.length === files.length) field.files = lastSelection.current;
    else lastSelection.current = replaceFiles(field, files);
  }

  function append(field: HTMLInputElement) {
    const previous = lastSelection.current;
    // The same FileList reaches both input and change, including after a removal.
    if (!appendFiles || !previous?.length || !field.files?.length || previous === field.files) {
      return;
    }
    lastSelection.current = replaceFiles(field, [...previous, ...field.files]);
  }

  function updateFiles(next: File[], target?: HTMLElement | null) {
    const field = input.current!;
    if (
      field.files?.length !== files.length ||
      field.files !== lastSelection.current ||
      field.matches(':disabled')
    ) {
      return;
    }
    if (!next.length) {
      clearFileSelection(field);
      return true;
    }
    const list = replaceFiles(field, next);
    lastSelection.current = list;
    (target ?? field).focus();
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    return field.files === list;
  }

  function applyRemoval(removed: FileRow[], target?: HTMLElement | null) {
    const indices = new Set(removed.map((row) => row.index));
    const remaining = files.filter((_, index) => !indices.has(index));
    if (updateFiles(remaining, target) && allowUndo) setBeforeRemoval({ files, removed });
  }

  const undoRemoval =
    allowUndo && beforeRemoval
      ? () => updateFiles(beforeRemoval.files) && beforeRemoval.removed
      : undefined;
  return { input, files, append, sync, restore, applyRemoval, undoRemoval };
}

type FileFilter = 'invalid' | 'duplicates';

function useFileValidation(
  { input, files }: ReturnType<typeof useFileList>,
  describedBy: string | undefined,
  filter: FileFilter | null,
  term: string,
  rules: FileRules & { largestFirst: boolean },
) {
  const baseId = useId();
  const formats = rules.validateAccept
    ? (rules.accept ?? '')
        .toLowerCase()
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
    : [];
  const duplicates =
    rules.duplicateHint || rules.duplicatesOnlyLabel ? getDuplicateFileIndices(files) : undefined;
  const rows = files.map((file, index) => ({
    file,
    index,
    id: `${baseId}-file-${index}`,
    error: fileError(file, formats, rules),
    duplicate: duplicates?.has(index) ?? false,
    hint: duplicates?.has(index) ? rules.duplicateHint : undefined,
  }));
  const first = rows.find((row) => row.error);
  const matcher = term && createHighlightMatcher(term, { ignoreAccents: rules.ignoreAccents });
  const matches = matcher ? rows.filter(({ file }) => matcher.test(file.name)) : rows;
  const errors = matches.filter((row) => row.error);
  const repeated = matches.filter((row) => row.duplicate);
  let visible = matches;
  if (filter === 'invalid') visible = errors;
  if (filter === 'duplicates') visible = repeated;
  if (rules.largestFirst) visible = [...visible].sort((a, b) => b.file.size - a.file.size);
  const hiddenError = first && !visible.includes(first) ? first : undefined;
  const total = selectionTotal(files, rules, `${baseId}-total`);
  const count = selectionCount(files.length, rules, `${baseId}-count`);
  const message = first ? `${first.file.name}: ${first.error}` : count?.error || total.error;
  useEffect(() => {
    if (!message) return;
    const field = input.current!;
    field.setCustomValidity(message);
    return () => field.setCustomValidity('');
  }, [input, message]);

  const descriptions = [describedBy, hiddenError?.id];
  for (const row of visible) {
    if (row.error || row.hint) descriptions.push(row.id);
  }
  descriptions.push(count?.description);
  if (total.size || total.remaining !== undefined || total.error) descriptions.push(total.id);
  return {
    rows,
    visible,
    matcher,
    errors,
    hasErrors: !!first,
    duplicateCount: repeated.length,
    hasDuplicates: !!duplicates?.size,
    hiddenError,
    countStatus: count?.status,
    invalid: !!message,
    firstErrorId: visible.find((row) => row.error)?.id,
    total,
    describedBy: descriptions.filter(Boolean).join(' ') || undefined,
  };
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  {
    onChange,
    onInput,
    pasteFiles,
    appendFiles,
    duplicateHint,
    duplicatesOnlyLabel,
    previewImages,
    showFileSize,
    showTotalSize,
    totalSizeLabel,
    showRemainingSize,
    remainingSizeLabel,
    excessSizeLabel,
    locale: ownLocale,
    binary,
    clearLabel,
    clearAllLabel,
    firstErrorLabel,
    invalidOnlyLabel,
    largestFirstLabel,
    searchLabel,
    ignoreAccents,
    clearSearchLabel,
    formatResults,
    copyInvalidLabel,
    copySuccessMessage,
    copyErrorMessage,
    removeInvalidLabel,
    undoRemovalLabel,
    removeLabel,
    validateAccept,
    fileCount,
    unlimitedCountLabel,
    maxFiles,
    fileCountError,
    minFileSize,
    maxFileSize,
    maxTotalSize,
    totalSizeError,
    formatError,
    minSizeError,
    sizeError,
    ...props
  },
  ref,
) {
  const texts = useTexts('FileInput', fileInputTexts, {
    totalSizeLabel,
    remainingSizeLabel,
    excessSizeLabel,
    removeLabel,
  });
  const locale = useLocale(ownLocale);
  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const disableChanges = props.disabled || locked;
  const { inputProps, prompt } = useDropZone(props, locked);
  const selection = useFileList(
    props.form,
    props.multiple && appendFiles,
    props.multiple && !!undoRemovalLabel?.trim(),
  );
  const { input, append, sync } = selection;
  const [filter, setFilter] = useState<FileFilter | null>(null);
  const [largestFirst, setLargestFirst] = useState(false);
  const canSort = props.multiple && !!largestFirstLabel?.trim();
  const showSort = canSort && selection.files.length > 1;
  if (largestFirst && (!canSort || (!selection.files.length && !selection.undoRemoval))) {
    setLargestFirst(false);
  }
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const showSearch = props.multiple && !!searchLabel?.trim() && selection.files.length > 0;
  if (!showSearch && query) setQuery('');
  const activeFilter = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const term = query.trim();
  const validation = useFileValidation(selection, inputProps['aria-describedby'], filter, term, {
    largestFirst,
    texts,
    ignoreAccents,
    accept: props.accept,
    duplicateHint: props.multiple ? duplicateHint : undefined,
    duplicatesOnlyLabel: props.multiple ? duplicatesOnlyLabel?.trim() : undefined,
    validateAccept,
    fileCount: props.multiple && fileCount,
    unlimitedCountLabel,
    maxFiles: props.multiple ? maxFiles : undefined,
    fileCountError,
    minFileSize,
    maxFileSize,
    maxTotalSize,
    formatError,
    minSizeError,
    sizeError,
    totalSizeError,
    showTotalSize,
    showRemainingSize,
    locale,
    binary,
  });
  const { rows, visible, invalid, firstErrorId, hiddenError, describedBy, countStatus, total } =
    validation;
  const filters = [
    {
      type: 'invalid',
      label: invalidOnlyLabel,
      count: validation.errors.length,
      present: validation.hasErrors,
    },
    {
      type: 'duplicates',
      label: duplicatesOnlyLabel,
      count: validation.duplicateCount,
      present: validation.hasDuplicates,
    },
  ] as const;
  const available = filters.filter(({ label }) => props.multiple && rows.length && label?.trim());
  if (filter && !available.some(({ type, present }) => type === filter && present)) setFilter(null);
  const errorTarget = useRef<HTMLLIElement>(null);
  const jumpId = props.multiple && firstErrorLabel?.trim() ? firstErrorId : undefined;
  const showCopyInvalid = props.multiple && copyInvalidLabel?.trim() && firstErrorId;
  const showRemoveInvalid =
    props.multiple && removeInvalidLabel && firstErrorId && filter !== 'duplicates';
  const actionLabel = props.multiple ? clearAllLabel : clearLabel?.trim();
  const showClear = actionLabel && rows.length > 0 && !filter && !validation.matcher;
  useImperativeHandle(ref, () => input.current!, []);

  function removeFile(position: number) {
    // Removing one of a pair can also hide its remaining partner.
    let next = Math.min(position, visible.length - 2);
    if (filter === 'duplicates') {
      const remaining = visible.filter((_, i) => i !== position).map((row) => row.file);
      const matches = getDuplicateFileIndices(remaining);
      let before = 0;
      for (const match of matches) if (match < position) before++;
      next = Math.min(before, matches.size - 1);
    }
    const target = list.current?.children[next]?.querySelector('button');
    selection.applyRemoval([visible[position]], target ?? activeFilter.current ?? search.current);
  }

  function undoRemoval() {
    const restored = selection.undoRemoval?.();
    if (!restored) return;
    const { matcher } = validation;
    if (matcher && restored.some(({ file }) => !matcher.test(file.name))) setQuery('');
    if (filter === 'invalid' && restored.some((row) => !row.error)) setFilter(null);
    if (filter === 'duplicates' && restored.some((row) => !row.duplicate)) setFilter(null);
  }

  return (
    <div className="s2g-file-input">
      <input
        {...inputProps}
        ref={input}
        type="file"
        aria-invalid={invalid ? true : props['aria-invalid']}
        aria-describedby={describedBy}
        onPaste={(event) => {
          props.onPaste?.(event);
          if (pasteFiles) pasteFileSelection(event.currentTarget, event);
        }}
        onInput={(event) => {
          append(event.currentTarget);
          onInput?.(event);
        }}
        onChange={(event) => {
          const field = event.currentTarget;
          append(field);
          onChange?.(event);
          sync(field);
        }}
        {...(locked && {
          onClickCapture: preventSelection,
          onDragOverCapture(event: DragEvent<HTMLInputElement>) {
            preventSelection(event);
            event.dataTransfer.dropEffect = 'none';
          },
          onDropCapture: preventSelection,
          onPasteCapture: preventSelection,
          onInputCapture: selection.restore,
          onChangeCapture: selection.restore,
          onInput: undefined,
          onChange: undefined,
        })}
      />
      {prompt}
      {countStatus}
      {showSearch && (
        <FormField label={searchLabel}>
          <SearchField
            ref={search}
            disabled={props.disabled}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault();
            }}
            clearLabel={clearSearchLabel}
            resultCount={visible.length}
            formatResults={formatResults}
          />
        </FormField>
      )}
      {hiddenError && (
        <span hidden id={hiddenError.id}>
          {hiddenError.file.name}: {hiddenError.error}
        </span>
      )}
      {(available.length > 0 ||
        showSort ||
        jumpId ||
        showCopyInvalid ||
        showRemoveInvalid ||
        showClear ||
        selection.undoRemoval) && (
        <div className="s2g-file-actions">
          {available.map(({ type, label, count }) => (
            <Button
              key={type}
              ref={filter === type ? activeFilter : undefined}
              disabled={props.disabled}
              aria-pressed={filter === type}
              aria-disabled={!count && filter !== type}
              variant={filter === type ? 'primary' : 'secondary'}
              onClick={() => {
                if (count || filter === type) setFilter(filter === type ? null : type);
              }}
            >
              {label} ({count.toLocaleString(locale)})
            </Button>
          ))}
          {showSort && (
            <Button
              disabled={props.disabled}
              aria-pressed={largestFirst}
              variant={largestFirst ? 'primary' : 'secondary'}
              onClick={() => setLargestFirst(!largestFirst)}
            >
              {largestFirstLabel}
            </Button>
          )}
          {jumpId && (
            <Button disabled={props.disabled} onClick={() => errorTarget.current?.focus()}>
              {firstErrorLabel}
            </Button>
          )}
          {showCopyInvalid && (
            <CopyButton
              disabled={props.disabled}
              text={visible
                .filter((row) => row.error)
                .map(({ file }) => file.name)
                .join('\n')}
              successMessage={copySuccessMessage}
              errorMessage={copyErrorMessage}
            >
              {copyInvalidLabel}
            </CopyButton>
          )}
          {showRemoveInvalid && (
            <Button
              disabled={disableChanges}
              onClick={() =>
                selection.applyRemoval(
                  validation.errors,
                  validation.matcher ? search.current : null,
                )
              }
            >
              {removeInvalidLabel}
            </Button>
          )}
          {showClear && (
            <Button
              disabled={disableChanges}
              onClick={() => {
                if (props.multiple) selection.applyRemoval(rows);
                else clearFileSelection(input.current!, { allowSingle: true });
              }}
            >
              {actionLabel}
            </Button>
          )}
          {selection.undoRemoval && (
            <Button disabled={disableChanges} onClick={undoRemoval}>
              {undoRemovalLabel}
            </Button>
          )}
        </div>
      )}
      <ul ref={list} role="list" aria-live={term ? 'off' : 'polite'}>
        {visible.map(({ file, index, id, error, hint }, position) => (
          <li
            key={position}
            ref={id === jumpId ? errorTarget : undefined}
            tabIndex={id === jumpId ? -1 : undefined}
            aria-label={id === jumpId ? file.name : undefined}
            aria-describedby={id === jumpId ? `${id}-messages` : undefined}
          >
            {previewImages && file.type.startsWith('image/') && <ImagePreview file={file} />}
            <span id={id}>
              <bdi>
                {term ? (
                  <Highlight query={term} ignoreAccents={ignoreAccents}>
                    {file.name}
                  </Highlight>
                ) : (
                  file.name
                )}
              </bdi>
              {showFileSize && (
                <>
                  {' '}
                  <FileSize bytes={file.size} locale={locale} binary={binary} />
                </>
              )}
              {(error || hint) && (
                <span id={`${id}-messages`}>
                  {error && <span className="s2g-file-error">{error}</span>}
                  {hint && <span className="s2g-file-duplicate">{hint}</span>}
                </span>
              )}
            </span>
            {props.multiple && (
              <IconButton
                disabled={disableChanges}
                label={texts.removeLabel(file.name, index)}
                aria-describedby={error || hint ? `${id}-messages` : undefined}
                onClick={() => removeFile(position)}
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
                  <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
                </svg>
              </IconButton>
            )}
          </li>
        ))}
      </ul>
      {(showTotalSize || maxTotalSize !== undefined) && (
        <div className="s2g-file-total" id={total.id} role="status">
          {total.size && (
            <div>
              <span>{texts.totalSizeLabel}</span>
              <bdi lang={locale}>{total.size}</bdi>
            </div>
          )}
          {total.remaining !== undefined && (
            <div>
              <span>{total.remaining < 0 ? texts.excessSizeLabel : texts.remainingSizeLabel}</span>
              <bdi lang={locale}>
                {formatFileSize(Math.abs(total.remaining), locale, { binary })}
              </bdi>
            </div>
          )}
          {total.error && <span className="s2g-file-error">{total.error}</span>}
        </div>
      )}
    </div>
  );
});
