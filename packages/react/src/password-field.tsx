'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Button } from './button.js';
import { TextField, type TextFieldProps } from './text-field.js';
import { useTexts } from './language.js';

export const passwordFieldTexts = {
  metLabel: 'Met',
  pendingLabel: 'Pending',
  showLabel: 'Show password',
  hideLabel: 'Hide password',
};

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'characterCount'> & {
  showLabel?: string;
  hideLabel?: string;
  hideOnBlur?: boolean;
  capsLockHint?: string;
  requirements?: readonly { label: string; test: (password: string) => boolean }[];
  metLabel?: string;
  pendingLabel?: string;
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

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

  useClientLayoutEffect(() => {
    if (!selection.current) return;
    const field = input.current!;
    field.focus();
    field.setSelectionRange(...selection.current);
    selection.current = null;
  }, [visible]);

  return { input, visible, toggle, hide: () => setVisible(false) };
}

function useCapsLockHint(
  input: { readonly current: HTMLInputElement | null },
  hint: string | undefined,
  editable: boolean,
) {
  const [active, setActive] = useState(false);
  const enabled = Boolean(hint && editable);
  if (!enabled && active) setActive(false);

  useClientLayoutEffect(() => {
    if (!enabled) return;
    const field = input.current!;
    const update = (event: KeyboardEvent) => setActive(event.getModifierState('CapsLock'));
    const clear = () => setActive(false);
    field.addEventListener('keydown', update);
    field.addEventListener('keyup', update);
    field.addEventListener('blur', clear);
    return () => {
      field.removeEventListener('keydown', update);
      field.removeEventListener('keyup', update);
      field.removeEventListener('blur', clear);
    };
  }, [input, enabled]);

  if (!hint) return null;
  return (
    <div
      className="s2g-notice s2g-password-caps-lock"
      role="status"
      data-variant="warning"
      data-hint={hint}
    >
      {active && hint}
    </div>
  );
}

function usePasswordRequirements(
  input: { readonly current: HTMLInputElement | null },
  { requirements, metLabel, pendingLabel, ...inputProps }: PasswordFieldProps,
) {
  const texts = useTexts('PasswordField', passwordFieldTexts, { metLabel, pendingLabel });
  const id = useId();
  const { value, defaultValue, form, 'aria-describedby': description } = inputProps;
  const controlled = value != null;
  const [results, setResults] = useState(() =>
    controlled ? undefined : requirements?.map(({ test }) => test(String(defaultValue ?? ''))),
  );

  useClientLayoutEffect(() => {
    if (controlled || !requirements?.length) return;
    const field = input.current!;
    const owner = field.form;
    const update = () => setResults(requirements.map(({ test }) => test(field.value)));
    const reset = () => setTimeout(update, 0);
    update();
    field.addEventListener('input', update);
    owner?.addEventListener('reset', reset);
    return () => {
      field.removeEventListener('input', update);
      owner?.removeEventListener('reset', reset);
    };
  }, [input, controlled, requirements, form, defaultValue]);

  if (!requirements?.length) return { inputProps, list: null };
  inputProps['aria-describedby'] = description ? `${description} ${id}` : id;
  const list = (
    <ul className="s2g-password-requirements" id={id} role="list">
      {requirements.map(({ label, test }, index) => {
        const met = controlled ? test(String(value)) : (results?.[index] ?? false);
        return (
          <li key={label} data-met={met} aria-live="polite" aria-atomic="true">
            <span aria-hidden="true" />
            <span>
              <bdi>{label}</bdi>
              <span className="s2g-password-status">
                {' '}
                {met ? texts.metLabel : texts.pendingLabel}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
  return { inputProps, list };
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ showLabel, hideLabel, hideOnBlur, capsLockHint, ...props }, ref) {
    const texts = useTexts('PasswordField', passwordFieldTexts, { showLabel, hideLabel });
    const ariaDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
    const locked = props.disabled || ariaDisabled;
    const { input, visible, toggle, hide } = usePasswordVisibility(locked);
    const hint = useCapsLockHint(input, capsLockHint, !locked && !props.readOnly);
    const { inputProps, list } = usePasswordRequirements(input, props);
    const label = visible ? texts.hideLabel : texts.showLabel;
    useImperativeHandle(ref, () => input.current!, []);

    return (
      <div
        className="s2g-password-field"
        onBlurCapture={(event) => {
          if (hideOnBlur && !event.currentTarget.contains(event.relatedTarget)) hide();
        }}
      >
        <TextField
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...inputProps}
          ref={input}
          type={visible ? 'text' : 'password'}
        />
        <Button
          aria-label={label}
          title={label}
          aria-controls={props.id}
          disabled={locked}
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
        {hint}
        {list}
      </div>
    );
  },
);
