import { highlightTree, tagHighlighter, tags } from '@lezer/highlight';
import { codeLines, findCodeLanguage, syntaxSplitter } from './code-lines.mjs';

export { codeLanguages, findCodeLanguage } from './code-lines.mjs';

export const syntaxHighlighter = tagHighlighter([
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword], class: 's2g-syntax-keyword' },
  { tag: [tags.self, tags.null, tags.bool, tags.atom], class: 's2g-syntax-keyword' },
  { tag: [tags.string, tags.regexp, tags.special(tags.string)], class: 's2g-syntax-string' },
  { tag: [tags.number, tags.unit, tags.color], class: 's2g-syntax-number' },
  { tag: [tags.comment, tags.meta], class: 's2g-syntax-comment' },
  { tag: [tags.propertyName, tags.attributeName], class: 's2g-syntax-property' },
  { tag: [tags.typeName, tags.className, tags.tagName], class: 's2g-syntax-type' },
  { tag: tags.punctuation, class: 's2g-syntax-punctuation' },
  { tag: tags.heading, class: 's2g-syntax-heading' },
  { tag: tags.strong, class: 's2g-syntax-strong' },
  { tag: tags.emphasis, class: 's2g-syntax-emphasis' },
  { tag: [tags.link, tags.url], class: 's2g-syntax-link' },
  { tag: tags.invalid, class: 's2g-syntax-invalid' },
]);

async function script(...dialects) {
  const { parser } = await import('@lezer/javascript');
  return parser.configure({ dialect: dialects.join(' ') });
}

async function html() {
  const [{ parser, configureNesting }, { parser: css }, js] = await Promise.all([
    import('@lezer/html'),
    import('@lezer/css'),
    script(),
  ]);
  const scripts = [
    [/^(importmap|speculationrules|application\/(.+\+)?json)$/i, { top: 'SingleExpression' }],
    [/^(text\/typescript|ts)$/i, { dialect: 'ts' }],
    [/^(module|(text|application)\/(x-)?(java|ecma)script)?$/i, {}],
  ].map(([type, config]) => ({
    tag: 'script',
    attrs: (attributes) => type.test(attributes.type ?? attributes.lang ?? ''),
    parser: js.configure(config),
  }));
  const styles = [{ name: 'style', parser: css.configure({ top: 'Styles' }) }];
  return parser.configure({
    wrap: configureNesting([...scripts, { tag: 'style', parser: css }], styles),
  });
}

// The grammars of the code editor without its view. Each one is a separate download.
const parsers = {
  javascript: () => script(),
  jsx: () => script('jsx'),
  typescript: () => script('ts'),
  tsx: () => script('jsx', 'ts'),
  css: async () => (await import('@lezer/css')).parser,
  html,
  json: async () => (await import('@lezer/json')).parser,
  markdown: async () => (await import('@lezer/markdown')).parser,
  yaml: async () => (await import('@lezer/yaml')).parser,
};

export async function loadSyntax(language) {
  const name = findCodeLanguage(language);
  if (!name) return () => [];
  const parser = await parsers[name]();
  return (text) => {
    const syntax = [];
    // Same length, so the positions also fit the original line endings.
    const lines = text.replaceAll('\r\n', ' \n').replaceAll('\r', '\n');
    highlightTree(parser.parse(lines), syntaxHighlighter, (from, to, className) => {
      syntax.push({ from, to, className });
    });
    return syntax;
  };
}

const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export async function renderCode(text, language, { lineNumbers, ...options } = {}) {
  const split = syntaxSplitter((await loadSyntax(language))(text));
  const color = (line) =>
    split(line)
      .map(({ text: part, className }) =>
        className ? `<span class="${className}">${escape(part)}</span>` : escape(part),
      )
      .join('');
  if (!lineNumbers && !options.highlightLines?.length) return `<code>${color(text)}</code>`;

  const lines = codeLines(text, options);
  const content = lines.map((line) => {
    const tag = line.highlighted ? 'mark' : 'span';
    const number = lineNumbers ? ` data-line="${line.number}"` : '';
    return `<${tag}${number}>${color(line.text)}</${tag}>`;
  });
  const digits = String(lines.at(-1).number).length;
  const style = lineNumbers ? ` style="--s2g-code-digits: ${digits}"` : '';
  return `<code${style}>${content.join('')}</code>`;
}
