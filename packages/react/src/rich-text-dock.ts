import type { EditorView } from 'prosemirror-view';
import { useEffect, useMemo, type RefObject } from 'react';

const keyboardHeight = 120;
const gap = 8;

function keyboardOpen(viewport: VisualViewport) {
  const layoutHeight = document.documentElement.clientHeight;
  return layoutHeight - viewport.height * viewport.scale > keyboardHeight;
}

// The keyboard covers fixed and sticky elements. Move the toolbar to the top layer above it.
function placeToolbar(slot: HTMLElement, bar: HTMLElement, viewport: VisualViewport) {
  if (!bar.hasAttribute('popover')) {
    slot.style.blockSize = slot.offsetHeight + 'px';
    bar.setAttribute('popover', 'manual');
    bar.showPopover();
  }
  bar.style.left = viewport.offsetLeft + 'px';
  bar.style.width = viewport.width + 'px';
  bar.style.top = viewport.offsetTop + viewport.height - bar.offsetHeight + 'px';
}

function returnToolbar(slot: HTMLElement, bar: HTMLElement) {
  if (!bar.hasAttribute('popover')) return;
  bar.hidePopover();
  bar.removeAttribute('popover');
  for (const property of ['left', 'width', 'top']) bar.style.removeProperty(property);
  slot.style.removeProperty('block-size');
}

export function useKeyboardDock(
  root: RefObject<HTMLDivElement | null>,
  bar: RefObject<HTMLDivElement | null>,
  view: RefObject<EditorView | null>,
  active: boolean,
) {
  useEffect(() => {
    const viewport = window.visualViewport;
    const toolbar = bar.current;
    if (!active || !viewport || !toolbar) return;
    const container = root.current!;
    const slot = toolbar.parentElement!;

    function update() {
      const focus = document.activeElement;
      const editing = container.contains(focus) && !focus?.closest('.s2g-rich-text-heading');
      if (editing && keyboardOpen(viewport!)) placeToolbar(slot, toolbar!, viewport!);
      else returnToolbar(slot, toolbar!);
    }
    function resize() {
      update();
      if (toolbar!.hasAttribute('popover') && view.current?.hasFocus())
        view.current.dispatch(view.current.state.tr.scrollIntoView());
    }
    // Focus passes through the body when it moves between controls.
    const leave = () => requestAnimationFrame(update);

    container.addEventListener('focusin', update);
    container.addEventListener('focusout', leave);
    viewport.addEventListener('resize', resize);
    viewport.addEventListener('scroll', update);
    return () => {
      container.removeEventListener('focusin', update);
      container.removeEventListener('focusout', leave);
      viewport.removeEventListener('resize', resize);
      viewport.removeEventListener('scroll', update);
      returnToolbar(slot, toolbar);
    };
  }, [root, bar, view, active]);
}

// The toolbar covers part of the text at the top or bottom of the visible area.
export function toolbarInsets(bar: HTMLElement | null) {
  const inset = { top: gap, bottom: gap };
  const slot = bar?.parentElement;
  if (!slot) return inset;
  const style = getComputedStyle(slot);
  if (bar.hasAttribute('popover')) inset.bottom += bar.offsetHeight;
  else if (style.order === '1') inset.bottom += bar.offsetHeight + (parseFloat(style.bottom) || 0);
  else inset.top += bar.offsetHeight + (parseFloat(style.top) || 0);
  return inset;
}

export function useCaretMargins(bar: RefObject<HTMLDivElement | null>) {
  return useMemo(() => {
    const margins = { top: gap, right: gap, bottom: gap, left: gap };
    return {
      scrollMargin: margins,
      scrollThreshold: margins,
      // Runs before each scroll to the caret. Update the shared margins, then use the default.
      handleScrollToSelection() {
        const offset = window.visualViewport?.offsetTop ?? 0;
        const inset = toolbarInsets(bar.current);
        margins.top = inset.top + offset;
        margins.bottom = inset.bottom - offset;
        return false;
      },
    };
  }, [bar]);
}
