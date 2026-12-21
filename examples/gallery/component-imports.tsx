import { CopyButton, Disclosure } from '@slop2gether/react';

type ComponentImportsProps = { name: string; spec: string };

export function ComponentImports({ name, spec }: ComponentImportsProps) {
  const slug = spec.replace(/\.md$/, '');
  const css = [
    "@import '@slop2gether/theme/base.css';",
    `@import '@slop2gether/theme/components/${slug}.css';`,
  ].join('\n');
  const react = `import { ${name} } from '@slop2gether/react/${slug}';`;

  return (
    <Disclosure className="component-imports" summary="CSS & React imports">
      <code>{css}</code>
      <CopyButton text={css} aria-label={`Copy CSS imports for ${name}`} errorMessage="Copy failed">
        Copy CSS
      </CopyButton>
      <code>{react}</code>
      <CopyButton
        text={react}
        aria-label={`Copy React import for ${name}`}
        errorMessage="Copy failed"
      >
        Copy React
      </CopyButton>
    </Disclosure>
  );
}
