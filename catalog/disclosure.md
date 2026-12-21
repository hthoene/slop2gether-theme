# Disclosure

Use a disclosure for optional details or longer settings. Use [Accordion](accordion.md) to group
related sections and optionally limit the group to one open section.
Use [Tabs](tabs.md) when only one view should be visible at a time.

```html
<div data-s2g-theme="daylight">
  <details class="s2g-disclosure" open>
    <summary>Sender details</summary>
    <div>
      <label>Display name <input name="sender" /></label>
    </div>
  </details>
</div>
```

- Make the first child a `summary` with a descriptive text label. Put all controls and links
  in the following `div`. Long labels wrap and the chevron changes direction without animation.
- Click the summary or focus it with Tab and press Enter or Space. The browser handles focus,
  announces the expanded state and skips collapsed content in the tab order. Keep the native
  semantics and avoid extra key handlers.
- Omit `open` to start collapsed. Leave `name` unset for independent sections. Keep content
  mounted so drafts survive. Collapsed fields still participate in submission and validation.

## React

```tsx
import { Disclosure } from '@slop2gether/react/disclosure';

<Disclosure summary="Sender details" open style={{ '--s2g-disclosure-inset': '1.25rem' }}>
  <label>
    Display name <input name="sender" />
  </label>
</Disclosure>;
```

The ref and native attributes target `details`. Read `event.currentTarget.open` in `onToggle`
to track changes. Set `--s2g-disclosure-inset` locally to adjust the inline padding of both
the summary and the content. Load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/disclosure.css` for standalone use.
