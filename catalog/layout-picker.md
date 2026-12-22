# LayoutPicker

Compare a few arrangements of the same content. Use [SlideNavigator](slide-navigator.md) to
choose a different slide and [ChoiceCard](choice-card.md) for choices explained in words.

## HTML

Load `base.css` and `components/layout-picker.css`. Group native [radios](radio.md) under a
legend with one unique group name. The whole label activates its radio. Tab enters the
group, arrow keys change the choice and Space selects the focused option.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-layout-picker">
    <legend>Page layout</legend>
    <div>
      <label>
        <input class="s2g-radio" type="radio" name="page-layout" value="single" checked />
        <span aria-hidden="true"><img src="single.jpg" alt="" /></span>
        <span>One column</span>
      </label>
      <label>
        <input class="s2g-radio" type="radio" name="page-layout" value="spread" />
        <span aria-hidden="true"><img src="spread.jpg" alt="" /></span>
        <span>Two columns</span>
      </label>
    </div>
  </fieldset>
</div>
```

Use a descriptive visible label for each choice. Keep previews noninteractive and decorative.
Handle change on the radios and update just the layout of the current record.

## React

```tsx
import { useState } from 'react';
import { LayoutPicker } from '@slop2gether/react/layout-picker';

export function PageLayout() {
  const [layout, setLayout] = useState('single');
  return (
    <LayoutPicker
      label="Page layout"
      name="page-layout"
      value={layout}
      onValueChange={setLayout}
      items={[
        { value: 'single', label: 'One column', preview: <img src="single.jpg" alt="" /> },
        { value: 'spread', label: 'Two columns', preview: <img src="spread.jpg" alt="" /> },
      ]}
    />
  );
}
```

Pass a matching value and stable, unique item values. An empty list renders nothing.
Use a shared renderer for previews and the finished page, as in the
[presentation editor](../examples/gallery/presentation-editor.tsx). Keep private notes outside it.

The ref and native attributes target the fieldset. The radios share an automatically generated
name unless you supply `name`. Set `disabled` on an item or the whole group to prevent selection.
Adjust `--s2g-layout-min` (default `7rem`) to fit the labels and detail in the previews.
