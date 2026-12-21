# Component gallery

After installing dependencies at the repository root, run `npm --prefix examples/gallery run build`.
Serve `examples/gallery/dist/` as a static directory or open its `index.html` directly.

Filter by group and switch between Keynote and Daylight while editing. The width menu caps each
card at the chosen width. Cards shrink further when space is limited. Reset all restores every
example, including hidden ones. Reloading also clears the gallery settings.

## Add a demo

Create `<Name>.example.tsx` here using the exact component name from
[its catalog entry](../../AGENTS.md#add-a-component). For example, a new `Rating` entry could use
`Rating.example.tsx` with this default export alongside its demo function.

```tsx
import type { Example } from './gallery';

export default {
  group: 'Fields',
  render: RatingDemo,
  icon: 'M12 3l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',
} satisfies Example;
```

Keep state inside the demo and use public package exports. Run the gallery build to discover
new files. They appear in filename order after the existing demos in `gallery.tsx`. Leave that
list unchanged. The gallery uses the manifest for descriptions and only shows catalog entries.
