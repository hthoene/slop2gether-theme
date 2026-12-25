'use client';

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
import { classes, selectText, type ControlProps } from './control.js';
import { useArrival, useOpening } from './command-palette-remote.js';
import { Dialog } from './dialog.js';
import { Highlight } from './highlight.js';
import { IconButton } from './icon-button.js';
import {
  KeyboardShortcut,
  keyboardShortcutTexts,
  type KeyboardShortcutProps,
} from './keyboard-shortcut.js';
import { SearchField } from './search-field.js';
import { createShortcutSearch, shortcutSteps, type Shortcut } from './shortcut-hint.js';
import { useTexts } from './language.js';

export const commandPaletteTexts = {
  pinnedLabel: 'Pinned',
  formatPinLabel: (label: string, pinned: boolean) => `${pinned ? 'Unpin' : 'Pin'} ${label}`,
  pinToolbarLabel: 'Command pins',
  pinHint: 'Up and Down to move · Enter to toggle pin',
  recentLabel: 'Recently used',
  clearRecentLabel: 'Clear history',
  searchLabel: 'Search actions',
  closeLabel: 'Close',
  emptyMessage: 'No actions found. Try a different search.',
  unavailableLabel: 'Unavailable',
  unavailableMessage: 'All matches are unavailable.',
  hint: '↑ ↓ to navigate · Enter to run',
  loadingMessage: 'Searching…',
  errorMessage: 'Search failed.',
  retryLabel: 'Try again',
  formatResults: (total: number, available: number) => {
    const count = total === 1 ? '1 result' : `${total} results`;
    return available < total ? `${count}, ${available} available` : count;
  },
};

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
  'open' | 'children' | 'aria-label' | 'aria-labelledby' | 'results'
