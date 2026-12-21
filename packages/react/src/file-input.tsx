import {
  type DragEvent,
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  clearFileSelection,
  formatFileSize,
  getFileCountError,
} from '@slop2gether/theme/components/file-input.mjs';
import { Button } from './button.js';
import type { ControlProps } from './control.js';
import { IconButton } from './icon-button.js';

type FileValidation = {
  validateAccept?: boolean;
  maxFiles?: number;
  fileCountError?: string;
  maxFileSize?: number;
  maxTotalSize?: number;
  totalSizeError?: string;
  formatError?: string;
  sizeError?: string;
};

export type FileInputProps = FileValidation &
  Omit<ControlProps<'input'>, 'children' | 'type' | 'value' | 'defaultValue' | 'readOnly'> & {
    dropLabel?: string;
    previewImages?: boolean;
    showFileSize?: boolean;
    showTotalSize?: boolean;
    totalSizeLabel?: string;
    locale?: string;
    clearAllLabel?: string;
    removeLabel?: (name: string, index: number) => string;
  };

function matchesFormat(file: File, format: string) {
  if (format.startsWith('.')) return file.name.toLowerCase().endsWith(format);
  if (!file.type) return false;
  const type = file.type.toLowerCase();
  return format.endsWith('/*') ? type.startsWith(format.slice(0, -1)) : type === format;
}

function fileError(file: File, formats: string[], rules: FileInputProps) {
  const { maxFileSize, sizeError, locale } = rules;
  const errors = [];
  if (formats.length && !formats.some((format) => matchesFormat(file, format))) {
    errors.push(rules.formatError || `Unsupported format. Choose ${formats.join(', ')}.`);
  }
  if (maxFileSize !== undefined && file.size > maxFileSize) {
    errors.push(sizeError || `File exceeds the limit of ${formatFileSize(maxFileSize, locale)}.`);
  }
  return errors.join(' ');
}

