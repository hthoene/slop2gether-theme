# ContactSection

Help visitors reach one location. Lead with the reason to get in touch, such as collecting
an order. Include directions in the introduction and put only contact information inside
`address`. Say which service the hours cover. Omit the hours block when no schedule is available.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/contact-section.css`.
The latter includes [Section](section.md), [ResponsiveGrid](responsive-grid.md),
[TextLink](text-link.md) and [DescriptionList](description-list.md).

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-contact-section">
    <header>
      <h2 class="s2g-section-title">Collect your prints</h2>
      <p class="s2g-section-intro">
        Bring your order number to the blue door beside the loading bay.
      </p>
    </header>
    <div>
      <div class="s2g-responsive-grid">
        <address>
          <strong>North Pier Print Room</strong><br />
          Unit 4, 12 Press Lane<br />
          Brighton BN1 1AA
          <ul>
            <li>
              <a class="s2g-text-link" href="mailto:prints@northpier.example"
                >prints@northpier.example</a
              >
            </li>
            <li><a class="s2g-text-link" href="tel:+441632960042">+44 1632 960042</a></li>
          </ul>
        </address>
        <div>
          <strong>Collection hours</strong>
          <dl class="s2g-description-list">
            <div>
              <dt>Tuesday–Friday</dt>
              <dd>10:00–18:00</dd>
            </div>
            <div>
              <dt>Saturday</dt>
              <dd>10:00–14:00</dd>
            </div>
            <div>
              <dt>Sunday &amp; Monday</dt>
              <dd>Closed</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </section>
</div>
```

## React

```tsx
import { ContactSection } from '@slop2gether/react/contact-section';

<ContactSection
  heading="Collect your prints"
  intro="Bring your order number to the blue door beside the loading bay."
  address={
    <>
      <strong>North Pier Print Room</strong>
      <br />
      Unit 4, 12 Press Lane
      <br />
      Brighton BN1 1AA
    </>
  }
  links={[
    { href: 'mailto:prints@northpier.example', children: 'prints@northpier.example' },
    { href: 'tel:+441632960042', children: '+44 1632 960042' },
  ]}
  hours={{
    label: 'Collection hours',
    items: [
      { id: 'weekdays', label: 'Tuesday–Friday', value: '10:00–18:00' },
      { id: 'saturday', label: 'Saturday', value: '10:00–14:00' },
      { id: 'closed', label: 'Sunday & Monday', value: 'Closed' },
    ],
  }}
/>;
```

Use `headingAs` to fit the document outline (default `h2`). Native attributes and the ref
target the section. Pass the contents of the postal address in `address`, or omit it for
remote contact. Each link accepts `TextLinkProps` with a unique `href`. Use an empty array
for postal contact only. Give each hours row a stable ID. Omitting `hours` or passing
empty `items` leaves the full width for contact details.

## Layout and interaction

Adjust `--s2g-contact-section-column-width` (default `20rem`) for the preferred minimum
width of each column. Hours move below contact details when two columns no longer fit.
Use the Section spacing properties to align with nearby content.

Replace the sample details before publishing. Keep email addresses and phone numbers
visible for copying. Tab and Shift+Tab move between links in document order. Enter
opens the configured handler for a `mailto:` or `tel:` link. The component sends no data.
