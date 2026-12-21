import { highlightPattern } from '@slop2gether/theme/components/highlight.mjs';

export type KeyCombination = readonly string[];
export type Shortcut = KeyCombination | readonly KeyCombination[];
export type ShortcutLabels = {
  plus?: string;
  then?: string;
  keyNames?: Readonly<Record<string, string>>;
};

function isCombination(shortcut: Shortcut): shortcut is KeyCombination {
  return typeof shortcut[0] === 'string';
}

export function spokenKey(key: string, names: ShortcutLabels['keyNames']) {
  return names && Object.hasOwn(names, key) ? names[key].trim() || key : key;
}

export function shortcutSteps(shortcut: Shortcut) {
  return isCombination(shortcut) ? [shortcut] : shortcut;
}

function shortcutTerms(
  shortcut: Shortcut,
  labels: ShortcutLabels | undefined,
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
    const spoken = step.map((key) => spokenKey(key, names));
    for (const keys of [step, spoken]) {
      add(keys.join(' '));
      add(keys.join('+'));
    }
  }
  return terms;
}

export function createShortcutSearch(query: string, labels?: ShortcutLabels) {
  const terms: string[] = query.match(/\S+/g) ?? [];
  const words = terms.includes('+') ? terms.join(' ').replaceAll(' + ', '+').split(' ') : terms;
  const textOnly =
    words.length < terms.length ? terms.map((term) => highlightPattern(term)) : undefined;
  const patterns = words.map((term) => ({
    pattern: highlightPattern(term),
    key: term.toLowerCase(),
  }));

  function matches(shortcut: Shortcut | undefined, ...fields: string[]) {
    const inText = (pattern: RegExp) => fields.some((text) => pattern.test(text));
    if (textOnly?.every(inText)) return true;

    let keys: Set<string> | undefined;
    return patterns.every(({ pattern, key }) => {
      if (inText(pattern)) return true;
      if (!shortcut) return false;
      keys ??= shortcutTerms(shortcut, labels, words.length > 1);
      return keys.has(key);
    });
  }

  return { terms, matches };
}
