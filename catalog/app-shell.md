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
  items sit at the edges and a search field takes the space between them.
- **Navigation** — Takes the props of [SideNavigation](side-navigation.md) without `children`. Below
  720 pixels of shell width it becomes a button with a side panel. Omit it for a single view.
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

Load `base.css` and `components/app-shell.css`, which includes the SideNavigation styles. Put the
markup and script from [SideNavigation](side-navigation.md#html) between the header and footer and
make its second child the `main` element. Without navigation, `main` follows the header directly.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-app-shell">
    <header class="s2g-app-shell-header">
      <strong>Reed Lane Boatyard</strong>
      <button class="s2g-button" type="button">Sign out</button>
    </header>
    <main class="s2g-app-shell-main">
      <h1 class="s2g-typography" data-variant="title">Boats</h1>
      <p>Two boats are ashore this week.</p>
    </main>
    <div class="s2g-app-shell-footer">Tide tables updated at 06:00</div>
  </div>
</div>
```

Add `data-fill` to the shell for the same effect as `fill` in React.

## Adjust the shell

| CSS variable               | Default              | Purpose                                        |
| -------------------------- | -------------------- | ---------------------------------------------- |
| `--s2g-app-shell-height`   | `100dvh`             | Height, for example `100%` inside another view |
| `--s2g-app-shell-padding`  | `var(--s2g-space-4)` | Space around the header row and the view       |
| `--s2g-app-shell-gap`      | `var(--s2g-space-4)` | Space between the children of the view         |
| `--s2g-app-shell-fill-min` | `20rem`              | Lowest height of the last child with `fill`    |
