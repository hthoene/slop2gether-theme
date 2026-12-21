import { useId, type AriaAttributes } from 'react';

export function useFieldMessages(props: AriaAttributes, hint?: string, error?: string | null) {
  const baseId = useId();
  const hintId = hint ? `${baseId}-hint` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const descriptions = [props['aria-describedby'], hintId, errorId].filter(Boolean);

  return {
    baseId,
    attributes: {
      'aria-describedby': descriptions.join(' ') || undefined,
      'aria-invalid': error ? true : props['aria-invalid'],
    },
    hint: hint && (
      <div className="s2g-form-field-hint" id={hintId}>
        <bdi>{hint}</bdi>
      </div>
    ),
    error: error && (
      <div className="s2g-form-field-error" id={errorId}>
        <bdi>{error}</bdi>
      </div>
    ),
  };
}
