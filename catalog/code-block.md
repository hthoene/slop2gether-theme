# CodeBlock

Show selectable code or commands with a short caption such as a filename or shell name.
Load the base and `components/code-block.css`, which includes [CopyButton](copy-button.md).

```html
<div data-s2g-theme="keynote">
  <figure class="s2g-code-block">
    <figcaption id="styles-label">styles.css</figcaption>
    <pre
      tabindex="0"
      role="group"
      aria-labelledby="styles-label"
      dir="ltr"
    ><code id="styles">.workshop-card {
  --s2g-card-padding: 1rem;
}</code></pre>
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
- **Keyboard** — Tab to the named code area and use the left and right arrow keys to scroll.
  The caption and button stay in place. Tab to the button and press Enter or Space to copy.
- **Copy** — Wire the [CopyButton handler](copy-button.md) to the code and result IDs above.
  Copy the full `code.textContent` without trimming. Keep IDs unique and the code selectable
  if clipboard access fails.

## React

```tsx
import { CodeBlock } from '@slop2gether/react/code-block';

export function Command({ command }: { command: string }) {
  return (
    <CodeBlock label="Terminal" text={command} copyButtonProps={{ children: 'Copy command' }} />
  );
}
```

The same `text` string supplies the visible code and the clipboard. Use `copyButtonProps` to
customize the button label, feedback messages and handlers. The ref and native attributes
target the figure.
