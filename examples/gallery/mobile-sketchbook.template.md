# Mobile sketchbook

Open `#example-mobile-sketchbook` on a phone or tablet. Runa Selwyn carves spoons from pruned branches
and driftwood. Eight pages hold the finds, plans and tools.

1. Open **Odile's ladle** and add to it with a finger, pen or mouse. The bars step aside while you draw.
   Hold still at the end of a stroke to straighten it.
2. Move and zoom with two fingers. Tap with two fingers to undo and with three to redo, or use the
   arrows in the bar. After the first pen stroke single fingers move the page.
3. Tap the dot in the bar for color, size, strength and shapes. The stack at the top holds the layers.
4. Go back and add a **New page**. Choose dots, lines or squares or draw over a photo.
5. **Change order** sorts the pages. The menu of a page renames, duplicates, deletes or shares it and
   saves it as PNG or SVG. **Undo** brings a deleted page back.

Everything stays on this device and is still there after a reload. When storage is full, the app says
so and keeps the changes open for another try. The page menu moves the tools to the other side for
left-handed drawing. Keyboard: P, I, W and E choose a tool, [ and ] its size, Ctrl/Cmd+Z undoes.

## Copy it

Copy [MobileSketchbook](mobile-sketchbook.tsx), [use-burl-book](use-burl-book.ts) and the `burl-*` files
into your themed React app. The surface, tools and layers come from
[DrawingSurface](../../catalog/drawing-surface.md).

- [burl-book](burl-book.ts) defines pages, papers and the first pages. Replace `samples` with your own
  and delete `burl-art-*`, `burl-spoons`, `burl-letters`, `burl-sheet` and `burl-hand`. They only draw
  the examples.
- [burl-storage](burl-storage.ts) keeps pages and photos in IndexedDB. Change the database name. To sync
  with a server, send the pages that `saveBook` receives.
- [burl-export](burl-export.ts) adds paper and photo to the files.

A stroke needs a pointer. Everything else works with a keyboard. When a sketch carries information that
others need, add a text field to the page.

The beach photo shows [driftwood](<https://commons.wikimedia.org/wiki/File:Driftwood_(17778787451).jpg>)
by Joe deSousa, 2015, cropped, CC0 1.0.
