import { globSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { selectorSpecificity } from '@csstools/selector-specificity';
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';
import { longhands } from './longhands.mjs';

const components = join(import.meta.dirname, '../../packages/theme/components');
// These change while someone uses a page, so a rule for one of them can always start to apply.
const states = new Set(
  `active any-link autofill checked default disabled enabled focus focus-visible focus-within hover
  in-range indeterminate invalid link modal open optional out-of-range placeholder-shown
  popover-open read-only read-write required target user-invalid user-valid valid visited`
    .split(/\s+/)
    .map((name) => `:${name}`),
);
const isPseudoElement = ({ value }) => /^::|^:(?:before|after)$/.test(value);

const isLast = (node) => !node.next() || (node.next().type !== 'combinator' && isLast(node.next()));
const isAlone = (node) =>
  [node.prev(), node.next()].every((next) => !next || next.type === 'combinator');

/** Remove a state from a selector. "Not" a state is possible for every element too. */
function removeState(state) {
  const selector = state.parent;
  const list = selector.parent;
  if (!isAlone(state)) state.remove();
  else if (list.value !== ':not') state.replaceWith(selectorParser.universal({ value: '*' }));
  else if (list.length > 1) selector.remove();
  else removeState(list);
}

/** Split a selector into the elements it can reach in any state and its pseudo-element. */
function reach(selector) {
  let pseudoElement = '';
  const required = [];
  const root = selectorParser().astSync(selector);
  const found = [];
  root.walkPseudos((pseudo) => {
    if (isPseudoElement(pseudo) || states.has(pseudo.value)) found.push(pseudo);
  });
  for (const pseudo of found) {
    if (isPseudoElement(pseudo)) pseudoElement = pseudo.toString().trim();
    else if (isLast(pseudo) && pseudo.parent.parent === root) required.push(pseudo.value);
    removeState(pseudo);
  }
  // Other states, such as those of a parent, stay open.
  const open = found.filter((pseudo) => !isPseudoElement(pseudo)).length > required.length;
  return { match: root.toString().trim() || '*', pseudoElement, required, open };
}

function nest(selector, parents) {
  if (!parents) return selector;
  const parent = `:is(${parents.join()})`;
  return selector.includes('&') ? selector.replaceAll('&', parent) : `${parent} ${selector}`;
}

function* styleRules(container, parents, conditional = false) {
  for (const node of container.nodes) {
    if (!node.nodes || /keyframes|font-face/.test(node.name)) continue;
    const selectors = node.selectors?.map((selector) => nest(selector, parents)) ?? parents;
    const declarations = node.nodes.filter(({ type }) => type === 'decl');
    if (selectors && declarations.length) {
      yield { selectors, declarations, conditional, line: node.source.start.line };
    }
    yield* styleRules(node, selectors, conditional || node.type === 'atrule');
  }
}

/** Every rule of the component stylesheets, with nested selectors written out. */
export function componentRules() {
  return globSync('*.css', { cwd: components }).flatMap((file) =>
    [...styleRules(postcss.parse(readFileSync(join(components, file), 'utf8')))].flatMap(
      ({ selectors, declarations, conditional, line }) => {
        const values = Object.assign({}, ...declarations.map(longhands));
        return selectors.map((selector) => {
          const { a, b, c } = selectorSpecificity(selectorParser().astSync(selector).first);
          const weight = a * 1e6 + b * 1e3 + c;
          return {
            ...reach(selector),
            file: basename(file),
            line,
            weight,
            values,
            conditional,
          };
        });
      },
    ),
  );
}
