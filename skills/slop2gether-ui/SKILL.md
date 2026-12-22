---
name: slop2gether-ui
description: Design, implement or review websites and app workflows with the Slop2gether Studio theme. Use for content hierarchy, component selection, responsive layouts, accessibility and reducing friction in existing interfaces.
---

# Slop2gether UI

Start with the person and the outcome. A visitor to a bindery wants to know whether a torn
book can be repaired on Saturday. A staff member needs to change the booking without losing
notes. The same service needs a readable programme and an efficient editor.

Preserve explicit project requirements, brand, framework and established behavior. Treat the
theme as a set of defaults where the brief leaves room. For a review, describe the obstacle, who
encounters it and the smallest useful change. Implement changes when requested.

1. Identify the audience, starting point, decisive information and observable outcome. Use the
   actual copy, data and assets. Label sample content and flag material assumptions.
2. For existing UI, trace one real path first. Mark lookups, waits, repeated entry and facts
   people must remember. Keep useful shortcuts and safeguards. For a new page, order the content
   by the questions a visitor needs answered.
3. Read the relevant guidance below. Choose the simplest structure that supports the task.
   A reader may finish with no interaction at all.
4. Look up the parts you need in the theme version at hand, as described below.
5. Repeat the task at a narrow width, with keyboard and touch, and through a plausible failure.
   Check focus, legibility and what survives a return visit. Report the observed result, what
   changed for the person and any checks you could not run.

## Choose a reference

- [Page design and comparisons](references/layout.md) for reading order, typography, imagery,
  alignment, mobile layouts and presenting alternatives together.
- [Actions and recovery](references/interaction.md) for forms, drafts, feedback, motion and
  accessibility checks.
- [Further reading by question](references/sources.md) for design rationale, standards and
  examples when a decision needs more evidence.

These methods work offline and independently of the theme.

## Look up the theme each time

Components, properties, variables, colors, commands and imports change between versions, so this
skill names none of them. Read them when you need them. Use the first source that exists.

1. **The version this project uses.** Check its dependencies, style entry points and nearby
   components. With the npm package installed, open `node_modules/@slop2gether/theme/README.md`.
   With a theme checkout, open `AGENTS.md` at its root. With only served theme files, open the
   `README.md` in that folder, or inspect the files themselves if it is missing.
2. **The repository**, only if the project has no version of its own. Open `AGENTS.md` in
   [hthoene/slop2gether-theme](https://github.com/hthoene/slop2gether-theme). Add the theme to the
   project only if new dependencies are in scope, and follow the installation steps there.
3. **Neither.** Say that the theme is unavailable and what is missing. Use the project's own
   components and semantics with the guidance above. Invent no imports, properties or styles.

Let that one file lead you to the search, the catalog and the setup.

- Search by what the person needs to do, in plain words. If nothing matches, try fewer words or
  a synonym, then browse the full list before deciding that no component fits.
- Read the complete entry of each candidate before writing markup. Use the properties, helpers,
  keyboard behavior and imports it documents. Compare the alternatives it links to.
- Read the theme's own design guidelines before adjusting colors, spacing, type or motion.
- The installed version decides. The repository can be newer, so something found only there may
  not exist in this project. Name the difference and suggest an update. Avoid copying library
  internals. The same applies to anything you remember about the theme.
- If a command cannot run, read the catalog files that the starting document names.
