# Accordion

Group related [Disclosure](disclosure.md) sections under one accessible label. Allow several
open sections when people need to compare or copy values. Use a single disclosure for one
optional section.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-accordion" role="group" aria-label="Workshop details">
    <details class="s2g-disclosure" name="workshop-details" open>
      <summary>Event</summary>
      <div>
        <label>Title <input name="title" /></label>
      </div>
    </details>
    <details class="s2g-disclosure" name="workshop-details">
      <summary>Location</summary>
      <div>
        <label>Venue <input name="venue" /></label>
      </div>
    </details>
  </div>
</div>
```

- Give all `details` in a single-open group the same nonempty `name`, unique to that group
  across the document. Start with at most one `open`. Omit the names to allow multiple
  open sections. Browsers without native `details` grouping allow multiple sections.
- Click a summary or focus it with Tab and press Enter or Space. All sections can be closed.
  Keep controls inside the content `div`. Collapsing skips them in the tab order but preserves
  their values and keeps them in form submission and validation.
- Use [Disclosure markers](disclosure.md) for unsaved changes and form errors. Keep both
  messages in the affected summary's `aria-description` even while collapsed.
- Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/accordion.css`.
  The latter includes Button and Disclosure styles. Set `--s2g-disclosure-inset` on the group to adjust
  horizontal padding throughout.

For optional **Expand all** and **Collapse all** actions, omit the shared name and put two
`type="button"` [buttons](button.md) in a `.s2g-accordion-actions` div before the first
section. Change `open` only on direct `details` children without `hidden` or `inert`. Skip
locked headings and nested groups. Keep focus on the button and set `aria-disabled` when its action would
have no effect. If no sections are available, disable both actions.

## React

```tsx
import { Accordion } from '@slop2gether/react/accordion';

<Accordion
  label="Workshop details"
  multiple
  expansionControls
  items={[
    {
      id: 'event',
      summary: 'Event',
      open: true,
      children: (
        <label>
          Title <input name="title" />
        </label>
      ),
    },
    {
      id: 'location',
      summary: 'Location',
      children: (
        <label>
          Venue <input name="venue" />
        </label>
      ),
    },
  ]}
/>;
```

The component generates a shared name by default. Pass `multiple` to remove it. Switching
modes keeps the sections mounted. Use stable item IDs unique within the group as React keys.
Other item props go to Disclosure, including `open` for the initial state and `onToggle` to
observe changes. The ref and native attributes on Accordion target the group.

Set `aria-disabled` to `true` or `"true"` on an item to lock its heading or on Accordion to
lock all headings. Locked headings remain in keyboard navigation and keep their open or
closed state during both bulk actions. In single-open mode, unlock an open section before
opening another one. Fields inside open sections stay editable.

Set `dirty` on each editable item by comparing its draft to the last saved value. The dot
stays visible when the section closes. Use the item's `unsavedLabel` to translate “Unsaved
changes”. The heading describes unsaved changes and errors together.

Set an item's `error` to a localized message to show a circled exclamation mark and describe
the error on its heading. Explain the correction at the field. Pass `null` when valid to
reserve the marker's space. The error leaves expansion and focus unchanged.

With focus on a heading, Up and Down move to the previous or next heading in the same group,
wrapping at either end. Home and End focus the first and last headings. These keys leave open
sections unchanged and keep their usual behavior inside section content.

Set `expansionControls` to show both actions when `multiple` is enabled and there are at
least two sections. Use `expandAllLabel` and `collapseAllLabel` to translate the buttons.

Heading navigation and both actions skip `hidden` and `inert` items. To temporarily hide a
section, set `hidden` and keep its ID stable. Expanding or collapsing all other sections
preserves the hidden section’s open state and input values.

When you hide, make inert or remove a focused item, focus moves from its heading or content
to the next available heading in the same group, or the previous one at the end. This leaves
other sections and focus outside the item unchanged. Store drafts by ID outside the item
if you remove it and plan to add it back.
