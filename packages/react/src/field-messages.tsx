'use client';

import { useId, type AriaAttributes, type ReactNode } from 'react';

export type FieldErrors = string | readonly string[] | null;

export function normalizeFieldErrors(error?: FieldErrors) {
  return (typeof error === 'string' ? [error] : (error ?? [])).filter(Boolean);
}

export function useFieldMessages(props: AriaAttributes, hint?: ReactNode, error?: FieldErrors) {
  const baseId = useId();
  const errors = normalizeFieldErrors(error);
  const hintId = hint ? `${baseId}-hint` : undefined;
  const errorId = errors.length ? `${baseId}-error` : undefined;
  const descriptions = [props['aria-describedby'], hintId, errorId].filter(Boolean);

  return {
    baseId,
    attributes: {
      'aria-describedby': descriptions.join(' ') || undefined,
      'aria-invalid': errorId ? true : props['aria-invalid'],
    },
    hint: hintId && (
      <div className="s2g-form-field-hint" id={hintId}>
        <bdi>{hint}</bdi>
      </div>
    ),
    error: errorId && renderErrors(errorId, errors),
  };
}

function renderErrors(id: string, errors: readonly string[]) {
  if (errors.length === 1) {
    return (
      <div className="s2g-form-field-error" id={id}>
        <bdi>{errors[0]}</bdi>
      </div>
    );
  }
  return (
    <ul className="s2g-form-field-error" id={id}>
      {errors.map((message, index) => (
        <li key={index}>
          <bdi>{message}</bdi>
        </li>
      ))}
    </ul>
  );
}
