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
  pasteSeparators?: string;
  pasteFeedback?: boolean | ((result: TagPasteResult) => ReactNode);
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

function pasteSummary({ added, duplicates, tooLong, overLimit }: TagPasteResult) {
  const skipped = duplicates.length + tooLong.length + overLimit.length;
  return (
    <>
      <strong>
        {added.length} {added.length === 1 ? 'tag' : 'tags'} added
        {skipped > 0 && `, ${skipped} skipped`}
      </strong>
      {skippedTags('Duplicates', duplicates)}
      {skippedTags('Too long', tooLong)}
      {skippedTags('Over the limit', overLimit)}
    </>
  );
}

export function useTagPaste(
  { pasteLines, pasteSeparators = '', pasteFeedback, ignoreCase }: TagPasteProps,
  value: readonly string[],
  onValueChange: (value: string[]) => void,
  remaining: number,
) {
  const [result, setResult] = useState<TagPasteResult | null>(null);
  const report = pasteLines && pasteFeedback;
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
    if (report) setResult(next);
    if (next.added.length) onValueChange([...value, ...next.added]);
  }

  const format = typeof report === 'function' ? report : pasteSummary;
  return {
    onPaste,
    clearFeedback: () => setResult(null),
    feedback: report && (
      <div role="status" dir={report === true ? 'auto' : undefined}>
        {result && format(result)}
      </div>
    ),
  };
}
