# CommandPalette

Use this modal for searchable application actions. For a short contextual list use
[ActionMenu](action-menu.md). For choosing a field value use [Combobox](combobox.md).
Load the full theme or combine `base.css` with `components/command-palette.css`, which
includes Dialog, SearchField, Button, IconButton, KeyboardShortcut and Highlight styles.

## HTML

This snapshot shows a filtered list. Supply the interactions below in application code or
use the React component. Keep IDs unique across instances.

```html
<div data-s2g-theme="keynote">
  <button class="s2g-button" type="button" aria-haspopup="dialog">Open commands</button>
  <dialog class="s2g-dialog s2g-command-palette" closedby="any" aria-labelledby="commands">
    <h2 class="s2g-dialog-title" id="commands">Newsletter commands</h2>
    <div class="s2g-search-field">
      <input
        class="s2g-text-field"
        type="search"
        autocomplete="off"
        aria-label="Search actions"
        placeholder="Search actions"
        value="status show delivery"
        aria-autocomplete="list"
        aria-controls="actions"
        aria-activedescendant="drafts"
        aria-describedby="keys"
      />
      <button type="button" aria-label="Clear search">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
        </svg>
      </button>
    </div>
    <div class="s2g-command-results" tabindex="-1">
      <div role="listbox" id="actions" aria-labelledby="commands">
        <div role="group" aria-labelledby="status-filter">
          <h3 role="presentation" id="status-filter">
            <span class="s2g-highlight">Filter by <mark>status</mark></span>
          </h3>
          <div
            role="option"
            aria-selected="false"
            aria-disabled="true"
            aria-label="Show sent issues"
            aria-describedby="sent-description sent-reason"
            id="sent"
          >
            <span>
              <span class="s2g-highlight"><mark>Show</mark> sent issues</span>
              <small id="sent-description">
                <span class="s2g-highlight"><mark>Delivery</mark> complete</span>
              </small>
            </span>
            <small id="sent-reason">Filter already active</small>
          </div>
          <div
            role="option"
            aria-selected="true"
            aria-label="Show draft issues"
            aria-describedby="draft-description draft-shortcut"
            id="drafts"
          >
            <span>
              <span class="s2g-highlight"><mark>Show</mark> draft issues</span>
              <small id="draft-description">
                <span class="s2g-highlight">No <mark>delivery</mark> date set</span>
              </small>
            </span>
            <kbd class="s2g-keyboard-shortcut" id="draft-shortcut">
              <span><kbd>Alt</kbd></span>
              <span> + <kbd>2</kbd></span>
            </kbd>
          </div>
        </div>
      </div>
      <div role="status"></div>
    </div>
    <div class="s2g-command-footer">
      <span>
        <span aria-live="polite" aria-atomic="true">
          <span class="s2g-command-count">1 of 2 available</span>
        </span>
        <span id="keys">↑ ↓ to navigate · Enter to run</span>
      </span>
      <button class="s2g-button" type="button">Close</button>
    </div>
  </dialog>
</div>
```

- Focus the trigger before calling `showModal()` so [Dialog](dialog.md) restores focus on
  dismissal. Keep search first in the tab order. Select the existing query on focus.
- Split the query on whitespace. Match every term against the command's group heading, label,
  description, visible disabled reason, keywords or shortcut in any order. Ignore case and treat
  punctuation literally.
- Pass the terms as an array to [Highlight](highlight.md) to mark matches in headings,
  labels, descriptions and disabled reasons.
  Underline matches in the active row to preserve its contrast. Start with the first enabled match.
  Clear search restores the full list and focuses the field.
- Wrap the label and optional `<small>` description in one `<span>`. Use the label as the
  accessible name and reference the description and shortcut or disabled reason with
  `aria-describedby`. Keep the shortcut or reason outside the span so it can wrap below.
- Optionally wrap related options in a `role="group"` labelled by its visible heading.
  Hide groups without matches. Keep ungrouped options directly in the listbox.
