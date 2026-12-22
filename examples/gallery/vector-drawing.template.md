# Vector drawing app

Open `#example-vector-drawing`. A cockerel weathervane is drawn at true size in millimetres, ready to
be cut from sheet metal.

1. Double-click a tail feather. Drag its points and curve handles or click its outline to add a point.
   **Shape** shows the exact position. **Points into the wind** follows every change.
2. Choose **Pen**. Click for corners, drag for curves and click the first point to close the part.
   Escape keeps an open line. **Undo** takes back one point at a time.
3. Draw an **Ellipse** over the body, Shift-click the body and choose **Subtract** to drill a hole.
   **Unite** joins selected parts. The lowest part keeps its name and metal.
4. Turn off **Snap** for free placement. Pan with Space held, the middle mouse button or two fingers.
5. **Export SVG** saves the visible parts. The drawing stays on this device after a reload.

On a phone the point fields move under the drawing. **File** returns to the cockerel or an empty sheet.

## Copy it

Copy [VaneEditor](vane-editor.tsx) and the `vane-*` files into your themed React app and install
[path-bool](https://www.npmjs.com/package/path-bool) (MIT). [vane-combine](vane-combine.ts) is the only
file that uses it. Its bundle also contains gl-matrix (MIT), so pass on both license texts.

Replace the parts in [vane-art](vane-art.ts). [vane-document](vane-document.ts) holds the layers and local
storage, [vane-state](vane-state.ts) the tools and history. Change the storage key for your app.

Wind leverage adds up each bit of filled area times its distance from the spindle. It compares both
sides and does not replace a structural check.
