import {
  type DragEvent,
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { ControlProps } from './control.js';
import { IconButton } from './icon-button.js';

export type FileInputProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'readOnly'
> & {
  dropLabel?: string;
  removeLabel?: (name: string, index: number) => string;
};

function selectedNames(input: HTMLInputElement) {
  return Array.from(input.files ?? [], (file) => file.name);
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

function useFileSelection(formId?: string) {
  const input = useRef<HTMLInputElement>(null);
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    const field = input.current!;
    const form = field.form;
    if (!form) return;
    function reset() {
      // The browser clears the FileList after dispatching the cancelable reset event.
      setTimeout(() => setNames(selectedNames(field)), 0);
    }
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [formId]);

  return { input, names, setNames };
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { onChange, removeLabel = (name) => `Remove ${name}`, ...props },
  ref,
) {
  const { input, names, setNames } = useFileSelection(props.form);
  const { inputProps, prompt } = useDropZone(props);
  useImperativeHandle(ref, () => input.current!, []);

  return (
    <div className="s2g-file-input">
      <input
        {...inputProps}
        ref={input}
        type="file"
        onChange={(event) => {
          const field = event.currentTarget;
          onChange?.(event);
          setNames(selectedNames(field));
        }}
      />
      {prompt}
      <ul role="list">
        {names.map((name, index) => (
          <li key={index}>
            <bdi>{name}</bdi>
            {props.multiple && (
              <IconButton
                disabled={props.disabled}
                label={removeLabel(name, index)}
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
    </div>
  );
});
