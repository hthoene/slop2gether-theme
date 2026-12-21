type SliderMarksProps = {
  min: number;
  max: number;
  marks?: readonly number[];
  value?: number;
  dir?: string;
};

export function SliderMarks({ min, max, marks, value, dir }: SliderMarksProps) {
  const span = max - min;
  if (span <= 0 || !Number.isFinite(span)) return null;

  const ticks = [...new Set(marks)].filter((mark) => mark >= min && mark <= max);
  if (value === undefined && !ticks.length) return null;
  const position = (point: number) => `${((point - min) / span) * 100}%`;

  return (
    <span data-marks="" dir={dir} aria-hidden="true">
      {value !== undefined && <span style={{ inlineSize: position(value) }} />}
      {ticks.map((mark) => (
        <i key={mark} style={{ insetInlineStart: position(mark) }} />
      ))}
    </span>
  );
}
