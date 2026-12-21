# Tabs

Use Tabs for related views in the same place. Use links for separate destinations. Keep titles
short and distinct. The list wraps in reading order, including long words at large font sizes.
For slow views, use manual activation as shown below. The outline follows keyboard focus while
the underline marks the open tab.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-tabs">
    <div role="tablist" aria-label="Message settings">
      <button type="button" role="tab" id="draft" aria-controls="draft-panel" aria-selected="true">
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
        aria-selected="false"
        tabindex="-1"
        disabled
      >
        Opens <span class="s2g-tab-count">0</span>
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
  const list = document.querySelector('#draft').parentElement;
  const tabs = list.querySelectorAll('[role="tab"]');

  function setTabStop(target) {
    for (const tab of tabs) tab.tabIndex = tab === target ? 0 : -1;
  }

  for (const tab of tabs) {
    tab.onkeydown = (event) => {
      const target = tabNavigationTarget(tab, event);
      if (!target) return;
      event.preventDefault();
      target.focus();
    };
    tab.onfocus = () => setTabStop(tab);
    tab.onclick = () => {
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

- For an item count, put a `.s2g-tab-count` span after the label inside the button. Keep the
  number in the accessible name and choose a label that explains what it counts.
- Click, Enter and Space open the focused tab. Keep one tab in the Tab order. While browsing,
  use the focused tab. On leaving the list, restore the selected tab as the entry point.
- `tabNavigationTarget(tab, event)` returns the next enabled button for Left or Right in visual
  order, wrapping at both ends and reversing in RTL. Home and End target the first and last
  enabled buttons. Leave other keys alone, including Up and Down for scrolling.
- For automatic activation in HTML, replace `target.focus()` with `target.click()`.
- Use `disabled` for temporarily unavailable tabs. Skip them with arrows, Home and End. If the
  selection becomes unavailable, select the first enabled tab. Move focus there only if it was
  in the list or the panel being hidden. If all tabs are disabled, hide all panels and use the
  list itself as the focus fallback with `tabindex="-1"`.
- Update `aria-selected` and panel `hidden` together on activation. Keep all panels mounted so
  drafts survive. Hidden fields still participate in form submission and validation. For separate
  actions use separate forms per panel.

## React

```tsx
import { DateField, FormField, Tabs } from '@slop2gether/react';

<Tabs
  label="Message settings"
  activationMode="manual"
  defaultValue="draft"
  style={{ '--s2g-space-3': '1rem' }}
  items={[
    {
      value: 'draft',
      label: 'Draft',
      panel: (
        <label>
          Subject <input name="subject" />
        </label>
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
    { value: 'results', label: 'Opens', count: 0, disabled: true, panel: 'No opens yet.' },
  ]}
/>;
```

React defaults to `activationMode="automatic"`. Left, Right, Home and End open the target tab
immediately. With `activationMode="manual"`, these keys only move focus. Press Enter or Space
to open the tab. Clicking or tapping always opens it immediately. Start expensive work on
selection changes via `onValueChange`. All panels mount initially, including hidden ones.

Pass a number or formatted string as an item's `count`. Zero stays visible. Omit `count` or
pass `null` to hide it. Counts are independent of selection and availability.

Give each item a stable, unique string `value` to preserve its
panel across reordering. Toggle `disabled` on an item to change its availability without losing
edits. A missing or disabled selection falls back to the first enabled tab. An empty list renders
nothing.

For controlled selection, replace `defaultValue` with `value={view}` and `onValueChange={setView}`.
The fallback does not fire `onValueChange`. A controlled tab becomes active again when re-enabled
if its value is still requested. Uncontrolled tabs keep the fallback selection.

The ref, class and style apply to the wrapper. Adjust `--s2g-space-3` there to change tab padding
locally.
