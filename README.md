# Slop2gether Theme

A modular design system for web applications and the agents that build them.
The framework-independent CSS lives in `packages/theme/` and React bindings in `packages/react/`.
See the [local installation and imports](AGENTS.md#install-local-packages) and
[core catalog](catalog/core.json) with [individual component entries](catalog/entries/).

Start with the [UX guide](UX.md) for website composition, direct actions, comparisons,
accessible interaction and practical examples. See [AGENTS.md](AGENTS.md) for the repository workflow.

## Studio

Studio uses local Mona Sans, tabular figures and a Graphite accent on dark Keynote or
paper-white Daylight surfaces. Open the [HTML overview](examples/index.html) directly
to compare both modes and switch each to Bordeaux. It loads only the CSS modules it uses.

The [component gallery](examples/gallery/) lets you try custom colors and compare live
variables. Follow the [Studio guidelines](AGENTS.md#studio-guidelines) to set
`--s2g-accent` on a theme container and reuse the same controls in HTML and React.

Try the [newsletter settings example](examples/newsletters/) to switch between both modes,
navigate subscriber lists and edit sender details with React.

## Development

Use Node.js 24 (24.15 or later) and npm at the repository root.

```sh
npm ci --ignore-scripts
npm run check:quick
```

Builds and checks generate `catalog/manifest.json` and the CSS and React entry points.
Run `node tools/components.mjs` to generate just these files without installing dependencies.
See [how to add a component](AGENTS.md#add-a-component).

The quick check runs Prettier, ESLint, Stylelint, source line checks and a strict TypeScript
build in parallel. Run `npm run build` for the packages without linting.
The full check (`npm run check`) also runs the browser check on pull requests and pushes to
`main`. To fix formatting, run `npx prettier --write <path>` on your own files.

- Write UTF-8 with LF, a final newline and two spaces. Prettier prefers single quotes
  and targets 100 columns.
- Keep JavaScript, TypeScript (including TSX), CSS and HTML lines within 120 characters. URLs, data URIs and
  import paths are discounted. Markdown and catalog data have no hard line limit.
- Review files over 300 lines and JavaScript or TypeScript functions over 50 lines. These are warnings.
- Use semantic tokens for component colors. Define literal colors in the token layer.

## Check responsive layouts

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
