# IllustratedSteps

Show a procedure in reading order. Give each step one clear action and explain how
to check the result. Keep essential details in the text so readers can follow along
without images. For navigation and progress through a form use [FormSteps](form-steps.md).

```html
<div data-s2g-theme="daylight">
  <h2>Prepare a booklet for sewing</h2>
  <ol class="s2g-illustrated-steps">
    <li>
      <div>
        <div>
          <h3>Fold the pages</h3>
          <p>Fold four A5 sheets in half and nest them with the creases together.</p>
        </div>
      </div>
    </li>
    <li>
      <div>
        <div>
          <h3>Mark the spine</h3>
          <p>Mark the midpoint of the fold and a point 2 cm from each end.</p>
        </div>
        <figure class="s2g-figure">
          <img src="/spine.svg" width="300" height="180" alt="Three dots along the crease" />
        </figure>
      </div>
    </li>
  </ol>
</div>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/illustrated-steps.css`.
The stylesheet includes [Figure](figure.md). Use one list item per action. Its outer
div groups the text div and optional figure. Choose headings that fit the page outline.
Supply image dimensions and describe the relevant detail, or use empty alt text for
a purely decorative image. Native numbering follows the list order. There are no added
tab stops or keyboard commands.

At 36rem of list content width the illustration moves beside its text. On smaller
screens it follows the text before the next number. Set `--s2g-illustrated-steps-gap`
to change the space between steps (default `var(--s2g-space-8)`). Adjust
`--s2g-illustrated-steps-image-width` for the side column (default `min(32%, 16rem)`).
Check the remaining text width with long translations.

## React

```tsx
import { IllustratedStep, IllustratedSteps } from '@slop2gether/react/illustrated-steps';

<IllustratedSteps aria-label="Prepare a booklet for sewing">
  <IllustratedStep>
    <h3>Fold the pages</h3>
    <p>Fold four A5 sheets in half and nest them with the creases together.</p>
  </IllustratedStep>
  <IllustratedStep
    illustration={
      <img src="/spine.svg" width="300" height="180" alt="Three dots along the crease" />
    }
  >
    <h3>Mark the spine</h3>
    <p>Mark the midpoint of the fold and a point 2 cm from each end.</p>
  </IllustratedStep>
</IllustratedSteps>;
```

Pass an `img`, `picture` or accessible inline SVG as `illustration`. The step supplies
the figure. Native attributes and refs target the `ol` and each `li` respectively.
