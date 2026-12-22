# Use Slop2gether Studio

## Locate the theme

Inspect the target's dependencies, CSS entry points and nearby components. Reuse its package
manager, wrappers and existing theme scope. The commands below use npm. Paths under `tools/`
and `packages/` refer only to a [theme checkout](https://github.com/hthoene/slop2gether-theme).

### Installed in the consuming project

With `@slop2gether/theme` installed locally, run the relevant commands in that project.

```sh
npm exec --offline -- s2g-find-component choose several
npm exec --offline -- s2g-find-component --spec Button
npm exec --offline -- s2g-find-component --example html Button
npm exec --offline -- s2g-component-imports Button TextField
npm exec --offline -- s2g-find-token --component Button
npm exec --offline -- s2g-find-token --differences accent
```

Search by purpose or name. Use `--list` to browse, `--related Button` to compare alternatives
and `--example react Button` for JSX. Prefer the installed version's spec for behavior, required
helpers, cleanup and keyboard support. Add `--json` for structured output. The imports tool
accepts `--css`, `--react` or `--no-base` if the base is already loaded.

### Separate source checkout

From the theme root, use Node 24.15+ within the 24.x line. The equivalent tools are local.

```sh
node tools/find-component.mjs choose several
node tools/find-component.mjs --spec Button
node tools/component-imports.mjs Button TextField
node tools/find-token.mjs --differences accent
```

For static HTML, serve the theme's `packages/theme/` directory intact at a public asset path.
Link `base.css` and selected files such as `components/button.css` under that path. Preserve
relative imports, modes, tokens, fonts and their license. To generate the complete `index.css`,
run `node tools/components.mjs` and link that stylesheet alone.

For a package-based project, use local archives when adding dependencies is in scope. From a
clean theme checkout, build the packages together.

```sh
npm ci --ignore-scripts
npm run build
npm pack --workspaces
```

In the consuming project, run `npm install /path/to/theme.tgz` with the actual theme archive
path printed by npm. Include the matching React archive in the same command for a React 18 or
19 app with matching React types for TypeScript. Keep archive paths available to other builds.

### No local theme

The skill includes no runtime files. Do not assume a registry release. If Studio is required,
use an available approved checkout or request the missing source or package archives. With
only static assets, inspect their actual files and skip package commands. Where integration
is optional, apply the design guidance with existing UI primitives and flag the difference.
Avoid unresolved imports, fabricated props and copied library internals.

## Choose a component by purpose

- Use Prose for an article, EventSchedule for a programme and DownloadSection for direct files.
  ProductSpecs groups one product's attributes. Use DataTable to compare several models.
- Use FormField with TextField for a labelled entry. Try Radio for a few visible alternatives,
  Select for a compact list and Combobox for a searchable choice. Use SegmentedControl for one
  setting and Tabs for independent views.
- Use Studio menus, submenus and pickers, including DateField, TimeField and ColorField. Check
  the HTML spec for JavaScript wiring. For example, import `connectSelect` from
  `@slop2gether/theme/components/select.mjs`, call it with the mounted select element and call
  `disconnect()` on the returned object before removal. On a static server use the served
  module URL. CSS alone cannot provide every control's behavior.

## Load styles and wire a save action

With a bundler that resolves package imports, load the base once and add the component CSS.
For the full set use `@import '@slop2gether/theme';` alone. Both HTML and React need the styles.

```css
@import '@slop2gether/theme/base.css';
@import '@slop2gether/theme/components/button.css';

.booking[data-s2g-theme='daylight'] {
  --s2g-accent: #8e3044;
}

.booking[data-s2g-theme='keynote'] {
  --s2g-accent: #f3a5b5;
}
```

Place the submit action inside the existing booking form. Let the app handle form submission,
permissions, data and feedback. Keep the status region mounted and update its text on completion.

```html
<div class="booking" data-s2g-theme="daylight">
  <button class="s2g-button" type="submit" data-variant="primary">Save booking</button>
  <span role="status"></span>
</div>
```

During submission, set `disabled` and `aria-busy="true"` on the button and announce progress
in the status region. Restore the previous state on completion. Keep the label, width and cursor
stable. The optional React equivalent uses the same CSS and a parent that supplies save state.

```tsx
import { Button } from '@slop2gether/react/button';

export function BookingAction({ saving, status }: { saving: boolean; status: string }) {
  return (
    <div className="booking" data-s2g-theme="daylight">
      <Button type="submit" variant="primary" loading={saving}>
        Save booking
      </Button>
      <span role="status">{status}</span>
    </div>
  );
}
```

## Apply Studio defaults

- Share one `data-s2g-theme` ancestor across related controls. Move the example's scope up to
  the form or page when appropriate. Keynote is dark, Daylight is paper white. Switch by changing
  the attribute. Both start with Graphite. Omit the example overrides to keep it.
- Set `--s2g-accent` on the element declaring the mode so derived selections, primary actions
  and focus update together. A nested theme starts with fresh defaults. Check selected segments
  (light in Keynote, dark in Daylight) and `--s2g-on-primary` against both `--s2g-primary` and
  `--s2g-primary-hover` in each mode. Keep status colors independent.
- Use `--s2g-page`, `--s2g-surface` and `--s2g-surface-raised` for depth, `--s2g-text` for copy,
  `--s2g-border` for fine dividers and spacing tokens such as `--s2g-space-4` for gaps. Keep
  Mona Sans, tabular figures, compact corners and touch sizing. Give one action per group
  primary emphasis. Keep logos and mode icons free of gradients and gradient backplates.
- Use Notice with a neutral surface, fine border, small status icon and explicit message.
  Keep all four corners rounded and omit colored side stripes. Dismiss dialogs on Escape or
  deliberate backdrop activation with the same draft preservation as cancellation.
- Limit custom transitions to `@media (prefers-reduced-motion: no-preference)` and use
  `--s2g-motion-duration-fast` with `--s2g-motion-easing`. Keep controls usable during motion.
