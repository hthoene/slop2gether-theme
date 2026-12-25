# Changelog

Each section becomes the notes of the [GitHub release](https://github.com/hthoene/slop2gether-theme/releases)
with the same version.

## 0.2.0

New options for settings pages, tables and messages. Existing code keeps working.

**Visible after updating**

- **NumberField:** Numbers are aligned at the end of the field, with and without `unit`. In a
  SettingRow, the field is up to 12rem wide.
- **Number input:** Fields with a language reject wrongly grouped numbers. In German, "12.34.567"
  is an error now and no longer read as 1234567.
- **Disclosure:** The dot for unsaved changes follows the title, so titles start at the same edge in
  every state, also inside SideNavigation.

**New**

- **SettingRow:** `description` accepts formatted content. `status` shows a note such as
  "was 100 · Undo" beside the label, and `error` a message tied to the control. An empty string
  reserves the line.
- **FormSaveBar:** `note` adds a remark to the state. `onSave` saves without a surrounding form.
- **NumberField:** `steppers={false}` leaves out plus and minus. `grouping` shows thousands
  separators while the field is not focused and needs a known language. The value stays a plain
  number. In HTML, leave out the button group or set `data-s2g-number-format="grouped"`.
- **Toast:** `fixed` places it at the lower window edge without moving the page. It keeps clear of
  footers, navigation and save bars, and of your own bars marked with `data-toast-clear`. In HTML,
  use `data-fixed` and `placeToast(toast)`.
- **TableOfContents:** `onNavigate(href, event)` lets an app keep its own address. After
  `event.preventDefault()`, the section is still scrolled to, focused and marked. In HTML, pass it to
  `connectTableOfContents(root, { onNavigate })`.
- **DataTable:** `TableSelectionCell` passes native attributes and its ref to the cell.
  `ExpandableTableRow` accepts `headingProps`, `detailsRowProps` and `detailsCellProps`.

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
