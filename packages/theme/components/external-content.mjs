/* global document */

export function connectExternalContent(element, { allowed = false, onAlwaysAllow } = {}) {
  const request = element.querySelector('[data-request]');
  const template = element.querySelector('template');

  function show(visible) {
    const content = element.querySelector('[data-content]');
    element.toggleAttribute('data-loaded', visible);
    if (!visible) return content?.remove();
    if (content) return;
    // Nothing inside a template is requested until it is copied into the page.
    const frame = document.createElement('div');
    frame.dataset.content = '';
    frame.append(template.content.cloneNode(true));
    element.append(frame);
  }

  function load({ target }) {
    const scope = target.closest('[data-load]')?.dataset.load;
    if (!scope) return;
    show(true);
    element.focus({ preventScroll: true });
    if (scope === 'always') onAlwaysAllow?.();
  }

  request.addEventListener('click', load);
  show(allowed);

  return {
    setAllowed: show,
    disconnect: () => request.removeEventListener('click', load),
  };
}
