import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Button } from './button.js';
import { TextField, type TextFieldProps } from './text-field.js';

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'characterCount'> & {
  showLabel?: string;
  hideLabel?: string;
};

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function usePasswordVisibility(disabled?: boolean) {
  const input = useRef<HTMLInputElement>(null);
  const selection = useRef<Parameters<HTMLInputElement['setSelectionRange']> | null>(null);
  const [visible, setVisible] = useState(false);
  if (visible && disabled) setVisible(false);

  function toggle() {
    const { selectionStart, selectionEnd, selectionDirection } = input.current!;
    selection.current = [selectionStart, selectionEnd, selectionDirection ?? 'none'];
    setVisible(!visible);
  }

  useFocusEffect(() => {
    if (!selection.current) return;
    const field = input.current!;
    field.focus();
    field.setSelectionRange(...selection.current);
    selection.current = null;
  }, [visible]);

  return { input, visible, toggle };
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField(
    { showLabel = 'Show password', hideLabel = 'Hide password', ...props },
    ref,
  ) {
    const { input, visible, toggle } = usePasswordVisibility(props.disabled);
    const label = visible ? hideLabel : showLabel;
    useImperativeHandle(ref, () => input.current!, []);

    return (
      <div className="s2g-password-field">
        <TextField
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...props}
          ref={input}
          type={visible ? 'text' : 'password'}
        />
        <Button
          aria-label={label}
          title={label}
          aria-controls={props.id}
          disabled={props.disabled}
          onMouseDown={(event) => {
            if (input.current === event.currentTarget.ownerDocument.activeElement) {
              event.preventDefault();
            }
          }}
          onClick={toggle}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M2 12Q12 -4 22 12Q12 28 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M3 3l18 18" />}
          </svg>
        </Button>
      </div>
    );
  },
);
