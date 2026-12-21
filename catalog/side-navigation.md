# SideNavigation

Use this layout for destinations that share a workspace. Give it the available width.
Load the theme or combine the base with `side-navigation.css`, which imports the
[Button](button.md), [Dialog](dialog.md) and [SidebarItem](sidebar-item.md) styles.
The draft field also uses [Textarea](textarea.md) styles.

## React

```tsx
import { SidebarItem, SideNavigation, Textarea } from '@slop2gether/react';

<SideNavigation
  label="Projects"
  closeLabel="Close"
  collapseBelow={480}
  items={
    <>
      <SidebarItem href="/studio" aria-current="page">
        Studio notes
      </SidebarItem>
      <SidebarItem href="/events" count={3}>
        Events
      </SidebarItem>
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
  Raise the breakpoint for longer labels or a wider minimum view.
- **Navigation** — Localize `label` and `closeLabel` (default `Close`). Use links with real
  destinations and update `aria-current="page"` with the route. Tab moves between controls.
  Enter follows a link and closes the panel, including for client-side routing. Modified
  clicks, downloads and links targeting a new tab leave the panel open.
- **Focus** — Opening focuses Close. Escape, Close or a backdrop tap returns focus to the
  trigger. Widening closes the panel. Focus inside the navigation follows the trigger or
  current link when the layout changes. The dialog respects reduced motion.
- **Drafts** — The view stays mounted while the links change layout. Keep state outside
  `items`. For route changes, store drafts by record ID above the view as in the
  [gallery demo](../examples/gallery/SideNavigation.example.tsx). Persist drafts before a
  full page navigation.

## HTML

Move one navigation between the sidebar and dialog. Leave the view in place.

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
        <a class="s2g-sidebar-item" href="/studio" aria-current="page"><span>Studio notes</span></a>
        <a class="s2g-sidebar-item" href="/events"><span>Events</span></a>
      </nav>
    </div>
    <div>
      <label>Studio notes <textarea class="s2g-textarea" name="draft"></textarea></label>
    </div>
  </div>
</div>
<script type="module">
  const layout = document.querySelector('#workspace');
  const panel = layout.firstElementChild;
  const trigger = panel.querySelector('button');
  const dialog = panel.querySelector('dialog');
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
      const current = nav.querySelector('[aria-current="page"]') ?? nav.querySelector('a');
      (compact ? trigger : current).focus();
    }
  }).observe(layout);
</script>
```
