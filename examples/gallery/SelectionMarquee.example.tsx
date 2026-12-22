import { useState } from 'react';
import { Checkbox, SelectionMarquee, Stack } from '@slop2gether/react';
import { concerts, inks } from './poster-art';
import type { Example } from './gallery';

const moons = ['io', 'europa', 'ganymede'].map((id) => {
  const plate = concerts.Orbit.art[id];
  return { ...plate, id, y: plate.y - 164 };
});

function MoonSelection() {
  const [selected, setSelected] = useState(['io']);
  const [preview, setPreview] = useState<string[] | null>(null);
  const active = preview ?? selected;
  return (
    <Stack style={{ maxWidth: '30rem' }}>
      <span>
        Drag around whole moons or check their names. Drag back or press Escape to cancel.
      </span>
      <SelectionMarquee
        width={480}
        height={376}
        items={moons}
        onPreview={setPreview}
        onChange={setSelected}
      >
        <svg
          role="img"
          aria-label="Orbit print with three moons"
          viewBox="0 0 480 376"
          style={{ display: 'block', width: '100%' }}
        >
          <rect width="480" height="376" fill={inks.Cream} />
          <circle cx="240" cy="188" r="175" fill={inks.Poppy} />
          <g color={inks.Carbon}>{concerts.Orbit.art.lines.art}</g>
          {moons.map(({ id, x, y, width, height, art }) => (
            <g key={id} transform={`translate(${x} ${y})`} fill={inks.Carbon} stroke={inks.Cream}>
              {art}
              {active.includes(id) && (
                <g fill="none" strokeWidth="2">
                  <rect width={width} height={height} stroke={inks.Cream} />
                  <rect width={width} height={height} stroke={inks.Carbon} strokeDasharray="5 5" />
                </g>
              )}
            </g>
          ))}
        </svg>
      </SelectionMarquee>
      <Stack direction="row">
        {moons.map(({ id, label }) => (
          <label key={id} className="s2g-choice">
            <Checkbox
              checked={active.includes(id)}
              onChange={() =>
                setSelected(
                  selected.includes(id) ? selected.filter((key) => key !== id) : [...selected, id],
                )
              }
            />
            {label}
          </label>
        ))}
      </Stack>
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: MoonSelection,
  icon: 'M8 4h3m4 0h3m3 0v3m0 4v3m0 4v2h-3m-4 0h-3m-4 0H3v-3m0-4v-3m0-4V4h1',
} satisfies Example;
