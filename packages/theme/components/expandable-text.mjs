export function observeExpandableText(text, onOverflowChange) {
  const doc = text.ownerDocument;
  const win = doc.defaultView;

  function update() {
    if (!text.clientWidth) return;
    // Measure the collapsed layout even when the reader has opened the description.
    const preview = text.hasAttribute('data-preview');
    text.toggleAttribute('data-preview', true);
    const overflows = text.scrollHeight > text.clientHeight;
    text.toggleAttribute('data-preview', preview);
    onOverflowChange(overflows);
  }

  const size = new win.ResizeObserver(update);
  const changes = new win.MutationObserver(update);
  size.observe(text);
  changes.observe(text, { childList: true, characterData: true, subtree: true });
  doc.fonts.addEventListener('loadingdone', update);
  update();

  return () => {
    size.disconnect();
    changes.disconnect();
    doc.fonts.removeEventListener('loadingdone', update);
  };
}

export function connectExpandableText(root) {
  const text = root.querySelector(':scope > p');
  const button = root.querySelector(':scope > button');
  let expanded = false;

  function toggle() {
    if (
      root.getAttribute('aria-disabled') === 'true' ||
      button.getAttribute('aria-disabled') === 'true'
    ) {
      return;
    }
    expanded = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    text.toggleAttribute('data-preview', !expanded);
  }

  text.toggleAttribute('data-preview', true);
  const disconnect = observeExpandableText(text, (overflows) => {
    button.hidden = !overflows;
  });
  button.addEventListener('click', toggle);

  return () => {
    disconnect();
    button.removeEventListener('click', toggle);
    text.removeAttribute('data-preview');
    button.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  };
}
