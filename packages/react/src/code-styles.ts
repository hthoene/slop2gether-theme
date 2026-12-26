import { EditorView } from '@codemirror/view';

const ready = new WeakSet<Document>();

/**
 * CodeMirror writes its rules into a `<style>` element, which `style-src 'self'` blocks. Inside a
 * shadow root it uses a constructed style sheet instead, which every policy allows. Its record of
 * mounted rules is a property of the root, so handing that of a shadow root to the document
 * makes all editors there use the constructed sheet. If that record is ever missing, CodeMirror
 * falls back to its `<style>` element.
 */
export function constructStyles(document: Document) {
  if (ready.has(document)) return;
  ready.add(document);
  const root = document.createElement('div').attachShadow({ mode: 'open' });
  new EditorView({ root }).destroy();
  if (!root.adoptedStyleSheets?.length) return;
  const record = Object.getOwnPropertySymbols(root).find(
    ({ description }) => description === 'styleSet',
  );
  if (record) Object.assign(document, { [record]: Reflect.get(root, record) });
}
