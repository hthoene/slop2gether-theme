# CodeBlock

Show selectable code or commands with a short caption such as a filename or shell name.
Load the base and `components/code-block.css`, which includes [Checkbox](checkbox.md),
[CopyButton](copy-button.md) and [Highlight](highlight.md). Use [CodeEditor](code-editor.md) to edit
code. Both share the same optional [syntax colors](#syntax-colors).

```html
<div data-s2g-theme="keynote">
  <figure class="s2g-code-block">
    <figcaption id="styles-label">styles.css</figcaption>
    <label class="s2g-choice">
      <input class="s2g-checkbox" type="checkbox" aria-describedby="styles-label" />
      Wrap lines
    </label>
    <pre
      tabindex="0"
      role="group"
      aria-labelledby="styles-label"
      dir="ltr"
    ><code id="styles" style="--s2g-code-start: 98; --s2g-code-digits: 3"><span data-line>.<span class="s2g-syntax-type">workshop-card</span> {
</span><mark data-line>  --s2g-card-padding: <span class="s2g-syntax-number">1rem</span>;
</mark><span data-line>}</span></code></pre>
    <span class="s2g-copy-button">
      <button class="s2g-button" type="button" aria-describedby="styles-result">Copy CSS</button>
      <span
        id="styles-result"
        role="status"
        aria-atomic="true"
        data-success="Copied"
        data-error="Copy failed. Copy manually."
      >
        <span></span>
      </span>
    </span>
  </figure>
</div>
```

- **Source** — Insert dynamic snippets as plain text with `code.textContent`. Preserve spaces,
  tabs and line breaks. Set `--s2g-code-tab-size` to change the displayed tab width (default 4).
- **Line numbers** — For numbered code, wrap each source line including its line break in a
  `span` with an empty `data-line` attribute. Set `--s2g-code-start` on `code` to the first
  source line (default 1) and `--s2g-code-digits` to the digit count of the largest number
  (default 2). The example shows lines 98–100 and highlights 99. To supply explicit numbers,
  set each attribute to its number, e.g. `data-line="98"`. Include blank lines and add no
  whitespace between spans. Omit the spans for plain code.
- **Highlights** — Use `mark` instead of `span` for each highlighted source line, including
  every line in a range. Omit `data-line` on all lines to hide the numbers. Keep the line
  wrappers so the highlight covers the full width and follows wrapped text.
- **Search matches** — Inside each line, wrap the text in a `span` with class `s2g-highlight`
  and use `mark` around each match. Keep the outer line wrapper for full-line highlights.
- **Preview** — For a long snippet, add a `button.s2g-button` of type `button` after the caption.
  Point `aria-controls` at the `pre` ID and `aria-describedby` at the caption ID. Start with
  `aria-expanded="false"` and two spans, “Show all lines” and “Show fewer lines”. Set
  `aria-hidden="true"` on the inactive span. On activation, toggle the attributes and show or
  hide the remaining source lines. Keep the full text available to the copy handler.
  To flag hidden search results, include the number of matching source lines in the expand
  span only when at least one line beyond the preview matches.
- **Wrapping** — Place the checkbox label immediately before `pre`. Click the label or focus
  the checkbox and press Space to toggle visual wrapping, even for long unbroken strings.
  Add `checked` to start wrapped. CSS keeps the original text intact.
- **Keyboard** — With wrapping off, Tab to the named code area and use the left and right arrow
  keys to scroll. Use Enter or Space to activate the preview or copy button.
- **Copy** — Wire the [CopyButton handler](copy-button.md) to the code and result IDs above.
  Copy the full `code.textContent` without trimming, or use the original string if only the
  preview is in the DOM. Generated numbers stay out of the clipboard. Keep IDs unique and
  the code selectable if clipboard access fails.
- **Locked controls** — Set `aria-disabled="true"` on the figure and its buttons and checkbox.
  Cancel activation in your handlers, including the checkbox's default click action. Preserve
  the current preview and wrapping. Keep the controls focusable and the code selectable and
  scrollable.

## Syntax colors

Colors are optional. Set `language` in React to `javascript`, `jsx`, `typescript`, `tsx`, `css`,
`html`, `json`, `markdown` or `yaml`, or to a file extension such as `ts`, `js`, `md` or `yml`. Any
other name keeps the code plain, so the language of a Markdown code fence can be passed as it is.

The code is readable at once. The grammar of its language loads when the block comes near the screen
and colors the text in place. Pages without `language` load nothing, and the editor never loads.
Text over 100,000 characters stays plain unless you pass `syntax`.

Read the colors ahead of time on a server or in a build to send them with the page. `syntax` is plain
data that can be stored as JSON. Nothing more loads in the browser, and the colors also print when
nobody has scrolled to the block.

```tsx
import { CodeBlock } from '@slop2gether/react/code-block';
import { loadSyntax } from '@slop2gether/theme/components/code-syntax.mjs';

const colorCss = await loadSyntax('css');

export function Styles({ css }: { css: string }) {
  return <CodeBlock label="styles.css" text={css} syntax={colorCss(css)} />;
}
```

For plain HTML, `renderCode` returns the finished `code` element with escaped text. Put it into the
`pre` of the example above. Run it in a build or on a server, or bundle it for the browser. Its
options match the React props, so numbers and highlighted lines are included.

```js
import { renderCode } from '@slop2gether/theme/components/code-syntax.mjs';

const css = '.workshop-card {\n  --s2g-card-padding: 1rem;\n}';
const code = await renderCode(css, 'css', {
  lineNumbers: true,
  startLine: 98,
  highlightLines: [99, [101, 103]],
});
```

To color other code, load `components/code-syntax.css` and use the same classes. They follow the
[syntax variables](code-editor.md#colors) of the theme. On highlighted lines every color keeps a
contrast of at least 4.5:1. Search matches and selected text use a single text color.

## React

```tsx
import { CodeBlock } from '@slop2gether/react/code-block';

export function Command({ command }: { command: string }) {
  return (
    <CodeBlock
      label="Terminal"
      text={command}
      previewLines={3}
      hiddenMatchesLabel={(count) =>
        count === 1 ? '1 hidden line matches' : `${count} hidden lines match`
      }
      lineNumbers
      startLine={98}
      highlightLines={[99, [101, 103]]}
      highlightQuery={['npm', '--offline']}
      defaultWrap
      copyButtonProps={{ children: 'Copy command' }}
    />
  );
}
```

Set `previewLines` to a positive integer to show the first few source lines. Only longer
snippets get a toggle. Blank lines count, wrapped continuations and a final line break do
not add lines. Omit the limit to show all lines. Use `expandLabel` and `collapseLabel` to
translate the toggle. Copy always writes the entire original `text`, even in the preview.

Set `lineNumbers` to show an automatically sized number column. Set `startLine` to the
first source line (default 1). If any line number would fall outside the positive safe
integers, numbering starts at 1. `highlightLines` uses source numbers even when the column
is hidden. Each entry is a single number or an inclusive `[start, end]` pair. The example
highlights line 99 and lines 101 through 103. Blank lines count, wrapped continuations do not.

Use `highlightQuery` to mark a literal phrase or an array of terms within each line.
Matching ignores case and follows [Highlight](highlight.md), even on highlighted lines.
Line numbers are excluded. Clearing the query preserves full-line highlights.

Pass `hiddenMatchesLabel` to append a localized hint in parentheses to the expand button.
Each source line beyond the preview counts once, even if it wraps or matches several terms.
The hint disappears when the block expands, the search clears or no hidden lines match.

Each block starts with horizontal scrolling unless you set `defaultWrap`. Use `wrapLabel` to
translate “Wrap lines”.
Use `copyButtonProps` to customize the button label, feedback messages and handlers.
The ref and native attributes target the figure.

Set `aria-disabled={true}` or `aria-disabled="true"` on CodeBlock to lock the preview, wrapping
and copy controls. They stay focusable and keep their current state. Readers can still select
and scroll through the visible code. To disable just the copy button, set `disabled`
or `'aria-disabled'` in `copyButtonProps`. The button stays disabled when you unlock the block.
