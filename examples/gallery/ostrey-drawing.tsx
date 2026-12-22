import { art } from './ostrey-art';

type DrawingProps = { id: string; label?: string };

export function Drawing({ id, label }: DrawingProps) {
  const { frame, paths } = art[id];
  const [x, y, width, height] = frame;
  return (
    <svg
      className="ostrey-art"
      viewBox={`${x - 1} ${y - 1} ${width + 2} ${height + 2}`}
      width={width + 2}
      height={height + 2}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {paths.map(([kind, d], index) =>
        kind === 't' ? (
          // A rod is one line drawn twice, so it can bend.
          <g key={index}>
            <path className="ostrey-rod-edge" d={d} />
            <path className="ostrey-rod" d={d} />
          </g>
        ) : (
          <path key={index} className={`ostrey-${kind}`} d={d} />
        ),
      )}
    </svg>
  );
}
