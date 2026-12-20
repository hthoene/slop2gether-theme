import manifest from '../../catalog/manifest.json' with { type: 'json' };
import { exampleNames } from '../../examples/gallery/examples.mjs';

export const galleryCoverage = {
  create(context) {
    let registry;

    return {
      'Program > VariableDeclaration > VariableDeclarator[id.name="examples"]'(node) {
        registry = node.init;
      },
      'Program:exit'(program) {
        if (registry?.type !== 'ObjectExpression') {
          context.report({ node: program, message: 'Expected an examples object in the gallery.' });
          return;
        }

        const names = new Set();
        for (const property of registry.properties) {
          if (property.type === 'SpreadElement' && property.argument.name === 'extraExamples') {
            for (const name of exampleNames()) names.add(name);
          }
          if (property.type !== 'Property') continue;
          if (property.key.type === 'Literal') names.add(property.key.value);
          else if (!property.computed) names.add(property.key.name);
        }

        const missing = manifest.components
          .map(({ name }) => name)
          .filter((name) => !names.has(name));
        if (missing.length) {
          context.report({
            node: registry,
            message: `Missing interactive gallery examples for: ${missing.join(', ')}.`,
          });
        }
      },
    };
  },
};
