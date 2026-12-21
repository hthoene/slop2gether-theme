import {
  forwardRef,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Button } from './button.js';
import {
  enabledIndex,
  ResultOptions,
  resultMessage,
  useSuggestions,
  type ComboboxOption,
  type ComboboxSource,
  type ResultLabels,
  type ResultsSnapshot,
} from './combobox-options.js';
import { classes, type ControlProps } from './control.js';
import { KeyboardShortcut } from './keyboard-shortcut.js';
import { TextField, type TextFieldProps } from './text-field.js';

export type { ComboboxOption } from './combobox-options.js';

export type ComboboxProps = Pick<
  ControlProps<'input'>,
  | 'id'
  | 'name'
  | 'disabled'
  | 'readOnly'
  | 'form'
  | 'placeholder'
  | 'className'
  | 'style'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-disabled'
  | 'aria-invalid'
  | 'onFocus'
  | 'onBlur'
> &
  ComboboxSource &
  ResultLabels & {
    value: string;
    onValueChange: (value: string) => void;
    clearLabel?: string;
    toggleLabel?: string;
  };

function trackPopup(input: HTMLInputElement, popup: HTMLDivElement) {
  popup.style.removeProperty('--_s2g-available');
  popup.showPopover();
  const viewport = window.visualViewport;
  const style = getComputedStyle(popup);
  const gap = 2 * parseFloat(style.paddingTop);
  const maxHeight = parseFloat(style.maxHeight);

  function place() {
    const rect = input.getBoundingClientRect();
    const top = viewport?.offsetTop ?? 0;
    const bottom = top + (viewport?.height ?? window.innerHeight);
    const above = rect.top - top;
    const below = bottom - rect.bottom;
    const flip = above > below && below < maxHeight + 2 * gap;
    popup.style.visibility = rect.bottom <= top || rect.top >= bottom ? 'hidden' : 'visible';
    popup.style.width = rect.width + 'px';
    popup.style.left = rect.left + 'px';
    popup.style.top = flip ? 'auto' : rect.bottom + gap + 'px';
    popup.style.bottom = flip ? window.innerHeight - rect.top + gap + 'px' : 'auto';
    popup.style.setProperty(
      '--_s2g-available',
      Math.max(0, (flip ? above : below) - 2 * gap) + 'px',
    );
  }
  place();
  const observer = new ResizeObserver(place);
  observer.observe(input);
  observer.observe(popup);
  window.addEventListener('scroll', place, true);
  viewport?.addEventListener('resize', place);
  viewport?.addEventListener('scroll', place);
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', place, true);
    viewport?.removeEventListener('resize', place);
    viewport?.removeEventListener('scroll', place);
    popup.hidePopover();
  };
}

function usePopup(open: boolean, active: number, query?: string) {
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState<ResultsSnapshot>();
  const listId = useId();
  const descriptionId = listId + '-description';
  const activeId = active >= 0 ? listId + '-' + active : undefined;

  useLayoutEffect(() => {
    const field = input.current!;
    if (open) return trackPopup(field, popup.current!);
    if (field.matches(':focus')) field.select();
  }, [open]);

  useLayoutEffect(() => {
    if (activeId && popup.current) {
      if (active === 0) popup.current.scrollTop = 0;
      popup.current.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }
  }, [active, activeId, query]);

  useLayoutEffect(() => {
    if (!leaving) return;
    const transitions = popup.current?.getAnimations() ?? [];
    if (open || !transitions.length) return setLeaving(undefined);
    void Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
      setLeaving((current) => (current === leaving ? undefined : current));
    });
  }, [leaving, open]);

  return { input, popup, listId, descriptionId, activeId, leaving, setLeaving };
}

function useCombobox(props: ComboboxProps) {
  const { options, value, disabled, onValueChange, loadOptions } = props;
  const [chosen, setChosen] = useState<ComboboxOption>();
  const [search, setSearch] = useState<{ query?: string; active: number }>();
  const open = !!search;
  const query = search?.query;
  const suggestions = useSuggestions(props, disabled ? undefined : query);
  const { matches } = suggestions;
  const selected = options.find((option) => option.value === value);
  const loaded = chosen?.value === value ? chosen : undefined;
  const active = open && matches[search.active] ? enabledIndex(matches, search.active, 1) : -1;
  const { leaving, setLeaving, ...refs } = usePopup(open, active, query);

  const results = open
    ? { ...suggestions, active, query: query?.trim(), ignoreAccents: props.ignoreAccents }
    : leaving;

  function close() {
    if (open) setLeaving(results);
    setSearch(undefined);
  }

  useLayoutEffect(() => {
    if (disabled) close();
  }, [disabled]);

  function choose(option: ComboboxOption) {
    if (disabled || option.disabled) return;
    close();
    if (loadOptions) setChosen(option);
    if (value !== option.value) onValueChange(option.value);
  }

  function show() {
    refs.input.current!.focus();
    refs.input.current!.select();
    setSearch({ active: selected && !selected.disabled ? matches.indexOf(selected) : -1 });
  }

  return {
    ...refs,
    results,
    open,
    active,
    matches,
    text: query ?? selected?.label ?? loaded?.label ?? '',
    description: selected?.description ?? loaded?.description,
    close,
    choose,
    show,
    filter: (text: string) => setSearch({ query: text, active: 0 }),
    move: (next: number) => setSearch({ query, active: next }),
  };
}

