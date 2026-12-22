import type { Highlighter } from '@lezer/highlight';
import type { CodeLineOptions, CodeSyntax } from './code-lines.mjs';

export { codeLanguages, findCodeLanguage } from './code-lines.mjs';
export type { CodeLanguage, CodeLineOptions, CodeSyntax } from './code-lines.mjs';

export const syntaxHighlighter: Highlighter;
/** Load a language once, then read any number of texts. Unknown languages have no colors. */
export function loadSyntax(language?: string): Promise<(text: string) => CodeSyntax>;
/** The `code` element of a CodeBlock as HTML. */
export function renderCode(
  text: string,
  language?: string,
  options?: CodeLineOptions & { lineNumbers?: boolean },
): Promise<string>;
