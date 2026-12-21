# EmptyState

Show an empty state in place of a list once loading succeeds and there are no items to show.
Keep the surrounding navigation and filters available. Handle loading and errors separately.
Load the theme or combine the base and `components/empty-state.css` with the styles for any
controls in the example.

## Empty list

Name what is missing and explain when it will appear. Omit the action if the reader can only
wait. If they can add the first item, put a [Button](button.md) such as “Add subscriber”
inside a `div.s2g-empty-state-action` after the description. Use a link for navigation.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-empty-state">
    <span class="s2g-empty-state-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    </span>
    <h2 class="s2g-empty-state-title">No subscribers yet</h2>
    <p class="s2g-empty-state-description">
      New subscribers will appear here after they confirm their email address.
    </p>
  </div>
</div>
```

## No search results in React

Keep the query visible. Clear it only on request, preserving other filters and drafts.
Use `compact` (HTML `data-compact`) directly below a search field to align the message with the
start of the field. Echo the search term and suggest available options. Use one persistent status
region for the count or the empty state. Keep the action outside that region.

```tsx
import { useRef, useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { EmptyState } from '@slop2gether/react/empty-state';
import { TextField } from '@slop2gether/react/text-field';

const subscribers = ['Ada Chen', 'Sam Ellis', 'Jo Park'];

export function SubscriberSearch() {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim();
  const matches = subscribers.filter((name) => name.toLowerCase().includes(term.toLowerCase()));

  function clearSearch() {
    setQuery('');
    input.current?.focus();
  }

  return (
    <div data-s2g-theme="keynote">
      <label>
        Search subscribers
        <TextField
          type="search"
          ref={input}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </label>
      <div role="status">
        {matches.length ? (
          `Results: ${matches.length}`
        ) : (
          <EmptyState
            compact
            heading={`No subscribers for “\u2068${term}\u2069”`}
            description="Try a first name or part of a last name."
          />
        )}
      </div>
      {matches.length ? (
        <ul>
          {matches.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ) : (
        <Button onClick={clearSearch}>Show all subscribers</Button>
      )}
    </div>
  );
}
```

- **Structure** — Match the page outline with `headingAs` (default `h2`). Use inline content for
  `description`. The optional `icon` is decorative and hidden from assistive technology. Native
  attributes and the forwarded ref target the outer div.
- **Keyboard** — Leave focus in the search field while typing. Tab reaches the optional action.
  Enter activates a link or button. Space also activates a button. If clearing removes the
  button, return focus to the search field.
- **Layout** — Text and actions wrap without a fixed height. Adjust `--s2g-empty-state-width`
  (description limit, default `42ch`) or `--s2g-empty-state-padding` (block padding, default
  `var(--s2g-space-8)` or zero in compact mode) on a single instance or its container.
