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
import { classes, type ControlProps } from './control.js';
import { Dialog } from './dialog.js';
import { SearchField } from './search-field.js';

export type CommandPaletteItem = { value: string; label: string; keywords?: string };

export type CommandPaletteProps = Omit<
  ControlProps<'dialog'>,
  'open' | 'children' | 'aria-label' | 'aria-labelledby'
> & {
  label: string;
  items: readonly CommandPaletteItem[];
  onAction: (value: string) => void;
  searchLabel?: string;
  clearLabel?: string;
  closeLabel?: string;
  emptyMessage?: string;
  hint?: string;
};

function matchCommands(items: readonly CommandPaletteItem[], query: string) {
  const term = query.trim().toLocaleLowerCase();
  return term
    ? items.filter(({ label, keywords = '' }) =>
        [label, keywords].some((text) => text.toLocaleLowerCase().includes(term)),
      )
    : items;
}

function useCommands(items: readonly CommandPaletteItem[], onAction: (value: string) => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [value, setValue] = useState<string>();
  const matches = matchCommands(items, query);
  const active = Math.max(
    0,
    matches.findIndex((item) => item.value === value),
  );
  const current = matches[active];

  useLayoutEffect(() => {
    if (dialog.current?.open) selected.current?.scrollIntoView({ block: 'nearest' });
  }, [active, current?.value, query]);

  function run(item: CommandPaletteItem) {
    if (!dialog.current?.open) return;
    dialog.current.close();
    onAction(item.value);
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dialog.current?.requestClose();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (current && !event.repeat) run(current);
    } else if (current && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setValue(matches[(active + step + matches.length) % matches.length].value);
    }
  }

  function filter(text: string) {
    setQuery(text);
    setValue(undefined);
  }
  return { dialog, selected, matches, active, query, filter, navigate, run };
}

type CommandControls = { id: string; commands: ReturnType<typeof useCommands> };

function CommandSearch({
  id,
  commands,
  searchLabel,
  clearLabel,
}: CommandControls & Pick<CommandPaletteProps, 'searchLabel' | 'clearLabel'>) {
  const { selected, matches, active, query, filter, navigate } = commands;
  return (
    <SearchField
      aria-label={searchLabel}
      placeholder={searchLabel}
      clearLabel={clearLabel}
      autoComplete="off"
      aria-autocomplete="list"
      aria-controls={id + '-list'}
      aria-activedescendant={matches.length ? id + '-' + active : undefined}
      aria-describedby={id + '-hint'}
      value={query}
      onFocus={(event) => {
        event.currentTarget.select();
        selected.current?.scrollIntoView({ block: 'nearest' });
      }}
      onChange={(event) => filter(event.currentTarget.value)}
      onKeyDown={navigate}
    />
  );
}

function CommandResults({
  id,
  commands,
  emptyMessage,
}: CommandControls & { emptyMessage: string }) {
  const { active, selected, matches, run } = commands;
  return (
    <div className="s2g-command-results" tabIndex={-1}>
      <div role="listbox" aria-labelledby={id} id={id + '-list'}>
        {matches.map((item, index) => (
          <div
            key={item.value}
            ref={index === active ? selected : undefined}
            id={id + '-' + index}
            role="option"
            aria-selected={index === active}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run(item)}
          >
            {item.label}
          </div>
        ))}
      </div>
      <div role="status">{!matches.length && emptyMessage}</div>
    </div>
  );
}

export const CommandPalette = forwardRef<HTMLDialogElement, CommandPaletteProps>(
  function CommandPalette(
    {
      label,
      items,
      onAction,
      searchLabel = 'Search actions',
      clearLabel,
      closeLabel = 'Close',
      emptyMessage = 'No actions found. Try a different search.',
      hint = '↑ ↓ to navigate · Enter to run',
      className,
      ...props
    },
    ref,
  ) {
    const id = useId();
    const commands = useCommands(items, onAction);
    const { dialog } = commands;
    useImperativeHandle(ref, () => dialog.current!, []);

    return (
      <Dialog
        {...props}
        ref={dialog}
        aria-labelledby={id}
        className={classes('s2g-command-palette', className)}
      >
        <h2 className="s2g-dialog-title" id={id}>
          {label}
        </h2>
        <CommandSearch
          id={id}
          commands={commands}
          searchLabel={searchLabel}
          clearLabel={clearLabel}
        />
        <CommandResults id={id} commands={commands} emptyMessage={emptyMessage} />
        <div className="s2g-command-footer">
          <span id={id + '-hint'}>{hint}</span>
          <Button onClick={() => dialog.current?.requestClose()}>{closeLabel}</Button>
        </div>
      </Dialog>
    );
  },
);
