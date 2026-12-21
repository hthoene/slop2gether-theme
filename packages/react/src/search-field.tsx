import { forwardRef, useImperativeHandle, useRef } from 'react';
import { TextField, type TextFieldProps } from './text-field.js';

export type SearchFieldProps = Omit<TextFieldProps, 'type' | 'characterCount'> & {
  clearLabel?: string;
  loading?: boolean;
  loadingMessage?: string;
};

function clearSearch(input: HTMLInputElement) {
  if (!input.value || input.readOnly || input.matches(':disabled')) return;
  input.focus();
  input.setRangeText('', 0, input.value.length);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  {
    clearLabel = 'Clear search',
    loading,
    loadingMessage = 'Searching…',
    placeholder,
    onKeyDown,
    ...props
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);

  return (
    <div className="s2g-search-field">
      <TextField
        {...props}
        ref={input}
        type="search"
        aria-busy={loading ?? props['aria-busy']}
        placeholder={placeholder || ' '}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            event.key === 'Escape' &&
            !event.defaultPrevented &&
            !event.nativeEvent.isComposing &&
            event.currentTarget.value &&
            !event.currentTarget.readOnly
          ) {
            event.preventDefault();
            clearSearch(event.currentTarget);
          }
        }}
      />
      <button type="button" aria-label={clearLabel} onClick={() => clearSearch(input.current!)}>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
      {loading !== undefined && (
        <span role="status">
          <span>{loading && loadingMessage}</span>
        </span>
      )}
    </div>
  );
});
