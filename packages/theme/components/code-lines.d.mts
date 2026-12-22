export type CodeLanguage =
  'javascript' | 'jsx' | 'typescript' | 'tsx' | 'css' | 'html' | 'json' | 'markdown' | 'yaml';

/** Colored parts of a text in ascending order. They can be stored or sent as JSON. */
export type CodeSyntax = readonly { from: number; to: number; className: string }[];

export type CodeLineOptions = {
  startLine?: number;
  highlightLines?: readonly (number | readonly [start: number, end: number])[];
};

export const codeLanguages: readonly CodeLanguage[];
export function findCodeLanguage(name?: string): CodeLanguage | undefined;
export function codeLines(
  text: string,
  options?: CodeLineOptions,
): { text: string; number: number; highlighted: boolean }[];
export function syntaxSplitter(
  syntax: CodeSyntax,
): (text: string) => { text: string; className?: string }[];
