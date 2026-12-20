# Slop2gether for web projects

## Use the theme

1. Read [the component index](catalog/manifest.json) from the same revision as the CSS. Match the
   user's task to `components[].useWhen`. Resolve each chosen `spec` relative to the index and read
   only those files. Each includes HTML, supported states and keyboard behavior.
2. Compose the native elements inside a `data-s2g-theme` container. Choose `keynote` for dark
   surfaces or `daylight` for light ones. Share one container across related controls. Replace
   sample labels, IDs and destinations. Keep data, permissions and event handlers in the application.
3. Prefer documented variants and semantic `--s2g-*` tokens over copied styles. Give the main
   action visual priority. Keep focus visible and explain errors in text. Check both modes,
   keyboard operation, narrow layouts and long translated labels.

### Use one component and adjust it locally

With the theme sources available, resolve these imports from `packages/theme/`. Load the base
once and add just the component styles you use. For the entire set, import `./index.css` alone.

```css
@import './base.css';
@import './components/button.css';

.project-area .s2g-button {
  --s2g-space-3: 1.25rem;
}
```

```html
<div class="project-area" data-s2g-theme="keynote">
  <button class="s2g-button" type="button" data-variant="primary">Save draft</button>
</div>
```

The override increases the button's inline padding inside this area. Buttons elsewhere keep their
spacing. To add another component, use the same filename as its spec with `.css` under `components/`.

## Contribute to this repository

- Write in English. Keep the CSS framework independent and use the same token names in both modes.
- Update the matching spec and index entry with any public markup or behavior change. Keep each
  example usable on its own. Preserve native keyboard interactions and accessible names.
- Use Node 24 and npm. Format with Prettier defaults plus single quotes and a print width of 100
  (two-space indentation). With the root lockfile and scripts present, run `npm ci --ignore-scripts`
  and `npm run check:quick` from the repository root.
