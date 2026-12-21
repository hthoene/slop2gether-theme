# Tabs

Use Tabs for related views in the same place. Use links for separate destinations. Keep titles
short and distinct. Horizontal tabs wrap in reading order by default. Vertical tabs sit beside
the panel at the start of the line. Below 25em of available width, the same vertical list moves
above the panel without changing the arrow keys.
For slow views, use manual activation as shown below. The outline follows keyboard focus while
the accent line marks the open tab.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-tabs">
    <div role="tablist" aria-label="Message settings" aria-orientation="vertical">
      <button
        type="button"
        role="tab"
        id="draft"
        aria-controls="draft-panel"
        aria-selected="true"
        data-dirty="false"
      >
        Draft
      </button>
      <button
        type="button"
        role="tab"
        id="delivery"
        aria-controls="delivery-panel"
        aria-selected="false"
        tabindex="-1"
      >
        Delivery
      </button>
      <button
        type="button"
        role="tab"
        id="results"
        aria-controls="results-panel"
        aria-description="Send the message first."
        aria-selected="false"
        tabindex="-1"
        disabled
      >
        Opens <span class="s2g-tab-count">0</span>
        <small aria-hidden="true">Send the message first.</small>
      </button>
    </div>
    <div role="tabpanel" id="draft-panel" aria-labelledby="draft" tabindex="0">
      <label>Subject <input name="subject" /></label>
    </div>
    <div role="tabpanel" id="delivery-panel" aria-labelledby="delivery" tabindex="0" hidden>
      <label for="send-on">Send on</label>
      <div class="s2g-date-control">
        <input
          class="s2g-text-field s2g-date-field"
          id="send-on"
          name="date"
          autocomplete="off"
          placeholder="YYYY-MM-DD"
        />
      </div>
    </div>
    <div role="tabpanel" id="results-panel" aria-labelledby="results" tabindex="0" hidden>
      No opens yet.
    </div>
  </div>
</div>
<script type="module">
  import { connectDateField } from '@slop2gether/theme/components/date-field.mjs';
  import { tabNavigationTarget } from '@slop2gether/theme/components/tabs.mjs';

  connectDateField(document.querySelector('#send-on'));
  const draft = document.querySelector('#draft');
  const subject = document.querySelector('#draft-panel input');
  subject.oninput = () => {
    const dirty = subject.value !== subject.defaultValue;
    draft.dataset.dirty = String(dirty);
    if (dirty) draft.setAttribute('aria-description', 'Unsaved changes');
    else draft.removeAttribute('aria-description');
  };

  const list = draft.parentElement;
  const tabs = list.querySelectorAll('[role="tab"]');
  const locked = () => list.getAttribute('aria-disabled') === 'true';

  function setTabStop(target) {
    for (const tab of tabs) tab.tabIndex = tab === target ? 0 : -1;
  }

  for (const tab of tabs) {
    tab.onkeydown = (event) => {
      const target = tabNavigationTarget(tab, event);
      if (!target) return;
      event.preventDefault();
      if (!locked()) target.focus();
    };
    tab.onfocus = () => setTabStop(tab);
    tab.onmousedown = (event) => {
      if (locked()) event.preventDefault();
    };
    tab.onclick = () => {
      if (locked()) return;
      tab.focus();
      for (const item of tabs) {
        item.setAttribute('aria-selected', String(item === tab));
        document.getElementById(item.getAttribute('aria-controls')).hidden = item !== tab;
      }
    };
  }
  list.addEventListener('focusout', (event) => {
    if (!list.contains(event.relatedTarget))
      setTabStop(list.querySelector('[aria-selected="true"]'));
  });
