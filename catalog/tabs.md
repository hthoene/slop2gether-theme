# Tabs

Use Tabs for related views in the same place. Use links for separate destinations. Keep titles
short and distinct. The list wraps in reading order, including long words at large font sizes.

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
        Results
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

  connectDateField(document.querySelector('#send-on'));
</script>
```

Include the [DateField](date-field.md) and [FormField](form-field.md) styles for Delivery.
In plain HTML, add the following behavior in your app before exposing
the tab interface. Use unique IDs for every instance and a distinct accessible name for each list.

- Select on click, including native Enter and Space activation. Only the selected tab belongs in
  the Tab order. Tab moves from it to its panel, then to the panel's interactive content.
- On the tabs, handle Left and Right in visual order, wrapping at both ends. Reverse the direction
  in RTL. Home selects the first tab and End the last. Prevent default scrolling for handled keys,
  move focus and select immediately. Leave Up and Down available for scrolling.
- Use `disabled` for temporarily unavailable tabs. Skip them with arrows, Home and End. If the
  selection becomes unavailable, select the first enabled tab. Move focus there only if it was
  in the list or the panel being hidden. If all tabs are disabled, hide all panels and use the
  list itself as the focus fallback with `tabindex="-1"`.
- Update `aria-selected`, `tabindex` and panel `hidden` together. Keep all panels mounted so
  drafts survive. Hidden fields still participate in form submission and validation. For separate
  actions use separate forms per panel.

## React

```tsx
import { DateField, FormField, Tabs } from '@slop2gether/react';

<Tabs
  label="Message settings"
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
    { value: 'results', label: 'Results', disabled: true, panel: 'No opens yet.' },
  ]}
/>;
```

React provides the behavior above. Give each item a stable, unique string `value` to preserve its
panel across reordering. Toggle `disabled` on an item to change its availability without losing
edits. A missing or disabled selection falls back to the first enabled tab. An empty list renders
nothing.

For controlled selection, replace `defaultValue` with `value={view}` and `onValueChange={setView}`.
The fallback does not fire `onValueChange`. A controlled tab becomes active again when re-enabled
if its value is still requested. Uncontrolled tabs keep the fallback selection.

The ref, class and style apply to the wrapper. Adjust `--s2g-space-3` there to change tab padding
locally.
