# StorySection

Use one image to set the scene for a story. Put the opening line in the optional
introduction if readers need it to understand the picture. Keep the rest of the
story together in paragraphs. Use [ImageGallery](image-gallery.md) to browse a
collection instead.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-story-section">
    <header>
      <h2 class="s2g-section-title">The night the light stood still</h2>
      <p class="s2g-section-intro">I grew up in the path of a lighthouse beam.</p>
    </header>
    <div>
      <figure>
        <img
          src="/inlet.jpg"
          width="960"
          height="960"
          alt="A beam lights up a cottage across the water"
        />
        <figcaption>Looking east from the net loft.</figcaption>
      </figure>
      <div>
        <p>Every twelve seconds the light swept across my bed.</p>
        <p>One night it stopped on the pillow beside my ear.</p>
      </div>
    </div>
  </section>
</div>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/story-section.css`.
The latter includes [Section](section.md). Choose the heading level for the page.
Supply an `img`, `picture` or accessible inline SVG. Reserve the image's natural proportions
with dimensions or a viewBox. Describe the detail that matters to the story in the alt
text. Use the optional `figcaption` for context or a credit.

The figure precedes the paragraphs in reading order at every width. Below `42rem` of
available section width they stack. With more room the image takes 42% and the text
beside it stays within 65ch. Set `--s2g-story-section-image-width` to a smaller percentage
for a tall portrait or a larger one for a wide scene. Check the text at the narrowest
two-column width. Set `--s2g-story-section-gap` to change the space between figure and
text (default `var(--s2g-space-6)`). The section adds no tab stops or keyboard commands.

## React

```tsx
import { StorySection } from '@slop2gether/react/story-section';

<StorySection
  heading="The night the light stood still"
  intro="I grew up in the path of a lighthouse beam."
  image={
    <img
      src="/inlet.jpg"
      width="960"
      height="960"
      alt="A beam lights up a cottage across the water"
    />
  }
  caption="Looking east from the net loft."
>
  <p>Every twelve seconds the light swept across my bed.</p>
  <p>One night it stopped on the pillow beside my ear.</p>
</StorySection>;
```

Pass the image element directly to `image`. The component supplies the figure and wraps
the optional `caption` in a figcaption. Pass paragraphs as children and set `headingAs`
to change the default `h2`. Native attributes and the ref target the section.
