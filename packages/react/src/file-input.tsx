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

export type FileInputProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'readOnly'
> & {
  dropLabel?: string;
};

function selectedNames(input: HTMLInputElement) {
  return Array.from(input.files ?? [], (file) => file.name);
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

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { onChange, ...props },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const { inputProps, prompt } = useDropZone(props);
  const [names, setNames] = useState<string[]>([]);
  useImperativeHandle(ref, () => input.current!, []);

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
  }, [props.form]);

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
      <ul>
        {names.map((name, index) => (
          <li key={index}>
            <bdi>{name}</bdi>
          </li>
        ))}
      </ul>
    </div>
  );
});
