# SignatureField

Collect a signature by finger, pen or mouse. Anyone who cannot or prefers not to draw can type
their name in the same place. Try the [two-person receipt](../examples/gallery/SignatureField.example.tsx)
or the [instrument handover](../examples/gallery/mobile-handover.tsx).

**What it proves** — A drawing or typed name is an input like any other. It does not establish who
signed and is not a qualified electronic signature. Store who was present, when they signed and
what they saw. Use a signing service where the law or a contract asks for identification.

## React

```tsx
import { useState } from 'react';
import { emptySignature, isSignatureEmpty, SignatureField } from '@slop2gether/react';

export function KeyReceipt() {
  const [signature, setSignature] = useState(emptySignature);
  const [error, setError] = useState('');
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(isSignatureEmpty(signature) ? 'Sign for the boathouse key.' : '');
      }}
    >
      <SignatureField
        label="Received by"
        hint="Sign for one boathouse key."
        name="signature"
        required
        value={signature}
        error={error}
        onValueChange={setSignature}
      />
      <button type="submit">Save receipt</button>
    </form>
  );
}
```

- **Value** — `{ method, strokes, name }`. Keep the whole object in state so switching between
  **Draw** and **Type** loses neither version. `method` decides which one counts. Each stroke is a
  list of `[x, y]` points in a 1000 × 500 area, with pen pressure from 0 to 1 as a third number
  where the device measures it. Start with `emptySignature` and test with `isSignatureEmpty`.
- **Forms** — `name` submits JSON containing only the chosen method, or an empty string.
  `serializeSignature` returns the same text and `parseSignature` restores a value from it. It
  returns `null` for empty or damaged text, so use `parseSignature(text) ?? emptySignature`.
  `required` blocks native submission and points to the visible control. With `noValidate`, pass
  your own `error`. `id` targets the control to focus.
- **Export** — `signatureSvg(value)` returns markup and `signaturePng(value)` resolves to a Blob,
  both cropped to the ink with a transparent background. The ink is dark (`#1c1c1c`) in either
  color mode. An empty signature gives `''` and `null`. Pass `color`, `background` or, for PNG,
  `width` in pixels (default 1200) to change it. A typed name in an SVG uses Mona Sans where
  installed. Choose PNG when its look must not vary.
- **Display** — `SignatureMark` shows a finished signature in the surrounding text color. Set
  `--s2g-signature-mark-height` (default `4rem`). Use `readOnly` to keep the field’s frame instead.
- **Several people** — Render one field per person with their name in `label` and a separate value.
  Give a field that moves to another person a new `key`, or **Restore** could bring back the
  previous signature.
- **Changed terms** — Keep the signed content next to the signature. When it changes, set
  `readOnly`, explain the change in `error` and offer to sign again.

Localize `labels` with `method`, `draw`, `type`, `prompt`, `name`, `undo`, `clear`, `restore`,
`drawn`, `empty`, `undone`, `cleared`, `restored` and `missing`.

## Interaction

- Dragging inside the frame draws and never scrolls. The page still scrolls from anywhere outside,
  so leave a margin beside the frame. This also keeps strokes away from the system’s edge gestures,
  which a website cannot turn off. Lines stop at the frame. A pen takes over from a resting palm.
- **Undo** removes the last stroke. **Clear** empties the drawing and becomes **Restore** until
  the next stroke. Rotating, resizing or changing the color mode redraws the same points.
- The drawing area is not a tab stop. From **Draw**, use an arrow key to choose **Type**, then Tab
  to the name. The label names the group. Hint and error describe the group and the name input.
- Adjust `--s2g-signature-field-width` (maximum, default `32rem`), `--s2g-signature-field-ratio`
  (width divided by height, default `2`), `--s2g-signature-field-height` (maximum, default none)
  and `--s2g-signature-field-ink`. Other proportions add room around the area without distortion,
  so points drawn there lie outside 0–1000 or 0–500.

## HTML

Load the base and `components/signature-field.css`. The script renders strokes, reports finished
ones and creates the submitted text. It works without a framework.

```html
<form data-s2g-theme="daylight">
  <fieldset class="s2g-form-group s2g-signature-field" id="receipt" aria-describedby="receipt-hint">
    <legend>Received by</legend>
    <div class="s2g-form-field-hint" id="receipt-hint">Sign for one boathouse key.</div>
    <div data-tools>
      <div class="s2g-segmented-control" role="radiogroup" aria-label="How to sign">
        <label><input type="radio" name="method" value="draw" checked />Draw</label>
        <label><input type="radio" name="method" value="type" />Type</label>
      </div>
      <div data-history>
        <button class="s2g-button" type="button" data-undo>Undo</button>
        <button class="s2g-button" type="button" data-clear>Clear</button>
      </div>
    </div>
    <div data-sheet>
      <svg
        viewBox="0 0 1000 500"
        role="img"
        aria-label="Drawn signature"
        fill="none"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <g data-ink></g>
        <g data-live></g>
      </svg>
      <input
        class="s2g-text-field"
        type="text"
        aria-label="Full name"
        placeholder="Full name"
        autocomplete="name"
        hidden
      />
    </div>
    <input type="hidden" name="signature" />
  </fieldset>
</form>
<script type="module">
  import {
    connectSignaturePad,
    renderSignature,
    serializeSignature,
  } from '@slop2gether/theme/components/signature-field.mjs';

  const field = document.querySelector('#receipt');
  const pad = field.querySelector('svg');
  const text = field.querySelector('[data-sheet] input');
  const clear = field.querySelector('[data-clear]');
  let value = { method: 'draw', strokes: [], name: '' };
  let cleared = [];

  function update(change) {
    value = { ...value, ...change };
    const typed = value.method === 'type';
    if (value.strokes.length) cleared = [];
    renderSignature(field.querySelector('[data-ink]'), value.strokes);
    pad.style.display = typed ? 'none' : '';
    text.hidden = !typed;
    field.querySelector('[data-history]').toggleAttribute('data-idle', typed);
    clear.textContent = cleared.length ? 'Restore' : 'Clear';
    field.querySelector('[name="signature"]').value = serializeSignature(value);
  }

  connectSignaturePad(pad, (added) => update({ strokes: [...value.strokes, ...added] }));
  text.addEventListener('input', () => update({ name: text.value }));
  for (const radio of field.querySelectorAll('[name="method"]')) {
    radio.addEventListener('change', () => update({ method: radio.value }));
  }
  field.querySelector('[data-undo]').addEventListener('click', () => {
    update({ strokes: value.strokes.slice(0, -1) });
  });
  clear.addEventListener('click', () => {
    const restored = cleared;
    cleared = value.strokes;
    update({ strokes: restored });
  });
</script>
```

Set `data-locked` on the frame for a read-only or disabled field, omit the tools and do not connect
the pad. Set `data-invalid` together with an error and `aria-invalid` on the text input. Call the
function returned by `connectSignaturePad` before removing the field.
