# ChoiceCard

Use cards when people need to compare explanations before choosing. For short labels alone,
use [Radio](radio.md) or [Checkbox](checkbox.md). Load `components/choice-card.css` with the base
to include both input styles.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-choice-group">
    <legend>Report format</legend>
    <label class="s2g-choice s2g-choice-card">
      <input
        class="s2g-radio"
        type="radio"
        name="format"
        value="pdf"
        aria-labelledby="pdf-label"
        aria-describedby="pdf-details"
        checked
      />
      <span>
        <strong id="pdf-label">PDF document</strong>
        <span id="pdf-details">Keep charts and page breaks in place.</span>
      </span>
    </label>
    <label class="s2g-choice s2g-choice-card">
      <input class="s2g-radio" type="radio" name="format" value="csv" aria-labelledby="csv-label" />
      <span><strong id="csv-label">CSV file</strong></span>
    </label>
  </fieldset>
</div>
```

- **Group** — Give related options a legend, a shared name and distinct values. For multiple
  answers use `type="checkbox"` with `class="s2g-checkbox"` on each input.
- **Content** — Link the title and optional description with unique IDs. Omit
  `aria-describedby` when there is no description. Text wraps beside the control. Keep links
  and buttons outside the label so the entire card activates a single input.
- **Interaction** — Tab visits enabled checkboxes and enters or leaves a radio group. Arrow keys
  change the selected radio. Space selects a radio or toggles a checkbox. The outer outline
  marks keyboard focus. The input mark and tinted card show selection. Disabled choices are
  skipped and excluded from form submission.

## React

```tsx
import { ChoiceCard } from '@slop2gether/react/choice-card';

<fieldset className="s2g-choice-group">
  <legend>Extra files</legend>
  <ChoiceCard
    type="checkbox"
    name="extras"
    value="charts"
    label="Chart images"
    description="Save each chart as a separate PNG."
    defaultChecked
  />
  <ChoiceCard type="checkbox" name="extras" value="notes" label="Reviewer notes" />
</fieldset>;
```

Use `type="radio"` for a single choice. The component links `label` and `description` automatically
and preserves extra `aria-describedby` IDs. The ref, class, style and native props target the input.
For controlled choices, pass `checked` and `onChange`. Adjust `--s2g-space-3` on the fieldset to
change card padding and the gap beside the input.

Pass `readOnly` to preserve a card's selection, focusability and form value. For a single choice,
apply it to every [Radio](radio.md) card in the group and mark the legend as read only.
