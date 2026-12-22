'use client';

import { useState, type ClipboardEvent, type ReactNode } from 'react';

export type TagPasteResult = {
  added: string[];
  duplicates: string[];
  tooLong: string[];
  overLimit: string[];
};

export type TagPasteProps = {
  ignoreCase?: boolean;
  pasteLines?: boolean;
  undoPasteLabel?: string;
  pasteSeparators?: string;
  pasteFeedback?: boolean | ((result: TagPasteResult) => ReactNode);
};

type PasteTexts = {
  pasted: (added: number, skipped: number) => string;
  duplicates: string;
  tooLong: string;
  overLimit: string;
};

export function tagKey(tag: string, ignoreCase?: boolean) {
  return ignoreCase ? tag.toLowerCase() : tag;
}

function tagsFromLines(
  text: string,
  value: readonly string[],
  maxLength: number,
  remaining: number,
  report: boolean,
  ignoreCase?: boolean,
) {
  const seen = new Set(value.map((tag) => tagKey(tag, ignoreCase)));
  const result: TagPasteResult = { added: [], duplicates: [], tooLong: [], overLimit: [] };
  for (const line of text.split(/\r\n?|\n/)) {
    const tag = line.trim();
    if (!tag) continue;
    const key = tagKey(tag, ignoreCase);
    if (seen.has(key)) {
      if (report) result.duplicates.push(tag);
    } else if (maxLength >= 0 && tag.length > maxLength) {
      if (report) result.tooLong.push(tag);
    } else if (result.added.length >= remaining) {
      result.overLimit.push(tag);
    } else {
      seen.add(key);
      result.added.push(tag);
      if (!report && result.added.length >= remaining) break;
    }
  }
  return result;
}

function skippedTags(reason: string, tags: string[]) {
  if (!tags.length) return null;
  return (
    <div>
      {reason} ·{' '}
      {tags.map((tag, index) => (
        <span key={index}>
          {index > 0 && ', '}“<bdi>{tag}</bdi>”
        </span>
      ))}
    </div>
  );
}

function pasteSummary(
  { added, duplicates, tooLong, overLimit }: TagPasteResult,
  texts: PasteTexts,
) {
  const skipped = duplicates.length + tooLong.length + overLimit.length;
  return (
    <>
      <strong>{texts.pasted(added.length, skipped)}</strong>
      {skippedTags(texts.duplicates, duplicates)}
      {skippedTags(texts.tooLong, tooLong)}
      {skippedTags(texts.overLimit, overLimit)}
    </>
  );
}

type PasteSnapshot = {
  result: TagPasteResult;
  expected: string[];
  previousCount: number;
};

export function useTagPaste(
  { pasteLines, pasteSeparators = '', pasteFeedback, ignoreCase }: TagPasteProps,
  value: readonly string[],
  onValueChange: (value: string[]) => void,
  remaining: number,
  texts: PasteTexts,
) {
  const [paste, setPaste] = useState<PasteSnapshot | null>(null);
  const report = pasteLines && pasteFeedback;

  if (
    paste &&
    (!report ||
      paste.expected.length !== value.length ||
      paste.expected.some((tag, index) => tag !== value[index]))
  ) {
    setPaste(null);
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    if (!pasteLines || event.defaultPrevented || event.currentTarget.disabled) return;
    if (remaining <= 0 && !report) return;
    let text = event.clipboardData.getData('text/plain');
    for (const separator of pasteSeparators) text = text.replaceAll(separator, '\n');
    if (!/[\r\n]/.test(text)) return;
    event.preventDefault();
    const next = tagsFromLines(
      text,
      value,
      event.currentTarget.maxLength,
      remaining,
      !!report,
      ignoreCase,
    );
    const expected = [...value, ...next.added];
    if (report) setPaste({ result: next, expected, previousCount: value.length });
    if (next.added.length) onValueChange(report ? [...expected] : expected);
  }

  const format = typeof report === 'function' ? report : pasteSummary;
  return {
    onPaste,
    clearFeedback: () => setPaste(null),
    beforePaste:
      paste && paste.previousCount < value.length ? value.slice(0, paste.previousCount) : undefined,
    feedback: report && (
      <div role="status" dir={report === true ? 'auto' : undefined}>
        {paste && format(paste.result, texts)}
      </div>
    ),
  };
}
