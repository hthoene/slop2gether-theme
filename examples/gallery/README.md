# Component gallery

After installing dependencies at the repository root, run `npm --prefix examples/gallery run build`.
Serve `examples/gallery/dist/` as a static directory or open its `index.html` directly.

Filter by group and switch between Keynote and Daylight while editing. The width menu caps each
card at the chosen width. Cards shrink further when space is limited. Reset all restores every
example, including hidden ones. Reloading also clears the gallery settings.

To add a demo, export a React component alongside the other examples and register it in
`gallery.tsx` under its exact name from [the manifest](../../catalog/manifest.json). The gallery
uses the manifest for descriptions and shows only registered examples present in that catalog.
Keep demo state inside the example and use the public package exports.
