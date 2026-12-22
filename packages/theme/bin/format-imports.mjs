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

/** Stylesheet links and the import map that plain pages need for the package's scripts. */
export function formatHtmlImports(components, root, includeBase = true) {
  const files = components.map(({ spec }) => `components/${spec.replace(/\.md$/, '')}.css`);
  if (includeBase) files.unshift('base.css');
  const links = files.map((file) => `<link rel="stylesheet" href="${root}${file}" />`);
  const map = JSON.stringify({ imports: { '@slop2gether/theme/': root } });
  return [...links, `<script type="importmap">${map}</script>`].join('\n');
}
