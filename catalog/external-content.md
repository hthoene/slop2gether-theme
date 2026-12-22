# ExternalContent

Hold the place of a video, map or other embed from another provider. The visitor sees who provides
it and what is sent, then loads it once or always. Combine it with
[ConsentChoices](consent-choices.md) to share one choice across the site. For your own images, use
[Figure](figure.md). They need no placeholder.

**What it does not do** — This component alone does not make a site legally compliant. Your
application names the provider correctly, stores the choice and keeps the provider's scripts, fonts
and preview images out of the rest of the page.

## React

```tsx
import { useState } from 'react';
import { ExternalContent } from '@slop2gether/react/external-content';

export function LandingMap() {
  const [allowed, setAllowed] = useState(false);

  return (
    <ExternalContent
      label="Map of the two landings"
      provider="Harrowmap"
      description="Harrowmap receives your IP address and the area you view."
      allowed={allowed}
      onAlwaysAllow={() => setAllowed(true)}
      style={{ '--s2g-external-content-ratio': '3 / 2' }}
    >
      <iframe src="https://harrowmap.example/embed/landings" title="Map of the two landings" />
    </ExternalContent>
  );
}
```

- **Permission** — `allowed` loads the content straight away. When it turns from `true` to `false`,
  the content is removed and the placeholder returns. `children` render only once loaded, so an
  `iframe` inside them sends nothing before. Do not preload the provider's files elsewhere.
- **Load once** — Lasts until the component unmounts and changes no stored choice. Give the
  component a new `key` to end it earlier, for example after **Decline all**.
- **Always load** — Shown when you pass `onAlwaysAllow`. Store the choice there and pass it back as
  `allowed`. Its label names the provider, so use one purpose per provider.
- **Text** — `label` is the visible title and the accessible name. Describe in `description` what is
  sent, and link to the page at the provider if there is one. Translate through `labels` with
  `source`, `once` and `always`.

The ref and native attributes target the outer div.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/external-content.css`, which
includes [Button](button.md). Put the embed in the `template`. Browsers request nothing from it.

```html
<div data-s2g-theme="daylight">
  <div
    class="s2g-external-content"
    id="landing-map"
    role="group"
    aria-label="Map of the two landings"
    tabindex="-1"
    style="--s2g-external-content-ratio: 3 / 2"
  >
    <div data-request>
      <div data-heading>
        <strong>Map of the two landings</strong>
        <span>External content from Harrowmap</span>
      </div>
      <p>Harrowmap receives your IP address and the area you view.</p>
      <div data-actions>
        <button class="s2g-button" type="button" data-load="once">Load once</button>
        <button class="s2g-button" type="button" data-load="always">
          Always load from Harrowmap
        </button>
      </div>
    </div>
    <template>
      <iframe
        src="https://harrowmap.example/embed/landings"
        title="Map of the two landings"
      ></iframe>
    </template>
  </div>
</div>
<script type="module">
  import { connectExternalContent } from '@slop2gether/theme/components/external-content.mjs';

  connectExternalContent(document.querySelector('#landing-map'), {
    allowed: false,
    onAlwaysAllow() {
      // Store the choice and pass it to your consent settings.
    },
  });
</script>
```

Call `setAllowed(false)` on the returned object to remove the content after withdrawal and
`disconnect` before removing the element.

## Layout and keyboard

- Set `--s2g-external-content-ratio` (default `16 / 9`) to the proportions of the content. It fills
  the same box as the placeholder, so nothing moves on loading. Where the text needs more height,
  such as on a phone, the box grows and keeps that size after loading.
- Tab reaches both buttons. After loading, focus moves to the group with the same name and the next
  Tab enters the content. Content that is allowed from the start takes no focus.
