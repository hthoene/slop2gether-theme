'use client';

import { forwardRef, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { KeyboardShortcut } from './keyboard-shortcut.js';
import type { KeyCombination, ShortcutLabels } from './shortcut-hint.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

export const shortcutEditorTexts = {
  hint: 'Enter to assign. Escape to cancel.',
  prompt: 'Press shortcut keys',
  assign: 'Assign',
  cancel: 'Cancel',
  change: 'Change',
  reset: 'Reset',
  default: 'Default',
  conflict: (command: string) => `Already used by “${command}”.`,
};

export type ShortcutCommand = {
  id: string;
  label: string;
  keys: KeyCombination;
  defaultKeys: KeyCombination;
};

type Labels = ShortcutLabels & typeof shortcutEditorTexts;

export type ShortcutEditorProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  commands: readonly ShortcutCommand[];
  onChange: (id: string, keys: KeyCombination) => void;
  labels?: ShortcutLabels & Partial<typeof shortcutEditorTexts>;
};

const aliases = new Map([
  ['control', 'ctrl'],
  ['⌃', 'ctrl'],
  ['⌥', 'alt'],
  ['option', 'alt'],
  ['⇧', 'shift'],
  ['command', 'meta'],
  ['cmd', 'meta'],
  ['⌘', 'meta'],
  [' ', 'space'],
]);

function signature(keys: KeyCombination) {
  return JSON.stringify(
    keys
      .map((key) => {
        const name = key.toLowerCase();
        return aliases.get(name) ?? name;
      })
      .sort(),
  );
}

function readKeys(event: KeyboardEvent<HTMLInputElement>) {
  const keys: string[] = [];
  if (event.ctrlKey) keys.push('Ctrl');
  if (event.altKey) keys.push('Alt');
  if (event.shiftKey) keys.push('Shift');
  if (event.metaKey) keys.push('Meta');
  const key = event.key === ' ' ? 'Space' : event.key;
  keys.push(/^[a-z]$/.test(key) ? key.toUpperCase() : key);
  return keys;
}

const ignored = new Set([
  'Control',
  'Alt',
  'Shift',
  'Meta',
  'AltGraph',
  'CapsLock',
  'NumLock',
  'ScrollLock',
  'Dead',
  'Process',
  'Unidentified',
  'Compose',
  'Fn',
]);

type RowProps = Pick<ShortcutEditorProps, 'onChange'> & {
  labels: Labels;
  owners: Map<string, ShortcutCommand>;
  command: ShortcutCommand;
};

function focusField(input: HTMLInputElement | null) {
  input?.focus();
}

type RecorderProps = {
  id: string;
  draft: KeyCombination;
  labels: Labels;
  conflict?: string;
  blocked: boolean;
  onRecord: (keys: KeyCombination) => void;
  finish: () => void;
  apply: () => void;
};

function ShortcutRecorder({
  id,
  draft,
  labels,
  conflict,
  blocked,
  onRecord,
  finish,
  apply,
}: RecorderProps) {
  const hint = labels.hint;
  function capture(event: KeyboardEvent<HTMLInputElement>) {
    if (
      event.key === 'Tab' ||
      event.key === 'Escape' ||
      event.nativeEvent.isComposing ||
      !event.currentTarget.matches(':focus')
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat || ignored.has(event.key) || event.getModifierState('AltGraph')) return;

    if (
      event.key === 'Enter' &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey &&
      !event.metaKey
    ) {
      return apply();
    }
    onRecord(readKeys(event));
  }

  return (
    <div
      className="s2g-shortcut-record"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        finish();
      }}
    >
      <TextField
        ref={focusField}
        readOnly
        aria-labelledby={id}
        aria-describedby={id + '-hint'}
        aria-invalid={!!conflict}
        value={draft.join(' + ')}
        placeholder={labels.prompt}
        onKeyDown={capture}
      />
      <div className="s2g-shortcut-actions">
        <Button variant="primary" disabled={blocked} onClick={apply}>
          {labels.assign}
        </Button>
        <Button onClick={finish}>{labels.cancel}</Button>
      </div>
      <div id={id + '-hint'} role="status">
        {conflict ?? hint}
      </div>
    </div>
  );
}

function ShortcutRow({ command, owners, labels, onChange }: RowProps) {
  const id = useId();
  const change = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<KeyCombination | null>(null);
  const { label, keys, defaultKeys } = command;
  const modified = signature(keys) !== signature(defaultKeys);
  const candidate = draft ?? defaultKeys;
  const next = signature(candidate);
  const owner = owners.get(next);
  const conflict = owner && owner.id !== command.id ? labels.conflict(owner.label) : undefined;
  const blocked = !candidate.length || !!owner;

  const editing = draft !== null;
  const wasEditing = useRef(false);
  useEffect(() => {
    if (wasEditing.current && !editing) change.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  function finish() {
    setDraft(null);
  }

  function apply() {
    if (blocked) return;
    onChange(command.id, candidate);
    if (draft) finish();
    else change.current?.focus();
  }

  return (
    <div role="group" aria-labelledby={id}>
      <div className="s2g-shortcut-command">
        <strong id={id}>{label}</strong>
        <KeyboardShortcut id={id + '-keys'} keys={keys} labels={labels} />
      </div>
      {!draft && (
        <div className="s2g-shortcut-actions">
          <Button
            ref={change}
            id={id + '-change'}
            aria-labelledby={id + '-change ' + id}
            aria-describedby={id + '-keys'}
            onClick={() => setDraft([])}
          >
            {labels.change}
          </Button>
          <Button
            id={id + '-reset'}
            aria-labelledby={id + '-reset ' + id}
            disabled={blocked}
            aria-describedby={modified ? id + '-default' : undefined}
            onClick={apply}
          >
            {labels.reset}
          </Button>
        </div>
      )}
      {modified && (
        <div className="s2g-shortcut-default" id={id + '-default'}>
          {labels.default} <KeyboardShortcut keys={defaultKeys} labels={labels} />
          {!draft && conflict}
        </div>
      )}
      {draft && (
        <ShortcutRecorder
          id={id}
          labels={labels}
          draft={draft}
          conflict={conflict}
          blocked={blocked}
          onRecord={setDraft}
          finish={finish}
          apply={apply}
        />
      )}
    </div>
  );
}

export const ShortcutEditor = forwardRef<HTMLDivElement, ShortcutEditorProps>(
  function ShortcutEditor({ commands, onChange, labels: customLabels, className, ...props }, ref) {
    const texts = useTexts('ShortcutEditor', shortcutEditorTexts, customLabels);
    const { plus, then, keyCaps, keyNames } = customLabels ?? {};
    const labels = { plus, then, keyCaps, keyNames, ...texts };
    const owners = new Map(commands.map((item) => [signature(item.keys), item]));
    return (
      <div {...props} ref={ref} className={classes('s2g-shortcut-editor', className)}>
        {commands.map((command) => (
          <ShortcutRow
            key={command.id}
            command={command}
            owners={owners}
            labels={labels}
            onChange={onChange}
          />
        ))}
      </div>
    );
  },
);
