# Photo series editor

Open `#example-photo-series-editor`. The Tideline calendar needs twelve pictures from 24 frames.

1. In **Grid**, press **P** to pick, **X** to reject or **0** to **5** for stars. With
   **Auto-advance** on, the next photo follows. Select several with Shift, Ctrl or the checks to rate
   them together. Filter by flag or stars at the top.
2. Choose **Compare** next to a scene to see its frames side by side. Click a detail to magnify it in
   all of them. Turn off **Move together** to line up one frame, then turn it on again.
3. In **Develop**, move the sliders, crop, or check **Before/after**. The history belongs to the photo.
   **Apply to others…** copies the settings you tick to the photos you tick.
4. **Export** develops the picked or selected photos at full size or a chosen longest edge. One photo
   downloads directly, several arrive as a ZIP file.

**Ctrl+Z** takes back the last rating or edit, including one applied to many photos, and returns to
the photo where it happened. **Open photos** or dropping files adds your own pictures. They stay on
this device until you reload. Raw files need converting first.

## Copy it

Copy [PhotoSeriesEditor](photo-series-editor.tsx), [use-tideline](use-tideline.ts) and the `tideline-*`
files into your themed React app and serve [tideline](tideline/) beside the page. Replace the series in
[tideline-photos](tideline-photos.ts). [tideline-tone](tideline-tone.ts) holds the sliders and their
effect, [tideline-render](tideline-render.tsx) draws previews and exports with the same code.

Previews are limited to 2048 pixels, exports use the original resolution. Ratings and edits live in
memory. Store the marks and histories by photo ID to keep them.

The photographs are by Ben Smegelsky, Glenn Benson and Bill White for NASA. Each source is listed in
[media.json](media.json). File names, scenes and the calendar are fictional.
