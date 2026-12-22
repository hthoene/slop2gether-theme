import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@slop2gether/react/badge';
import { Button } from '@slop2gether/react/button';
import { Card, type CardProps } from '@slop2gether/react/card';
import { ColorField } from '@slop2gether/react/color-field';
import { CopyButton } from '@slop2gether/react/copy-button';
import { Disclosure } from '@slop2gether/react/disclosure';
import { Slider } from '@slop2gether/react/slider';
import {
  ContrastBadge,
  formatContrast,
  measureContrast,
  normalTextMinimum,
} from './theme-variables';

const defaults = { padding: 1, gap: 0.75, radius: 0.5 };
const controls = [
  { key: 'padding', label: 'Card padding', min: 0.5, max: 2.5 },
  { key: 'gap', label: 'Content gap', min: 0, max: 2 },
  { key: 'radius', label: 'Corner radius', min: 0, max: 2 },
] as const;

function rem(value: number) {
  return `${value}rem`;
}

function readColors(element: HTMLElement) {
  const style = getComputedStyle(element);
  function color(name: string) {
    const value = style.getPropertyValue(name).trim();
    return value.replace(/^#(\w)(\w)(\w)$/, '#$1$1$2$2$3$3');
  }
  return {
    backdrop: color('--s2g-surface-sunken'),
    text: color('--s2g-text'),
    body: color('--s2g-text-secondary'),
    background: color('--s2g-surface-raised'),
  };
}

type Colors = ReturnType<typeof readColors>;

function CardContrast({ label, colors, ink }: { label: string; colors: Colors; ink: string }) {
  const { backdrop, background } = colors;
  const ratio = useMemo(
    () => measureContrast(backdrop, background, ink),
    [backdrop, background, ink],
  );

  return (
    <div className="bar">
      <dt>{label}</dt>
      <dd>
        <strong>{formatContrast(ratio)}</strong>
        {ratio !== null && <ContrastBadge ratio={ratio} minimum={normalTextMinimum} />}
      </dd>
    </div>
  );
}

function Workshop({ style, colors }: Pick<CardProps, 'style'> & { colors: Colors }) {
  const name = style ? 'Custom' : 'Default';
  return (
    <div>
      <h2>{name}</h2>
      <Card
        className={style ? 'workshop-card' : undefined}
        style={style}
        heading="Night photography"
        headingAs="h3"
      >
        <div className="field-demo">
          Friday at 8 pm · Hilltop Observatory
          <Badge variant="success">3 seats left</Badge>
        </div>
      </Card>
      <div role="status" aria-label={`${name} card contrast`}>
        WCAG AA · Normal text ≥ {normalTextMinimum}:1
        <dl>
          <CardContrast label="Title" colors={colors} ink={colors.text} />
          <CardContrast label="Body" colors={colors} ink={colors.body} />
        </dl>
      </div>
    </div>
  );
}

function CardExport({ style }: { style: Record<string, string> }) {
  const declarations = Object.entries(style).map(([name, value]) => `  ${name}: ${value};`);
  const css = `.workshop-card {\n${declarations.join('\n')}\n}`;

  return (
    <div className="theme-export">
      <pre dir="ltr">
        <code>{css}</code>
      </pre>
      <div className="field-demo">
        <p>
          Add the <code>workshop-card</code> class to a card inside your theme.
        </p>
        <CopyButton text={css} variant="primary" successMessage="CSS copied">
          Copy CSS
        </CopyButton>
      </div>
    </div>
  );
}

type SpacingProps = {
  values: typeof defaults;
  setValues: (values: typeof defaults) => void;
  resetCard: () => void;
};

function CardSpacing({ values, setValues, resetCard }: SpacingProps) {
  return (
    <div className="bar">
      {controls.map(({ key, label, min, max }) => (
        <Slider
          key={key}
          label={label}
          min={min}
          max={max}
          step={0.125}
          value={values[key]}
          formatValue={rem}
          onChange={(event) => setValues({ ...values, [key]: event.currentTarget.valueAsNumber })}
        />
      ))}
      <Button onClick={resetCard}>Reset card</Button>
    </div>
  );
}

function CardEditor({ original }: { original: Colors }) {
  const [values, setValues] = useState(defaults);
  const [colors, setColors] = useState<{ text?: string; background?: string }>({});
  const [reset, setReset] = useState(0);
  const custom = { ...original, ...colors, body: colors.text ?? original.body };

  function resetCard() {
    setValues(defaults);
    setColors({});
    setReset(reset + 1);
  }

  const style = {
    ...(colors.text && { '--s2g-text': colors.text, '--s2g-text-secondary': 'var(--s2g-text)' }),
    ...(colors.background && { '--s2g-card-background': colors.background }),
    '--s2g-card-padding': rem(values.padding),
    '--s2g-card-gap': rem(values.gap),
    '--s2g-card-radius': rem(values.radius),
  };
  return (
    <>
      <CardSpacing values={values} setValues={setValues} resetCard={resetCard} />
      <div className="bar" key={reset}>
        <ColorField
          label="Text color"
          pickerLabel="Choose text color"
          hint="Applies to the title and body."
          value={custom.text}
          onValueChange={(text) => setColors({ ...colors, text })}
        />
        <ColorField
          label="Background color"
          pickerLabel="Choose background color"
          value={custom.background}
          onValueChange={(background) => setColors({ ...colors, background })}
        />
      </div>
      <div className="theme-comparison">
        <Workshop colors={original} />
        <Workshop style={style} colors={custom} />
      </div>
      <CardExport style={style} />
    </>
  );
}

export function ThemePreview({ theme, reset }: { theme: string; reset: number }) {
  const preview = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [original, setOriginal] = useState<Colors>();

  useLayoutEffect(() => {
    if (open && preview.current) setOriginal(readColors(preview.current));
  }, [open, theme]);

  return (
    <Disclosure
      className="theme-settings"
      summary="Customize card colors, spacing and corners"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <div className="theme-preview" ref={preview}>
        {original && <CardEditor key={reset} original={original} />}
      </div>
    </Disclosure>
  );
}
