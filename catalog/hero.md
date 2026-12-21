# Hero

Introduce the subject of a homepage inside `main`. Name the work, event or product and
give visitors a concrete next step. For a compact page title with commands, use
[PageHeader](page-header.md).

## HTML

Load `base.css` and `components/hero.css`. Load the styles for any actions separately,
such as `components/text-link.css` for this example.

```html
<main data-s2g-theme="daylight">
  <section class="s2g-hero">
    <div class="s2g-hero-content">
      <h1 class="s2g-hero-title">North Point at dusk</h1>
      <p class="s2g-hero-description">
        See how two carved blocks make a single print in red and blue.
      </p>
      <div class="s2g-hero-actions">
        <a class="s2g-text-link" href="/prints/north-point">Explore the printing process</a>
      </div>
    </div>
    <div class="s2g-hero-media">
      <img
        src="/north-point.jpg"
        width="1200"
        height="800"
        alt="A red sun reflected in the sea below a blue lighthouse"
      />
    </div>
  </section>
</main>
```

Omit unused description, actions and media elements entirely. Supply the actual image
dimensions to reserve space as it loads. Use `picture` with an `img` fallback for different
crops. Describe what the image adds, or use `alt=""` for a purely decorative image.

## React

```tsx
import { Hero, TextLink } from '@slop2gether/react';

export function PrintIntroduction({ src }: { src: string }) {
  return (
    <Hero
      heading="North Point at dusk"
      description="See how two carved blocks make a single print in red and blue."
      actions={<TextLink href="/prints/north-point">Explore the printing process</TextLink>}
      media={
        <img
          src={src}
          width={1200}
          height={800}
          alt="A red sun reflected in the sea below a blue lighthouse"
        />
      }
    />
  );
}
```

Pass inline content for `heading` and `description`. The heading defaults to `h1`. Set
`headingAs` to match the document hierarchy (`h1` through `h6`). Native attributes and the
ref target the section. Only `heading` is required.

## Behavior

- Text and actions come first in reading order. Media moves below them when both columns
  and the gap no longer fit. Images scale without cropping. Without media the text column
  fills the row and its lines stay bounded for readability.
- The hero adds no tab stops. Use [TextLink](text-link.md) for navigation and
  [Button](button.md) for commands. Keep one primary action and let additional actions wrap
  in focus order.
- Adjust `--s2g-hero-content-basis` (20rem), `--s2g-hero-media-basis` (24rem) and
  `--s2g-hero-gap` (`--s2g-space-8`) to control when columns wrap. The heading scales with
  the text column. Set `--s2g-hero-title-size` locally to override its fluid size.
