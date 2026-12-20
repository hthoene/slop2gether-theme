import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { ControlProps } from './control.js';

export type FileInputProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'readOnly'
>;

function selectedNames(input: HTMLInputElement) {
  return Array.from(input.files ?? [], (file) => file.name);
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { onChange, ...props },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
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
        {...props}
        ref={input}
        type="file"
        onChange={(event) => {
          const field = event.currentTarget;
          onChange?.(event);
          setNames(selectedNames(field));
        }}
      />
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
