# AppShell

Use the shell once per window for work apps such as an order desk, an inbox or an editor. The page
itself never scrolls. For websites and forms, use [PageLayout](page-layout.md).

## React

```tsx
import { useState } from 'react';
import {
  AppShell,
  Button,
  DescriptionList,
  PageHeader,
  ResizablePanels,
  SearchField,
  SidebarItem,
} from '@slop2gether/react';

const boats = [
  { id: 'heron', name: 'Heron', berth: 'A4', due: '12 March' },
  { id: 'curlew', name: 'Curlew', berth: 'B1', due: '20 March' },
];

export function BoatYard() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(boats[0]);
  const matches = boats.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div data-s2g-theme="daylight">
      <AppShell
        fill
        header={
          <>
            <strong>Reed Lane Boatyard</strong>
            <SearchField
              aria-label="Search boats"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </>
        }
        navigation={{
          label: 'Yard',
          items: (
            <>
              <SidebarItem href="#boats" aria-current="page" count={boats.length}>
                Boats
              </SidebarItem>
              <SidebarItem href="#parts">Parts</SidebarItem>
            </>
          ),
        }}
      >
        <PageHeader heading="Boats" actions={<Button variant="primary">Add a boat</Button>} />
        <ResizablePanels firstLabel="Boats" secondLabel="Details">
          <ul>
            {matches.map((boat) => (
              <li key={boat.id}>
                <Button
                  aria-pressed={boat === selected}
                  variant={boat === selected ? 'primary' : undefined}
                  onClick={() => setSelected(boat)}
                >
                  {boat.name}
                </Button>
              </li>
            ))}
          </ul>
          <DescriptionList
            items={[
              { id: 'berth', label: 'Berth', value: selected.berth },
              { id: 'due', label: 'Back in the water', value: selected.due },
            ]}
          />
        </ResizablePanels>
      </AppShell>
    </div>
  );
}
```

- **Header** — One wrapping row for the product name, search and global controls. The first and last
  items sit at the edges and a search field takes the space between them. Start with the name and
  wrap it in an element, so that it shares the first row with the menu button on phones.
- **Navigation** — Takes the props of [SideNavigation](side-navigation.md) without `children`. Below
  720 pixels of shell width it becomes a button with a side panel. Omit it for a single view.
- **Menu button** — Sits at the start of the header, before the name. It shows an icon there, with
  `label` as its accessible name and tooltip, and the dot for `dirty`. Without a header it has a bar
  of its own above the view, with a visible label.
- **View** — The children form the `main` element, stacked with even gaps. It scrolls on its own.
  Set `mainId` as the target of a [SkipLink](skip-link.md).
- **Fill** — With `fill`, the last child takes the remaining height and scrolls inside instead. Use
  it for [ResizablePanels](resizable-panels.md), a [DataTable](data-table.md) or a canvas. In windows
  too low for its minimum height, the view scrolls again.
- **Footer** — Holds a [StatusBar](status-bar.md) or a short notice.
- **Messages** — Add a [Toast](toast.md#keep-it-at-a-fixed-place) with `fixed` to the children. It floats
  above the footer and takes no space in the view, also with `fill`.
- **On phones** — For apps with a few main screens, use [BottomNavigation](bottom-navigation.md) or
  [MobileNavigationStack](mobile-navigation-stack.md) instead.

## HTML

Load `base.css` and `components/app-shell.css`, which includes the styles for the navigation and
the menu button. Without navigation, leave out the menu, the `s2g-side-navigation` element and the
script, and let `main` follow the header directly.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-app-shell">
    <header class="s2g-app-shell-header">
      <div class="s2g-app-shell-menu" id="yard-menu" hidden>
        <button
          type="button"
          class="s2g-button s2g-icon-button"
          aria-label="Yard"
          aria-haspopup="dialog"
          aria-controls="yard-dialog"
        >
          <span aria-hidden="true">
            <svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5">
              <path d="M1 3h14M1 8h14M1 13h14" />
            </svg>
          </span>
        </button>
        <span class="s2g-tooltip" popover="manual" aria-hidden="true"><span>Yard</span></span>
      </div>
      <strong>Reed Lane Boatyard</strong>
      <button class="s2g-button" type="button">Sign out</button>
    </header>
    <div class="s2g-side-navigation" id="yard">
      <div class="s2g-side-navigation-panel">
        <dialog
          class="s2g-dialog"
          id="yard-dialog"
          aria-label="Yard"
          data-placement="start"
          closedby="any"
        >
          <div class="s2g-side-navigation-header">
            <strong>Yard</strong>
            <button type="button" class="s2g-button">Close</button>
          </div>
        </dialog>
        <nav aria-label="Yard">
          <a class="s2g-sidebar-item" href="#boats" aria-current="page"><span>Boats</span></a>
          <a class="s2g-sidebar-item" href="#parts"><span>Parts</span></a>
        </nav>
      </div>
      <div>
        <main class="s2g-app-shell-main">
          <h1 class="s2g-typography" data-variant="title">Boats</h1>
          <p>Two boats are ashore this week.</p>
        </main>
      </div>
    </div>
    <div class="s2g-app-shell-footer">Tide tables updated at 06:00</div>
  </div>
</div>
<script type="module">
  import { connectDialog } from '@slop2gether/theme/components/dialog.mjs';
  import { connectTooltip } from '@slop2gether/theme/components/tooltip.mjs';

  const layout = document.querySelector('#yard');
  const panel = layout.firstElementChild;
  const nav = panel.querySelector('nav');
  const dialog = panel.querySelector('dialog');
  const menu = document.querySelector('#yard-menu');
  const trigger = menu.querySelector('button');
  connectDialog(dialog);
  connectTooltip(trigger, trigger.nextElementSibling);
  trigger.onclick = () => {
    trigger.focus();
    dialog.showModal();
  };
  dialog.querySelector('button').onclick = () => dialog.requestClose();
  nav.onclick = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('a[href]:not([target], [download])')) dialog.close();
  };
  new ResizeObserver(([entry]) => {
    const compact = entry.contentRect.width < 720;
    if (compact === layout.hasAttribute('data-compact')) return;
    const { activeElement } = document;
    const focusInside = panel.contains(activeElement) || activeElement === trigger;
    dialog.close();
    layout.toggleAttribute('data-compact', compact);
    menu.hidden = !compact;
    (compact ? dialog : panel).append(nav);
    if (focusInside) (compact ? trigger : nav.querySelector('a[aria-current="page"], a')).focus();
  }).observe(layout.parentElement);
</script>
```

For unsaved changes, set `data-dirty` and `aria-description` on the menu button as described for
[SideNavigation](side-navigation.md#html). That page also covers links in groups.

Add `data-fill` to the shell for the same effect as `fill` in React.

## Adjust the shell

| CSS variable               | Default              | Purpose                                        |
| -------------------------- | -------------------- | ---------------------------------------------- |
| `--s2g-app-shell-height`   | `100dvh`             | Height, for example `100%` inside another view |
| `--s2g-app-shell-padding`  | `var(--s2g-space-4)` | Space around the header row and the view       |
| `--s2g-app-shell-gap`      | `var(--s2g-space-4)` | Space between the children of the view         |
| `--s2g-app-shell-fill-min` | `20rem`              | Lowest height of the last child with `fill`    |
