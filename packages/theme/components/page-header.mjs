function needsMenu(win, secondary, menu) {
  const actions = secondary.parentElement;
  const header = actions.parentElement;
  const style = win.getComputedStyle(header);
  const width = header.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const gap = parseFloat(win.getComputedStyle(actions).columnGap);
  let required = secondary.firstElementChild.getBoundingClientRect().width;
  for (const action of actions.children) {
    if (action !== secondary && action !== menu && action.getClientRects().length) {
      required += action.getBoundingClientRect().width + gap;
    }
  }
  return required > width;
}

export function connectPageHeaderActions(secondary) {
  const win = secondary.ownerDocument.defaultView;
  const actions = secondary.parentElement;
  const menu = secondary.nextElementSibling;
  const trigger = menu.querySelector('[aria-haspopup="menu"]');
  const panel = menu.querySelector('[role="menu"]');
  let lastValue;

  function setCompact(compact) {
    const active = actions.ownerDocument.activeElement;
    if (!compact && panel.matches(':popover-open')) panel.hidePopover();
    secondary.toggleAttribute('data-compact', compact);

    if (compact) {
      lastValue = secondary.contains(active) ? active.value : undefined;
      if (lastValue !== undefined) trigger.focus();
    } else if (menu.contains(active)) {
      const value = panel.contains(active) ? active.value : lastValue;
      const buttons = Array.from(secondary.querySelectorAll('button:enabled'));
      const target = buttons.find((button) => button.value === value) ?? buttons[0];
      (target ?? actions.querySelector('button:enabled, a[href]'))?.focus();
    }
  }

  function observe() {
    observer.observe(actions.parentElement);
    observer.observe(actions);
    observer.observe(secondary.firstElementChild);
    for (const action of actions.children) observer.observe(action);
  }

  let frame;
  const observer = new win.ResizeObserver(() => {
    const compact = needsMenu(win, secondary, menu);
    if (compact === secondary.hasAttribute('data-compact')) return;
    // Switching controls can resize the header itself during this frame.
    observer.disconnect();
    setCompact(compact);
    frame = win.requestAnimationFrame(observe);
  });
  secondary.setAttribute('data-responsive', '');
  setCompact(needsMenu(win, secondary, menu));
  observe();
  return () => {
    win.cancelAnimationFrame(frame);
    observer.disconnect();
    secondary.removeAttribute('data-responsive');
    secondary.removeAttribute('data-compact');
  };
}