> & {
  label: string;
  items: readonly CommandPaletteItem[];
  onAction: (value: string) => void;
  /** Called with the text on every edit and each time the palette opens. */
  onQueryChange?: (query: string) => void;
  /** Entries found elsewhere for the current query, shown below `items` exactly as given. */
  results?: readonly CommandPaletteItem[];
  loading?: boolean;
  loadingMessage?: string;
  error?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  retryLabel?: string;
  ignoreAccents?: boolean;
  shortcutLabels?: KeyboardShortcutProps['labels'];
  pinnedValues?: readonly string[];
  pinnedLabel?: string;
  pinToolbarLabel?: string;
  pinHint?: string;
  onPinnedValuesChange?: (values: string[]) => void;
  formatPinLabel?: (label: string, pinned: boolean) => string;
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

type CommandSource = Pick<
  CommandPaletteProps,
  'items' | 'results' | 'ignoreAccents' | 'pinnedValues' | 'recentValues' | 'shortcutLabels'
> & { pinnedLabel: string; recentLabel: string };

function visibleReason(item: CommandPaletteItem) {
  return item.disabled ? (item.disabledReason?.trim() ?? '') : '';
}

function matchCommands(source: CommandSource, query: string) {
  const { items, results = [], pinnedValues, recentValues, shortcutLabels } = source;
  const { terms, matches: matchesCommand } = createShortcutSearch(query, shortcutLabels, {
    ignoreAccents: source.ignoreAccents,
  });
  const matches: CommandPaletteItem[] = [];
  const groups: { key: string; name: string; actions: CommandPaletteItem[]; start: number }[] = [];

  function addGroup(key: string, name: string, actions: CommandPaletteItem[]) {
    if (!actions.length) return;
    groups.push({ key, name, actions, start: matches.length });
    matches.push(...actions);
  }

  const remaining =
    !terms.length && (pinnedValues?.length || recentValues?.length)
      ? new Map([...results, ...items].map((item) => [item.value, item]))
      : undefined;
  if (remaining) {
    const take = (values: readonly string[] = []) => {
      const actions = [];
      for (const value of values) {
        const item = remaining.get(value);
        if (!item) continue;
        remaining.delete(value);
        actions.push(item);
      }
      return actions;
    };
    addGroup('pinned', source.pinnedLabel, take(pinnedValues));
    addGroup('recent', source.recentLabel, take(recentValues));
  }

  const byGroup = new Map<string, CommandPaletteItem[]>();
  byGroup.set('', []);
  for (const item of items) {
    const name = item.group?.trim() ?? '';
    const actions = byGroup.get(name) ?? [];
    byGroup.set(name, actions);
    if (remaining && !remaining.has(item.value)) continue;
    const { shortcut, label, description = '', keywords = '' } = item;
    if (matchesCommand(shortcut, name, label, description, keywords, visibleReason(item))) {
      actions.push(item);
    }
  }

  for (const [name, actions] of byGroup) addGroup('group-' + name, name, actions);

  const local = matches.length;
  const shown = new Set(matches.map((item) => item.value));
  for (const item of results) {
    if (shown.has(item.value)) continue;
    shown.add(item.value);
    const name = item.group?.trim() ?? '';
    const last = groups.at(-1);
    if (last?.name !== name) {
      addGroup(`results-${groups.length}-${name}`, name, [item]);
    } else {
      last.actions.push(item);
      matches.push(item);
    }
  }
  return { groups, matches, terms, local };
}

type RemoteSearch = Pick<CommandPaletteProps, 'onQueryChange' | 'loading' | 'error' | 'onRetry'> & {
  remote: boolean;
};

function useCommands(
  source: CommandSource,
  onAction: CommandPaletteProps['onAction'],
  locked: boolean,
  { remote, onQueryChange, loading, error, onRetry }: RemoteSearch,
) {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const selected = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [value, setValue] = useState<string>();
  const { groups, matches, terms, local } = matchCommands(source, query);
  const enabled = locked ? [] : matches.filter((item) => !item.disabled);
  // Results of an earlier query stay reachable, but only the arrow keys select them.
  const outdated = loading || error;
  const first = enabled.find((item) => !outdated || matches.indexOf(item) < local);
  const current = enabled.find((item) => item.value === value) ?? first;
  const active = current ? matches.indexOf(current) : -1;
  const justArrived = useArrival(current?.value, query, value);
  useOpening(dialog, () => onQueryChange?.(query));

  useLayoutEffect(() => {
    if (dialog.current?.open) selected.current?.scrollIntoView({ block: 'nearest' });
  }, [active, current?.value, query]);

  function run(item: CommandPaletteItem) {
    if (locked || item.disabled || !dialog.current?.open) return;
    dialog.current.close();
    onAction(item.value);
  }

  function retry() {
    search.current?.focus();
    onRetry?.();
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
      if (event.repeat) return;
      if (!current) {
        if (error) retry();
      } else if (!remote || !justArrived(event)) run(current);
    } else if (enabled.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const start = current ? enabled.indexOf(current) : Math.min(-step, 0);
      const next = (start + step + enabled.length) % enabled.length;
      setValue(enabled[next].value);
    }
  }

  function restoreSelection() {
    setValue(current?.value);
    search.current?.focus();
  }

  function filter(text: string) {
    setQuery(text);
    setValue(undefined);
    onQueryChange?.(text);
  }

  return {
    dialog,
    search,
    selected,
    locked,
    groups,
    matches,
    terms,
    ignoreAccents: source.ignoreAccents,
    active,
    available: enabled.length,
    query,
    filter,
    navigate,
    restoreSelection,
    run,
    loading,
    error,
    retry: onRetry && retry,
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
      loading={commands.loading}
      // The footer announces the search together with its result count.
      loadingMessage=""
      autoComplete="off"
      aria-autocomplete="list"
      aria-controls={id + '-list'}
      aria-activedescendant={active >= 0 ? id + '-' + active : undefined}
      aria-describedby={commands.matches.length ? id + '-hint' : undefined}
      value={query}
      onFocus={(event) => {
        selectText(event);
        selected.current?.scrollIntoView({ block: 'nearest' });
      }}
      onChange={(event) => filter(event.currentTarget.value)}
      onKeyDown={navigate}
    />
  );
}

type PinControls = Pick<
  CommandPaletteProps,
  'pinnedValues' | 'onPinnedValuesChange' | 'formatPinLabel' | 'pinToolbarLabel' | 'pinHint'
>;

function navigatePins(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.defaultPrevented || event.nativeEvent.isComposing) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  const button = event.currentTarget;
  const toolbar = button.parentElement!;
  const next =
    event.key === 'ArrowDown'
      ? (button.nextElementSibling ?? toolbar.firstElementChild)
      : (button.previousElementSibling ?? toolbar.lastElementChild);
  if (next instanceof HTMLButtonElement) next.focus();
}

