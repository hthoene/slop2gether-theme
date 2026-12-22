# Slop2gether theme

This guide, the catalog and the search tools describe the version you have in front of you.

## Start here

Run these commands from the project that installed `@slop2gether/theme`. They work offline.

```sh
npm exec --offline -- s2g-find-component choose several
npm exec --offline -- s2g-find-component --spec Button
npm exec --offline -- s2g-component-imports Button TextField
npm exec --offline -- s2g-find-token --component Button
```

1. Search by purpose or name. Every word must match, so try fewer words or a synonym if nothing
   comes up. Use `--list` to browse all components with their purpose.
2. Read the full entry with `--spec` before writing markup. It covers variants, React props,
   keyboard behavior, related components and any JavaScript helper that plain HTML needs.
   Every prop type is in `dist/<name>.d.ts` of the installed `@slop2gether/react` package.
   Use the entry's filename without `.md` as the name.
3. Generate the imports, then look up the CSS variables you want to adjust.
4. Follow the [Studio guidelines](#studio-guidelines) when you combine components.

Add `--help` to any command for all its options. Without npm, run the same tools with Node, such
as `node node_modules/@slop2gether/theme/bin/find-component.mjs --help`. You can also read
`catalog/manifest.json` and the Markdown entries beside it directly.

In a checkout of the repository, use `node tools/find-component.mjs`,
`node tools/component-imports.mjs` and `node tools/find-token.mjs` from its root.

## Use Studio

Import `@slop2gether/theme` or load `@slop2gether/theme/base.css` and individual component
styles. HTML and React use the same styles, and the React components leave loading them to the app.
The base loads Mona Sans with tabular figures.

On a static server, serve this package's directory intact and link `index.css`, or `base.css`
with the files you need from `components/`. Keep `fonts/` and `modes/` in place.
Menus, pickers and some other controls also need a JavaScript helper in plain HTML. Their entries
show how to connect it and how to disconnect it before removing the element.

Set `data-s2g-theme="keynote"` for dark surfaces or `data-s2g-theme="daylight"` for paper
white. Both use Graphite by default. To use Bordeaux in a section, put the class and theme
attribute on the same container.

```css
.reports[data-s2g-theme='keynote'] {
  --s2g-accent: #f3a5b5;
}

.reports[data-s2g-theme='daylight'] {
  --s2g-accent: #8e3044;
}
```

This changes primary actions, selections and focus together. Check primary text on hover
as well as at rest in each mode. Status colors have separate tokens.

### Use another language

Components come with English texts. In a project in another language, replace them once and pass
texts to a single component only where it needs its own wording.

In React, wrap the app or one area in `LanguageProvider`. The
README in the `@slop2gether/react` package shows how to set it up and how to find missing
translations. In plain HTML, register texts before you connect the component scripts.

```html
<html lang="de">
  <script type="module">
    import { registerTexts } from '@slop2gether/theme/components/language.mjs';
    import { connectDateField } from '@slop2gether/theme/components/date-field.mjs';

    registerTexts('de', {
      DateField: { closeLabel: 'Kalender schließen' },
    });
    connectDateField(document.querySelector('#arrival'), 'Kalender für Anreise öffnen');
  </script>
</html>
```

Scripts use the closest `lang` around an element. Texts for `de` also apply to `de-AT`, and
`de-AT` can override some of them. Once a language has texts, the scripts format dates and numbers
for it too. Texts passed to a script come first, and anything missing stays English. `language.d.mts`
lists every text a script can show. All other wording in plain HTML is part of your markup.

### Browser support

| Browser         | Supported from      | Tested with          |
| --------------- | ------------------- | -------------------- |
| Chrome and Edge | 128 (August 2024)   | Chromium 128 and 159 |
| Firefox         | 128 (July 2024)     | Firefox 128 and 162  |
| Safari          | 18 (September 2024) | WebKit 18.0 and 27.2 |

The tests ran the component gallery on Linux with mouse and simulated touch input. WebKit is
Safari's engine, but Safari itself on a Mac, iPhone or iPad was not tested. Try the on-screen
keyboard, safe areas, audio recording and touch gestures on a device before you rely on them.

Older versions in this range keep every function and differ in these details:

- Before Chrome 133, Firefox 154 and Safari 18.2, some labels sit slightly off center.
- Before Firefox 152 and Safari 26.2, Textarea keeps its initial height while typing. People can
  scroll it or drag its handle.
- Before iOS 18.3, tapping outside a menu or popover doesn't close it. Its button does.

Firefox and Safari close dialogs and menus without the fade that Chrome shows. Where the browser
can't style its own select list, Select opens the same options in a themed list.

### Studio guidelines

- Start with Graphite. Keynote uses light controls on dark surfaces. Daylight uses dark
  controls on paper white. Give pages, sections and cards their own level with `--s2g-page`,
  `--s2g-surface` and `--s2g-surface-raised`. Separate them with fine borders (`--s2g-border`)
  and spacing. Keep logos and mode icons on plain backgrounds without gradients.
- Load `base.css` with its local Mona Sans font and license in `fonts/`. Use Typography for
  heading levels and captions. Keep tabular figures. Use Stack and ResponsiveGrid for spacing
  and wrapping. Keep the compact button corners and the larger touch targets from the theme.
- Use one primary action per group. Set `--s2g-accent` on the element that declares the mode.
  Primary actions, selected segments, softer selections and focus indicators derive from it.
  A nested theme container starts with its own defaults. Check `--s2g-on-primary` against both
  `--s2g-primary` and `--s2g-primary-hover` in each mode. Keep status colors independent.
- Use Notice for messages. Keep the surface neutral with a fine border and four equally
  rounded corners. Pair the status icon with a clear text label. Avoid colored side stripes
  and folded corners.
- Use themed menus and pickers. Dismiss dialogs on Escape or backdrop activation while
  preserving drafts. Keep actions in place during loading. For custom transitions use
  `--s2g-motion-duration-fast` and `--s2g-motion-easing` under
  `@media (prefers-reduced-motion: no-preference)`.

## Search components and tokens

Run these commands from the project that installed `@slop2gether/theme`. Both searches use
only the local package and match all query words regardless of case.

```sh
npm exec --offline -- s2g-find-component --list
npm exec --offline -- s2g-find-component choose several
npm exec --offline -- s2g-find-component --full-text --lines maxVisible
npm exec --offline -- s2g-find-component --code html --lines s2g-tag-input data-editing
npm exec --offline -- s2g-find-component --code react --lines ArticleTags maxVisible --json
npm exec --offline -- s2g-find-token --list
npm exec --offline -- s2g-find-token --differences accent
npm exec --offline -- s2g-find-token --values "var(--s2g-accent)"
```

- Use `s2g-find-component --list` to see every component and its purpose in catalog order.
  Or search by name, alias, CSS selector or purpose. Try `modal` for Dialog or `color picker`
  for ColorField. Add `--full-text` to include the full Markdown entries and code examples.
  Use `--code html` or `--code react` to search only HTML or React (TSX) examples. All words
  must occur in the selected code for one component, even if they span several blocks.
  Each matching component appears once. Use `--spec` with a matching name to read its entry.
- Use `s2g-find-token --list` to see every public theme variable in declaration order.
  Or search by name with or without the `--s2g-` prefix. Results show shared and mode-specific
  defaults and any conditions that apply. Use `--component` for component-specific variables.

Add `--json` after either command name to get a JSON array in the same order as the text results.
Each component has `name`, `selector`, `spec` (relative to the working directory) and `useWhen`.
Add `--lines` to `--full-text` or `--code` to include a `lines` array of `{ line, text }` objects.
Line numbers start at 1 in the Markdown file. Each searched line containing any term appears
once in file order. With `--full-text`, matches found only in component metadata have an empty array.

Each token has a `name` and a `values` array. Each value includes its `scope` (`Shared`, `Keynote`
or `Daylight`), a `conditions` array of enclosing CSS at-rules and the CSS `value`.

Use `--help` for usage. The exit code is 0 for matches or help, 1 for no matches and 2
for invalid arguments or a missing required query. With no matches, JSON mode prints `[]`
and sends the hint to stderr.

## Identify a component

For `--spec`, `--example`, `--related`, `--linked-by`, `--imports`, `--imported-by`, `--component`, `--shared` and
`s2g-component-imports`, use a catalog name, a unique CSS class (with or without the dot) or an
exact CSS or React import path. For example, these commands all select `TextField`.

```sh
npm exec --offline -- s2g-find-component --spec @slop2gether/react/text-field
npm exec --offline -- s2g-find-token --component @slop2gether/theme/components/text-field.css
npm exec --offline -- s2g-component-imports .s2g-text-field
```

Paths are case-sensitive and must match a component in the catalog. Package roots, shared
stylesheets such as `base.css` and local file paths do not identify a component.

## Find components that use a CSS variable

Pass one public variable name to `--token`, with or without the `--s2g-` prefix.

```sh
npm exec --offline -- s2g-find-component --token --s2g-surface
npm exec --offline -- s2g-find-component --json --token card-background
npm exec --offline -- s2g-find-component --token divider-color --include-imports
```

Results follow catalog order and match the full name of a theme token or documented component
variable. By default, only declarations and `var()` references in each component's own stylesheet
count, including nested fallbacks. To trace an indirect dependency such
as Button’s `--s2g-primary`, first find references to the accent with
`s2g-find-token --values "var(--s2g-accent)"`, then search for `--token --s2g-primary`.

Add `--include-imports` to include components that load a matching stylesheet. Each result appears
once. The last column lists every matching source, also available in JSON as `sources` with
`component` and `relation` fields. For example, Divider uses `--s2g-divider-color` itself (`self`),
ActionMenu imports Divider (`direct`) and PageHeader loads it through ActionMenu (`indirect`).

## Find the defaults for a component

Pass one catalog name to list the public variables used in that component's own stylesheet.

```sh
npm exec --offline -- s2g-find-token --component Card
npm exec --offline -- s2g-find-token --component Card --s2g-card-background
npm exec --offline -- s2g-find-token --json --component Card --local padding space
npm exec --offline -- s2g-find-token --component Card --theme surface raised
npm exec --offline -- s2g-find-token --component Card --differences --json
npm exec --offline -- s2g-find-token --component PageHeader --include-imports --local
```

Add words after the component name to filter by variable name or CSS default, as in the
gallery. Every word must match somewhere in the same variable's name or values. For example,
`padding space` finds `--s2g-card-padding` because its default is `var(--s2g-space-4)`.
Each match keeps all its defaults and its position in the original order.

By default, the command lists both groups in this order. Choose one flag to narrow the results.

- `--local` lists documented component variables, including inputs without a CSS default.
  For example, `--s2g-card-background` defaults to `var(--s2g-surface-raised)`.
- `--theme` lists shared and mode-specific tokens referenced in the component's stylesheet.
  The `--s2g-surface-raised` result gives the color in each mode.

Add `--include-imports` to search the selected component and all components its CSS imports.
Each variable appears once, with all contributing components in the last column. JSON adds a
`sources` array with a `component` name and a `relation` for each source. For PageHeader, these
include PageHeader (`self`), ActionMenu (`direct`) and Divider (`indirect`). Direct imports take
precedence when a component loads through multiple paths. The same filters apply across imports.

Use `--differences` to keep only referenced theme tokens whose declared CSS values
differ between Keynote and Daylight. It implies `--theme` and cannot be combined with `--local`.
As with any component search, words match both names and values automatically.

For local variables, `scope` is the component name and `conditions` can include nested selectors.
Values preserve CSS declarations and `var()` fallbacks. An input without a CSS default has an
empty `values` array. Unknown components and components with no variables return exit code 1.

## Find theme tokens shared by several components

Pass at least two distinct components to `--shared`, one argument per component. Quote names
with spaces. Results include only theme tokens used by every component, in theme declaration
order with all defaults. Add `--differences` to keep only tokens that differ between modes.

```sh
npm exec --offline -- s2g-find-token --shared Button TextField
npm exec --offline -- s2g-find-token --shared PageHeader Button Divider --include-imports --json
```

With `--include-imports`, each component also counts its direct and indirect CSS imports.
Each entry in `sources` adds `forComponent` to identify the requested component. For example,
Divider can be an indirect source for PageHeader and a direct match in its own stylesheet.

## Inspect imported stylesheets

Use `--imports` with a component name or a unique CSS class to follow local `@import` rules
in the installed component stylesheets.

```sh
npm exec --offline -- s2g-find-component --imports PageHeader
npm exec --offline -- s2g-find-component --imports .s2g-page-header --json
```

PageHeader imports ActionMenu directly and Button through ActionMenu. With `--json`, the
component result includes its own `stylesheet` and two arrays of package-relative paths,
`direct` and `indirect`. Each imported file appears once, with direct imports taking precedence.
A component without imports returns two empty arrays.

Run `npm exec --offline -- s2g-find-component --imported-by Button` to see which components
load Button's stylesheet. With `--json`, `direct` and `indirect` contain component names
such as `ActionMenu` and `PageHeader`, respectively. Each name appears once, with direct
imports taking precedence.

## Find related components

Run `npm exec --offline -- s2g-find-component --related Metric` to see when to use
DescriptionList, Sparkline and FormattedNumber. The search follows only direct links in the
catalog entry's prose. Each other component appears once, in order of first mention, even if
several links point to different sections of its entry.

Run `npm exec --offline -- s2g-find-component --linked-by Metric` to find entries that link
directly to Metric, including FormattedNumber and Sparkline. Each appears once in catalog
order. Both commands include the component's purpose in the `useWhen` field with `--json`.

## Read a complete catalog entry

Pass one catalog name to `--spec` to print the full Markdown file, including rules and examples.
Names ignore case, spaces and hyphens.

```sh
npm exec --offline -- s2g-find-component --spec Button
npm exec --offline -- s2g-find-component --json --spec data-table
```

With `--json`, the single component in the result array includes the full text in `markdown`.
The `spec` field still gives the file path.

## Read code examples offline

Pass one component name from the search results and choose HTML or React (TSX).

```sh
npm exec --offline -- s2g-find-component --example html Button
npm exec --offline -- s2g-find-component --example react DataTable --json
```

The command prints all matching code blocks in catalog order, separated by a blank line.
With `--json`, the component result includes an `examples` array of code strings.
An unknown name or missing example returns exit code 1 with a message on stderr and
`[]` in JSON mode. An invalid format or missing name returns exit code 2.

## Generate CSS and React imports

Pass each component as a separate argument. Name matching ignores case, hyphens and whitespace,
so `TextField`, `textfield`, `text-field` and `"text field"` all select the same component.

```sh
npm exec --offline -- s2g-component-imports Button TextField
npm exec --offline -- s2g-component-imports --css --no-base Button TextField
npm exec --offline -- s2g-component-imports --json Button TextField
```

Copy the first block into your stylesheet and the second into your React module. The command
lists each selected component once in catalog order and includes the base stylesheet by default.
If your project already loads `base.css`, use `--no-base` to omit that import from the CSS block.
Use `--css` for the stylesheet imports alone or `--react` for the module imports alone.
With `--json`, the object contains only the requested keys (`css` and `react` by default).
Unknown names are listed on stderr with exit code 1 and no partial output.