</script>
```

Include the [DateField](date-field.md) and [FormField](form-field.md) styles for Delivery.
Use unique IDs for every instance and a distinct accessible name for each list.

- For editable tabs, set `data-dirty="false"` to reserve space for a dot. While the panel has
  unsaved changes, set it to `"true"` and add a localized `aria-description`. Clear both the
  dot and unsaved message when edits are reverted or a save succeeds. Keep the tab name stable.
- For a panel with form errors, add `<span class="s2g-tab-error" aria-hidden="true">!</span>`
  after the label and any count. Include a localized error in the tab's `aria-description`
  and explain the correction at the field. When valid, clear the span's contents to reserve
  its space and remove only the error from the description.
- Explain a disabled tab with a short, localized message in a trailing `<small aria-hidden="true">`.
  Include the same text in `aria-description` after any unsaved or error message. Remove just the reason
  from both places when the tab becomes available.
- For an item count, put a `.s2g-tab-count` span after the label inside the button. Keep the
  number in the accessible name and choose a label that explains what it counts.
- Click, Enter and Space open the focused tab. Keep one tab in the Tab order. While browsing,
  use the focused tab. On leaving the list, restore the selected tab as the entry point.
- Set `aria-orientation="vertical"` on the tablist for Up and Down. Omit it or use
  `"horizontal"` for Left and Right, which reverse in RTL.
- `tabNavigationTarget(tab, event)` reads this attribute and returns the next enabled button
  in visual order, wrapping at both ends. Home and End target the first and last enabled
  buttons. Leave keys on the other axis alone so the page can scroll.
- For automatic activation in HTML, replace `target.focus()` with `target.click()`.
- To lock navigation, set `aria-disabled="true"` on the tablist alone. Ignore clicks and
  navigation keys while keeping the current tab focusable and the visible panel editable.
- Use `disabled` for temporarily unavailable tabs. Skip them with arrows, Home and End. If the
  selection becomes unavailable, select the first enabled tab. Move focus there only if it was
  in the list or the panel being hidden or removed. If all tabs are disabled, hide all panels and
  use the list itself as the focus fallback with `tabindex="-1"`.
- Update `aria-selected` and panel `hidden` together on activation. Keep all panels mounted so
  drafts survive. Hidden fields still participate in form submission and validation. For separate
  actions use separate forms per panel.

## React

```tsx
import { useState } from 'react';
import { DateField, FormField, Tabs, TextField } from '@slop2gether/react';

export function MessageSettings({ savedSubject = 'June newsletter' }) {
  const [subject, setSubject] = useState(savedSubject);
  const error = subject.trim() ? null : 'Enter a subject.';

  return (
    <Tabs
      label="Message settings"
      orientation="vertical"
      activationMode="manual"
      defaultValue="draft"
      style={{ '--s2g-space-3': '1rem' }}
      items={[
        {
          value: 'draft',
          label: 'Draft',
          dirty: subject !== savedSubject,
          error,
          panel: (
            <FormField label="Subject" error={error}>
              <TextField
                name="subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
              />
            </FormField>
          ),
        },
        {
          value: 'delivery',
          label: 'Delivery',
          panel: (
            <FormField label="Send on">
              <DateField name="date" />
            </FormField>
          ),
        },
        {
          value: 'results',
          label: 'Opens',
          count: 0,
          disabled: true,
          disabledReason: 'Send the message first.',
          panel: 'No opens yet.',
        },
      ]}
    />
  );
}
```

React defaults to `orientation="horizontal"` and `activationMode="automatic"`. The matching
arrow keys, Home and End open the target tab immediately. With `activationMode="manual"`, these
keys only move focus. Press Enter or Space to open the tab. Clicking or tapping opens it
immediately. Start expensive work on selection changes via `onValueChange`. All panels mount
initially, including hidden ones.

Set `aria-disabled` on Tabs to `true` or `"true"` to lock the tablist. Clicks and navigation
keys leave focus and selection in place without calling `onValueChange`. The open panel stays
interactive. A controlled `value` can still change, and [ErrorSummary](error-summary.md) links
can still request a panel through `onValueChange` to focus an invalid field.

Pass a boolean `dirty` per editable item. Compare the panel's current values with its last
saved values, even when another tab is open. Set `unsavedLabel` on Tabs to translate the
default description “Unsaved changes”. The dot appears before the label independently of
the count and the selection line.

Pass a localized `error` string per item to show a circled exclamation mark even when the
panel is hidden. The tab's description includes the message without changing its name.
Use `null` to reserve the space while valid, or omit `error` for panels without validation.
Keep the field's own error visible when the panel opens.

Pass a number or formatted string as an item's `count`. Zero stays visible. Omit `count` or
pass `null` to hide it. Counts are independent of selection and availability.

Set an item's `disabledReason` to a short localized explanation. While disabled, the tab shows
it below the label and includes it in the accessible description alongside any unsaved or error message.
Blank reasons and reasons on enabled tabs are ignored.

Give each item a stable, unique string `value` to preserve its
panel across reordering. Toggle `disabled` on an item to change its availability without losing
edits. If you remove items, store drafts by value above Tabs so reopening a tab restores its edits.

A missing or disabled selection falls back to the first enabled tab. If the removed panel or one
of its fields had focus, focus moves to the selected tab. When only disabled tabs remain, the
tablist receives focus instead. Focus outside Tabs stays in place. An empty list renders nothing.

For controlled selection, replace `defaultValue` with `value={view}` and `onValueChange={setView}`.
The fallback does not fire `onValueChange`. A controlled tab becomes active again when re-enabled
if its value is still requested. Uncontrolled tabs keep the fallback selection.

The ref, class and style apply to the wrapper. Adjust `--s2g-space-3` there to change tab padding
locally.
