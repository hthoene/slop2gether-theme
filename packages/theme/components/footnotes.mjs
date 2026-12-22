import { findTexts } from './language.mjs';
import { connectPopover } from './popover.mjs';

export const footnotesTexts = { notes: 'Go to notes' };

function createPanel(reference, note, label) {
  const doc = note.ownerDocument;
  const panel = doc.createElement('div');
  panel.className = 's2g-popover';
  panel.popover = 'auto';
  panel.tabIndex = -1;
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', reference.ariaLabel ?? reference.textContent);

  const text = doc.createElement('div');
  text.append(...note.cloneNode(true).childNodes);
  for (const back of text.querySelectorAll('[data-footnote-back]')) back.remove();
  for (const element of text.querySelectorAll('[id]')) element.removeAttribute('id');

  const link = doc.createElement('a');
  link.className = 's2g-text-link';
  link.href = reference.hash;
  link.textContent = label;
  link.addEventListener('click', () => panel.hidePopover());
  panel.append(text, link);
  return panel;
}

export function connectFootnotes(notes) {
  const doc = notes.ownerDocument;
  let open;
  let pressed;

  function referenceAt(event) {
    return event.target.closest?.('.s2g-footnote-reference > a[href^="#"]');
  }

  function noteFor(reference) {
    const note = doc.getElementById(decodeURIComponent(reference.hash.slice(1)));
    return note && notes.contains(note) ? note : null;
  }

  function show(reference, note) {
    const label = notes.dataset.linkLabel ?? findTexts(notes, 'Footnotes', footnotesTexts).notes;
    const panel = createPanel(reference, note, label);
    // Follow the reference so reading and Tab continue from the same place.
    reference.after(panel);
    const disconnect = connectPopover(reference, panel);
    const entry = {
      reference,
      close() {
        if (panel.matches(':popover-open')) panel.hidePopover();
        disconnect();
        panel.remove();
        reference.removeAttribute('aria-expanded');
        if (open === entry) open = undefined;
      },
    };
    panel.addEventListener('toggle', (event) => {
      if (event.newState === 'closed') entry.close();
    });
    panel.showPopover();
    reference.setAttribute('aria-expanded', 'true');
    open = entry;
    panel.focus({ preventScroll: true });
  }

  // The browser closes the panel on press, before the click on the same reference arrives.
  function press(event) {
    pressed = open && referenceAt(event) === open.reference ? open.reference : undefined;
  }

  function activate(event) {
    const reference = referenceAt(event);
    if (!reference || event.defaultPrevented) return;
    if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const note = noteFor(reference);
    if (!note) return;
    event.preventDefault();
    const wasOpen = pressed === reference || (!event.detail && open?.reference === reference);
    pressed = undefined;
    open?.close();
    if (!wasOpen) show(reference, note);
  }

  doc.addEventListener('pointerdown', press, true);
  doc.addEventListener('click', activate);
  return () => {
    open?.close();
    doc.removeEventListener('pointerdown', press, true);
    doc.removeEventListener('click', activate);
  };
}
