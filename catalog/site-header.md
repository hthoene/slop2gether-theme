# SiteHeader

Put the site name or logo and main navigation before `main`. Use a [PageHeader](page-header.md)
inside `main` for the title and actions of the current page. For a persistent side panel with
groups, use [SideNavigation](side-navigation.md).

## HTML

Load `base.css` and `components/site-header.css`. The latter includes the button and
[Popover](popover.md) styles. Keep the home link first, followed by a named navigation landmark
with the menu button and a single group of text links.

```html
<div data-s2g-theme="daylight">
  <header class="s2g-site-header" data-s2g-popover-anchor>
    <a href="/">Folio Bindery</a>
    <nav aria-label="Main">
      <button class="s2g-button" type="button">Menu</button>
      <div>
        <a href="/repairs">Book repairs</a>
        <a href="/workshops" aria-current="page">Workshops</a>
        <a href="/albums">Custom albums</a>
        <a href="/visit">Visit</a>
      </div>
    </nav>
  </header>
</div>
<script type="module">
  import { connectSiteHeader } from '@slop2gether/theme/components/site-header.mjs';

  const disconnect = connectSiteHeader(document.querySelector('.s2g-site-header'));
</script>
```

Connect once per header in a browser with the Popover API and call `disconnect()` before
removing it. Without the script, the links wrap and the button stays hidden.

## React

```tsx
import { SiteHeader } from '@slop2gether/react/site-header';

export function BinderyHeader({ path }: { path: string }) {
  const pages = [
    { href: '/repairs', label: 'Book repairs' },
    { href: '/workshops', label: 'Workshops' },
    { href: '/albums', label: 'Custom albums' },
    { href: '/visit', label: 'Visit' },
  ];

  return (
    <SiteHeader
      brand={{ href: '/', label: 'Folio Bindery' }}
      navigationLabel="Main"
      menuLabel="Menu"
      links={pages.map((page) => ({
        ...page,
        'aria-current': page.href === path ? 'page' : undefined,
      }))}
    />
  );
}
```

Use unique destinations and short text labels. Mark only the current page with
`aria-current="page"` for an underline and screen reader announcement. Pass a logo with
meaningful alt text as `brand.label` if it replaces the site name. Localize `navigationLabel`
and `menuLabel` (default “Menu”). The ref and native header attributes target the `header`.
The brand and links accept native anchor attributes and handlers.

## Behavior

- The header measures the brand, link labels and gaps against its own available width.
  Adjust `--s2g-site-header-gap` between brand and navigation, `--s2g-site-header-link-gap`
  between links and `--s2g-popover-width` for the compact menu.
- Press Enter or Space on the button, then Tab or Shift+Tab through the same links in document
  order. Enter follows a link. Escape closes the menu and restores focus to the button.
  Clicking outside or moving focus away also closes it.
- When the links no longer fit, focus on a link moves to the menu button. When they fit again,
  the menu closes and focus returns to the corresponding link, falling back to the current
  page or first link. Resizing leaves focus elsewhere alone.
