import { KeyboardShortcut, type KeyboardShortcutProps } from './keyboard-shortcut.js';

export type Shortcut = NonNullable<KeyboardShortcutProps['keys' | 'sequence']>;

function isCombination(shortcut: Shortcut): shortcut is readonly string[] {
  return typeof shortcut[0] === 'string';
}

export function ShortcutHint({
  shortcut,
  labels,
}: {
  shortcut: Shortcut;
  labels?: KeyboardShortcutProps['labels'];
}) {
  return (
    <KeyboardShortcut sequence={isCombination(shortcut) ? [shortcut] : shortcut} labels={labels} />
  );
}
