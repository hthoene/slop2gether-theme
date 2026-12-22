# FindReplace

Step through a document and change one occurrence or all of them. Use
[SearchField](search-field.md) alone for filtering. Keep matching, highlighting, scrolling
and undo in the editor so the bar also works with rich text and virtualized documents.
[RichTextEditor](rich-text-editor.md#find-and-replace) marks matches and replaces them.
Load `base.css` and `components/find-replace.css` for the bar and `components/highlight.css`
for the document.

## HTML

Connect the two labelled inputs and four commands to the current document. This example
uses a case-sensitive search and marks the active occurrence in a paragraph.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-find-replace" role="group" aria-label="Find and replace" id="tools">
    <div class="s2g-find-replace-fields">
      <label for="find">Find</label>
      <div class="s2g-search-field">
        <input
          class="s2g-text-field"
          type="search"
          id="find"
          aria-describedby="position"
          placeholder=" "
          value="Mara"
        />
        <button type="button" aria-label="Clear search">×</button>
      </div>
      <div>
        <span id="position" role="status"></span>
        <button class="s2g-button" type="button" aria-label="Previous match">↑</button>
        <button class="s2g-button" type="button" aria-label="Next match">↓</button>
      </div>
      <label for="with">Replace with</label>
      <input class="s2g-text-field" id="with" value="Nell" />
      <div>
        <button class="s2g-button" type="button" data-variant="primary">Replace</button>
        <button class="s2g-button" type="button">Replace all</button>
      </div>
    </div>
  </div>
  <p id="draft" class="s2g-highlight">Mara waited. Mara waved.</p>
</div>
<script>
  const tools = document.querySelector('#tools');
  const draft = document.querySelector('#draft');
  let text = draft.textContent;
  const [find, replacement] = tools.querySelectorAll('input');
  const [clear, previous, next, replace, all] = tools.querySelectorAll('button');
  let active = 0;
  let matches = [];

  function show(index) {
    const count = matches.length;
    active = count ? (index + count) % count : 0;
    const start = matches[active] ?? 0;
    draft.textContent = text;
    if (count) {
      const mark = document.createElement('mark');
      mark.textContent = find.value;
      draft.replaceChildren(text.slice(0, start), mark, text.slice(start + find.value.length));
    }
    const status = tools.querySelector('[role=status]');
    const message = count ? `${active + 1} of ${count}` : find.value && 'No matches';
    // Setting the same text again would announce it again.
    if (status.textContent !== message) status.textContent = message;
    previous.disabled = next.disabled = count < 2;
    replace.disabled = all.disabled = !count;
  }

  function search(start = 0) {
    matches = [];
    const term = find.value;
    if (term) {
      let i = text.indexOf(term);
      while (i !== -1) {
        matches.push(i);
        i = text.indexOf(term, i + term.length);
      }
    }
    show(
      Math.max(
        0,
        matches.findIndex((i) => i >= start),
      ),
    );
  }

  find.oninput = () => search();
  clear.onclick = () => {
    find.value = '';
    find.focus();
    search();
  };
  previous.onclick = () => show(active - 1);
  next.onclick = () => show(active + 1);
  replace.onclick = () => {
    const i = matches[active];
    text = text.slice(0, i) + replacement.value + text.slice(i + find.value.length);
    search(i + replacement.value.length);
  };
  all.onclick = () => {
    text = text.replaceAll(find.value, () => replacement.value);
    search();
  };
  tools.onkeydown = (event) => {
    if (event.isComposing || !(event.target instanceof HTMLInputElement)) return;
    if (event.key === 'Escape' && event.target === find) clear.click();
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (event.target === find) (event.shiftKey ? previous : next).click();
    else if (!event.repeat) replace.click();
  };
  search();
</script>
```

## React

Pass the open editor's state and commands to the controlled bar. The
[gallery manuscript](../examples/gallery/FindReplace.example.tsx) uses the
[Highlight](highlight.md) splitter for literal, case-insensitive matches and keeps
a history of changes.

```tsx
import { useState } from 'react';
import { FindReplace } from '@slop2gether/react/find-replace';
import { splitHighlights } from '@slop2gether/theme/components/highlight.mjs';

export function Chapter() {
  const [text, setText] = useState('Mara waited. Mara waved.');
  const [query, setQuery] = useState('Mara');
  const [replacement, setReplacement] = useState('Nell');
  const [active, setActive] = useState(0);
  const parts = splitHighlights(text, query);
  const matches = parts.filter((part) => part.match);
  const current = matches[active];

  function replace(all: boolean) {
    setText(
      parts
        .map((part) => (part === current || (all && part.match) ? replacement : part.text))
        .join(''),
    );
    setActive(0);
  }

  return (
    <>
      <FindReplace
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setActive(0);
        }}
        replacement={replacement}
        onReplacementChange={setReplacement}
        matchCount={matches.length}
        activeIndex={active}
        onActiveIndexChange={setActive}
        onReplace={() => replace(false)}
        onReplaceAll={() => replace(true)}
      />
      <p className="s2g-highlight">
        {parts.map((part, i) => (part === current ? <mark key={i}>{part.text}</mark> : part.text))}
      </p>
    </>
  );
}
```

- **State** — Pass `query`, `replacement`, `matchCount` and a zero-based `activeIndex`.
  Update the two strings with `onQueryChange` and `onReplacementChange`. Select the first
  match on a new query. Use zero for both numbers when the query is empty or nothing matches.
  Reveal the active match on `onActiveIndexChange` without moving focus out of the bar.
- **Editing** — Apply `onReplace` to the current range and continue after the inserted
  text. Apply `onReplaceAll` to the original ranges in one undoable edit. An empty
  replacement deletes matched text. Recompute matches after changes and undo.
- **Search only** — Leave out `onReplace` and the other replacement props to hide the second row,
  for example in read-only text.
- **Keyboard** — Tab between controls. Enter in Find advances, Shift+Enter goes back,
  and navigation wraps. Escape in Find clears it. Enter in Replace with changes one match.
  Use Enter or Space on the buttons. Keep native undo in both inputs.
- **Localization** — Set `aria-label`, `findLabel`, `clearLabel`, `replacementLabel`,
  `previousLabel`, `nextLabel`, `replaceLabel` and `replaceAllLabel`.
  `formatCount(position, count)` gets a one-based position or zero for no matches.
- **Layout** — The fields sit above their actions when space runs short. On phones the labels stay
  beside the fields to leave room for the text. Set
  `--s2g-find-replace-gap` and `--s2g-find-replace-padding` on the group to adjust spacing.
