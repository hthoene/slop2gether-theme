import { KeyboardShortcut, type KeyboardShortcutProps } from './keyboard-shortcut.js';

export type Shortcut = NonNullable<KeyboardShortcutProps['keys' | 'sequence']>;

function isCombination(shortcut: Shortcut): shortcut is readonly string[] {
  return typeof shortcut[0] === 'string';
}

type ShortcutLabels = KeyboardShortcutProps['labels'];

function shortcutSteps(shortcut: Shortcut) {
  return isCombination(shortcut) ? [shortcut] : shortcut;
}

export function shortcutTerms(
  shortcut: Shortcut,
  labels: ShortcutLabels,
  includeSeparators: boolean,
) {
  const steps = shortcutSteps(shortcut).filter((step) => step.length);
  const terms = new Set<string>();
  const names = labels?.keyNames;
  function add(text: string) {
    for (const word of text.toLowerCase().split(/\s+/)) terms.add(word);
  }

  if (includeSeparators && steps.length > 1) add(labels?.then ?? 'then');
  for (const step of steps) {
    if (includeSeparators && step.length > 1) {
      add('+');
      add(labels?.plus ?? 'plus');
    }
    const spoken = step.map((key) =>
      names && Object.hasOwn(names, key) ? names[key].trim() || key : key,
    );
    for (const keys of [step, spoken]) {
      add(keys.join(' '));
      add(keys.join('+'));
    }
  }
  return terms;
}

export function ShortcutHint({
  shortcut,
  labels,
}: {
  shortcut: Shortcut;
  labels?: ShortcutLabels;
}) {
  return <KeyboardShortcut sequence={shortcutSteps(shortcut)} labels={labels} />;
}
