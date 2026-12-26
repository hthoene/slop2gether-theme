# Slop2gether for web projects

## Design for the task

Read the [UX guide](UX.md) before choosing a layout or changing a workflow. It includes
component choices, examples, accessibility guidance, sources and a short delivery checklist.

- Name the visitor's goal and the information needed to act. Walk the existing path first.
  Keep frequent, safe actions directly available. Offer separate links for a few downloads.
  Explain any extra step that remains, such as a check before an irreversible action.
- Put facts people compare in the same view. Keep units, labels and conditions together,
  including on phones. Reserve tabs for views that people use independently.
- For content sites, begin with the story, reading order and meaningful imagery. Use plain
  headings, prose, lists and figures where they serve the reader. Include controls only
  when there is a task for them. Judge the entire page as well as each example in isolation.
- Before visual design, consult current examples and guidance on common generated layouts.
  Look for interchangeable copy, repeated promotional panels and decorative badges. Use
  the subject to set the hierarchy. Keep logos and theme icons free of gradients.
- Prefer stable content. Any automatic image sequence needs a visible pause control,
  a manual alternative and a static start for reduced motion. Keep actions still.
- Try the result with a keyboard and touch, at narrow widths and in both modes. Keep edits,
  selection and focus intact. Check a realistic failure and a way back.

## Use the theme

1. From the repository root, run `node tools/find-component.mjs choose several`. Replace
   `choose several` with a component name or words describing its purpose. The search matches
   all words regardless of case across names, `aliases` from the catalog entries,
   selectors and `useWhen`. Try `modal` for Dialog or `color picker` for ColorField in the CLI
   or gallery. Run `node tools/find-component.mjs --full-text maxVisible` to include all
   catalog text and code examples. To search only React examples with catalog line numbers,
   run `node tools/find-component.mjs --code react --lines maxVisible`. Use `--code html` for HTML.
   Use `node tools/find-component.mjs --spec Button` to read
   the full Markdown entry, including usage rules, keyboard behavior and examples.
   Run `node tools/find-component.mjs --related Metric` to see which other components the entry
   links to and when to use them. Run `node tools/find-component.mjs --linked-by Metric` to
   find entries that link back to Metric.
   For code alone, run `node tools/find-component.mjs --example html Button` or
   `node tools/find-component.mjs --example react Button` with a single catalog name.
   Run `node tools/find-component.mjs --list` to see every component and its purpose
   from the [core catalog](catalog/core.json) and [individual entries](catalog/entries/).
2. Compose the native elements inside a `data-s2g-theme` container. Choose `keynote` for dark
   surfaces or `daylight` for light ones. Share one container across related controls. Replace
   sample labels, IDs and destinations. Keep data, permissions and event handlers in the application.
3. Prefer documented variants and semantic `--s2g-*` tokens over copied styles. Give the main
   action visual priority. Keep focus visible and explain errors in text. Check both modes,
   keyboard operation, narrow layouts and long translated labels.

### Studio guidelines

