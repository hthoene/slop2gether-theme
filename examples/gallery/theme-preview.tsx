import { useState } from 'react';
import { Badge, Button, Card, CopyButton, Slider, type CardProps } from '@slop2gether/react';

const defaults = { padding: 1.25, gap: 0.75, radius: 1.125 };
const controls = [
  { key: 'padding', label: 'Card padding', min: 0.5, max: 2.5 },
  { key: 'gap', label: 'Content gap', min: 0, max: 2 },
  { key: 'radius', label: 'Corner radius', min: 0, max: 2 },
] as const;

function rem(value: number) {
  return `${value}rem`;
}

function Workshop({ style }: Pick<CardProps, 'style'>) {
  return (
    <div>
      <h2>{style ? 'Custom' : 'Default'}</h2>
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
    </div>
  );
}

export function ThemePreview() {
  const [values, setValues] = useState(defaults);
  const style = {
    '--s2g-card-padding': rem(values.padding),
    '--s2g-card-gap': rem(values.gap),
    '--s2g-card-radius': rem(values.radius),
  };
  const declarations = Object.entries(style).map(([name, value]) => `  ${name}: ${value};`);
  const css = `.workshop-card {\n${declarations.join('\n')}\n}`;

  return (
    <div className="theme-preview">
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
        <Button onClick={() => setValues(defaults)}>Reset card</Button>
      </div>
      <div className="theme-comparison">
        <Workshop />
        <Workshop style={style} />
      </div>
      <div className="theme-export">
        <pre>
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
    </div>
  );
}
