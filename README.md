# Slop2gether Theme

A modular design system for web applications and the agents that build them.
The framework-independent CSS lives in `packages/theme/` and React bindings in `packages/react/`.
See the [local installation and imports](AGENTS.md#install-local-packages) and
[component catalog](catalog/manifest.json).

Use the theme entry point or load the shared tokens and just the components you need.
Set `data-s2g-theme="keynote"` or `data-s2g-theme="daylight"` on a container.
Override public `--s2g-` tokens on that container to customize a section independently.

Try the [newsletter settings example](examples/newsletters/) to switch between both modes,
navigate subscriber lists and edit sender details with React.

## Development

Use Node.js 24 (24.15 or later) and npm at the repository root.

```sh
npm ci --ignore-scripts
npm run check:quick
```

The quick check runs Prettier, ESLint, Stylelint, source line checks and a strict TypeScript
build in parallel. Run `npm run build` for just the React modules and declarations.
The full check (`npm run check`) currently runs the same checks on pull requests and
pushes to `main`. To fix formatting, run `npx prettier --write <path>` on your own files.

- Write UTF-8 with LF, a final newline and two spaces. Prettier prefers single quotes
  and targets 100 columns.
- Keep JavaScript, TypeScript (including TSX), CSS and HTML lines within 120 characters. URLs, data URIs and
  import paths are discounted. Markdown and catalog data have no hard line limit.
- Review files over 300 lines and JavaScript or TypeScript functions over 50 lines. These are warnings.
- Use semantic tokens for component colors. Define literal colors in the token layer.