function selectionTotal(files: File[], rules: FileInputProps, id: string) {
  const { maxTotalSize, showTotalSize, totalSizeError, locale } = rules;
  const bytes = files.reduce((sum, file) => sum + file.size, 0);
  const size = showTotalSize && files.length ? formatFileSize(bytes, locale) : undefined;
  const error =
    maxTotalSize !== undefined && bytes > maxTotalSize
      ? totalSizeError || `Total size exceeds the limit of ${formatFileSize(maxTotalSize, locale)}.`
      : '';
  return { id, size, error };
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

function removeFile(field: HTMLInputElement, index: number, button: HTMLButtonElement) {
  const files = field.files;
  if (!files?.[index] || field.matches(':disabled')) return;

  const remaining = new DataTransfer();
  Array.from(files).forEach((file, position) => {
    if (position !== index) remaining.items.add(file);
  });
  field.files = remaining.files;

  // Rows are keyed by position, so the next file inherits this button.
  const previous = button.parentElement?.previousElementSibling?.querySelector('button');
  const target = index < remaining.files.length ? button : (previous ?? field);
  target.focus();
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

function useDropZone({ dropLabel, ...props }: FileInputProps) {
  const dropId = useId();
  const [dragging, setDragging] = useState(false);
  if (!dropLabel) return { inputProps: props };

  const inputProps = {
    ...props,
    'aria-describedby': [dropId, props['aria-describedby']].filter(Boolean).join(' '),
    'data-dragging': dragging ? '' : undefined,
    onDragEnter(event: DragEvent<HTMLInputElement>) {
      if (event.dataTransfer.types.includes('Files')) setDragging(true);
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

function useFileSelection(
  formId: string | undefined,
  describedBy: string | undefined,
  rules: FileInputProps,
) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    const field = input.current!;
    const form = field.form;
    if (!form) return;
    function reset() {
      // The browser clears the FileList after dispatching the cancelable reset event.
      setTimeout(() => setFiles(Array.from(field.files ?? [])), 0);
    }
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [formId]);

  const baseId = useId();
  const formats = rules.validateAccept
    ? (rules.accept ?? '')
        .toLowerCase()
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
    : [];
  const rows = files.map((file, index) => ({
    file,
    id: `${baseId}-file-${index}`,
    error: fileError(file, formats, rules),
  }));
  const invalid = rows.filter((row) => row.error);
  const first = invalid[0];
  const total = selectionTotal(files, rules, `${baseId}-total`);
  const countError = getFileCountError(files.length, rules.maxFiles, rules.fileCountError);
  const countId = `${baseId}-count`;
  const message = first ? `${first.file.name}: ${first.error}` : countError || total.error;
  useEffect(() => {
    if (!message) return;
    const field = input.current!;
    field.setCustomValidity(message);
    return () => field.setCustomValidity('');
  }, [input, message]);

  const descriptions = [describedBy, ...invalid.map((row) => row.id)];
  if (countError) descriptions.push(countId);
  if (total.size || total.error) descriptions.push(total.id);
  return {
    input,
    setFiles,
    rows,
    countError,
    countId,
    invalid: !!message,
    total,
    describedBy: descriptions.filter(Boolean).join(' ') || undefined,
  };
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  {
    onChange,
    previewImages,
    showFileSize,
    showTotalSize,
    totalSizeLabel = 'Total size',
    locale,
    clearAllLabel,
    removeLabel = (name) => `Remove ${name}`,
    validateAccept,
    maxFiles,
    fileCountError,
    maxFileSize,
    maxTotalSize,
    totalSizeError,
    formatError,
    sizeError,
    ...props
  },
  ref,
) {
  const { inputProps, prompt } = useDropZone(props);
  const { input, setFiles, rows, invalid, describedBy, countError, countId, total } =
    useFileSelection(props.form, inputProps['aria-describedby'], {
      accept: props.accept,
      validateAccept,
      maxFiles: props.multiple ? maxFiles : undefined,
      fileCountError,
      maxFileSize,
      maxTotalSize,
      formatError,
      sizeError,
      totalSizeError,
      showTotalSize,
      locale,
    });
  useImperativeHandle(ref, () => input.current!, []);

  return (
    <div className="s2g-file-input">
      <input
        {...inputProps}
        ref={input}
        type="file"
        aria-invalid={invalid ? true : props['aria-invalid']}
        aria-describedby={describedBy}
        onChange={(event) => {
          const field = event.currentTarget;
          onChange?.(event);
          setFiles(Array.from(field.files ?? []));
        }}
      />
      {prompt}
      {props.multiple && maxFiles !== undefined && (
        <span className="s2g-file-error" id={countId} role="status">
          {countError}
        </span>
      )}
      {props.multiple && clearAllLabel && rows.length > 0 && (
        <Button disabled={props.disabled} onClick={() => clearFileSelection(input.current!)}>
          {clearAllLabel}
        </Button>
      )}
      <ul role="list" aria-live="polite">
        {rows.map(({ file, id, error }, index) => (
          <li key={index}>
            {previewImages && file.type.startsWith('image/') && <ImagePreview file={file} />}
            <span id={id}>
              <bdi>{file.name}</bdi>
              {showFileSize && (
                <>
                  {' '}
                  <bdi className="s2g-file-size" lang={locale}>
                    {formatFileSize(file.size, locale)}
                  </bdi>
                </>
              )}
              {error && (
                <span className="s2g-file-error" id={`${id}-error`}>
                  {error}
                </span>
              )}
            </span>
            {props.multiple && (
              <IconButton
                disabled={props.disabled}
                label={removeLabel(file.name, index)}
                aria-describedby={error ? `${id}-error` : undefined}
                onClick={(event) => removeFile(input.current!, index, event.currentTarget)}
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
              <span>{totalSizeLabel}</span>
              <bdi lang={locale}>{total.size}</bdi>
            </div>
          )}
          {total.error && <span className="s2g-file-error">{total.error}</span>}
        </div>
      )}
    </div>
  );
});
