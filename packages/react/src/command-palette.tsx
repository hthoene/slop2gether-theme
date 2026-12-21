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
import { KeyboardShortcut } from './keyboard-shortcut.js';
import { SearchField } from './search-field.js';

export type CommandPaletteItem = {
  value: string;
  label: string;
  keywords?: string;
  group?: string;
  shortcut?: readonly string[];
};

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
  const byGroup = new Map<string, CommandPaletteItem[]>([['', []]]);
  for (const item of items) {
    const name = item.group?.trim() ?? '';
    const actions = byGroup.get(name) ?? [];
    byGroup.set(name, actions);
    if (
      !term ||
      [item.label, item.keywords ?? ''].some((text) => text.toLocaleLowerCase().includes(term))
    ) {
      actions.push(item);
    }
  }

  const matches: CommandPaletteItem[] = [];
  const groups = [];
  for (const [name, actions] of byGroup) {
    if (!actions.length) continue;
    groups.push({ name, actions, start: matches.length });
    matches.push(...actions);
  }
  return { groups, matches };
}

function useCommands(items: readonly CommandPaletteItem[], onAction: (value: string) => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [value, setValue] = useState<string>();
  const { groups, matches } = matchCommands(items, query);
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
  return { dialog, selected, groups, matches, active, query, filter, navigate, run };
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
  const { active, selected, groups, matches, run } = commands;

  function option(item: CommandPaletteItem, index: number) {
    return (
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
        {item.shortcut && <KeyboardShortcut keys={item.shortcut} />}
      </div>
    );
  }

  return (
    <div className="s2g-command-results" tabIndex={-1}>
      <div role="listbox" aria-labelledby={id} id={id + '-list'}>
        {groups.map(({ name, actions, start }) => {
          const options = actions.map((item, index) => option(item, start + index));
          if (!name) return options;
          const heading = id + '-group-' + start;
          return (
            <div key={name} role="group" aria-labelledby={heading}>
              <h3 id={heading}>{name}</h3>
              {options}
            </div>
          );
        })}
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
