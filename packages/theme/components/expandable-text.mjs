export function connectExpandableText(root) {
  const text = root.querySelector(':scope > p');
  const button = root.querySelector(':scope > button');
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  let expanded = false;

  function update() {
    if (!text.clientWidth) return;
    // Measure the collapsed layout even when the reader has opened the description.
    text.toggleAttribute('data-preview', true);
    button.hidden = text.scrollHeight <= text.clientHeight;
    text.toggleAttribute('data-preview', !expanded);
  }

  function toggle() {
    expanded = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    text.toggleAttribute('data-preview', !expanded);
  }

  const size = new win.ResizeObserver(update);
  const changes = new win.MutationObserver(update);
  size.observe(text);
  changes.observe(text, { childList: true, characterData: true, subtree: true });
  doc.fonts.addEventListener('loadingdone', update);
  button.addEventListener('click', toggle);
  update();

  return () => {
    size.disconnect();
    changes.disconnect();
    doc.fonts.removeEventListener('loadingdone', update);
    button.removeEventListener('click', toggle);
    text.removeAttribute('data-preview');
    button.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  };
}
