# Slop2gether theme

This guide, the catalog and the search tools describe the version you have in front of you.

## Start here

Run these commands from the project that installed `@slop2gether/theme`. They work offline.

```sh
npm exec --offline -- s2g-find-component choose several
npm exec --offline -- s2g-find-component --example react Button TextField
npm exec --offline -- s2g-find-component --spec --for react DataTable
npm exec --offline -- s2g-component-imports Button TextField
```

1. Start with the frame. AppShell fills the window for work apps.
   PageLayout gives websites and forms their margins and width.
2. Search by purpose. If no component matches every word, you get the closest ones. `--list` shows
   all components in one line each.
3. Copy from `--example react` or `--example html`. Read the `--spec` entry for states, keyboard
   behavior and options. `--for react` or `--for html` leaves out the other half.
   Prop types are in `dist/<name>.d.ts` of the `@slop2gether/react` package.
4. Follow the [Studio guidelines](#studio-guidelines) when you combine components.

Every command has `--help`, and [SEARCH.md](SEARCH.md) covers imports, tokens and JSON output.
Without npm, run them with Node, such as
`node node_modules/@slop2gether/theme/bin/find-component.mjs --help`. In a checkout of the
repository, use `node tools/find-component.mjs`, `node tools/component-imports.mjs` and
`node tools/find-token.mjs` from its root.

## Set up a project

### Install and update

Every [release](https://github.com/hthoene/slop2gether-theme/releases) contains both packages in
one fixed version. For React 18 or 19, install them together.

```sh
npm install --allow-remote=root \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-theme-0.2.0.tgz \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-react-0.2.0.tgz
```

For plain HTML or another framework, the theme is enough.

```sh
npm install --allow-remote=root \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-theme-0.2.0.tgz
```

npm 12 and later only install from web addresses if you allow it. Add this line to the `.npmrc` of
the project, so that `npm ci` and later installs work too. It covers only addresses in your own
`package.json`.

```ini
allow-remote=root
```

To update, read the notes of the new release and run its install command. Always move both packages
to the same version. Before 1.0, a new minor version such as 0.2.0 can change existing components.

### Load the styles

Set the theme on `html` and load the styles once. `daylight` is paper white, `keynote` is dark.

```html
<html lang="en" data-s2g-theme="daylight"></html>
```

```css
@import '@slop2gether/theme';
```

This loads the styles of all components, about 90 kB compressed. To load only what you use, replace
it with the output of `s2g-component-imports --css Button TextField`. React components never load
styles themselves, so a component without its stylesheet looks unstyled. The
README in the `@slop2gether/react` package continues with components, server rendering and languages.

### Fit the theme into existing styles

With the theme on `html` or `body`, the page takes its background, text color and font from the
theme, even if a starter's `:root` or `body` rules set others. Import the theme after your own
global styles. All sizes use `rem` and follow the font size of `html`, which the theme leaves to the
browser or your project. Delete starter rules for bare elements, such as `h1 { color: … }` or a
centered `#root` in Vite's `index.css`. They still reach into components. Component styles use one
class of specificity and no `!important`, so your own classes can override them.

### Change the accent color

Set `--s2g-accent` where the theme attribute is. Buttons, selections and focus follow it.

```css
[data-s2g-theme='daylight'] {
  --s2g-accent: #8e3044;
}

[data-s2g-theme='keynote'] {
  --s2g-accent: #f3a5b5;
}
```

A nested element with its own `data-s2g-theme` starts over with the defaults of that mode. Add a
class to give one area its own accent, such as `.reports[data-s2g-theme='daylight']`. Check text on
primary buttons in both modes, also on hover. Status colors have separate tokens.

### Switch between light and dark

Change `data-s2g-theme` on `html`. To avoid a flash of the wrong mode, set it in a small script in
`head`, before the page paints.

```html
<script>
  document.documentElement.dataset.s2gTheme =
    localStorage.getItem('theme') ??
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'keynote' : 'daylight');
</script>
```

Your switch then updates the same attribute and `localStorage`. To follow the system while the page
is open, use `watchSystemTheme` from `@slop2gether/theme/modes/system.mjs`.

### Plain HTML without a build step

Serve this package's directory intact, including `fonts/` and `modes/`. This command prints the
stylesheet links and the import map that lets browsers find `@slop2gether/theme/…` in the examples.
Put both in `head`. Set `--root` to the URL of the served package if it differs.

```sh
npm exec --offline -- s2g-component-imports --html --root=/node_modules/@slop2gether/theme/ DateField
```

Menus, pickers and some other controls also need a JavaScript helper. Their entries show how to
connect it and how to disconnect it before removing the element.

## Use another language

Components come with English texts, and German is included. For any other language, replace them once.
Pass texts to a single component only where it needs its own wording.

In React, wrap the app in `GermanProvider`. The README in the `@slop2gether/react` package shows this,
how to replace single texts and how to write another language. In plain HTML, register the texts
before you connect the component scripts.

```html
<html lang="de">
  <script type="module">
    import { registerTexts } from '@slop2gether/theme/components/language.mjs';
    import { connectDateField } from '@slop2gether/theme/components/date-field.mjs';
    import * as german from '@slop2gether/theme/languages/de.mjs';

    registerTexts('de', german);
    // Optional: replace single texts afterwards.
    registerTexts('de', { DateField: { closeLabel: 'Zurück zur Buchung' } });
    connectDateField(document.querySelector('#arrival'), 'Kalender für „Anreise“ öffnen');
  </script>
</html>
```

Date, time and number fields always follow the closest `lang`, also without registered texts. They
show and read `24.12.2027`, `9:30 PM` or `1,75`, while `input.value` and submitted data stay
`YYYY-MM-DD`, 24-hour time and plain numbers. `lang="en"` means the US notation, so prefer `en-GB`
where people write the day first. Set `data-s2g-date-format="DD/MM/YYYY"` or
`data-s2g-time-format="24"` on the page or an area for a notation of your own.

Scripts use the closest `lang` around an element. Texts for `de` also apply to `de-AT`, and
`de-AT` can override some of them. Once a language has texts, the scripts format dates and numbers
for it too. Texts passed to a script come first, and anything missing stays English. `language.d.mts`
lists every text a script can show. All other wording in plain HTML is part of your markup.

## Studio guidelines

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

## Browser support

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
