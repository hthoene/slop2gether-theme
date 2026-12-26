# CodeEditor

Edit code and configuration files with syntax colors, line numbers, folding, search, suggestions
and problems at the line. Use [CodeBlock](code-block.md) to show code and [Textarea](textarea.md)
for plain text. Load `base.css` and `components/code-editor.css`, which includes
[FindReplace](find-replace.md) and [FormField](form-field.md).

## HTML

A page without scripts can offer the same frame around a native text field. The React component
starts with this field, so people can read and type before the editor has loaded.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-form-field s2g-code-editor" style="--s2g-code-tab-size: 2">
    <label id="bench-label" for="bench">west-bench.yaml</label>
    <div class="s2g-code-frame">
      <textarea
        class="s2g-code-plain"
        id="bench"
        dir="ltr"
        rows="3"
        wrap="off"
        spellcheck="false"
        autocapitalize="off"
      >
climate:
  day: 21
  night: 16</textarea>
    </div>
  </div>
</div>
```

## React

```tsx
import { useState } from 'react';
import { CodeEditor, type CodeProblem } from '@slop2gether/react/code-editor';

function check(text: string): CodeProblem[] {
  return text.split('\n').flatMap((content, index) => {
    const [, minutes] = /minutes: (\d+)/.exec(content) ?? [];
    if (!(Number(minutes) > 30)) return [];
    const column = content.indexOf(minutes) + 1;
    return { line: index + 1, column, message: 'The tank runs dry after 30 minutes.' };
  });
}

export function Watering() {
  const [text, setText] = useState('crop: basil\nminutes: 72\n');
  return (
    <CodeEditor
      label="west-bench.yaml"
      language="yaml"
      value={text}
      onValueChange={setText}
      problems={check(text)}
      completions={[{ label: 'minutes', detail: 'up to 30' }]}
    />
  );
}
```

- **Value** — `value` and `onValueChange` work like a controlled field. A new value from outside
  changes only what differs, so undo, folds and the caret stay. Lines keep their CRLF or LF ending.
- **Languages** — Set `language` to `javascript`, `jsx`, `typescript`, `tsx`, `css`, `html`, `json`,
  `markdown` or `yaml`. For others pass a function that loads a CodeMirror language, defined outside
  the component: `const python = () => import('@codemirror/lang-python').then((m) => m.python())`.
- **Problems** — `problems` lists messages with `line`, optional `column`, `endLine` and `endColumn`
  counted from 1, and a `severity` of `error` (default), `warning` or `info`. Without an end, the
  word at the column or the whole line is marked. A symbol in the margin and the underline open the
  message. Pass an empty list, not `undefined`, to keep the margin when there is nothing to report.
- **Suggestions** — `completions` takes a list, or a function that receives the text before the
  caret and returns a list or a promise. Return `{ items, replace }` to replace more than the current
  word, such as a path. `insert` can hold places to fill in: `'- crop: ${crop}\n  at: ${time}'`.
  Names and properties the language itself knows appear as well.
- **Search** — Ctrl+F or Command+F opens find and replace inside the editor, with case, whole words
  and regular expressions. In read-only text it only searches.
- **Read-only** — `readOnly` keeps selection, search, folding and problems. No keyboard opens on
  touch screens.
- **Commands** — Pass a ref as `actions` to call `run('undo')`, `run('search')`,
  `run('nextProblem')`, `run('toggleComment')`, `run('foldAll')` and others from a menu.
  `select({ line, column, endColumn })` jumps to a place and focuses it. Calls made before the editor
  has loaded run as soon as it is ready. `onSelectionChange` reports the caret for a status bar.
- **Appearance** — `variant="page"` fills its parent without a frame. Give the parent a height.
  `wrap`, `lineNumbers`, `tabSize` and `insertSpaces` control the text. Set
  `--s2g-code-editor-min-height`, `--s2g-code-editor-max-height` (32rem),
  `--s2g-code-editor-font-size`, `--s2g-code-editor-line-height` or
  `--s2g-code-editor-background` on the editor.

### Colors

Seven theme variables color the syntax in both modes: `--s2g-syntax-keyword`, `-string`, `-number`,
`-comment`, `-property`, `-type` and `-punctuation`. They keep a contrast of at least 4.5:1 on page
and surface backgrounds, also on selected text and the current line, and do not follow
`--s2g-accent`. Search matches use the text color. [CodeBlock](code-block.md#syntax-colors) shows the
same colors without the editor.

### Keyboard

- Tab and Shift+Tab indent. **Press Escape, then Tab to leave the editor.** A hint says so when
  someone arrives with the keyboard, and screen readers hear it as the description. Ctrl+M
  (Shift+Option+M on a Mac) lets Tab move the focus until pressed again.
- F8 and Shift+F8 jump between problems, show the message and announce it.
- Ctrl+Space suggests. Enter or Tab accepts and Escape closes the list.
- Alt+Up and Alt+Down move lines. Ctrl+/ turns lines into comments. Ctrl+D selects the next
  occurrence for editing in several places. Ctrl+Shift+[ and ] fold and unfold. On a Mac, use Command
  for Ctrl and Command+Option+[ and ] to fold.

### Loading

The component builds on CodeMirror 6. The editor and each language are separate files that load when
the first editor that needs them appears. Projects that do not use CodeEditor load none of it. If the
download fails, the plain text field stays and keeps working.

### Content Security Policy

`style-src 'self'` is enough, without `'unsafe-inline'` or a nonce. The rules of CodeMirror go into a
constructed style sheet (`document.adoptedStyleSheets`), which the policy does not restrict. The
separate files need `script-src 'self'`, or the origin that serves your scripts.

That sheet comes after those of the page. To override a rule of CodeMirror yourself, use a more
specific selector, such as `.my-page .cm-editor .cm-content`. Editors that your project creates with
the same copy of CodeMirror use the sheet too, once the first CodeEditor has loaded.

### Texts

Set `labels` or the `CodeEditor` entry of a [LanguageProvider](../packages/react/README.md) to
translate all built-in texts, including those CodeMirror announces. Search uses the `FindReplace`
texts. Problems and suggestions are texts of your project.