- When the trimmed query is empty, optionally show pinned commands first, followed by recent
  commands, then the remaining options. Show each command once. Restore the usual groups when
  filtering. While the recent group is visible, you can offer a “Clear history” button in the
  footer outside the listbox. Keep pinned commands in place and focus search without closing
  the dialog or running a command.
- For editable pins, place a named `role="toolbar"` with `aria-orientation="vertical"` after
  the listbox. Add one [IconButton](icon-button.md) per match with `s2g-command-pin`,
  `data-pinned` and an accessible name that includes the command. Align buttons using one-based
  grid rows, counting each heading and option. Span each group across its heading and options
  and both the listbox and toolbar across all rows.
- Give only the active command’s pin (or the first pin if all commands are unavailable)
  `tabindex="0"`. While inside the toolbar, move this tab stop with focus. Use `tabindex="-1"`
  for all other pins. Leave Tab and Shift+Tab to the browser.
- With focus in search, Up and Down wrap through enabled actions across groups.
  Keep `aria-activedescendant` and `aria-selected` in sync and scroll the active option into view.
  Preserve IME composition.
- Keep disabled matches visible with `aria-disabled="true"`, `aria-selected="false"` and a text
  label. Ignore clicks and taps on them. If no enabled match remains, remove
  `aria-activedescendant` and ignore Enter. When all matches are disabled, replace
  the keyboard hint with a polite announcement. Use the empty message only for zero matches.
- To lock the palette, mark every option, pin and history button with `aria-disabled="true"`.
  Block activation in their handlers and in application shortcuts. Keep search and dismissal
  available by leaving the dialog itself enabled.
- Enter runs the active action. Clicking or tapping runs the chosen enabled row. Close before
  dispatching the command so the action can move focus to its destination.
- Escape overrides [SearchField](search-field.md) clearing. Call `requestClose()` for Escape
  and Close. A backdrop click or tap also cancels. Never dispatch commands from a close event.
- Set `--s2g-dialog-width` and `--s2g-command-results-height` (default five rows) locally.
  Keep the results area stable while filtering. Let long labels wrap and scroll results
  independently. Reduced motion skips the dialog fade and row transitions.

## React

```tsx
import { useRef, useState } from 'react';
import { Button, CommandPalette } from '@slop2gether/react';

export function Issues() {
  const palette = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState('Sent');
  const [pinned, setPinned] = useState(['Calendar']);
  const [recent, setRecent] = useState(['Sent']);
  return (
    <div data-s2g-theme="daylight">
      <Button
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          palette.current?.showModal();
        }}
      >
        Open commands
      </Button>
      <CommandPalette
        ref={palette}
        label="Newsletter commands"
        items={[
          { value: 'Calendar', label: 'Open calendar', group: 'Navigate' },
          {
            value: 'Sent',
            label: 'Show sent issues',
            description: 'Delivery complete',
            group: 'Filter by status',
            keywords: 'published',
            disabled: view === 'Sent',
            disabledReason: 'Filter already active',
          },
          {
            value: 'Drafts',
            label: 'Show draft issues',
            description: 'No delivery date set',
            group: 'Filter by status',
            shortcut: ['Alt', '2'],
            disabled: view === 'Drafts',
          },
        ]}
        pinnedValues={pinned}
        onPinnedValuesChange={setPinned}
        recentValues={recent}
        onClearRecent={() => setRecent([])}
        formatResults={(total, available) => `${available} of ${total} available`}
        onAction={(value) => {
          setView(value);
          setRecent((previous) =>
            [value, ...previous.filter((item) => item !== value)].slice(0, 2),
          );
        }}
      />
      <p role="status">Current view: {view}</p>
    </div>
  );
}
```

Set `group` to a localized heading on each related item. Ungrouped actions appear first,
followed by groups in order of first appearance. Actions keep their order within each group.
Omit `group` on all items for a flat list. Searching for “status” shows every command in
“Filter by status”. Searching for “status issues published” finds only “Show sent issues”
through its keyword and highlights “status” in the heading and “issues” in the label.

