import { CopyButton, Disclosure } from '@slop2gether/react';
import { formatComponentImports } from '../../packages/theme/bin/format-imports.mjs';

type ComponentImportsProps = { name: string; spec: string };

export function ComponentImports({ name, spec }: ComponentImportsProps) {
  const { css, react } = formatComponentImports([{ name, spec }]);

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
