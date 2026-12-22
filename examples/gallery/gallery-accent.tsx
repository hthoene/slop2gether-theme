import { createContext, useState, type ReactElement } from 'react';
import { Button } from '@slop2gether/react/button';
import { ColorField } from '@slop2gether/react/color-field';
import { IconButton } from '@slop2gether/react/icon-button';

const presets = [
  { label: 'Graphite', keynote: '#fafafa', daylight: '#303030' },
  { label: 'Bordeaux', keynote: '#f3a5b5', daylight: '#8e3044' },
  { label: 'Teal', keynote: '#7dd6cb', daylight: '#126660' },
  { label: 'Ink blue', keynote: '#a5bdf5', daylight: '#354d84' },
];

export type GalleryTheme = 'keynote' | 'daylight';
export type Accents = Partial<Record<GalleryTheme, string>>;

export const AccentContext = createContext<Accents>({});

export function accentStyle(color?: string) {
  return { '--s2g-accent': color } as React.CSSProperties;
}

type AccentProps = {
  theme: GalleryTheme;
  resetIcon: ReactElement;
  value?: string;
  onChange: (value?: string) => void;
};

export function GalleryAccent({ theme, value, onChange, resetIcon }: AccentProps) {
  const [reset, setReset] = useState(0);
  const graphite = presets[0][theme];
  const current = value ?? graphite;

  function change(color: string) {
    onChange(color.toLowerCase() === graphite ? undefined : color);
  }

  function choose(color: string) {
    setReset(reset + 1);
    change(color);
  }

  return (
    <div className="gallery-accent" role="group" aria-label="Theme accent">
      <strong>Accent</strong>
      <div className="accent-presets">
        {presets.map((preset) => (
          <Button
            key={preset.label}
            aria-pressed={current.toLowerCase() === preset[theme]}
            title={preset[theme]}
            onClick={() => choose(preset[theme])}
          >
            <span aria-hidden="true" style={{ backgroundColor: preset[theme] }} />
            {preset.label}
          </Button>
        ))}
      </div>
      <div className="custom-accent">
        <ColorField
          key={reset}
          label="Custom"
          pickerLabel="Choose a custom accent"
          hint=""
          value={current}
          onValueChange={change}
        />
        <IconButton
          label="Reset accent to Graphite"
          title="Reset accent to Graphite"
          onClick={() => choose(graphite)}
        >
          {resetIcon}
        </IconButton>
      </div>
    </div>
  );
}
