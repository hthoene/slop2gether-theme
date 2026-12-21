# Rating

Show a score or collect a rating in whole or half stars. Use [Radio](radio.md) for choices that need
individual text labels. Load `components/rating.css` with the base to include FormGroup and Button styles.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-form-group s2g-rating">
    <legend>Your rating</legend>
    <div class="s2g-rating-stars">
      <label>
        <input type="radio" name="score" value="1" aria-label="1 out of 3 stars" />
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            id="rating-star"
            d="M12 2 15 8.5 22 9.5 17 14.5 18.2 21.5 12 18.2 5.8 21.5 7 14.5 2 9.5 9 8.5Z"
          />
        </svg>
      </label>
      <label>
        <input type="radio" name="score" value="2" aria-label="2 out of 3 stars" checked />
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#rating-star" /></svg>
      </label>
      <label>
        <input type="radio" name="score" value="3" aria-label="3 out of 3 stars" />
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#rating-star" /></svg>
      </label>
    </div>
  </fieldset>
</div>
```

- Give each group its own name. Keep the radios in ascending order and label each with its
  score and maximum. Tab enters or leaves the group. Arrow keys move and select, Space selects
  the focused star. Tapping or clicking a star selects its score.
- For half steps, replace each label with a `<span class="s2g-rating-pair">` containing two
  named radios followed by one SVG. Put the half score first (e.g. `0.5`), then the whole
  score (`1`). Inside the SVG, repeat the star path with `style="clip-path: inset(0 50% 0 0)"`
  on the second path. The theme mirrors the star and hit areas in RTL.
- Add `required` to the inputs for a mandatory choice. An empty group submits no value.
  Disable the fieldset to prevent changes and omit the group from submission.
- To keep a locked score focusable and included in submission, set `aria-disabled="true"`
  on the fieldset, radios and clear button. In plain HTML, also prevent activation in
  JavaScript, including arrow keys and Space on the radios.
- For display only, replace the labels and inputs with decorative SVG stars directly inside
  `.s2g-rating-stars`. Set each path's fill to `currentColor` or `none`. Include the score
  as visible text in a final `<bdi>2 out of 3 stars</bdi>` so it is read once.

## React

```tsx
import { Rating } from '@slop2gether/react/rating';

<>
  <Rating legend="Workshop average" readOnly value={4.5} />
  <Rating
    legend="Your rating"
    name="score"
    max={3}
    step={0.5}
    defaultValue={2.5}
    clearLabel="Remove rating"
    hint="Choose a rating in half-star steps."
  />
</>;
```

Use a small positive integer for `max` (default 5). The read-only display accepts fractional
scores and has no form inputs. Provide `formatValue={(score, max) => ...}` to translate the
score text and accessible radio labels.

Whole stars are the default. Set `step={0.5}` to choose between 0.5 and `max` in half steps.
The first half of each star selects the half score and the second selects the whole score.
Arrow keys move one step at a time. Form values use a decimal point, e.g. `2.5`.

Omit `defaultValue` to start empty or pass a selectable score to set the initial selection
restored by form reset. For controlled input use `value` and `onValueChange` and
reset the value in your form handler. Use 0 for no selection. Pass `name` for a predictable
form key. Without one, React generates a unique radio group name.

Pass a translated `clearLabel` to offer a button after an optional score is selected.
Tab to it and press Enter or Space to clear only this group and focus the first star.
Clearing calls `onValueChange(0)`. Store that value for controlled ratings so the form
omits the key. Required and read-only ratings never show the button.

Set `aria-disabled` on Rating to prevent selection and clearing while keeping the radios
and clear button focusable. The selected score stays in the form. Use `hint` to explain the lock.

The ref, class and style target the [FormGroup](form-group.md) fieldset. Use `hint` and `error`
for linked guidance and validation. Override `--s2g-rating-color` and `--s2g-rating-size`
locally to change the star color and size.