Use `description` for a short second line that distinguishes similar commands. Searching for
“show delivery” highlights “Show” in both labels and “delivery” in both descriptions.
Keep synonyms that do not need to be displayed in `keywords`.

Set `ignoreAccents` to match “cafe” with “Café” in labels, group headings, descriptions,
keywords and visible disabled reasons. Highlights keep the original spelling. You can combine
text and shortcuts, as in “cafe Alt+2”. Shortcut keys and spoken names always retain their
accents. By default, accents matter in all fields.

Pass `pinnedValues` and `recentValues` in display order. With an empty or whitespace-only query,
pinned commands appear above recent commands, then ungrouped actions and the usual groups follow.
The first occurrence wins within and across both lists. Unknown values are ignored and disabled
commands stay visible. Localize the headings with `pinnedLabel` (default “Pinned”) and
`recentLabel` (default “Recently used”). Search uses the original groups and their headings.

The application controls pins and history, including persistence and updates from shortcuts.
Pass `onPinnedValuesChange` to let users pin and unpin any result, including disabled commands.
Tab into the vertical toolbar at the active command’s pin, or the first pin if none is active.
Up and Down wrap through all pins without changing the active command. Tab or Shift+Tab leaves
the toolbar. Localize its name with `pinToolbarLabel` and its keyboard instructions with `pinHint`.

Click or tap a pin, or press Enter or Space on it. The callback receives a new array
with the command added at the end or removed. Focus returns to search. The palette keeps
the query, active command and history without running an action. Use
`formatPinLabel(label, pinned)` to translate the button name and tooltip (by default “Pin”
or “Unpin” followed by the command label). Omit the callback to hide the buttons.

Pass `onClearRecent` to offer a button only when the recent group is visible. Clear
`recentValues` in the callback and keep `pinnedValues` and `items` intact.
Localize the button with `clearRecentLabel` (default “Clear history”).

Pass `formatResults(total, available)` to show a localized count in the footer. Each matching
command counts once, including pinned and recent commands. Group headings do not count. Only enabled
commands contribute to `available`. When all matches are disabled, the same live region announces
the count and `unavailableMessage` together. With no matches, only `emptyMessage` is announced.
Omit the formatter to hide the count.

Use `shortcut: ['Alt', '2']` for one combination or `shortcut: [['Ctrl', 'K'], ['R']]` for
Ctrl + K followed by R. Show only existing application bindings. In HTML, place
the [KeyboardShortcut](keyboard-shortcut.md) after the label inside the option. The hint wraps
below the label when space is tight. Shortcut hints add no key bindings or focus stops.
Pass `shortcutLabels={{ keyNames: { Alt: 'Alt key' }, then: 'then' }}` to `CommandPalette` to
localize spoken key names and the visible and spoken step separator in recent and filtered results.

Search by whole key symbols or words in `keyNames` to avoid partial matches such as “ct” for
“Ctrl”. With `Ctrl` named “Control”, try “Ctrl+K R”, “Control + K then R” or “Control” to find
the sequence above. Spaces around “+” are optional when matching a combination. Combine
shortcut terms with text, such as “draft Alt+2”.

Set `aria-disabled={true}` or `aria-disabled="true"` on `CommandPalette` to lock all commands,
pins and history. The palette reports zero available commands and skips `onAction`,
`onPinnedValuesChange` and `onClearRecent`. Search stays editable. Escape, Close and backdrop
dismissal preserve the query. Guard application shortcuts with the same lock.

Set `disabled: true` to keep an unavailable command searchable. Supply a short, localized
`disabledReason` to replace its shortcut and describe the option to screen readers. With “Sent”
selected, “sent active” highlights “sent” in the label and “active” in the reason. Enabled commands
ignore the reason. A missing or blank reason falls back to `unavailableLabel` (default “Unavailable”),
which the search ignores. Apply the same disabled guard to application shortcuts.
Use unique, stable string values. The application owns permissions and confirmation for destructive
commands. The ref targets the native dialog. Keeping it mounted retains the query between uses.
Localize `label`, `searchLabel`, `clearLabel`, `closeLabel`, `emptyMessage`, `unavailableLabel`,
`unavailableMessage` and `hint` along with the items.

