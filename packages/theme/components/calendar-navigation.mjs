function choices(doc, items, choose) {
  const group = doc.createElement('div');
  for (const { label, text, disabled, active, value } of items) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.ariaLabel = label;
    button.textContent = text;
    button.disabled = disabled;
    button.ariaDisabled = String(disabled);
    button.ariaPressed = String(active);
    button.tabIndex = active ? 0 : -1;
    button.onclick = () => choose(value);
    group.append(button);
  }
  group.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const buttons = Array.from(group.children);
    const index = buttons.indexOf(event.target);
    const right = group.matches(':dir(rtl)') ? -1 : 1;
    const offsets = { ArrowLeft: -right, ArrowRight: right, ArrowUp: -3, ArrowDown: 3 };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    const next = buttons[index + offsets[event.key]];
    if (!next || next.disabled) return;
    event.target.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  };
  return group;
}

function renderHeader(header, view, step) {
  const [previous, toggle, next] = header.children;
  const heading = toggle.querySelector('strong');
  if (heading.textContent !== view.label) heading.textContent = view.label;
  for (const [button, target] of [
    [previous, view.previous],
    [next, view.next],
  ]) {
    button.ariaLabel = target.label;
    button.ariaDisabled = String(target.disabled);
    button.onclick = () => !target.disabled && step(target);
  }
}

export function connectCalendarNavigation(header, month, browse, todayButton) {
  const toggle = header.children[1];
  const panel = header.ownerDocument.createElement('div');
  panel.className = 's2g-calendar-choices';
  function close() {
    panel.remove();
    toggle.ariaExpanded = 'false';
    renderHeader(header, month, ({ date }) => browse(date, false));
  }
  function show(year, focus, start) {
    const view = month.choices(year, start);
    toggle.ariaExpanded = 'true';
    renderHeader(header, view, ({ value, start }) => show(value, null, start));
    const years = choices(header.ownerDocument, view.years, (value) =>
      show(value, 'month', view.start),
    );
    const months = choices(header.ownerDocument, view.months, (date) => {
      close();
      browse(date, true);
    });
    panel.replaceChildren(years, months);
    header.append(panel);
    if (focus) {
      const group = focus === 'year' ? years : months;
      group.querySelector('[tabindex="0"]').focus();
    }
  }
  if (todayButton) {
    todayButton.disabled = month.today.disabled;
    todayButton.ariaDisabled = String(month.today.disabled);
    todayButton.onclick = () => {
      if (month.today.disabled) return;
      close();
      browse(month.today.date, true);
    };
  }
  toggle.onclick = () => (panel.parentNode ? close() : show(undefined, 'year'));
  header.onkeydown = (event) => {
    if (!panel.parentNode || event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    close();
    toggle.focus();
  };
  close();
  return () => {
    panel.remove();
    header.onkeydown = null;
    if (todayButton) todayButton.onclick = null;
    for (const button of header.children) button.onclick = null;
  };
}