type Controls = ReturnType<typeof useCombobox>;

function navigate(event: KeyboardEvent<HTMLInputElement>, controls: Controls) {
  if (event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const { open, active, matches, choose, close, show, move } = controls;
  switch (event.key) {
    case 'Escape':
      if (!open) return;
      event.stopPropagation();
      close();
      break;
    case 'Enter':
      if (!open) return;
      if (controls.results?.retry) controls.results.retry();
      else if (matches[active]) choose(matches[active]);
      break;
    case 'ArrowDown':
    case 'ArrowUp': {
      if (!open) show();
      if (!matches.length) break;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      move(enabledIndex(matches, active + step, step));
      break;
    }
    default:
      return;
  }
  event.preventDefault();
}

function Results({ controls, labels }: { controls: Controls; labels: ResultLabels }) {
  const { popup, listId, choose, results } = controls;
  const { listLabel = 'Options' } = labels;
  const state = results?.state;
  return (
    <div ref={popup} popover="manual" tabIndex={-1} onMouseDown={(event) => event.preventDefault()}>
      <div role="status" data-state={state}>
        {resultMessage(results, labels)}
        {results?.retry && (
          <Button tabIndex={-1} aria-keyshortcuts="Enter" onClick={results.retry}>
            {labels.retryLabel ?? 'Retry'}
            <KeyboardShortcut keys={['Enter']} />
          </Button>
        )}
      </div>
      <div role="listbox" id={listId} aria-label={listLabel} aria-busy={state === 'loading'}>
        {results && (
          <ResultOptions
            results={results}
            listId={listId}
            choose={choose}
            unavailableLabel={labels.unavailableLabel}
          />
        )}
      </div>
    </div>
  );
}

function SearchInput({ controls, field }: { controls: Controls; field: TextFieldProps }) {
  const { input, listId, open, activeId, text, close, show } = controls;
  const descriptions = [
    !open && controls.description && controls.descriptionId,
    field['aria-describedby'],
  ].filter(Boolean);
  return (
    <TextField
      {...field}
      ref={input}
      role="combobox"
      autoComplete="off"
      aria-autocomplete="list"
      aria-expanded={open}
      aria-controls={listId}
      aria-describedby={descriptions.join(' ') || undefined}
      aria-activedescendant={activeId}
      value={text}
      onFocus={(event) => {
        event.currentTarget.select();
        field.onFocus?.(event);
      }}
      onClick={() => {
        if (!field.readOnly && !open) show();
      }}
      onChange={field.readOnly ? undefined : (event) => controls.filter(event.currentTarget.value)}
      onKeyDown={field.readOnly ? undefined : (event) => navigate(event, controls)}
      onBlur={(event) => {
        close();
        field.onBlur?.(event);
      }}
    />
  );
}

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(props, ref) {
  const {
    className,
    style,
    name,
    clearLabel,
    toggleLabel = 'Toggle options',
    listLabel,
    unavailableLabel,
    emptyMessage,
    formatResults,
    searchMode,
    ignoreAccents,
    minQueryLength,
    debounceMs,
    minQueryMessage = `Type at least ${minQueryLength} characters to search.`,
    loadingMessage,
    errorMessage,
    retryLabel,
    loadOptions,
    options,
    value,
    onValueChange,
    ...field
  } = props;
  const { disabled, form, 'aria-disabled': ariaDisabled } = field;
  const readOnly = field.readOnly || ariaDisabled === true || ariaDisabled === 'true';
  const locked = disabled || readOnly;
  const source = { options, loadOptions, searchMode, ignoreAccents, minQueryLength, debounceMs };
  const controls = useCombobox({ ...source, value, onValueChange, disabled: locked });
  const labels = {
    listLabel,
    unavailableLabel,
    emptyMessage,
    formatResults,
    minQueryMessage,
    loadingMessage,
    errorMessage,
    retryLabel,
  };
  const { input, listId, open, close, show } = controls;
  useImperativeHandle(ref, () => input.current!, []);

  return (
    <div className={classes('s2g-combobox', className)} style={style}>
      <SearchInput controls={controls} field={{ ...field, readOnly }} />
      {clearLabel?.trim() && value && !locked && (
        <button
          type="button"
          data-clear=""
          aria-label={clearLabel}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            close();
            input.current!.focus();
            onValueChange('');
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
            <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
      )}
      <button
        type="button"
        aria-label={toggleLabel}
        aria-expanded={open}
        aria-controls={listId}
        disabled={locked}
        tabIndex={-1}
        onMouseDown={(event) => event.preventDefault()}
        onClick={open ? close : show}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path
            d="m3 5.5 5 5 5-5"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {controls.description && (
        <small id={controls.descriptionId} dir="auto">
          {controls.description}
        </small>
      )}
      <Results controls={controls} labels={labels} />
      {name && <input type="hidden" name={name} value={value} form={form} disabled={disabled} />}
    </div>
  );
});
