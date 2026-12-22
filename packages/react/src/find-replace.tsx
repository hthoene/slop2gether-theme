import { forwardRef, useId, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { SearchField } from './search-field.js';
import { TextField } from './text-field.js';

export type FindReplaceProps = Omit<ControlProps<'div'>, 'children'> & {
  query: string;
  onQueryChange: (query: string) => void;
  replacement: string;
  onReplacementChange: (replacement: string) => void;
  matchCount: number;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onReplace: () => void;
  onReplaceAll: () => void;
  findLabel?: string;
  clearLabel?: string;
  replacementLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  replaceLabel?: string;
  replaceAllLabel?: string;
  formatCount?: (position: number, count: number) => string;
};

function matchPosition(position: number, count: number) {
  return count ? `${position} of ${count}` : 'No matches';
}

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={up ? 'M12 20V4m-7 7 7-7 7 7' : 'M12 4v16m-7-7 7 7 7-7'} />
    </svg>
  );
}

export const FindReplace = forwardRef<HTMLDivElement, FindReplaceProps>(function FindReplace(
  {
    query,
    onQueryChange,
    replacement,
    onReplacementChange,
    matchCount,
    activeIndex,
    onActiveIndexChange,
    onReplace,
    onReplaceAll,
    findLabel = 'Find',
    clearLabel,
    replacementLabel = 'Replace with',
    previousLabel = 'Previous match',
    nextLabel = 'Next match',
    replaceLabel = 'Replace',
    replaceAllLabel = 'Replace all',
    formatCount = matchPosition,
    className,
    'aria-label': label = 'Find and replace',
    ...props
  },
  ref,
) {
  const id = useId();
  const count = query ? matchCount : 0;
  const canReplace = count > 0 && activeIndex >= 0 && activeIndex < count;
  const canMove = count > 1;

  function move(delta: number) {
    if (canMove) onActiveIndexChange((activeIndex + delta + count) % count);
  }

  function handleEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.defaultPrevented) return;
    event.preventDefault();
    if (event.currentTarget.type === 'search') move(event.shiftKey ? -1 : 1);
    else if (canReplace && !event.repeat) onReplace();
  }

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-find-replace', className)}
      role="group"
      aria-label={label}
    >
      <div className="s2g-find-replace-fields">
        <label htmlFor={id}>{findLabel}</label>
        <SearchField
          id={id}
          aria-describedby={id + '-count'}
          value={query}
          onChange={(event) => onQueryChange(event.currentTarget.value)}
          onKeyDown={handleEnter}
          clearLabel={clearLabel}
          autoComplete="off"
        />
        <div>
          <span id={id + '-count'} role="status">
            {query && formatCount(canReplace ? activeIndex + 1 : 0, count)}
          </span>
          <IconButton
            label={previousLabel}
            title={previousLabel}
            disabled={!canMove}
            onClick={() => move(-1)}
          >
            <Arrow up />
          </IconButton>
          <IconButton
            label={nextLabel}
            title={nextLabel}
            disabled={!canMove}
            onClick={() => move(1)}
          >
            <Arrow />
          </IconButton>
        </div>
        <label htmlFor={id + '-replacement'}>{replacementLabel}</label>
        <TextField
          id={id + '-replacement'}
          value={replacement}
          onChange={(event) => onReplacementChange(event.currentTarget.value)}
          onKeyDown={handleEnter}
          autoComplete="off"
        />
        <div>
          <Button variant="primary" aria-disabled={!canReplace} onClick={onReplace}>
            {replaceLabel}
          </Button>
          <Button aria-disabled={!count} onClick={onReplaceAll}>
            {replaceAllLabel}
          </Button>
        </div>
      </div>
    </div>
  );
});