### Search on a server

Use this when the entries are too many to pass along. `items` are still filtered by the palette.
`results` appear below them exactly in the given order, even if no text matches the query.

```tsx
import { useRef, useState } from 'react';
import { Button, CommandPalette, type CommandPaletteItem } from '@slop2gether/react';

export function Archive({
  findIssues,
  onAction,
}: {
  findIssues: (query: string, signal: AbortSignal) => Promise<CommandPaletteItem[]>;
  onAction: (value: string) => void;
}) {
  const palette = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController>(undefined);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CommandPaletteItem[]>([]);
  const [state, setState] = useState<'ready' | 'loading' | 'error'>('ready');

  function finish(found: CommandPaletteItem[], next: 'ready' | 'error') {
    setResults(found);
    setState(next);
  }

  function search(text: string, delay = 200) {
    setQuery(text);
    request.current?.abort();
    if (!text.trim()) return finish([], 'ready');
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setState('loading');
    const timer = setTimeout(async () => {
      try {
        const found = await findIssues(text.trim(), signal);
        if (!signal.aborted) finish(found, 'ready');
      } catch {
        if (!signal.aborted) finish([], 'error');
      }
    }, delay);
    signal.addEventListener('abort', () => clearTimeout(timer));
  }

  return (
    <div data-s2g-theme="daylight">
      <Button aria-haspopup="dialog" onClick={() => palette.current?.showModal()}>
        Search the archive
      </Button>
      <CommandPalette
        ref={palette}
        label="Newsletter archive"
        items={[{ value: 'write', label: 'Write a new issue', group: 'Commands' }]}
        results={results}
        loading={state === 'loading'}
        error={state === 'error'}
        onQueryChange={search}
        onRetry={() => search(query, 0)}
        onClose={() => request.current?.abort()}
        onAction={onAction}
      />
    </div>
  );
}
```

- `onQueryChange(query)` receives the untrimmed text on every edit, including clearing, and again
  with the kept query each time the palette opens. Cancel open requests in `onClose`.
- The application delays and cancels requests. Check `signal.aborted` after every wait, so a late
  answer never replaces a newer one even if the server ignores the cancellation.
- Set `loading` in `onQueryChange` itself, before any delay. Until it ends, the palette shows
  `loadingMessage` (default “Searching…”) in the footer and never the empty message. Keep passing
  the earlier `results` meanwhile, so the list does not collapse.
- Set `error` after a failure to show `errorMessage` (default “Search failed.”) and, with
  `onRetry`, a button named by `retryLabel` (default “Try again”). Enter also retries while no
  entry is active. Focus stays in search.
- Give `results` a `group` when you combine them with commands. Neighbors with the same group share
  one heading. Entries that also appear in `items` are shown once, at their place in `items`.
- To pin a result or list it as recent, keep the whole entry in `items`. The empty query then finds
  it without a request.
- The first matching command is active at once. Without one, the first result becomes active when the
  answer arrives. During loading or after an error, results of the earlier query are active only
  if chosen with the arrow keys. A chosen entry stays active for as long as it is listed.
- For 300 ms after an answer changes the active entry, Enter does nothing. A key pressed
  for the previous entry can't run the new one. Tests that press Enter should wait as well.
- With `results` or `loading`, the footer always shows a count. Replace its wording
  with `formatResults`. One live region announces loading and the count.

In HTML, set `aria-busy="true"` on the search input during a search, followed by an empty
`role="status"` after the clear button for the spinner. Announce loading in the footer. Put errors
with their retry button in the `role="status"` after the listbox and set `data-state="error"`.
