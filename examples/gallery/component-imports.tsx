import { useState } from 'react';
import { CodeBlock, CopyButton, Disclosure, SegmentedControl } from '@slop2gether/react';
import { formatComponentImports } from '../../packages/theme/bin/format-imports.mjs';

type CSSVariable = {
  name: string;
  values: { scope: string; conditions: string[]; value: string }[];
};

declare const catalogExamples: Record<
  string,
  { html: string[]; react: string[]; variables: CSSVariable[] }
>;

export function exampleVariables(name: string) {
  return catalogExamples[name].variables;
}

function ComponentVariables({ name }: { name: string }) {
  const variables = exampleVariables(name);
  const [open, setOpen] = useState(false);

  return (
    <Disclosure
      className="component-variables"
      summary={`CSS variables & defaults (${variables.length})`}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      {!variables.length && <p>No public CSS variables found for {name}.</p>}
      {open && variables.length > 0 && (
        <ul aria-label={`CSS variables for ${name}`}>
          {variables.map(({ name: variable, values }) => (
            <li key={variable}>
              <div>
                <code>{variable}</code>
                {!values.length && <p>No CSS default</p>}
                {values.map(({ scope, conditions, value }, index) => (
                  <p key={index}>
                    {[scope, ...conditions].join(' ')}: <code>{value}</code>
                  </p>
                ))}
              </div>
              <CopyButton
                text={variable}
                aria-label={`Copy ${variable} for ${name}`}
                errorMessage="Copy failed"
              />
            </li>
          ))}
        </ul>
      )}
    </Disclosure>
  );
}

export function CodeExamples({ name }: { name: string }) {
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

type FavoriteImportsProps = { components: ComponentImportsProps[]; hasTemplates: boolean };

export function FavoriteImports({ components, hasTemplates }: FavoriteImportsProps) {
  const { css, react } = formatComponentImports(components);
  return (
    <Disclosure
      className="theme-settings favorite-imports"
      summary={`CSS & React imports for favorites (${components.length})`}
    >
      {hasTemplates && <p>Templates have no package imports and are excluded.</p>}
      {components.length === 0 ? (
        <p>Star a component to copy its imports here.</p>
      ) : (
        <>
          <CodeBlock
            label="CSS"
            text={css}
            defaultWrap
            copyButtonProps={{ 'aria-label': 'Copy CSS imports for all favorites' }}
          />
          <CodeBlock
            label="React"
            text={react}
            defaultWrap
            copyButtonProps={{ 'aria-label': 'Copy React imports for all favorites' }}
          />
        </>
      )}
    </Disclosure>
  );
}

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
      <ComponentVariables name={name} />
    </>
  );
}
