# SideNavigation

Use this layout for destinations that share a workspace. Give it the available width.
Load the theme or combine the base with `side-navigation.css`, which imports the
[Button](button.md), [Dialog](dialog.md), [Disclosure](disclosure.md) and [SidebarItem](sidebar-item.md) styles.
The draft field also uses [Textarea](textarea.md) styles.

## React

```tsx
import { Disclosure, SidebarItem, SideNavigation, Textarea } from '@slop2gether/react';

<SideNavigation
  label="Projects"
  closeLabel="Close"
  collapseBelow={480}
  items={
    <>
      <SidebarItem href="/overview">Overview</SidebarItem>
      <Disclosure summary="In progress" open>
        <SidebarItem href="/studio" aria-current="page">
          Studio notes
        </SidebarItem>
        <SidebarItem href="/events" count={3}>
          Events
        </SidebarItem>
      </Disclosure>
      <Disclosure summary="Archive">
        <SidebarItem href="/research">Research</SidebarItem>
      </Disclosure>
    </>
  }
>
  <label>
    Studio notes
    <Textarea name="draft" />
  </label>
</SideNavigation>;
```

- **Layout** — Below `collapseBelow` (default 480 CSS pixels of container width), a button
  opens the links in a modal panel at the inline start. Adjust `--s2g-side-navigation-width`
  (default `14rem`, capped at 40%) and `--s2g-dialog-width` (default `20rem`) locally.
  Raise the breakpoint for longer labels or a wider minimum view. Below `12rem` of space inside
  the navigation, rows hide decorative SVGs marked `aria-hidden="true"` to keep labels and
  counts readable. Keep essential information in the text.
- **Groups** — Use plain links, or wrap related links in a Disclosure. Set `open` on the
  group containing the initial page and omit `name` so groups toggle independently. Tap
  a summary or focus it and press Enter or Space. Tab skips links in closed groups.
- **Navigation** — Localize `label` and `closeLabel` (default `Close`). Use links with real
  destinations and update `aria-current="page"` with the route. Tab moves between controls.
  Enter follows a link and closes the panel, including for client-side routing. Modified
  clicks, downloads and links targeting a new tab leave the panel open.
- **Focus** — Opening focuses Close. Escape, Close or a backdrop tap returns focus to the
  trigger. When the navigation has focus, narrowing moves focus to the trigger. Widening
  closes the panel and focuses the current link. If nested groups hide that link, focus
  moves to the summary of the outermost closed group. All groups keep their state and
  focus outside the navigation stays in place.
- **Drafts** — Both the view and navigation stay mounted across width changes, preserving
  group state and input values. For route changes, store drafts by record ID above the view as in the
  [gallery demo](../examples/gallery/SideNavigation.example.tsx). Persist drafts before a
  full page navigation.
- **Menu button** — Pass a boolean `dirty` to reserve space for a dot on the compact button.
  Set it to true when any destination has unsaved edits, including those in closed groups.
  Use `unsavedLabel` to translate “Unsaved changes” or describe the number of drafts.
  Clear `dirty` after the last draft is saved or reverted. In an [AppShell](app-shell.md) with a
  header, the button moves into the header and shows only its icon.

## HTML

Move one navigation between the sidebar and dialog. Leave the view in place.
For draft tracking, set `data-dirty="false"` on the menu button. While edits are pending,
switch to `data-dirty="true"` and add a localized `aria-description`. Remove the description
when the last draft clears.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-side-navigation" id="workspace">
    <div class="s2g-side-navigation-panel">
      <div hidden>
        <button type="button" class="s2g-button" aria-haspopup="dialog" aria-controls="projects">
          Projects
        </button>
      </div>
      <dialog
        class="s2g-dialog"
        id="projects"
        aria-label="Projects"
        data-placement="start"
        closedby="any"
      >
        <div class="s2g-side-navigation-header">
          <strong>Projects</strong>
          <button type="button" class="s2g-button">Close</button>
        </div>
      </dialog>
      <nav aria-label="Projects">
        <a class="s2g-sidebar-item" href="/overview"><span>Overview</span></a>
        <details class="s2g-disclosure" open>
          <summary>In progress</summary>
          <div>
            <a class="s2g-sidebar-item" href="/studio" aria-current="page">
              <span>Studio notes</span>
            </a>
            <a class="s2g-sidebar-item" href="/events"><span>Events</span></a>
          </div>
        </details>
        <details class="s2g-disclosure">
          <summary>Archive</summary>
          <div>
            <a class="s2g-sidebar-item" href="/research"><span>Research</span></a>
          </div>
        </details>
      </nav>
    </div>
    <div>
      <label>Studio notes <textarea class="s2g-textarea" name="draft"></textarea></label>
    </div>
  </div>
</div>
<script type="module">
  import { connectDialog } from '@slop2gether/theme/components/dialog.mjs';

  const layout = document.querySelector('#workspace');
  const panel = layout.firstElementChild;
  const trigger = panel.querySelector('button');
  const dialog = panel.querySelector('dialog');
  connectDialog(dialog);
  const nav = panel.querySelector('nav');
  trigger.onclick = () => {
    trigger.focus();
    dialog.showModal();
  };
  dialog.querySelector('button').onclick = () => dialog.requestClose();
  nav.onclick = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('a[href]:not([target], [download])')) dialog.close();
  };
  new ResizeObserver(([entry]) => {
    const compact = entry.contentRect.width < 480;
    if (compact === layout.hasAttribute('data-compact')) return;
    const focusInside = panel.contains(document.activeElement);
    dialog.close();
    layout.toggleAttribute('data-compact', compact);
    trigger.parentElement.hidden = !compact;
    const destination = compact ? dialog : panel;
    destination.append(nav);
    if (focusInside) {
      const target = compact
        ? trigger
        : (nav.querySelector('details:not([open]):has(a[aria-current="page"]) > summary') ??
          nav.querySelector('a[aria-current="page"]') ??
          nav.querySelector('a, summary'));
      target?.focus();
    }
  }).observe(layout);
</script>
```
