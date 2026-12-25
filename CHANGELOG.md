# Changelog

Each section becomes the notes of the [GitHub release](https://github.com/hthoene/slop2gether-theme/releases)
with the same version.

## 0.1.1

Fixes for both packages. No changes to the public interfaces.

- **Text and control size:** The theme no longer sets a font size on the root element. With
  `data-s2g-theme` on `html`, text was 12.25 px instead of 14 px and controls 31.5 px instead of
  36 px. If your project corrected this itself, remove that correction.
- **Touch sizes:** 16 px text and 44 px controls now apply only to touch input. Narrow desktop
  windows keep 14 px and 36 px.
- **Import order:** Components look the same regardless of the order in which their styles are
  imported. A textarea with one row is now as high as the other fields.
- **Select, Combobox and mention lists:** The list of a narrow select is as wide as its longest
  option, up to the window width. Lists of narrow combobox, recipient and mention fields grow until
  their longest word fits. Words no longer break in the middle while there is room.
- **VideoPlayer:** After "Try again", the focus stays on the button until the video loads or fails.
  Screen readers announce each failed attempt once.

## 0.1.0

First release of both packages.

- `@slop2gether/theme` contains the styles and scripts of all components, the Mona Sans font and a
  catalog that people and coding agents can search offline.
- `@slop2gether/react` contains the matching components for React 18 and 19 with TypeScript types.
