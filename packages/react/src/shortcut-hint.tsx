import {
  createHighlightMatcher,
  type HighlightOptions,
} from '@slop2gether/theme/components/highlight.mjs';

export type KeyCombination = readonly string[];
export type Shortcut = KeyCombination | readonly KeyCombination[];
const separatorTexts = { plus: 'plus', then: 'then' };

export type KeyLabels = Readonly<Record<string, string>>;

export type ShortcutLabels = {
  plus?: string;
  then?: string;
  keyCaps?: KeyLabels;
  keyNames?: KeyLabels;
};

function isCombination(shortcut: Shortcut): shortcut is KeyCombination {
  return typeof shortcut[0] === 'string';
}

export function keyCap(key: string, caps?: KeyLabels) {
  return caps && Object.hasOwn(caps, key) ? caps[key].trim() || key : key;
}

export function spokenKey(key: string, names?: KeyLabels, caps?: KeyLabels) {
  return keyCap(key, names && Object.hasOwn(names, key) ? names : caps);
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
  const { keyCaps, keyNames } = labels ?? {};
  const separators = { ...separatorTexts, ...labels };
  function add(text: string) {
    for (const word of text.toLowerCase().split(/\s+/)) terms.add(word);
  }

  if (includeSeparators && steps.length > 1) add(separators.then);
  for (const step of steps) {
    if (includeSeparators && step.length > 1) {
      add('+');
      add(separators.plus);
    }
    const shown = step.map((key) => keyCap(key, keyCaps));
    const spoken = step.map((key) => spokenKey(key, keyNames, keyCaps));
    for (const keys of [step, shown, spoken]) {
      add(keys.join(' '));
      add(keys.join('+'));
    }
  }
  return terms;
}

export function createShortcutSearch(
  query: string,
  labels?: ShortcutLabels,
  options?: HighlightOptions,
) {
  const terms: string[] = query.match(/\S+/g) ?? [];
  const words = terms.includes('+') ? terms.join(' ').replaceAll(' + ', '+').split(' ') : terms;
  const textTest = (term: string) => createHighlightMatcher(term, options).test;
  const textOnly = words.length < terms.length ? terms.map(textTest) : undefined;
  const patterns = words.map((term) => ({
    test: textTest(term),
    key: term.toLowerCase(),
  }));

  function matches(shortcut: Shortcut | undefined, ...fields: string[]) {
    const inText = (test: (text: string) => boolean) => fields.some(test);
    if (textOnly?.every(inText)) return true;

    let keys: Set<string> | undefined;
    return patterns.every(({ test, key }) => {
      if (inText(test)) return true;
      if (!shortcut) return false;
      keys ??= shortcutTerms(shortcut, labels, words.length > 1);
      return keys.has(key);
    });
  }

  return { terms, matches };
}
