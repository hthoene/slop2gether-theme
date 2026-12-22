import { useLayoutEffect, useRef, useState } from 'react';
import { Button, FindReplace, Stack } from '@slop2gether/react';
import { splitHighlights } from '@slop2gether/theme/components/highlight.mjs';
import type { Example } from './gallery';

const chapter = [
  'By the time Mara reached the slipway, the last ferry was halfway across the sound. ' +
    'She could still hear the clatter of loose boards under the cars.',
  '“You missed it by a minute,” said the boy in the ticket office. ' +
    'Mara slid a folded chart under the glass. “I need your rowing boat.”',
  'He traced the dotted line with a wet finger. “That channel dries out at midnight.”',
  'Mara looked up at the clock. Eleven twenty. If the wind held, Mara could be home in half an hour.',
].join('\n\n');

function findMatches(text: string, query: string) {
  let offset = 0;
  const matches: number[] = [];
  const parts = splitHighlights(text, query).map((part) => {
    const index = part.match ? matches.length : -1;
    if (part.match) matches.push(offset);
    offset += part.text.length;
    return { ...part, index };
  });
  return { parts, matches };
}

type Edit = { text: string; query: string; activeIndex: number };

function Manuscript() {
  const [text, setText] = useState(chapter);
  const [query, setQuery] = useState('Mara');
  const [replacement, setReplacement] = useState('Nell');
  const [activeIndex, setActiveIndex] = useState(0);
  const [history, setHistory] = useState<Edit[]>([]);
  const [feedback, setFeedback] = useState('');
  const { parts, matches } = findMatches(text, query);
  const words = text.match(/\S+/g)?.length ?? 0;
  const page = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const sheet = page.current;
    const mark = sheet?.querySelector('mark[aria-current]');
    if (!sheet || !mark) return;
    const { top, bottom } = mark.getBoundingClientRect();
    const bounds = sheet.getBoundingClientRect();
    if (top < bounds.top || bottom > bounds.bottom) {
      sheet.scrollTop += top - bounds.top - sheet.clientHeight / 2;
    }
  }, [activeIndex, query, text]);

  function replace(all: boolean) {
    const next = parts
      .map((part) => (part.match && (all || part.index === activeIndex) ? replacement : part.text))
      .join('');
    if (next === text) {
      setFeedback('Text unchanged');
      if (!all) setActiveIndex((activeIndex + 1) % matches.length);
      return;
    }
    const after = matches[activeIndex] + replacement.length;
    const index = findMatches(next, query).matches.findIndex((offset) => offset >= after);
    setHistory([...history, { text, query, activeIndex }]);
    setText(next);
    setActiveIndex(all || index < 0 ? 0 : index);
    const count = all ? matches.length : 1;
    setFeedback(count === 1 ? 'Replaced 1 match' : `Replaced ${count} matches`);
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    setHistory(history.slice(0, -1));
    setText(previous.text);
    setActiveIndex(previous.query === query ? previous.activeIndex : 0);
    setFeedback('Replacement undone');
  }

  const border = 'var(--s2g-border-width) solid var(--s2g-border)';
  return (
    <section
      aria-label="Manuscript"
      style={{
        maxInlineSize: '46rem',
        marginInline: 'auto',
        border,
        borderRadius: 'var(--s2g-radius-md)',
        background: 'var(--s2g-page)',
        overflow: 'clip',
      }}
    >
      <Stack direction="row" gap="small" style={{ padding: 'var(--s2g-space-3)' }}>
        <div style={{ flex: '1 1 10rem' }}>
          <strong>Chapter 7 · The night crossing</strong>
          <div
            role="status"
            style={{ color: 'var(--s2g-text-muted)', fontSize: 'var(--s2g-font-size-sm)' }}
          >
            {feedback || `${words} words`}
          </div>
        </div>
        <Button aria-disabled={!history.length} onClick={undo}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d="M9 3 3 9l6 6M3 9h12a6 6 0 0 1 0 12h-4" />
          </svg>
          Undo
        </Button>
      </Stack>
      <FindReplace
        style={{ borderBlock: border }}
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setActiveIndex(0);
          setFeedback('');
        }}
        replacement={replacement}
        onReplacementChange={setReplacement}
        matchCount={matches.length}
        activeIndex={activeIndex}
        onActiveIndexChange={setActiveIndex}
        onReplace={() => replace(false)}
        onReplaceAll={() => replace(true)}
      />
      <div
        ref={page}
        tabIndex={0}
        role="region"
        aria-label="Chapter text"
        style={{
          padding: 'var(--s2g-space-5)',
          maxBlockSize: '20rem',
          overflow: 'auto',
          whiteSpace: 'pre-wrap',
          fontSize: '1rem',
          lineHeight: 1.65,
        }}
      >
        <span className="s2g-highlight">
          {parts.map(({ text, match, index }) => {
            if (!match) return text;
            const active = index === activeIndex;
            return (
              <mark
                key={index}
                aria-current={active || undefined}
                style={
                  active
                    ? {
                        color: 'var(--s2g-on-accent)',
                        background: 'var(--s2g-accent)',
                        outline: 'var(--s2g-border-width) solid var(--s2g-accent)',
                        textDecoration: 'none',
                      }
                    : undefined
                }
              >
                {text}
              </mark>
            );
          })}
        </span>
      </div>
    </section>
  );
}

export default {
  group: 'Fields',
  render: Manuscript,
  fullWidth: true,
  icon: 'M15 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M13 13l7 7 M3 20h8',
} satisfies Example;
