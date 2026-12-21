# Avatar

Show a person's picture in a fixed frame. Load the whole theme or combine
`@slop2gether/theme/base.css` with `@slop2gether/theme/components/avatar.css`.

## HTML

Render initials first. For an optional picture, replace them only after a successful load.
Omit the script when there is no picture.

```html
<div data-s2g-theme="daylight">
  <span
    class="s2g-avatar"
    id="author"
    role="img"
    aria-label="Maya Chen, available"
    data-availability="available"
  >
    MC
  </span>
</div>
<script>
  const author = document.getElementById('author');
  const picture = new Image();
  picture.alt = '';
  picture.onload = () => author.replaceChildren(picture);
  picture.src = '/people/maya.webp';
</script>
```

## React

```tsx
import { Avatar } from '@slop2gether/react/avatar';

export function Author({ picture }: { picture?: string }) {
  return (
    <div data-s2g-theme="keynote">
      <Avatar
        name="Maya Chen"
        src={picture}
        availability="available"
        availabilityLabels={{ available: 'Open to chat' }}
        style={{ '--s2g-avatar-size': '3rem' }}
      />
    </div>
  );
}
```

- **Fallback** — Supply a nonempty display `name`. React uses the first letter of the first and
  last words, or a single letter for one word. Pass `initials` for a preferred short form.
  A missing, blank, loading or failed `src` shows the initials. Changing `src` starts a fresh load.
- **Availability** — Set `data-availability` in HTML or `availability` in React to `available`
  (check), `away` (clock) or `busy` (minus). Omit it to hide the symbol. In HTML, update the
  accessible name with the status. React appends the status to the name automatically.
  Pass `availabilityLabels` to customize any of the three labels. Missing keys retain their English
  defaults. A complete `aria-label` overrides the generated name.
- **Accessibility** — The outer span names the image in every state. Use `aria-hidden="true"`
  when adjacent text already identifies the person and their status. The avatar has no keyboard
  actions or tab stop. Wrap it in a named link or button for an action. Attributes and the ref
  target the span.
- **Layout** — Pictures crop to cover the frame. Initials scale with `--s2g-avatar-size`
  (default `2.5rem`). Initials use neutral text on the sunken surface. Set
  `--s2g-avatar-radius`, `--s2g-avatar-background` and `--s2g-avatar-color` locally. Keep enough
  contrast in both modes.
