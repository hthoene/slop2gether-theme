# TableOfContents

Use this for one long page with headings that people jump between. Use
[SideNavigation](side-navigation.md) to move between pages and [Tabs](tabs.md) for independent
views. A short article needs neither.

## HTML

Wrap the links and the text they point to. Every link targets the `id` of a heading in the text.
One nested list gives a second level. Without JavaScript the links stay visible as a plain list.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-table-of-contents" id="guide">
    <nav aria-label="On this page">
      <button class="s2g-button" type="button"><span>On this page</span><span></span></button>
      <div>
        <strong>On this page</strong>
        <ol>
          <li>
            <a href="#soak">Soak the reeds</a>
            <ol>
              <li><a href="#water">Water temperature</a></li>
            </ol>
          </li>
          <li><a href="#weave">Weave the seat</a></li>
        </ol>
      </div>
    </nav>
    <div>
      <article class="s2g-prose">
        <h1>Reseat a chair</h1>
        <h2 id="soak">Soak the reeds</h2>
        <p>Coil one bundle at a time and hold it under the surface.</p>
        <h3 id="water">Water temperature</h3>
        <p>Use hand-warm water. Hot water leaves the reeds brittle.</p>
        <h2 id="weave">Weave the seat</h2>
        <p>Start at the front rail and keep the first strand slack.</p>
      </article>
    </div>
  </div>
</div>
<script type="module">
  import { connectTableOfContents } from '@slop2gether/theme/components/table-of-contents.mjs';

  const disconnect = connectTableOfContents(document.querySelector('#guide'));
</script>
```

Call `disconnect()` before removing the element. Keep the button and both of its `span` elements.
The button stays hidden until the script needs it.

## React

```tsx
import { Prose, TableOfContents } from '@slop2gether/react';

export function Guide() {
  return (
    <TableOfContents
      items={[
        { href: '#soak', label: 'Soak the reeds' },
        { href: '#weave', label: 'Weave the seat' },
      ]}
    >
      <Prose>
        <h1>Reseat a chair</h1>
        <h2 id="soak">Soak the reeds</h2>
        <p>Coil one bundle at a time and hold it under the surface.</p>
        <h2 id="weave">Weave the seat</h2>
        <p>Start at the front rail and keep the first strand slack.</p>
      </Prose>
    </TableOfContents>
  );
}
```

Pass nested links as `items` on an entry. Translate `label` (default “On this page”). The ref,
class and native attributes target the outer element.

## Keep the address

A followed link puts its `#id` into the address. If your app keeps its route there, pass
`onNavigate` and cancel the event. The page still scrolls to the section, moves focus to its
heading and marks the entry. The phone menu closes. Without `preventDefault()` the link works
as usual.

```tsx
import { Prose, TableOfContents } from '@slop2gether/react';

export function RoutedGuide({ openSection }: { openSection: (id: string) => void }) {
  return (
    <TableOfContents
      items={[
        { href: '#soak', label: 'Soak the reeds' },
        { href: '#weave', label: 'Weave the seat' },
      ]}
      onNavigate={(href, event) => {
        event.preventDefault();
        openSection(href.slice(1));
      }}
    >
      <Prose>
        <h1>Reseat a chair</h1>
        <h2 id="soak">Soak the reeds</h2>
        <p>Coil one bundle at a time and hold it under the surface.</p>
        <h2 id="weave">Weave the seat</h2>
        <p>Start at the front rail and keep the first strand slack.</p>
      </Prose>
    </TableOfContents>
  );
}
```

In plain HTML, pass the same function as an option:

```js
connectTableOfContents(document.querySelector('#guide'), {
  onNavigate(href, event) {
    event.preventDefault();
    history.pushState(null, '', '#/guide/' + href.slice(1));
  },
});
```

- `href` is the link's own value, such as `#weave`. `event` is the browser's click event, also
  in React.
- A press with a modifier key or the middle button skips `onNavigate`, so opening a section in a
  new tab stays native. The new tab gets the plain `#id`.
- When a page opens at a saved route or someone goes back, call `scrollIntoView()` on the heading
  in your router. `onNavigate` only covers presses on the links.

## Behavior

- From 44rem of available width the links stay beside the text while it scrolls. Below that they
  move into a bar above the text that names the current section and opens the full list.
- The section being read has `aria-current="location"` and a soft background. A followed link
  stays marked while its heading is visible, even if a short last section cannot reach the top.
- Tab moves through the links and Enter follows one. In the narrow layout Enter or Space opens
  the list. Escape, a tap outside or a followed link closes it.
- Jump targets inside the text stop below the bar. For a sticky page header, set
  `--s2g-table-of-contents-offset` to its height. Links and targets then stay clear of both.

## Local sizing

- `--s2g-table-of-contents-width` sets the column beside the text (default `14rem`).
- `--s2g-table-of-contents-gap` sets the space to the text (default `var(--s2g-space-10)`).
- `--s2g-table-of-contents-background` fills the narrow bar (default `var(--s2g-page)`). Match the
  surface behind the text.
- `--s2g-table-of-contents-offset` clears a sticky header (default `0px`).

Printing leaves the links out. Load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/table-of-contents.css` for standalone use.
