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
import { Highlight } from './highlight.js';
import { KeyboardShortcut, type KeyboardShortcutProps } from './keyboard-shortcut.js';
import { SearchField } from './search-field.js';
import { createShortcutSearch, shortcutSteps, type Shortcut } from './shortcut-hint.js';

export type CommandPaletteItem = {
  value: string;
  label: string;
  description?: string;
  keywords?: string;
  group?: string;
  shortcut?: Shortcut;
  disabled?: boolean;
  disabledReason?: string;
};

export type CommandPaletteProps = Omit<
  ControlProps<'dialog'>,
  'open' | 'children' | 'aria-label' | 'aria-labelledby'
> & {
  label: string;
  items: readonly CommandPaletteItem[];
  onAction: (value: string) => void;
  shortcutLabels?: KeyboardShortcutProps['labels'];
  recentValues?: readonly string[];
  recentLabel?: string;
  onClearRecent?: () => void;
  clearRecentLabel?: string;
  searchLabel?: string;
  clearLabel?: string;
  closeLabel?: string;
  emptyMessage?: string;
  formatResults?: (total: number, available: number) => string;
  unavailableLabel?: string;
  unavailableMessage?: string;
  hint?: string;
};

type CommandSource = Pick<CommandPaletteProps, 'items' | 'recentValues' | 'shortcutLabels'>;

function visibleReason(item: CommandPaletteItem) {
  return item.disabled ? (item.disabledReason?.trim() ?? '') : '';
}

