function reveal(row, button) {
  // Scroll only the strip. An editor or page around it may have its own scroll position.
  const bounds = row.getBoundingClientRect();
  const item = button.getBoundingClientRect();
  const inset = parseFloat(row.ownerDocument.defaultView.getComputedStyle(row).paddingLeft);
  const left = item.left - bounds.left - inset;
  const right = item.right - bounds.right + inset;
  row.scrollLeft += Math.min(0, left) + Math.max(0, right);
}

function bindNavigation(root, row, select, signal) {
  const locked = () => root.getAttribute('aria-disabled') === 'true';
  const current = () => row.querySelector('[aria-current="true"]');

  function move(button, step) {
    return step > 0
      ? button.nextElementSibling || row.firstElementChild
      : button.previousElementSibling || row.lastElementChild;
  }

  function click(event) {
    const button = event.target.closest('button');
    if (!button || locked() || event.defaultPrevented) return;
    if (button.parentElement === row) {
      reveal(row, button);
      if (button !== current()) select(button.value);
    } else if (button.parentElement === root) {
      select(move(current(), button === root.firstElementChild ? -1 : 1).value);
    }
  }

  function keydown(event) {
    if (locked() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const button = event.target;
    if (button.parentElement !== row) return;
    const forward = row.matches(':dir(rtl)') ? -1 : 1;
    const target = {
      ArrowLeft: () => move(button, -forward),
      ArrowRight: () => move(button, forward),
      Home: () => row.firstElementChild,
      End: () => row.lastElementChild,
    }[event.key]?.();
    if (!target) return;
    event.preventDefault();
    target.focus({ preventScroll: true });
    reveal(row, target);
    if (target !== current()) select(target.value);
  }

  root.addEventListener('keydown', keydown, { signal });
  root.addEventListener('click', click, { signal });
}

export function bindFilmstrip(row, select) {
  const root = row.parentElement;
  const win = root.ownerDocument.defaultView;
  const controller = new win.AbortController();

  function update() {
    const overflow = row.scrollWidth > root.clientWidth;
    const active = root.ownerDocument.activeElement;
    const current = row.querySelector('[aria-current="true"]');
    if (!overflow && active?.parentElement === root && active !== row) {
      current?.focus({ preventScroll: true });
    }
    root.toggleAttribute('data-overflow', overflow);
    if (current) reveal(row, current);
  }

  bindNavigation(root, row, select, controller.signal);
  const observer = new win.ResizeObserver(update);
  observer.observe(root);
  observer.observe(row);
  const changes = new win.MutationObserver((records) => {
    if (records.some(({ target }) => target === row || target.parentElement === row)) update();
  });
  changes.observe(row, { childList: true, subtree: true, attributeFilter: ['aria-current'] });
  update();
  return () => {
    changes.disconnect();
    observer.disconnect();
    controller.abort();
  };
}

export function connectFilmstrip(root, onValueChange) {
  const row = root.querySelector('.s2g-filmstrip-track');
  function select(button) {
    for (const item of row.children) {
      item.tabIndex = item === button ? 0 : -1;
      if (item === button) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
  }

  select(row.querySelector('[aria-current="true"]') || row.firstElementChild);
  return bindFilmstrip(row, (value) => {
    select(Array.from(row.children).find((item) => item.value === value));
    onValueChange?.(value);
  });
}
