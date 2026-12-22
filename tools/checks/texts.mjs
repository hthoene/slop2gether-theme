// Finds fixed English text and fixed locales in components, so projects can always replace them.
const keyNames = [
  ...['Alt', 'Arrow', 'Backspace', 'Caps', 'Compose', 'Control', 'Ctrl', 'Dead', 'Delete', 'End'],
  ...['Enter', 'Escape', 'F\\d', 'Fn', 'Home', 'Meta', 'Mod', 'Page', 'Process', 'Shift', 'Space'],
  ...['Tab', 'Unidentified'],
];
const keys = new RegExp(`^(${keyNames.join('|')})`);
const textAttributes = /^(alt|label|title|placeholder|heading|aria-(description|label)|\w+Label)$/;
const codeAttributes = /^(aria-keyshortcuts|class(Name)?|d|points|rel|style|transform|viewBox)$/;
const codeKeys = /^(class|content|group|marks|top)$/;
const codeCalls =
  /^(classes|closest|findTexts|includes|matches|matchMedia|querySelector(All)?|supports|useTexts)$/;
const code = /^\(|[[\]]|:not\(|^\s*<|^\s*[Mm] ?-?[\d.]|="/;
const words = /[A-Za-z]{2}/;
const units = /^\s*[^A-Za-z]*(px|https?:\/\/)\s*$/;

function isWording(text) {
  return words.test(text) && !units.test(text);
}

function looksEnglish(text) {
  if (keys.test(text) || code.test(text)) return false;
  return /^\s*[A-Z][a-z]+\b/.test(text) || /[A-Za-z]{2,}[,:.…]? +[a-z(]/.test(text);
}

function templateLooksEnglish({ quasis }) {
  const parts = quasis.map(({ value }) => value.cooked);
  if (/^[<[.#:]|^s2g-|[=;{]|^fr /.test(parts.join(''))) return false;
  return parts.some((part) => /^ [A-Za-z]{3,}|[A-Za-z]{3,} $|^[A-Z][a-z]+ /.test(part));
}

function isLabelRead({ type, expression, object }) {
  if (type === 'ChainExpression') return isLabelRead(expression);
  return type === 'MemberExpression' && /labels|texts|messages/i.test(object.name);
}

function isDefault(node, parent) {
  if (parent.type === 'LogicalExpression') {
    return parent.right === node && isLabelRead(parent.left);
  }
  return (
    parent.type === 'AssignmentPattern' && /(Label|Message|Hint|Error)$/.test(parent.left.name)
  );
}

// Texts belong in a `*Texts` object, or in a default argument of a script for plain pages.
// Types, code and developer errors never reach a visitor.
function isExempt(node, isScript) {
  for (let child = node, { parent } = node; parent; child = parent, { parent } = parent) {
    if (parent.type === 'VariableDeclarator' && /Texts$/.test(parent.id.name)) return true;
    if (/^(TS(?!As|NonNull|Satisfies)|Import|Export(All|Named)Decl)/.test(parent.type)) {
      return parent.declaration == null;
    }
    if (parent.directive) return true;
    if (isScript && parent.type === 'AssignmentPattern') return true;
    if (parent.type === 'NewExpression' && /Error$/.test(parent.callee.name)) return true;
    if (
      parent.type === 'CallExpression' &&
      codeCalls.test(parent.callee.name ?? parent.callee.property?.name)
    ) {
      return true;
    }
    if (parent.type === 'JSXAttribute') return codeAttributes.test(parent.name.name);
    if (parent.type === 'Property' && (parent.key === child || codeKeys.test(parent.key.name))) {
      return true;
    }
    if (parent.type === 'BinaryExpression' && /^[=!]==$/.test(parent.operator)) return true;
  }
  return false;
}

export const replaceableTexts = {
  meta: {
    messages: {
      text: 'Move this text into the exported `*Texts` object and read it through useTexts.',
      unused: 'Read {{name}} with useTexts in this module, or keep shared parts in a .ts file.',
      locale: 'Take the locale from useLocale. A fixed fallback goes after `??`.',
    },
  },
  create(context) {
    const isComponent = /\.tsx$/.test(context.filename);
    const isScript = /\.mjs$/.test(context.filename);
    const reads = new Set();
    const exported = [];
    const locales = [];
    let usesLocale = false;
    const report = (node, messageId) => context.report({ node, messageId });

    return {
      JSXText(node) {
        if (isWording(node.value)) report(node, 'text');
      },
      Literal(node) {
        const { value, parent } = node;
        if (typeof value !== 'string' || !isWording(value)) return;
        const visible = parent.type === 'JSXAttribute' && textAttributes.test(parent.name.name);
        if (!visible && !isDefault(node, parent) && !looksEnglish(value)) return;
        if (!isExempt(node, isScript)) report(node, 'text');
      },
      TemplateLiteral(node) {
        if (templateLooksEnglish(node) && !isExempt(node, isScript)) report(node, 'text');
      },
      'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name=/Texts$/]'(node) {
        exported.push(node);
      },
      'CallExpression[callee.name="useTexts"]'({ arguments: [, defaults] }) {
        reads.add(defaults?.name);
      },
      'CallExpression[callee.name="useLocale"]'() {
        usesLocale = true;
      },
      'NewExpression[callee.object.name="Intl"][callee.property.name!="Segmenter"]'(node) {
        const [locale] = node.arguments;
        if (!locale || locale.type === 'Literal') report(node, 'locale');
      },
      'CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/]'(node) {
        if (!node.arguments.length) report(node, 'locale');
      },
      'ObjectPattern > Property[key.name="locale"]'(node) {
        locales.push(node);
      },
      'Program:exit'() {
        if (isComponent && !usesLocale) for (const node of locales) report(node, 'locale');
        for (const node of isComponent ? exported : []) {
          if (!reads.has(node.id.name)) {
            context.report({ node, messageId: 'unused', data: { name: node.id.name } });
          }
        }
      },
    };
  },
};