- Follow the [Studio guidelines](packages/theme/README.md#studio-guidelines) for surfaces,
  accents, typography, messages and motion. They ship with the theme package.
- Compare both modes in the [HTML overview](examples/index.html) and
  [gallery](examples/gallery/). Check keyboard focus, selected states and the text on
  primary buttons at rest and on hover. Try narrow widths and long labels.

### Preserve edits during navigation

Keep drafts above views that unmount during navigation. Key each draft by a stable record ID
and keep the last saved values separately. Scope save, reset and success feedback to the active
record. In the [newsletter example](examples/newsletters/Newsletters.tsx), switching lists keeps
drafts in memory until reload. The application owns durable storage and should confirm a save
only after it succeeds.

### Install in another project

Install the packages from a [release](https://github.com/hthoene/slop2gether-theme/releases). For
React, use a React 18 or 19 app with matching `@types/react` for TypeScript.

```sh
npm install --allow-remote=root \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-theme-0.2.0.tgz \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-react-0.2.0.tgz
```

For plain HTML or other frameworks, leave out the second address. The theme guide explains the
[setting for npm 12 and how to update](packages/theme/README.md#install-and-update).

In the consuming project, [search the installed theme offline](packages/theme/README.md#start-here).
Use `--list` for the full catalog and `--spec` to read one entry.
Only gallery examples link back to GitHub.

```sh
npm exec --offline -- s2g-find-component --list --json
npm exec --offline -- s2g-find-component choose several
npm exec --offline -- s2g-find-component --full-text maxVisible
npm exec --offline -- s2g-find-component --code react --lines maxVisible
npm exec --offline -- s2g-find-component --token --s2g-surface
npm exec --offline -- s2g-find-component --spec Button
npm exec --offline -- s2g-find-component --example react Button
npm exec --offline -- s2g-find-token --list --json
npm exec --offline -- s2g-find-token border control
npm exec --offline -- s2g-find-token --component Card
```

For [structured results](packages/theme/SEARCH.md), pass `--json` after the command name in
either project. In this repository, use `node tools/find-component.mjs --json choose several`
or `node tools/find-token.mjs --json border control`.

### Build local packages

To try unreleased changes in another project, build and pack them here. Use Node 24.15+ (24.x) and
npm from the repository root. The build generates the catalog, CSS entry point, React modules and
type declarations. Then install the two `.tgz` files by path in the other project.

```sh
npm ci --ignore-scripts
npm run build
npm pack --workspaces
```

For static CSS alone, run `node tools/components.mjs` without installing dependencies.
Individual stylesheets and `base.css` are ready to use directly.

Inside this repository, npm links the workspaces directly. Run the build after changing React
sources. Keep generated files and local archives out of commits.

### Use one component and adjust it locally

Run `node tools/find-token.mjs --differences accent` to see the mode defaults.
Use `node tools/find-token.mjs --values "var(--s2g-accent)"` to find derived tokens.
Run `node tools/find-token.mjs --list` to see all public theme variables and their defaults.
Use `node tools/find-token.mjs --component Card` to see the component's public CSS variables,
their defaults and the theme tokens used in its stylesheet. Add `--include-imports` to search
directly and indirectly imported components and see the sources of each variable.
Before changing a variable, run
`node tools/find-component.mjs --token --s2g-surface` with its exact name to find components
that use it directly in their own stylesheets. Add `--include-imports` to also find components
that load those stylesheets and see the sources of each match.
Run `node tools/find-component.mjs --imports PageHeader` to see which component stylesheets
it loads directly and indirectly. Before editing Button's
stylesheet, run `node tools/find-component.mjs --imported-by Button` to see which components load it.

Where a command expects a component name, you can also use its unique CSS class or exact import
path. For example, run `node tools/find-component.mjs --spec @slop2gether/react/text-field`.

Run `node tools/component-imports.mjs Button TextField` to generate both import blocks.
`TextField`, `.s2g-text-field` and `@slop2gether/theme/components/text-field.css` together
produce just one import per block for that component. After local installation, use
`npm exec --offline -- s2g-component-imports Button TextField`. Add `--css` or `--react` to
either command for a single block. Add `--no-base` if your project already loads `base.css`.
With `--json`, each requested block is a string under its own key (`css` or `react`).

With a bundler that resolves npm packages in CSS, load the base once and add the component
styles you use. For the entire set, use `@import '@slop2gether/theme';` alone. With a static
server, serve the theme package directory intact and link its `index.css` or the individual files.

```css
@import '@slop2gether/theme/base.css';
@import '@slop2gether/theme/components/button.css';

.project-area[data-s2g-theme='keynote'] {
  --s2g-accent: #f3a5b5;
}

.project-area[data-s2g-theme='daylight'] {
  --s2g-accent: #8e3044;
}
```

```html
<div class="project-area" data-s2g-theme="keynote">
  <button class="s2g-button" type="button" data-variant="primary">Save draft</button>
</div>
```

The two rules apply Bordeaux only to this area. Change the theme attribute to switch modes.
Set the accent on the element that declares the theme so its dependent variables update.
A nested theme container starts with its own defaults. Both HTML and React use the same styles.
React components leave CSS loading to the app.

```tsx
import { Button } from '@slop2gether/react/button';

export function SaveAction() {
  return (
    <div className="project-area" data-s2g-theme="keynote">
      <Button variant="primary">Save draft</Button>
    </div>
  );
}
```

Use the spec filename without `.md` as the component name in
`@slop2gether/theme/components/<name>.css` and `@slop2gether/react/<name>`.
Each React module exports the component and its matching props type, such as `ButtonProps`.
You can also import components together from the package root.

```tsx
import { Button, Dialog, SidebarItem, Switch, Tabs, TextField } from '@slop2gether/react';
```

Native attributes, handlers and refs target the underlying element. Use `className` for
additional classes or `style={{ '--s2g-card-padding': '1.25rem' }}` on a Card for local spacing.

## Contribute to this repository

- Write in English. Keep public examples independent of private projects, assets and data.
  Describe the technical change and its reason in commits. Omit internal workflow details.
- Put theme facts such as component names, props, tokens and imports in the catalog or the
  [package guide](packages/theme/README.md), never in the [UI skill](skills/slop2gether-ui/SKILL.md).
  The skill holds lasting design methods and points to these sources. Describe a component's
  purpose in `useWhen` and add common synonyms as `aliases` in its catalog entry.
- Keep the CSS framework independent and use the same token names in both modes.
- Let a component look the same in every import order. When several stylesheets import a shared one,
  its last copy wins over rules of the same specificity. To change a shared value on the component's
  own class, set a private variable that the shared rule reads, such as `--_s2g-field-padding` in
  [Textarea](packages/theme/components/textarea.css). This keeps the single class that projects can
  override. For parts inside a component, repeat the shared class or state in the selector so that
  the rule is more specific. The accessibility check reports what still depends on the order.
- Where `:has()` sits on a component that holds other content, such as panels or tabs, let it style
  only that component. Styling its children from there makes Chrome check everything inside again
  after each change. Select the children through their own attributes or siblings.
- Keep `:focus-visible` out of `:has()`. A single such rule makes Chrome check the whole page again
  on every focus change, which takes over half a second with 500 table rows. Put the ring on the
  focused element or on a sibling after it. Use `:has(:focus)` for text fields, which show the ring
  after a click too, and name the element or class in front of it, as in `td:has(:focus)`. A bare
  `:has(:focus)` is just as slow. Stylelint rejects both forms.
- Update the matching spec and catalog entry with any public markup or behavior change. Keep
  examples self-contained and preserve native keyboard interactions and accessible names.
- Keep built-in English texts in an exported `<component>Texts` object in the component's module and
  read it with `useTexts`. Pass counts and names to functions such as `(count) => string` so that
  other languages can choose plural forms and word order. Take the locale from `useLocale` and
  format numbers with `useNumbers`. ESLint reports fixed English texts and locales. Choose
  **German** and **Test language** in the gallery to check longer texts on wide and narrow screens.
- Add German for every new text in `packages/react/src/languages/de/<component>.ts`, and for scripts in
  `packages/theme/languages/de.mjs`. The quick check fails without it. Follow the rules and word list
  in [Translations](packages/react/src/languages/README.md).
- Use Node 24 and npm. Format with Prettier defaults plus single quotes and a print width of 100
  (two-space indentation). With the root lockfile and scripts present, run `npm ci --ignore-scripts`
  and `npm run check:quick` from the repository root.

### Add a component

1. Add `catalog/entries/<name>.json` like [Disclosure](catalog/entries/disclosure.json).
   Use a unique PascalCase component name and the same kebab-case filename stem for the entry,
   `catalog/<name>.md`, `packages/theme/components/<name>.css` and `packages/react/src/<name>.tsx`.
   Keep the existing order in `catalog/core.json`. New styles follow it in entry filename order.
2. Export the component and props by name. Every named module export is also public at the
   React package root. Component subpaths are available automatically in both packages.
   Any other file in `packages/react/src/` is internal and has no import path. It needs no
   entry in `package.json`.
3. Add a [gallery demo](examples/gallery/README.md#add-a-demo) and run `npm run check:quick`.
   Then run `node tools/accessibility/index.mjs Name catalog/name` for your component. It uses the demo
   and the HTML example with the keyboard in both modes.
   Builds and checks regenerate `catalog/manifest.json`, `packages/react/src/index.ts`,
   `packages/react/src/public/` and `packages/theme/index.css`, plus the package catalog in
   `packages/theme/catalog/`. Keep these generated files out of commits.

### Add a template

Add `examples/gallery/<slug>.template.tsx` beside the page it renders. The gallery finds it by
its filename. See [Add a template](examples/gallery/README.md#add-a-template).