function useCommandPins(
  { groups, matches, active, restoreSelection, locked }: CommandControls['commands'],
  { pinnedValues = [], onPinnedValuesChange, formatPinLabel }: PinControls,
) {
  const texts = useTexts('CommandPalette', commandPaletteTexts, { formatPinLabel });
  const [focusedPin, setFocusedPin] = useState<string>();
  // Share grid rows with the listbox while keeping buttons outside its accessibility tree.
  let rows = 0;
  if (!onPinnedValuesChange || !matches.length) return { rows, buttons: null };
  const entry = matches.find((item) => item.value === focusedPin) ?? matches[active] ?? matches[0];
  const pinned = new Set(pinnedValues);
  const buttons = groups.flatMap(({ name, actions }) => {
    if (name) rows++;
    return actions.map(({ value, label }) => {
      rows++;
      const isPinned = pinned.has(value);
      const action = texts.formatPinLabel(label, isPinned);
      return (
        <IconButton
          key={value}
          className="s2g-command-pin"
          style={{ gridRow: rows }}
          label={action}
          title={action}
          aria-disabled={locked}
          data-pinned={isPinned}
          tabIndex={value === entry.value ? 0 : -1}
          onFocus={() => setFocusedPin(value)}
          onBlur={() => setFocusedPin(undefined)}
          onKeyDown={navigatePins}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            restoreSelection();
            onPinnedValuesChange(
              isPinned ? pinnedValues.filter((id) => id !== value) : [...pinnedValues, value],
            );
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill={isPinned ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 3l6 6-2 2-1-1-5 5v4l-8-8h4l5-5-1-1zM9 15l-6 6" />
          </svg>
        </IconButton>
      );
    });
  });
  return { rows, buttons };
}

function CommandResults({
  id,
  commands,
  emptyMessage,
  errorMessage,
  retryLabel,
  unavailableLabel,
  shortcutLabels,
  ...pinControls
}: CommandControls &
  PinControls & {
    emptyMessage: string;
    errorMessage: string;
    retryLabel: string;
    unavailableLabel: string;
    shortcutLabels?: KeyboardShortcutProps['labels'];
  }) {
  const { active, selected, groups, matches, terms, run, loading, error, retry } = commands;

  const { rows, buttons } = useCommandPins(commands, pinControls);

  function highlight(text: string) {
    return terms.length ? (
      <Highlight query={terms} ignoreAccents={commands.ignoreAccents}>
        {text}
      </Highlight>
    ) : (
      text
    );
  }

  function option(item: CommandPaletteItem, index: number) {
    const optionId = id + '-' + index;
    const description = item.description?.trim();
    const reason = visibleReason(item);
    const disabled = commands.locked || item.disabled;
    const steps = !disabled && item.shortcut ? shortcutSteps(item.shortcut) : [];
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
        aria-disabled={disabled}
        aria-label={item.label}
        aria-describedby={details || undefined}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => run(item)}
      >
        <span>
          {highlight(item.label)}
          {description && <small id={descriptionId}>{highlight(description)}</small>}
        </span>
        {disabled ? (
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
      <div
        role="listbox"
        aria-labelledby={id}
        id={id + '-list'}
        style={rows ? { gridRow: `1 / span ${rows}` } : undefined}
      >
        {groups.map(({ key, name, actions, start }) => {
          const options = actions.map((item, index) => option(item, start + index));
          if (name === '') return options;
          const heading = id + '-group-' + start;
          return (
            <div
              key={key}
              role="group"
              aria-labelledby={heading}
              style={rows ? { gridRow: `span ${actions.length + 1}` } : undefined}
            >
              <h3 role="presentation" id={heading}>
                {highlight(name)}
              </h3>
              {options}
            </div>
          );
        })}
      </div>
      {buttons && (
        <div
          role="toolbar"
          aria-orientation="vertical"
          aria-label={pinControls.pinToolbarLabel}
          aria-description={commands.locked ? undefined : pinControls.pinHint}
          style={{ gridRow: `1 / span ${rows}` }}
        >
          {buttons}
        </div>
      )}
      <div role="status" data-state={error ? 'error' : undefined}>
        {error ? errorMessage : !matches.length && !loading && emptyMessage}
        {error && retry && (
          <Button aria-keyshortcuts={active < 0 ? 'Enter' : undefined} onClick={retry}>
            {retryLabel}
            {active < 0 && <KeyboardShortcut keys={['Enter']} />}
          </Button>
        )}
      </div>
    </div>
  );
}

export const CommandPalette = forwardRef<HTMLDialogElement, CommandPaletteProps>(
  function CommandPalette(
    {
      label,
      items,
      onAction,
      onQueryChange,
      results,
      loading,
      loadingMessage,
      error,
      errorMessage,
      onRetry,
      retryLabel,
      ignoreAccents,
      shortcutLabels,
      pinnedValues,
      pinnedLabel,
      pinToolbarLabel,
      pinHint,
      onPinnedValuesChange,
      formatPinLabel,
      recentValues,
      recentLabel,
      onClearRecent,
      clearRecentLabel,
      searchLabel,
      clearLabel,
      closeLabel,
      emptyMessage,
      formatResults,
      unavailableLabel,
      unavailableMessage,
      hint,
      className,
      'aria-disabled': ariaDisabled,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('CommandPalette', commandPaletteTexts, {
      pinnedLabel,
      pinToolbarLabel,
      pinHint,
      recentLabel,
      clearRecentLabel,
      searchLabel,
      closeLabel,
      emptyMessage,
      unavailableLabel,
      unavailableMessage,
      hint,
      loadingMessage,
      errorMessage,
      retryLabel,
      formatResults,
    });
    const remote = results !== undefined || loading !== undefined;
    const shortcutTexts = useTexts('KeyboardShortcut', keyboardShortcutTexts, shortcutLabels);
    const id = useId();
    const locked = ariaDisabled === true || ariaDisabled === 'true';
    const commands = useCommands(
      {
        items,
        results,
        ignoreAccents,
        pinnedValues,
        pinnedLabel: texts.pinnedLabel,
        recentValues,
        recentLabel: texts.recentLabel,
        shortcutLabels: shortcutTexts,
      },
      onAction,
      locked,
      { remote, onQueryChange, loading, error, onRetry },
    );
    const { dialog, matches, available } = commands;
    const counted = remote || !!formatResults;
    const settled = matches.length > 0 && !loading && !error;
    const summary = counted && settled && texts.formatResults(matches.length, available);
    const unavailable = matches.length > 0 && available === 0 && !loading;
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
          searchLabel={texts.searchLabel}
          clearLabel={clearLabel}
        />
        <CommandResults
          id={id}
          commands={commands}
          emptyMessage={texts.emptyMessage}
          errorMessage={texts.errorMessage}
          retryLabel={texts.retryLabel}
          unavailableLabel={texts.unavailableLabel}
          shortcutLabels={shortcutLabels}
          pinnedValues={pinnedValues}
          pinToolbarLabel={texts.pinToolbarLabel}
          pinHint={texts.pinHint}
          onPinnedValuesChange={onPinnedValuesChange}
          formatPinLabel={formatPinLabel}
        />
        <div className="s2g-command-footer">
          <span>
            <span aria-live="polite" aria-atomic="true">
              {counted && (
                <span className="s2g-command-count">
                  {loading ? texts.loadingMessage : summary}
                </span>
              )}
              {unavailable && <span id={id + '-hint'}>{texts.unavailableMessage}</span>}
            </span>
            {!unavailable && (remote || matches.length > 0) && (
              <span className="s2g-command-hints">
                <span id={id + '-hint'}>{texts.hint}</span>
                {onPinnedValuesChange && <span>{texts.pinHint}</span>}
              </span>
            )}
          </span>
          {onClearRecent && commands.groups.some((group) => group.key === 'recent') && (
            <Button
              aria-disabled={locked}
              onClick={() => {
                onClearRecent();
                commands.search.current?.focus();
              }}
            >
              {texts.clearRecentLabel}
            </Button>
          )}
          <Button onClick={() => dialog.current?.requestClose()}>{texts.closeLabel}</Button>
        </div>
      </Dialog>
    );
  },
);