function matchCommands({ items, recentValues, shortcutLabels }: CommandSource, query: string) {
  const { terms, matches: matchesCommand } = createShortcutSearch(query, shortcutLabels);
  const byGroup = new Map<string | null, CommandPaletteItem[]>();
  const recent = new Set(terms.length ? [] : recentValues);
  if (recent.size) {
    const byValue = new Map(items.map((item) => [item.value, item]));
    const actions = [];
    for (const value of recent) {
      const item = byValue.get(value);
      if (item) actions.push(item);
    }
    byGroup.set(null, actions);
  }

  byGroup.set('', []);
  for (const item of items) {
    const name = item.group?.trim() ?? '';
    const actions = byGroup.get(name) ?? [];
    byGroup.set(name, actions);
    if (recent.has(item.value)) continue;
    const { shortcut, label, description = '', keywords = '' } = item;
    if (matchesCommand(shortcut, name, label, description, keywords, visibleReason(item))) {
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
  return { groups, matches, terms };
}

function useCommands(source: CommandSource, onAction: CommandPaletteProps['onAction']) {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const selected = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [value, setValue] = useState<string>();
  const { groups, matches, terms } = matchCommands(source, query);
  const enabled = matches.filter((item) => !item.disabled);
  const current = enabled.find((item) => item.value === value) ?? enabled[0];
  const active = matches.indexOf(current);

  useLayoutEffect(() => {
    if (dialog.current?.open) selected.current?.scrollIntoView({ block: 'nearest' });
  }, [active, current?.value, query]);

  function run(item: CommandPaletteItem) {
    if (item.disabled || !dialog.current?.open) return;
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
      const next = (enabled.indexOf(current) + step + enabled.length) % enabled.length;
      setValue(enabled[next].value);
    }
  }

  function filter(text: string) {
    setQuery(text);
    setValue(undefined);
  }
  return {
    dialog,
    search,
    selected,
    groups,
    matches,
    terms,
    active,
    available: enabled.length,
    query,
    filter,
    navigate,
    run,
  };
}

type CommandControls = { id: string; commands: ReturnType<typeof useCommands> };

function CommandSearch({
  id,
  commands,
  searchLabel,
  clearLabel,
}: CommandControls & Pick<CommandPaletteProps, 'searchLabel' | 'clearLabel'>) {
  const { selected, active, query, filter, navigate } = commands;
  return (
    <SearchField
      ref={commands.search}
      aria-label={searchLabel}
      placeholder={searchLabel}
      clearLabel={clearLabel}
      autoComplete="off"
      aria-autocomplete="list"
      aria-controls={id + '-list'}
      aria-activedescendant={active >= 0 ? id + '-' + active : undefined}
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
  recentLabel,
  emptyMessage,
  unavailableLabel,
  shortcutLabels,
}: CommandControls & {
  recentLabel: string;
  emptyMessage: string;
  unavailableLabel: string;
  shortcutLabels?: KeyboardShortcutProps['labels'];
}) {
  const { active, selected, groups, matches, terms, run } = commands;

  function highlight(text: string) {
    return terms.length ? <Highlight query={terms}>{text}</Highlight> : text;
  }

  function option(item: CommandPaletteItem, index: number) {
    const optionId = id + '-' + index;
    const description = item.description?.trim();
    const reason = visibleReason(item);
    const steps = !item.disabled && item.shortcut ? shortcutSteps(item.shortcut) : [];
    const descriptionId = description ? optionId + '-description' : undefined;
    const reasonId = reason ? optionId + '-reason' : undefined;
    const shortcutId = steps.some((step) => step.length) ? optionId + '-shortcut' : undefined;
    const details = [descriptionId, reasonId, shortcutId].filter(Boolean).join(' ');
    return (
      <div
        key={item.value}
        ref={index === active ? selected : undefined}
        id={optionId}
        role="option"
        aria-selected={index === active}
        aria-disabled={item.disabled}
        aria-label={item.label}
        aria-describedby={details || undefined}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => run(item)}
      >
        <span>
          {highlight(item.label)}
          {description && <small id={descriptionId}>{highlight(description)}</small>}
        </span>
        {item.disabled ? (
          <small id={reasonId} aria-hidden={!reason}>
            {reason ? highlight(reason) : unavailableLabel}
          </small>
        ) : (
          shortcutId && (
            <KeyboardShortcut id={shortcutId} sequence={steps} labels={shortcutLabels} />
          )
        )}
      </div>
    );
  }

  return (
    <div className="s2g-command-results" tabIndex={-1}>
      <div role="listbox" aria-labelledby={id} id={id + '-list'}>
        {groups.map(({ name, actions, start }) => {
          const options = actions.map((item, index) => option(item, start + index));
          if (name === '') return options;
          const heading = id + '-group-' + start;
          return (
            <div
              key={name === null ? 'recent' : 'group-' + name}
              role="group"
              aria-labelledby={heading}
            >
              <h3 id={heading}>{highlight(name ?? recentLabel)}</h3>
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
      shortcutLabels,
      recentValues,
      recentLabel = 'Recently used',
      onClearRecent,
      clearRecentLabel = 'Clear history',
      searchLabel = 'Search actions',
      clearLabel,
      closeLabel = 'Close',
      emptyMessage = 'No actions found. Try a different search.',
      formatResults,
      unavailableLabel = 'Unavailable',
      unavailableMessage = 'All matches are unavailable.',
      hint = '↑ ↓ to navigate · Enter to run',
      className,
      ...props
    },
    ref,
  ) {
    const id = useId();
    const commands = useCommands({ items, recentValues, shortcutLabels }, onAction);
    const { dialog, matches, available } = commands;
    const unavailable = matches.length > 0 && available === 0;
    const summary = matches.length ? formatResults?.(matches.length, available) : undefined;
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
        <CommandResults
          id={id}
          commands={commands}
          recentLabel={recentLabel}
          emptyMessage={emptyMessage}
          unavailableLabel={unavailableLabel}
          shortcutLabels={shortcutLabels}
        />
        <div className="s2g-command-footer">
          <span>
            <span aria-live="polite" aria-atomic="true">
              {formatResults && <span className="s2g-command-count">{summary}</span>}
              {unavailable && <span id={id + '-hint'}>{unavailableMessage}</span>}
            </span>
            {!unavailable && <span id={id + '-hint'}>{hint}</span>}
          </span>
          {onClearRecent && commands.groups[0]?.name === null && (
            <Button
              onClick={() => {
                onClearRecent();
                commands.search.current?.focus();
              }}
            >
              {clearRecentLabel}
            </Button>
          )}
          <Button onClick={() => dialog.current?.requestClose()}>{closeLabel}</Button>
        </div>
      </Dialog>
    );
  },
);
