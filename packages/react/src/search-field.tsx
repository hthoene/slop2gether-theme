import { forwardRef, useId, useImperativeHandle, useRef } from 'react';
import { TextField, type TextFieldProps } from './text-field.js';

export type SearchFieldProps = Omit<TextFieldProps, 'type' | 'characterCount'> & {
  clearLabel?: string;
  loading?: boolean;
  loadingMessage?: string;
  resultCount?: number;
  formatResults?: (count: number) => string;
};

function resultMessage(count: number) {
  if (count === 0) return 'No results';
  return count === 1 ? '1 result' : `${count} results`;
}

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
    resultCount,
    formatResults = resultMessage,
    'aria-describedby': description,
    placeholder,
    onKeyDown,
    ...props
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const statusId = useId();
  const ariaDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const showResults = resultCount !== undefined;
  const descriptions = [description, showResults && statusId].filter(Boolean);
  useImperativeHandle(ref, () => input.current!, []);

  return (
    <div className="s2g-search-field">
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="7" cy="7" r="5" />
        <path d="m11 11 3.5 3.5" />
      </svg>
      <TextField
        {...props}
        ref={input}
        type="search"
        readOnly={props.readOnly || ariaDisabled}
        aria-busy={loading ?? props['aria-busy']}
        aria-describedby={descriptions.join(' ') || undefined}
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
      {(loading !== undefined || showResults) && (
        <span
          id={statusId}
          role="status"
          className={showResults ? 's2g-search-results' : undefined}
        >
          <bdi>{loading ? loadingMessage : showResults && formatResults(resultCount)}</bdi>
        </span>
      )}
    </div>
  );
});
