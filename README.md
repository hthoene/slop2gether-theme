# Slop2gether Theme

Studio is a modular design system for websites and web apps. It pairs framework-independent CSS
with optional React components, TypeScript types and an offline catalog for coding agents.

[Try Studio](#try-studio) · [HTML](#html-and-css) · [React](#react-and-typescript) · [Catalog](#search-the-catalog)

<picture>
  <source media="(max-width: 640px)" srcset="examples/print-room-mobile.webp" />
  <img src="examples/print-room.webp" alt="North Pier Print Room in Daylight. An ink selector controls a linocut of a red sun reflected in the sea below a blue lighthouse." />
</picture>

[Full print room page](examples/print-room.webp) · [Page source](examples/gallery/website-homepage.tsx) · [Linocut](examples/gallery/north-point.tsx)

**North Pier Print Room** teaches visitors how a two-colour print comes together. In the
[gallery](#try-studio), open **Website homepage** and choose **Red** to leave just the sun and
its reflection. The `SegmentedControl` changes the illustration inside `Hero`. Below it, the
workshop date, free admission and calendar download stay together, followed by opening hours and directions.

## A textile portfolio in Keynote

<picture>
  <source media="(max-width: 640px)" srcset="examples/quilt-portfolio-mobile.webp" />
  <img src="examples/quilt-portfolio.webp" alt="Nell Ward’s three wall quilts on a dark background. A yellow cross marks a stop on the red route across the wide blue Night Bus quilt." />
</picture>

[Full portfolio](examples/quilt-portfolio.webp) · [Page source](examples/gallery/portfolio-page.tsx) · [Quilt illustrations](examples/gallery/quilt-studies.tsx)

**Nell Ward** shows three finished quilts before telling the story of one stitch. Follow
**Making Night Bus** to see how two belt loops mark a bus stop, then **Commissions** to find
out what to send the artist.

To reuse the layout, set each project's `weight` in `PortfolioSection` to its image width divided
by its height. The 60 × 80 cm quilt gets `0.75` and the 180 × 120 cm quilt gets `1.5`. Their
captions line up on a wide screen. On a phone, the wider piece gets a row of its own.

## Where did the extra orders come from?

<picture>
  <source media="(max-width: 640px)" srcset="examples/store-dashboard-mobile.webp" />
  <img src="examples/store-dashboard.webp" alt="Online store dashboard comparing May and June orders from search and email. Search gained 112 orders while email lost 66." />
</picture>

[Full dashboard](examples/store-dashboard.webp) · [Source and data](examples/gallery/metrics-dashboard.tsx)

In **Metrics dashboard**, select **Search** and **Email**, then turn on **Compare sources with
May**. Together they brought in 468 orders in June, up 46. The paired bars show why the total
rose even as email orders fell. Sort by **Orders change** to reorder both the table and chart.

Pass months to `MetricsDashboard` in chronological order. Keep the same `source` name across
months so the chart can match each channel to its earlier value.

## Try Studio

Open `examples/index.html` in a local checkout to compare dark **Keynote** and paper-white
**Daylight** without a build. Select **Bordeaux** to see actions and selections change together
while status colors stay fixed.

To explore the three fictional projects above, run these commands from the repository root
with Node.js 24.x (24.15 or later) and npm.

```sh
npm ci --ignore-scripts
npm --prefix examples/gallery run build
```

Open `examples/gallery/dist/index.html` and choose **Templates**. Try a narrow width, switch
modes or open **Code examples** to copy a template. The [gallery guide](examples/gallery/README.md)
lists the files to keep together and the sample data to replace.

## Use Studio in your project

### HTML and CSS

Save this as an HTML file at the repository root and open it in a browser. The workshop note
uses native `details` and needs just [the base styles](packages/theme/README.md#use-studio)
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

[Install both local packages](AGENTS.md#install-local-packages) in a React 18 or 19 app.
With a bundler that handles CSS imports, start with the order total from the dashboard.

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

### Search the catalog

From the repository root, look up a component, read its usage rules and generate the imports
for a page. These commands work offline.

```sh
node tools/find-component.mjs portfolio
node tools/find-component.mjs --spec PortfolioSection
node tools/component-imports.mjs SiteHeader PortfolioSection StorySection SiteFooter
```

Copy the [slop2gether-ui skill folder](skills/slop2gether-ui/) into your agent's skills
directory for layout decisions, workflow reviews and Studio integration. Try a task like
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
