# RichTextEditor

Write an article or document with headings, emphasis, lists, quotations and links. The text uses
[Prose](prose.md) styles, so it looks like the published page. Use [Textarea](textarea.md) for
plain text and [MessageComposer](message-composer.md) for chat messages.

```tsx
import { useState } from 'react';
import { RichTextEditor } from '@slop2gether/react/rich-text-editor';

export function StoryField() {
  const [story, setStory] = useState('<p>Nell Ward starts her round with a tide table.</p>');
  return (
    <div data-s2g-theme="daylight">
      <RichTextEditor
        label="Story"
        hint="Add a heading for each part of the walk."
        value={story}
        onValueChange={setStory}
      />
    </div>
  );
}
```

`label` and `value` are required. `placeholder`, `hint`, `error` (a string or several), `required`,
`readOnly` and `disabled` are optional. The ref and `id` target the text, so an
[ErrorSummary](error-summary.md) link can focus it. `aria-describedby` also applies to the
text. Other attributes and `className` go to the outer element. Read-only text hides the toolbar
and keeps its links active.

## Content format

`value` is an HTML fragment. `onValueChange` receives the new fragment after each change.

| Content         | Markup                                                   |
| --------------- | -------------------------------------------------------- |
| Paragraph       | `<p>`, with `<br>` for a line break                      |
| Heading         | `<h2>`                                                   |
| Subheading      | `<h3>`                                                   |
| Bold and italic | `<strong>` and `<em>`. Headings accept italic only       |
| Lists           | `<ul>` or `<ol start>` with `<li>`, nested in an item    |
| Quotation       | `<blockquote>` with paragraphs and lists                 |
| Link            | `<a href>` to `http`, `https`, `mailto`, `tel` or a path |

- An empty editor returns an empty string. The value leaves out blank paragraphs and headings.
- Values and pasted content pass through the same rules. Other heading levels become `<h2>`
  or `<h3>`, and bold or italic styles become `<strong>` or `<em>`. Other elements lose their
  formatting and keep their text. Scripts, styles, event handlers, images and unsafe link targets
  are removed.
- The editor doesn't report a change when it cleans the initial value.
- Pass each new value back immediately. A different value replaces the text and clears the undo
  history, which suits switching to another record. Save on your own schedule.

Anyone can send HTML to a server without using this editor. Sanitize the value on the server with
the list above before storing or publishing it. Then place it inside `.s2g-prose`.

```html
<div data-s2g-theme="daylight">
  <article class="s2g-prose">
    <p>Nell Ward starts her round with a <a href="/tides">tide table</a>.</p>
    <h2>Shoes in the basket</h2>
    <blockquote><p>If I can hear the bell buoy, I have ten minutes.</p></blockquote>
  </article>
</div>
```

Lists pasted from Word and Google Docs arrive as lists. Word writes them as paragraphs with a typed
marker, so the editor rebuilds bullets, numbers, the start number and nested levels. All pasted
lists then pass through the content rules above.

## Interaction

Use Command instead of Ctrl and Option instead of Alt on Apple devices.

| Action                         | Keys                                         |
| ------------------------------ | -------------------------------------------- |
| Bold, italic, link             | Ctrl+B, Ctrl+I, Ctrl+K                       |
| Heading, subheading, paragraph | Ctrl+Alt+1, Ctrl+Alt+2, Ctrl+Alt+0           |
| Numbered, bulleted, quotation  | Ctrl+Shift+7, Ctrl+Shift+8, Ctrl+Shift+9     |
| Undo, redo                     | Ctrl+Z, Ctrl+Shift+Z or Ctrl+Y               |
| Nest or raise a list item      | Tab, Shift+Tab. Elsewhere they move focus    |
| Line break within a paragraph  | Shift+Enter                                  |
| Move to the toolbar            | Alt+F10, then the [Toolbar](toolbar.md) keys |

- Activating a format again returns to a paragraph or plain text. A button stays pressed while its
  format applies at the cursor. Each format is its own undo step.
- The link button edits the link at the cursor, links the selection or inserts a new link. Pasting
  a web address over selected text links it. `example.com` becomes `https://example.com`.
  Escape closes the panel without a change.
- On touch screens the toolbar sits below the text. It moves above the on-screen keyboard while
  someone writes, and the page scrolls to keep the current line visible.

## Full-page writing

Set `variant="page"` when the text is the main content of a view. The frame disappears, the label
stays available to screen readers and the editor fills its container. The toolbar sticks to the
nearest scroll container. Use `heading` for content above the text that scrolls with it, such as a
title field. It follows the reading width of the text.

```tsx
<RichTextEditor
  variant="page"
  label="Chapter text"
  heading={<Textarea aria-label="Chapter title" rows={1} autoGrow />}
  value={text}
  onValueChange={setText}
/>
```

For several documents, render one editor each with a stable `key` and hide the others with
`hidden`. Each keeps its text, cursor and undo history. See the
[writing app](../examples/gallery/writing-app.tsx).

## Find and replace

Search the plain text and pass the matches back as ranges. `richTextToText(value)` returns one line
per block with white space collapsed. A `RichTextRange` counts characters in that text from zero,
with `to` after the last character. Connect the results to a [FindReplace](find-replace.md) bar.

```tsx
import { useRef, useState } from 'react';
import {
  RichTextEditor,
  richTextToText,
  type RichTextEditorActions,
} from '@slop2gether/react/rich-text-editor';

export function RenameBoat() {
  const [text, setText] = useState('<p>The Heron left at six. The Heron came back at nine.</p>');
  const editor = useRef<RichTextEditorActions>(null);
  const matches = Array.from(richTextToText(text).matchAll(/Heron/g), ({ index }) => ({
    from: index,
    to: index + 5,
  }));

  return (
    <div data-s2g-theme="daylight">
      <button type="button" onClick={() => editor.current?.replace(matches, 'Curlew')}>
        Rename the boat
      </button>
      <RichTextEditor
        label="Log"
        value={text}
        onValueChange={setText}
        highlights={matches.map((match, index) => ({ ...match, active: index === 0 }))}
        actions={editor}
      />
    </div>
  );
}
```

- `highlights` marks ranges without changing the value. Set `active` on the current match.
  Memoize the array for long texts. Marks move with the text until you pass new ranges.
- `actions` is a ref to commands. `reveal(range)` scrolls to a range and leaves the focus in the
  search field. `select(range)` selects it and focuses the text. `getSelection()` returns the
  selected range.
- `replace(ranges, text)` changes all ranges in one undo step and keeps the format of each first
  character. An empty string deletes them. Keep each range within one block. `undo()` reverts the
  last step in this editor.

## Translation and local styles

Pass any of the `labels` to translate the toolbar and link panel, for example
`labels={{ bold: 'Fett', addLink: 'Link einfügen' }}`. See the exported `RichTextEditorLabels` type
for all keys. Set `lang` and `dir` for the text language.

- `--s2g-rich-text-editor-min-height` sets the initial text height (default `12rem`).
- `--s2g-rich-text-editor-padding` sets the space around the text.
- `--s2g-rich-text-editor-background` changes the writing surface (default `var(--s2g-page)`).
- `--s2g-rich-text-editor-toolbar-offset` keeps the sticky toolbar clear of a fixed app bar
  (default `0px`). On touch screens it applies to the bottom edge.
- Prose variables such as `--s2g-prose-max-width` apply to the text.

Editing uses [ProseMirror](https://prosemirror.net/) (MIT), installed with the React package.
Bundlers leave it out of apps that don't import this component. The text appears after the
component mounts in the browser. For server-rendered pages, publish the stored HTML instead.
