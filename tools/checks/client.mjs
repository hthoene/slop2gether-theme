import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const clientNames = /^(use[A-Z]\w*|createContext|Component|PureComponent)$/;
const lockProps = /^locked\w+Props$/;
const component = /^[A-Z][a-z]/;
const directive = /^\s*['"]use client['"]/;

function isFunction({ type } = {}) {
  return type === 'ArrowFunctionExpression' || type === 'FunctionExpression';
}

function isClientModule(filename, source) {
  const file = resolve(dirname(filename), source.replace(/\.js$/, '.tsx'));
  return existsSync(file) && directive.test(readFileSync(file, 'utf8'));
}

// Server renderers such as Next.js load a component on the server unless its module says otherwise.
export const clientDirective = {
  meta: {
    fixable: 'code',
    messages: {
      missing: "Start this module with 'use client'. {{name}} only works in the browser bundle.",
      server:
        'Move {{name}} to a .ts file. Server modules can only render components from {{source}}.',
    },
  },
  create(context) {
    const text = context.sourceCode.getText();
    if (directive.test(text)) return {};
    let reported = false;

    function report(node, name) {
      if (reported) return;
      reported = true;
      context.report({
        node,
        messageId: 'missing',
        data: { name },
        fix: (fixer) => fixer.insertTextBeforeRange([0, 0], "'use client';\n\n"),
      });
    }

    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type') return;
        const source = node.source.value;
        const values = node.specifiers.filter(({ importKind }) => importKind !== 'type');
        for (const { imported } of values) {
          const name = imported?.name ?? '';
          if (clientNames.test(name) || lockProps.test(name)) report(node, name);
        }
        if (!source.startsWith('.') || !isClientModule(context.filename, source)) return;
        for (const { imported } of values) {
          if (component.test(imported?.name) || clientNames.test(imported?.name)) continue;
          const data = { name: imported?.name ?? source, source };
          context.report({ node, messageId: 'server', data });
        }
      },
      JSXAttribute(node) {
        const name = node.name.name;
        const value = node.value?.expression;
        if (/^on[A-Z]/.test(name) || isFunction(value)) report(node, name);
      },
    };
  },
};
