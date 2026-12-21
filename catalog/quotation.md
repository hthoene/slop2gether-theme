# Quotation

Use a short quote inside a sentence or give a longer passage its own block. Load
`components/quotation.css` with the base. Both forms work without JavaScript.

```html
<div data-s2g-theme="daylight">
  <p>
    The sign at Reed Steps read <span class="s2g-quotation"><q>Ring once for the ferry</q></span
    >.
  </p>
  <figure class="s2g-quotation">
    <blockquote>
      “I could tell who was waiting by the way they rang. The postman gave it two neat taps. My
      sister kept ringing till she saw the boat.”
    </blockquote>
    <figcaption>
      <strong>Nell Ward</strong> in <cite>Across on Request</cite>, a short story
    </figcaption>
  </figure>
</div>
```

- Let `q` supply quotation marks in the language of the text. Keep inline content within the
  sentence. An optional second `span` after `q` can hold a credit with a leading space.
- Put a standalone `figure` between paragraphs. Preserve the passage's punctuation and use
  separate `p` elements inside `blockquote` for multiple paragraphs.
- Keep the credit outside the quoted words. Use plain text for a person's name and `cite` for
  the title of a work. Omit the credit when the surrounding text already identifies the source.
- The optional `cite` attribute on `q` or `blockquote` holds a source URL. To let readers visit
  it, include a [TextLink](text-link.md) in the credit.
- Adjust the block's width with `--s2g-quotation-max-width` (default `42rem`), its type size with
  `--s2g-quotation-size` (scales with available width) and the space before the credit with
  `--s2g-quotation-gap` (default `--s2g-space-3`).

## React

```tsx
import { Quotation, Stack, Typography } from '@slop2gether/react';

export function FerryStory() {
  return (
    <Stack gap="large">
      <Typography>
        The sign at Reed Steps read <Quotation inline>Ring once for the ferry</Quotation>.
      </Typography>
      <Quotation
        attribution={
          <>
            <strong>Nell Ward</strong> in <cite>Across on Request</cite>, a short story
          </>
        }
      >
        “I could tell who was waiting by the way they rang. The postman gave it two neat taps. My
        sister kept ringing till she saw the boat.”
      </Quotation>
    </Stack>
  );
}
```

Pass quoted words as children and an optional visible credit as `attribution`. Use `inline` inside
a paragraph. The ref and native attributes target the wrapping `figure` or `span`. The `cite` prop
sets the source URL on the quote itself.
