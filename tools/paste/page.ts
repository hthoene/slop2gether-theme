import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { RichTextEditor } from '../../packages/react/src/rich-text-editor.js';

declare global {
  interface Window {
    paste: (html: string) => string;
    ran?: boolean;
  }
}

window.paste = (html) => {
  const page = document.body.appendChild(document.createElement('div'));
  const root = createRoot(page);
  let value = '';
  const onValueChange = (next: string) => (value = next);
  flushSync(() =>
    root.render(createElement(RichTextEditor, { label: 'Text', value: '', onValueChange })),
  );
  const clipboardData = new DataTransfer();
  clipboardData.setData('text/html', html);
  page
    .querySelector('[role="textbox"]')!
    .dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
  root.unmount();
  page.remove();
  return value;
};
