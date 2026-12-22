# MobileSearch

Use a compact action in a [MobileAppBar](mobile-app-bar.md) to look up an item without
leaving a draft. Use [SearchField](search-field.md) alone to filter a list in place.
Load the base and `components/mobile-search.css`. It includes the app bar, search field
and [Dialog](dialog.md) styles.

## HTML

Keep the opener and the screen mounted. Call `showModal()` from the opener to enter
the search view. This small example looks up harbour recordings by location.

```html
<div data-s2g-theme="keynote">
  <button type="button" id="find-track" aria-haspopup="dialog">Find recording</button>
  <output id="track"></output>
  <dialog class="s2g-dialog s2g-mobile-search" aria-label="Find recording" closedby="any">
    <header class="s2g-mobile-app-bar">
      <button type="button" aria-label="Back">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M11 5l-7 7 7 7M4 12h16" />
        </svg>
      </button>
      <div class="s2g-search-field">
        <input
          class="s2g-text-field"
          type="search"
          placeholder="Find recording"
          aria-label="Find recording"
          autocomplete="off"
          enterkeyhint="search"
          autofocus
        />
        <button type="button" aria-label="Clear search">×</button>
      </div>
    </header>
    <div class="s2g-mobile-search-list">
      <div role="status"></div>
      <div id="queries">
        <h2>Recent searches</h2>
        <ul>
          <li>
            <button type="button">Pier</button>
            <button type="button" aria-label="Remove Pier from recent searches">×</button>
          </li>
        </ul>
        <h2>Locations</h2>
        <ul>
          <li><button type="button">Quay</button></li>
        </ul>
      </div>
      <ul id="matches"></ul>
    </div>
  </dialog>
</div>
<script type="module">
  import { connectDialog } from '@slop2gether/theme/components/dialog.mjs';

  const opener = document.querySelector('#find-track');
  const dialog = document.querySelector('.s2g-mobile-search');
  connectDialog(dialog);
  const field = dialog.querySelector('input');
  const queries = dialog.querySelector('#queries');
  const matches = dialog.querySelector('#matches');
  const tracks = ['Fog bell at the pier', 'Ferry horn at the quay'];

  function search(value) {
    field.value = value;
    field.focus();
    const text = value.trim().toLowerCase();
    queries.hidden = Boolean(text);
    matches.replaceChildren();
    for (const track of tracks) {
      if (!text || !track.toLowerCase().includes(text)) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = track;
      button.onclick = () => {
        document.querySelector('#track').value = track;
        dialog.close();
      };
      matches.appendChild(document.createElement('li')).append(button);
    }
    dialog.querySelector('[role=status]').textContent = text
      ? `Results ${matches.childElementCount}`
      : '';
  }

  opener.onclick = () => {
    opener.focus({ preventScroll: true });
    dialog.showModal();
  };
  dialog.querySelector('header > button').onclick = () => dialog.requestClose();
  dialog.querySelector('input + button').onclick = () => search('');
  field.oninput = () => search(field.value);
  field.onkeydown = (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.requestClose();
    }
    if (event.key === 'Enter') matches.querySelector('button')?.focus();
  };
  for (const button of queries.querySelectorAll('li > button:first-child')) {
    button.onclick = () => search(button.textContent);
  }
  queries.querySelector('button + button').onclick = (event) => {
    field.focus();
    const list = event.currentTarget.closest('ul');
    list.previousElementSibling.remove();
    list.remove();
  };
</script>
```

## React

```tsx
import { useRef, useState } from 'react';
import { MobileSearch } from '@slop2gether/react/mobile-search';

const tracks = ['Fog bell at the pier', 'Ferry horn at the quay'];

export function TrackPicker() {
  const view = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(['Pier']);
  const [track, setTrack] = useState('');
  const matches = tracks.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          view.current?.showModal();
        }}
      >
        Find recording
      </button>
      <output>{track}</output>
      <MobileSearch
        ref={view}
        label="Find recording"
        query={query}
        onQueryChange={setQuery}
        recent={recent}
        onRemove={(term) => setRecent((items) => items.filter((item) => item !== term))}
        onSearch={(term) =>
          setRecent((items) => [term, ...items.filter((item) => item !== term)].slice(0, 4))
        }
        suggestions={['Quay']}
        results={matches.map((label) => ({ value: label, label }))}
        onSelect={setTrack}
      />
    </>
  );
}
```

- **State** — Keep the query, recent searches and matching logic in the app. Supply unique
  nonempty terms per group, stable result values and optional `detail` text. Show recent
  searches and suggestions for an empty query. Typing updates results immediately.
  Set `loading` while waiting for matches and discard stale responses.
- **History** — `onSearch` receives the term on Enter, on choosing a query and when selecting
  a result. Deduplicate and limit history. Avoid recording sensitive queries. Removing a
  term calls `onRemove` and returns focus to the input.
  The [gallery example](../examples/gallery/MobileSearch.example.tsx)
  keeps history in memory.
- **Keyboard** — Tab between actions. Enter in the field focuses the first available result.
  Enter or Space on a result closes the dialog and sends its value to `onSelect`.
  Clear resets the field. Back, Escape and backdrop dismissal preserve the query and return
  focus to the opener. Keep the dialog outside any form that could submit on Enter.
- **Labels** — Translate `label`, `backLabel`, `clearLabel`, `recentLabel`, `suggestionsLabel`
  and `loadingMessage`. Use `removeLabel(term)` and `formatResults(count)` for dynamic text.
- **Size** — The list scrolls under the search bar. On phones the view fills the screen.
  Adjust `--s2g-mobile-search-width` on wider screens and `--s2g-mobile-search-padding` for
  list insets. React also tracks the visible viewport as the keyboard opens.
