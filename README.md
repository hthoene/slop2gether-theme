# Slop2gether Theme

Studio is a modular design system for websites and web apps. It pairs framework-independent CSS
with optional React components, TypeScript types and an offline catalog for coding agents.

[Try Studio](#try-studio) · [HTML](#html-and-css) · [React](#react-and-typescript) · [Catalog](#search-the-catalog)

<picture>
  <source media="(max-width: 720px)" srcset="examples/ink-on-water-mobile.webp" />
  <img src="examples/ink-on-water.webp" alt="Ink on Water in Keynote. A kingfisher fills the preview above a zoom curve with three keyframes. The subtitle reads “Just one cut for the beak.”" />
</picture>

**Ink on Water** · [Full editing workspace](examples/ink-on-water.webp) · [Source](examples/gallery/editing-workspace.tsx)

At 14 seconds and 12 frames, the camera is halfway through a slow zoom into the kingfisher
print. Open **Captions** in **Editing workspace** to time the artist’s words against the picture
and both audio tracks.

## Studio on a phone

<picture>
  <source media="(max-width: 720px)" srcset="examples/river-stage.webp" />
  <img src="examples/mobile-studio.webp" alt="A Riverfest chat poll asks where to put the solo mic. Two of three votes favor the piano." />
</picture>

[View all three screens at full size](examples/mobile-studio.webp)

Vote on where to put the solo mic in [Riverfest](examples/gallery/mobile-messenger.tsx),
loop a door chime at 0.8× speed in [Cue deck](examples/gallery/mobile-audio-player.tsx) or check how much
time a late tram leaves for the ferry in [Brinewick](examples/gallery/mobile-transit.tsx).

## Designing the Orbit poster

<picture>
  <source media="(max-width: 720px)" srcset="examples/orbit-mobile.webp" />
  <img src="examples/orbit.webp" alt="Orbit concert poster for the Ada Sola Trio. One selection frame surrounds three moons against a red planet and black rings." />
</picture>

[Full poster editor](examples/orbit-workspace.webp) · [Source](examples/gallery/poster-editor.tsx)

In **Poster editor**, drag a corner to resize all three moons together. Switch to **Drift.svg**
and back to see how each document keeps its own selection and edit history.

## North Pier Print Room

<picture>
  <source media="(max-width: 720px)" srcset="examples/print-room-mobile.webp" />
  <img src="examples/print-room.webp" alt="The print room’s homepage shows a blue lighthouse and a red sun above the sea, followed by workshop details, opening hours and directions." />
</picture>

[Full homepage](examples/print-room.webp) · [Source](examples/gallery/website-homepage.tsx) · [Linocut](examples/gallery/north-point.tsx)

In **Website homepage**, switch to **Daylight** and choose **Red** to isolate the sun and its reflection.
Below the print, visitors can add the free linocut workshop to their calendar.

## Try Studio

Open `examples/index.html` in a local checkout to compare dark **Keynote** and paper-white
**Daylight** without a build. Select **Bordeaux** to see actions and selections change together
while status colors stay fixed.

To explore the fictional projects above, run these commands from the repository root
with Node.js 24.x (24.15 or later) and npm.

```sh
npm ci --ignore-scripts
npm --prefix examples/gallery run build
npm --prefix examples/gallery start
```

Open the printed address and choose **Templates**. Try a narrow width, switch
modes or open **Code examples** to copy a template. The [gallery guide](examples/gallery/README.md)
lists the files to keep together and the sample data to replace.

## Use Studio in your project

### HTML and CSS

Save this as an HTML file at the repository root and open it in a browser. The workshop note
uses native `details` and needs just [the base styles](packages/theme/README.md#set-up-a-project)
and one component stylesheet.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Coastal linocut workshop</title>
    <link rel="stylesheet" href="packages/theme/base.css" />
    <link rel="stylesheet" href="packages/theme/components/disclosure.css" />
  </head>
  <body>
    <main data-s2g-theme="daylight">
      <details class="s2g-disclosure">
        <summary>What should I bring to the workshop?</summary>
        <div>Bring a sketch of the coast. We provide tools, inks and paper.</div>
      </details>
    </main>
  </body>
</html>
```

Change `daylight` to `keynote` to switch modes. To customize just this area, set
[`--s2g-accent` on the theme container](AGENTS.md#use-one-component-and-adjust-it-locally).

### React and TypeScript

Install both packages in a React 18 or 19 app. No account or token is needed.

```sh
npm install --allow-remote=root \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-theme-0.2.0.tgz \
  https://github.com/hthoene/slop2gether-theme/releases/download/v0.2.0/slop2gether-react-0.2.0.tgz
```

For the theme alone, leave out the second address. The theme guide covers
[npm 12 and updates](packages/theme/README.md#install-and-update).

With a bundler that handles CSS imports, start with the order total from the
[store dashboard](examples/gallery/metrics-dashboard.tsx).

```tsx
import '@slop2gether/theme/base.css';
import '@slop2gether/theme/components/metric.css';
import { Metric } from '@slop2gether/react/metric';

export function JuneOrders() {
  return (
    <section data-s2g-theme="keynote">
      <Metric
        label="June orders from search and email"
        value={468}
        comparison={{ direction: 'up', text: 'Up 46 from May' }}
      />
    </section>
  );
}
```

Use `value={null}` when the count is unavailable. `Metric` shows **No data** and hides the
comparison, so readers can distinguish a missing report from zero orders.

### Browser support

Studio supports Chrome and Edge 128, Firefox 128, Safari 18 and later versions.
[See what older versions leave out](packages/theme/README.md#browser-support) and how this was
tested.

### Search the catalog

From the repository root, look up a component, read its usage rules and generate the imports
for a page. These commands work offline.

```sh
node tools/find-component.mjs portfolio
node tools/find-component.mjs --spec PortfolioSection
node tools/component-imports.mjs SiteHeader PortfolioSection StorySection SiteFooter
```

Copy the [slop2gether-ui skill folder](skills/slop2gether-ui/) into your agent's skills
directory for layout decisions, workflow reviews and Studio integration. It looks up components,
props and imports in the theme version your project uses, so your copy stays valid when the theme
changes. Try a task like
`$slop2gether-ui Redesign the repair clinic schedule so visitors can compare times on a phone.`

See the [agent guide](AGENTS.md#use-the-theme) for code-only examples and JSON output, the
[UX guide](UX.md) for layout choices and the [newsletter example](examples/newsletters/)
for a form that preserves edits while switching views.

## Development

<details>
<summary>Build, checks and contribution guidelines</summary>

Use Node.js 24.x (at least 24.15) and npm at the repository root.

```sh
npm ci --ignore-scripts
npm run check:quick
```

Builds and checks generate `catalog/manifest.json` and the CSS and React entry points.
Run `node tools/components.mjs` to generate these files without installing dependencies.
See [how to add a component](AGENTS.md#add-a-component) and the [Studio guidelines](AGENTS.md#studio-guidelines)
for typography, spacing and accents. The catalog combines [core definitions](catalog/core.json)
with [individual entries](catalog/entries/).

The quick check runs Prettier, ESLint, Stylelint, source line and agent skill checks and a strict
TypeScript build in parallel. Run `npm run build` for the packages without linting.
The full check (`npm run check`) also runs the layout, accessibility and paste checks in Chromium. It uses
the packed packages in an empty project too (`npm run packages` after a build).
CI runs the same checks as parallel jobs on pull requests and pushes to `main`. A check added to `npm run check` also needs a
place in [the workflow](.github/workflows/check.yml). To fix formatting, run `npx prettier --write <path>` on your own files.

- Write UTF-8 with LF, a final newline and two spaces. Prettier prefers single quotes
  and targets 100 columns.
- Keep JavaScript, TypeScript (including TSX), CSS and HTML lines within 120 characters. URLs, data URIs and
  import paths are discounted. Markdown and catalog data have no hard line limit.
- Review files over 300 lines and JavaScript or TypeScript functions over 50 lines. These are warnings.
- Use semantic tokens for component colors. Define literal colors in the token layer.

</details>

<details>
<summary>Release a new version</summary>

1. Run `npm run set-version 0.2.0` with the new version. It updates both packages, the lockfile and
   the install commands in the guides.
2. Describe the changes for people who use the packages in [CHANGELOG.md](CHANGELOG.md) under
   `## 0.2.0`. Name everything they have to adjust.
3. Land both on `main`. Once all checks pass there, CI publishes the checked archives as release
   `v0.2.0`. It skips versions that are already published, so a correction needs a new version.

The quick check reports versions that differ and a missing changelog section.

</details>

<details>
<summary>Accessibility checks</summary>

Run `npm run check:accessibility` with Chromium installed as `chromium` or set `CHROME_BIN`. It
covers every component demo, every template and the complete HTML examples in the catalog. For each one it

- runs [axe-core](https://github.com/dequelabs/axe-core) in Keynote and Daylight, at rest and in every
  menu, dialog, picker and error it opens
- finds component styles that change with the order of the CSS imports
- follows the Tab order and reports traps, invisible focus and stops without a name
- changes fields and presses controls with the keyboard, then reports lost focus, popups that
  Escape does not close and live regions that repeat themselves

After a build, check single examples with `node tools/accessibility/index.mjs Dialog catalog/dialog`.
CI splits the examples between jobs with `--shard`, such as `--shard 2/4`.
Add `--spoken` to read what live regions announce, or `--depth 2` to use every control, also inside
popups. Fix a finding at its source. An exception in
[tools/accessibility/probe.mjs](tools/accessibility/probe.mjs) names one rule, one selector and the reason.
The check cannot replace a test with a real screen reader. Open `example.html` in the
[gallery](examples/gallery/) to try one example without the overview.

</details>

<details>
<summary>Responsive layout checks and browser security</summary>

Run `npm run check:layout` with Chromium installed as `chromium` or set `CHROME_BIN` to an
absolute Chrome executable path. The command builds both examples, then checks the newsletter
in both themes at 320, 390, 768 and 1280 CSS pixels with normal and reduced motion.
The two phone widths emulate a touch screen.
Use only trusted local examples. The browser loads the specified sibling script bundle and local assets through
request interception. Static screenshots still block scripts. In Docker, the layout check retries
without the browser sandbox only when Chromium reports no usable sandbox. Run it in an isolated
container. For other isolated containers without sandbox support, run
`npm run check:layout -- --no-sandbox`.

The check compares each action's position and size against its initial bounds on every animation
frame through confirmation and recovery. It reports changes over 0.5 CSS pixels, horizontal
overflow, clipped vertical content and animations running longer than 1 ms under reduced motion.
To cover another example, adapt the scenario in [tools/layout/index.mjs](tools/layout/index.mjs).
Set the bundle, viewports, click target, stable selectors and state selectors. Use `restore: true`
for temporary states that must return to the ready selector within four seconds.

</details>

## License

This project's original work is licensed under the [Apache License 2.0](LICENSE).
Third-party code, fonts and media retain their respective licenses.

The theme package and both example builds generate `THIRD_PARTY_NOTICES.txt` offline.
Keep it and `OFL.txt` with the distribution. The React package leaves its peers external.
For the examples, the build reads the modules that contributed bytes to each browser bundle.
When updating a bundled package, review its license, notices and embedded credits before
updating [the approved versions and file hashes](tools/bundle.mjs). Verify changed fonts
against [the font records](tools/notices.mjs) and record each gallery photo or audio file
with its source, credit and SHA-256 digest in [media.json](examples/gallery/media.json).
Run `npm run check:quick` to regenerate and validate all three outputs.
