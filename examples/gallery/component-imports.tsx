import { useState } from 'react';
import { CodeBlock, CopyButton, Disclosure, SegmentedControl } from '@slop2gether/react';
import { formatComponentImports } from '../../packages/theme/bin/format-imports.mjs';

declare const catalogExamples: Record<string, { html: string[]; react: string[] }>;

function CodeExamples({ name }: { name: string }) {
  const { html, react } = catalogExamples[name];
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState(html.length ? 'HTML' : 'React');
  const snippets = language === 'HTML' ? html : react;
  if (!snippets.length) return null;

  return (
    <Disclosure
      className="component-examples"
      summary="Code examples"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      {open && html.length > 0 && react.length > 0 && (
        <SegmentedControl
          label={`Example language for ${name}`}
          items={[
            { value: 'HTML', label: 'HTML' },
            { value: 'React', label: 'React' },
          ]}
          value={language}
          onValueChange={setLanguage}
        />
      )}
      {open &&
        snippets.map((text, index) => {
          const number = snippets.length > 1 ? ` ${index + 1} of ${snippets.length}` : '';
          const label = `${name} · ${language}${number}`;
          return (
            <CodeBlock
              key={label}
              label={label}
              text={text}
              copyButtonProps={{
                'aria-label': `Copy ${language} example${number} for ${name}`,
                errorMessage: 'Copy failed',
              }}
            />
          );
        })}
    </Disclosure>
  );
}

type ComponentImportsProps = { name: string; spec: string };

export function ComponentImports({ name, spec }: ComponentImportsProps) {
  const { css, react } = formatComponentImports([{ name, spec }]);

  return (
    <>
      <Disclosure className="component-imports" summary="CSS & React imports">
        <code>{css}</code>
        <CopyButton
          text={css}
          aria-label={`Copy CSS imports for ${name}`}
          errorMessage="Copy failed"
        >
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
      <CodeExamples name={name} />
    </>
  );
}
