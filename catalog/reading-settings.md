# ReadingSettings

Use three [sliders](slider.md) to adjust a readable column in place. Keep the controls outside
the text so that changing the type does not move the sliders. Use [FontControls](font-controls.md)
for editing a design layer.

```html
<div data-s2g-theme="daylight">
  <article style="max-inline-size:65ch;margin-inline:auto">
    <p
      id="passage"
      style="font-size:1.2rem;line-height:1.6;inline-size:95%;margin-inline:auto;overflow-wrap:anywhere"
    >
      The first time I heard the bell, I had both hands in a bucket of eels.
    </p>
  </article>
  <div class="s2g-reading-settings" role="group" aria-label="Reading settings">
    <label class="s2g-slider">
      <span>Text size</span><span aria-hidden="true">120%</span>
      <span data-marks aria-hidden="true"><span style="inline-size:20%"></span></span>
      <input
        type="range"
        name="fontSize"
        min="100"
        max="200"
        step="5"
        value="120"
        aria-valuetext="120%"
      />
    </label>
    <label class="s2g-slider">
      <span>Line spacing</span><span aria-hidden="true">1.6×</span>
      <span data-marks aria-hidden="true"><span style="inline-size:30%"></span></span>
      <input
        type="range"
        name="lineHeight"
        min="1.3"
        max="2.3"
        step="0.1"
        value="1.6"
        aria-valuetext="1.6×"
      />
    </label>
    <label class="s2g-slider">
      <span>Text width</span><span aria-hidden="true">95%</span>
      <span data-marks aria-hidden="true"><span style="inline-size:83.33%"></span></span>
      <input
        type="range"
        name="inlineSize"
        min="70"
        max="100"
        step="5"
        value="95"
        aria-valuetext="95%"
      />
    </label>
  </div>
</div>
<script>
  const passage = document.getElementById('passage');
  passage.parentElement.nextElementSibling.addEventListener('input', ({ target }) => {
    const { name, value, min, max, parentElement } = target;
    const label = value + (name === 'lineHeight' ? '×' : '%');
    passage.style[name] =
      name === 'fontSize' ? value / 100 + 'rem' : name === 'inlineSize' ? label : value;
    target.setAttribute('aria-valuetext', label);
    parentElement.children[1].textContent = label;
    parentElement.querySelector('[data-marks] > span').style.inlineSize =
      ((value - min) / (max - min)) * 100 + '%';
  });
</script>
```

Tap the track or drag the thumb. Tab moves between sliders. Arrow keys move one step.
Home and End reach the limits. For long chapters, track the first visible text position
and its distance from the top of the scroll area. Restore that position after reflow.
Keep the chapter mounted when opening the table of contents.

## React

```tsx
import { useState } from 'react';
import { ReadingSettings, readingTextStyle } from '@slop2gether/react/reading-settings';

export function Passage() {
  const [value, setValue] = useState({ fontSize: 120, lineHeight: 1.6, textWidth: 95 });
  return (
    <>
      <article style={{ maxInlineSize: '65ch', marginInline: 'auto' }}>
        <p style={readingTextStyle(value)}>
          The first time I heard the bell, I had both hands in a bucket of eels.
        </p>
      </article>
      <ReadingSettings value={value} onChange={setValue} />
    </>
  );
}
```

Supply controlled `ReadingPreferences`. The table shows the default limits and how
`readingTextStyle` applies each value. Set a comfortable maximum on the parent column.

| Property   | Unit                      | Minimum | Maximum | Step |
| ---------- | ------------------------- | ------: | ------: | ---: |
| fontSize   | Percent of root font size |     100 |     200 |    5 |
| lineHeight | Multiple of text size     |     1.3 |     2.3 |  0.1 |
| textWidth  | Percent of parent width   |      70 |     100 |    5 |

`onChange` receives the updated preferences and the changed property name. Customize
`labels` and `ranges` by property. For example, pass
`ranges={{ textWidth: { min: 80, max: 100, step: 5 } }}` for narrow columns.
Keep each value on a valid step. Pass `disabled` to lock all sliders.
Native attributes and the ref apply to the group.
