export function componentImportPaths(spec) {
  const slug = spec.replace(/\.md$/, '');
  return {
    css: `@slop2gether/theme/components/${slug}.css`,
    react: `@slop2gether/react/${slug}`,
  };
}

export function formatComponentImports(components, includeBase = true, includeProps = false) {
  const css = includeBase ? ["@import '@slop2gether/theme/base.css';"] : [];
  const react = [];
  for (const { name, spec } of components) {
    const paths = componentImportPaths(spec);
    css.push(`@import '${paths.css}';`);
    const bindings = includeProps ? `${name}, type ${name}Props` : name;
    react.push(`import { ${bindings} } from '${paths.react}';`);
  }
  return { css: css.join('\n'), react: react.join('\n') };
}
