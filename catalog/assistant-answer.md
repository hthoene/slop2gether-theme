# AssistantAnswer

Show the answer of an AI assistant while it arrives. The text is Markdown. Unfinished lists, tables,
code and emphasis render cleanly at every length, so nothing jumps when the closing mark follows.
Place answers in a [MessageHistory](message-history.md) and tell people what is happening with
[AssistantActivity](assistant-activity.md).

## React

```tsx
import { AssistantAnswer, type AnswerSource } from '@slop2gether/react';

const sources: AnswerSource[] = [
  {
    id: 'log-41',
    title: 'Kiln log, firing 41',
    place: 'Remarks',
    quote: 'Top shelf reached cone 6 bent flat. Bottom shelf only just cone 5.',
  },
];

export function Answer({ text, writing }: { text: string; writing: boolean }) {
  return (
    <AssistantAnswer
      text={text} // 'The top shelf [got hotter](source:log-41).'
      state={writing ? 'writing' : 'done'}
      sources={sources}
    />
  );
}
```

- Append each portion you receive to `text`. The component is tied to no provider and starts no
  request.
- `state` is `writing`, `done`, `stopped` or `failed`. After `stopped` and `failed` the text stays,
  with **Continue** and **Start again** if you pass `onContinue` and `onRetry`. Leave out `onRetry`
  when a second run could repeat an action that already happened. Explain a failure in `problem`.
- Write a source as a link around the exact statement: `[got hotter](source:log-41)`. If your
  provider returns positions instead, insert these links before passing the text. Sources are numbered
  in reading order and open as a [SourceReference](source-reference.md).
- `[a claim](source:)` marks a statement without a source. An id that is missing from `sources` gets
  the same mark once the answer has ended, so an invented reference never looks like evidence.
- `onOpenSource` shows a passage inside your project. A source with an `href` links to it instead.
- `headingLevel` fits headings into the page outline (default `4`).

## Formatting

Supported are paragraphs, headings, nested lists, tables, quotes, fenced code, rules, bold, italic,
inline code and links to `http`, `https`, `mailto` and `#` addresses. HTML and images appear as text,
because an answer can carry content from elsewhere. Links with other schemes keep only their label.

Tables take their column widths from the heading and the first row. Later rows keep them. A table
appears with its first complete row.

`answerPlainText(text)` returns the answer without marks, for example for the clipboard.

## Behavior

- In a MessageHistory with `live="off"` the view follows the answer only at the end of the
  conversation. Someone who has scrolled up keeps their place.
- The answer is `aria-busy` while it arrives and has no live region of its own.
- Pressing **Continue** or **Start again** moves focus to the answer, as the button disappears.
- Set `--s2g-assistant-answer-max-width` to change the reading width (default `68ch`).
- Translate the texts with `labels` or the `LanguageProvider`.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-assistant-answer">
    <div class="s2g-prose">
      <p>Move the bowls to the <strong>middle</strong> shelf.</p>
    </div>
    <div class="s2g-answer-end">
      <span>Stopped before the end.</span>
      <button class="s2g-button" type="button">Continue</button>
    </div>
  </div>
</div>
```

Wrap a table in `.s2g-answer-table`. Escape or sanitize model output on the server.

## Background

- [Microsoft's guidelines for human-AI interaction](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/)
  ask for efficient correction and dismissal.
- [Apple's guidance on generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai)
  asks to keep people in control and to say where AI is used.
- Critics describe [sparkle icons](https://uxdesign.cc/nobody-asked-for-the-sparkle-button-ae54ab5065c6)
  and [pastel gradients](https://www.creativebloq.com/design/branding/ai-has-a-branding-problem) as
  interchangeable signs for AI. Name the assistant in plain text and let its result carry the page.
