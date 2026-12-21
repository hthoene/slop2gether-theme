# SiteFooter

Place the site footer after `main` so it serves as the page's content information landmark.
Give its navigation a distinct name. Group destinations by what visitors need to do and
keep the most useful group first. For links within a workspace, see
[SideNavigation](side-navigation.md).

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/site-footer.css`.
The footer stylesheet includes [TextLink](text-link.md). Put optional site information in
one direct `div`. Inside `nav`, use one `div` per group with a heading and a list of links.

```html
<div data-s2g-theme="daylight">
  <footer class="s2g-site-footer">
    <div>
      <strong>Mill Yard Pottery</strong><br />
      Studio 7, 18 Mill Street<br />
      Tuesday to Saturday, 10 am to 6 pm
    </div>
    <nav aria-label="Pottery studio">
      <div>
        <h2>Plan a visit</h2>
        <ul>
          <li><a class="s2g-text-link" href="/directions">From the station</a></li>
          <li><a class="s2g-text-link" href="/access">Step-free entrance</a></li>
        </ul>
      </div>
      <div>
        <h2>Classes</h2>
        <ul>
          <li><a class="s2g-text-link" href="/wheel">Throwing on the wheel</a></li>
          <li><a class="s2g-text-link" href="/glaze">Mixing and testing ceramic glazes</a></li>
        </ul>
      </div>
    </nav>
  </footer>
</div>
```

## React

```tsx
import { SiteFooter } from '@slop2gether/react/site-footer';

<SiteFooter
  navigationLabel="Pottery studio"
  groups={[
    {
      heading: 'Plan a visit',
      links: [
        { href: '/directions', children: 'From the station' },
        { href: '/access', children: 'Step-free entrance' },
      ],
    },
    {
      heading: 'Classes',
      links: [
        { href: '/wheel', children: 'Throwing on the wheel' },
        { href: '/glaze', children: 'Mixing and testing ceramic glazes' },
      ],
    },
  ]}
>
  <strong>Mill Yard Pottery</strong>
  <br />
  Studio 7, 18 Mill Street
  <br />
  Tuesday to Saturday, 10 am to 6 pm
</SiteFooter>;
```

The footer receives native attributes and the ref. Pass site information as children.
Use unique group headings and a unique `href` per link within each group. Each link accepts
`TextLinkProps`, including `aria-current="page"` for the current route. Empty groups are
omitted. Choose `headingAs` from `h2` (default) through `h6` to fit the page outline.

## Layout and keyboard

As space narrows, navigation moves below the site information. Groups wrap in source
order and eventually stack. Set `--s2g-site-footer-group-width` on the footer to adjust
the preferred minimum column width (default `12rem`). Long labels wrap within a column.
Tab and Shift+Tab move between links in document order. Enter follows the focused link.
