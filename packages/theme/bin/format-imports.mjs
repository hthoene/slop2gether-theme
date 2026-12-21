export function formatComponentImports(components, includeBase = true) {
  const css = includeBase ? ["@import '@slop2gether/theme/base.css';"] : [];
  const react = [];
  for (const { name, spec } of components) {
    const slug = spec.replace(/\.md$/, '');
    css.push(`@import '@slop2gether/theme/components/${slug}.css';`);
    react.push(`import { ${name} } from '@slop2gether/react/${slug}';`);
  }
  return { css: css.join('\n'), react: react.join('\n') };
}
