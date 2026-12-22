'use client';

import { createElement, forwardRef, Fragment, useMemo, type ReactNode } from 'react';
import {
  citedSources,
  parseAnswer,
  plainAnswer,
  type AnswerBlock,
  type AnswerInline,
} from './answer-text.js';
import { Button } from './button.js';
import { CodeBlock } from './code-block.js';
import { classes, type ControlProps } from './control.js';
import { FocusArea } from './focus-area.js';
import { useTexts } from './language.js';
import { SourceReference, type AnswerSource } from './source-reference.js';

export const assistantAnswerTexts = {
  stopped: 'Stopped before the end.',
  failed: 'The answer broke off. The text so far is kept.',
  continue: 'Continue',
  retry: 'Start again',
  code: 'Code',
  table: 'Table',
  tableSummary: (rows: number, columns: number) => `Table, rows: ${rows}, columns: ${columns}.`,
  codeSummary: (lines: number) => `Code, lines: ${lines}.`,
};

export type AssistantAnswerProps = Omit<ControlProps<'div'>, 'children'> & {
  /** Markdown received so far. HTML is shown as text. */
  text: string;
  state?: 'writing' | 'done' | 'stopped' | 'failed';
  sources?: readonly AnswerSource[];
  onOpenSource?: (source: AnswerSource) => void;
  /** Level of the largest heading inside the answer. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Why the answer broke off and what can be done. */
  problem?: ReactNode;
  onContinue?: () => void;
  onRetry?: () => void;
  labels?: Partial<typeof assistantAnswerTexts>;
};

type Context = Pick<AssistantAnswerProps, 'sources' | 'onOpenSource'> & {
  numbers: string[];
  writing: boolean;
  heading: number;
  texts: typeof assistantAnswerTexts;
};

function Cited({
  node,
  context,
}: {
  node: Extract<AnswerInline, { type: 'cited' }>;
  context: Context;
}) {
  const source = context.sources?.find(({ id }) => id === node.source);
  const content = <Inline content={node.content} context={context} />;
  // Sources often arrive after the text, so judge them only once the answer has ended.
  if (!source && node.source && context.writing) return content;
  return (
    <SourceReference
      source={source}
      number={context.numbers.indexOf(node.source) + 1}
      onOpen={context.onOpenSource}
    >
      {content}
    </SourceReference>
  );
}

function Inline({ content, context }: { content: readonly AnswerInline[]; context: Context }) {
  return content.map((node, index) => {
    if (typeof node === 'string') return <Fragment key={index}>{node}</Fragment>;
    if (node.type === 'code') return <code key={index}>{node.text}</code>;
    if (node.type === 'cited') return <Cited key={index} node={node} context={context} />;
    const inner = <Inline content={node.content} context={context} />;
    if (node.type === 'link') {
      return (
        <a key={index} className="s2g-text-link" href={node.href} rel="noreferrer">
          {inner}
        </a>
      );
    }
    return createElement(node.type, { key: index }, inner);
  });
}

function Table({
  block,
  context,
}: {
  block: Extract<AnswerBlock, { type: 'table' }>;
  context: Context;
}) {
  const total = block.widths.reduce((sum, width) => sum + width, 0);
  const cell = (index: number) => ({ textAlign: block.align[index] });
  return (
    <div className="s2g-answer-table" role="region" aria-label={context.texts.table} tabIndex={0}>
      <table style={{ minInlineSize: `${Math.min(total, 72) * 0.6}em` }}>
        <colgroup>
          {block.widths.map((width, index) => (
            <col key={index} style={{ inlineSize: `${(width / total) * 100}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {block.head.map((content, index) => (
              <th key={index} scope="col" style={cell(index)}>
                <Inline content={content} context={context} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, index) => (
            <tr key={index}>
              {row.map((content, column) => (
                <td key={column} style={cell(column)}>
                  <Inline content={content} context={context} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({ block, context }: { block: AnswerBlock; context: Context }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p dir="auto">
          <Inline content={block.content} context={context} />
        </p>
      );
    case 'heading': {
      const level = Math.min(6, context.heading + block.level - 1);
      const content = <Inline content={block.content} context={context} />;
      return createElement(`h${level}`, { dir: 'auto' }, content);
    }
    case 'list': {
      const items = block.items.map((blocks, index) => (
        <li key={index}>
          <Blocks blocks={blocks} context={context} />
        </li>
      ));
      return block.start === undefined ? <ul>{items}</ul> : <ol start={block.start}>{items}</ol>;
    }
    case 'quote':
      return (
        <blockquote>
          <Blocks blocks={block.blocks} context={context} />
        </blockquote>
      );
    case 'table':
      return <Table block={block} context={context} />;
    case 'code':
      return (
        <CodeBlock
          label={block.language || context.texts.code}
          language={block.language}
          text={block.text}
        />
      );
    default:
      return <hr />;
  }
}

function Blocks({ blocks, context }: { blocks: readonly AnswerBlock[]; context: Context }) {
  // Text only grows at the end, so earlier blocks keep their position and state.
  return blocks.map((block, index) => <Block key={index} block={block} context={context} />);
}

/** Text of an answer for a status message or the clipboard, without marks and sources. */
export function answerPlainText(
  text: string,
  texts: Pick<typeof assistantAnswerTexts, 'tableSummary' | 'codeSummary'> = assistantAnswerTexts,
) {
  return plainAnswer(parseAnswer(text), { table: texts.tableSummary, code: texts.codeSummary });
}

export const AssistantAnswer = forwardRef<HTMLDivElement, AssistantAnswerProps>(
  function AssistantAnswer(
    {
      text,
      state = 'done',
      sources,
      onOpenSource,
      headingLevel = 4,
      problem,
      onContinue,
      onRetry,
      labels,
      className,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('AssistantAnswer', assistantAnswerTexts, labels);
    // A stopped answer can end inside a table or a mark just like one that is still arriving.
    const blocks = useMemo(() => parseAnswer(text, state !== 'done'), [text, state]);
    const numbers = useMemo(() => citedSources(blocks), [blocks]);
    const writing = state === 'writing';
    const broken = state === 'stopped' || state === 'failed';
    const context = { sources, onOpenSource, numbers, writing, heading: headingLevel, texts };

    return (
      <div
        {...props}
        ref={ref}
        tabIndex={-1}
        data-focus-home=""
        data-state={state}
        aria-busy={writing || undefined}
        className={classes('s2g-assistant-answer', className)}
      >
        <div className="s2g-prose">
          <Blocks blocks={blocks} context={context} />
        </div>
        {broken && (
          <FocusArea className="s2g-answer-end">
            <span>{problem ?? texts[state]}</span>
            {onContinue && <Button onClick={onContinue}>{texts.continue}</Button>}
            {onRetry && <Button onClick={onRetry}>{texts.retry}</Button>}
          </FocusArea>
        )}
      </div>
    );
  },
);
