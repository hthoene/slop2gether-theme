import {
  forwardRef,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import {
  resultMessage,
  useSuggestions,
  type ComboboxOption,
  type ComboboxSource,
  type ResultLabels,
  type ResultsSnapshot,
} from './combobox-options.js';
import { classes, type ControlProps } from './control.js';
import { TextField, type TextFieldProps } from './text-field.js';

export type { ComboboxOption } from './combobox-options.js';

export type ComboboxProps = Pick<
  ControlProps<'input'>,
  | 'id'
  | 'name'
  | 'disabled'
  | 'form'
  | 'placeholder'
  | 'className'
  | 'style'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
  | 'onFocus'
  | 'onBlur'
> &
  ComboboxSource &
  ResultLabels & {
    value: string;
    onValueChange: (value: string) => void;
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
  const activeId = active >= 0 ? listId + '-' + active : undefined;

  useLayoutEffect(() => {
    const field = input.current!;
    if (open) return trackPopup(field, popup.current!);
    if (field.matches(':focus')) field.select();
  }, [open]);

  useLayoutEffect(() => {
    if (activeId) {
      popup.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeId, query]);

  useLayoutEffect(() => {
    if (!leaving) return;
    const transitions = popup.current?.getAnimations() ?? [];
    if (open || !transitions.length) return setLeaving(undefined);
    void Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
      setLeaving((current) => (current === leaving ? undefined : current));
    });
  }, [leaving, open]);

  return { input, popup, listId, activeId, leaving, setLeaving };
}

function useCombobox(props: ComboboxProps) {
  const { options, value, disabled, onValueChange, loadOptions } = props;
  const [chosen, setChosen] = useState<ComboboxOption>();
  const [search, setSearch] = useState<{ query?: string; active: number }>();
  const open = !!search;
  const query = search?.query;
  const selected = options.findIndex((option) => option.value === value);
  const { matches, state } = useSuggestions(props, query);
  const label = options[selected]?.label ?? (chosen?.value === value ? chosen.label : '');
  const active = open && matches[search.active] ? search.active : -1;
  const { leaving, setLeaving, ...refs } = usePopup(open, active, query);

  function close() {
    if (open) setLeaving({ matches, active, state });
    setSearch(undefined);
  }

  useLayoutEffect(() => {
    if (disabled) close();
  }, [disabled]);

  function choose(option: ComboboxOption) {
    close();
    if (loadOptions) setChosen(option);
    if (value !== option.value) onValueChange(option.value);
  }

  function show() {
    refs.input.current!.focus();
    refs.input.current!.select();
    setSearch({ active: selected });
  }

  return {
    ...refs,
    results: open ? { matches, active, state } : leaving,
    open,
    active,
    matches,
    text: query ?? label,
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
      if (matches[active]) choose(matches[active]);
      break;
    case 'ArrowDown':
    case 'ArrowUp': {
      if (!open) show();
      if (!matches.length) break;
      const last = matches.length - 1;
      if (event.key === 'ArrowDown') move(active >= last ? 0 : active + 1);
      else move(active <= 0 ? last : active - 1);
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
      <div role="listbox" id={listId} aria-label={listLabel} aria-busy={state === 'loading'}>
        {results?.matches.map((option, index) => (
          <div
            role="option"
            key={option.value}
            id={listId + '-' + index}
            aria-selected={index === results.active}
            onClick={() => choose(option)}
          >
            {option.label}
          </div>
        ))}
      </div>
      <div role="status" data-state={state}>
        {resultMessage(results, labels)}
      </div>
    </div>
  );
}

function SearchInput({ controls, field }: { controls: Controls; field: TextFieldProps }) {
  const { input, listId, open, activeId, text, close, show } = controls;
  return (
    <TextField
      {...field}
      ref={input}
      role="combobox"
      autoComplete="off"
      aria-autocomplete="list"
      aria-expanded={open}
      aria-controls={listId}
      aria-activedescendant={activeId}
      value={text}
      onFocus={(event) => {
        event.currentTarget.select();
        field.onFocus?.(event);
      }}
      onClick={() => {
        if (!open) show();
      }}
      onChange={(event) => controls.filter(event.currentTarget.value)}
      onKeyDown={(event) => navigate(event, controls)}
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
    toggleLabel = 'Toggle options',
    listLabel,
    emptyMessage,
    loadingMessage,
    errorMessage,
    loadOptions,
    options,
    value,
    onValueChange,
    ...field
  } = props;
  const { disabled, form } = field;
  const controls = useCombobox({ options, value, onValueChange, disabled, loadOptions });
  const labels = { listLabel, emptyMessage, loadingMessage, errorMessage };
  const { input, listId, open, close, show } = controls;
  useImperativeHandle(ref, () => input.current!, []);

  return (
    <div className={classes('s2g-combobox', className)} style={style}>
      <SearchInput controls={controls} field={field} />
      <button
        type="button"
        aria-label={toggleLabel}
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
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
      <Results controls={controls} labels={labels} />
      {name && <input type="hidden" name={name} value={value} form={form} disabled={disabled} />}
    </div>
  );
});
