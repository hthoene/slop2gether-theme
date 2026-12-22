# Slop2gether Theme

Studio is a modular design system for websites and web apps. It pairs framework-independent CSS
with optional React components, TypeScript types and an offline catalog for coding agents.

<p align="center">
  <img src="examples/studio-keynote.png" width="368" alt="Weekly report in dark Keynote with Graphite selected, a checked summary option and a white reset button." />
  <img src="examples/studio-daylight.png" width="368" alt="The same report in paper-white Daylight with a Bordeaux selection, checkbox and reset button. Scheduled stays green." />
</p>

## Try Studio

In a local copy of this repository, open `examples/index.html` in your browser. No build or
server required. Select **Bordeaux** to see the controls change while **Scheduled** stays green.

Try different widths, compare colors and copy code in the [component gallery](examples/gallery/).

## Use Studio in your project

- **[CSS](packages/theme/README.md#use-studio)** — Load `base.css` and individual styles.
  Set `data-s2g-theme` to `keynote` or `daylight`.
- **[React](AGENTS.md#install-local-packages)** — Install both packages locally and try the
  [newsletter settings example](examples/newsletters/).
- **[Coding agents](AGENTS.md#use-the-theme)** — Search by task, generate imports and
  [choose a layout](UX.md).

## Development

<details>
<summary>Build, checks and contribution guidelines</summary>

Use Node.js 24.x (at least 24.15) and npm at the repository root.

```sh
npm ci --ignore-scripts
npm run check:quick
```

Builds and checks generate `catalog/manifest.json` and the CSS and React entry points.
Run `node tools/components.mjs` to generate just these files without installing dependencies.
See [how to add a component](AGENTS.md#add-a-component) and the [Studio guidelines](AGENTS.md#studio-guidelines)
for typography, spacing and accents. The catalog combines [core definitions](catalog/core.json)
with [individual entries](catalog/entries/).

The quick check runs Prettier, ESLint, Stylelint, source line checks and a strict TypeScript
build in parallel. Run `npm run build` for the packages without linting.
The full check (`npm run check`) also runs the browser check. CI runs it on pull requests and
pushes to `main`. To fix formatting, run `npx prettier --write <path>` on your own files.

- Write UTF-8 with LF, a final newline and two spaces. Prettier prefers single quotes
  and targets 100 columns.
- Keep JavaScript, TypeScript (including TSX), CSS and HTML lines within 120 characters. URLs, data URIs and
  import paths are discounted. Markdown and catalog data have no hard line limit.
- Review files over 300 lines and JavaScript or TypeScript functions over 50 lines. These are warnings.
- Use semantic tokens for component colors. Define literal colors in the token layer.

</details>

<details>
<summary>Responsive layout checks and browser security</summary>

Run `npm run check:layout` with Chromium installed as `chromium` or set `CHROME_BIN` to an
absolute Chrome executable path. The command builds the newsletter example, then checks both
themes at 320, 390, 768 and 1280 CSS pixels with normal and reduced motion. Use only trusted
local examples. The browser loads the specified sibling script bundle and local assets through
request interception. Static screenshots still block scripts. In Docker, the layout check retries
without the browser sandbox only when Chromium reports no usable sandbox. Run it in an isolated
container. For other isolated containers without sandbox support, use
`npm run check:layout -- --no-sandbox`.

The check compares each action's position and size against its initial bounds on every animation
frame through confirmation and recovery. It reports changes over 0.5 CSS pixels, horizontal
overflow, clipped vertical content and animations running longer than 1 ms under reduced motion.
To cover another example, adapt the scenario in [tools/layout/index.mjs](tools/layout/index.mjs).
Set the bundle, viewports, click target, stable selectors and state selectors. Use `restore: true`
for temporary states that must return to the ready selector within four seconds.

</details>
