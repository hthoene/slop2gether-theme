import { forwardRef, Fragment, useRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type TimelineClip = {
  id: string;
  label: string;
  start: number;
  end: number;
  preview?: ReactNode;
  trim?: {
    label: string;
    maxDuration: number;
    onDurationChange: (duration: number) => void;
  };
};

export type TimelineTrack = {
  id: string;
  label: string;
  kind: 'audio' | 'video';
  clips: readonly TimelineClip[];
};

export type TimelineMarker = { id: string; label: string; position: number };

export type TimelineSelection = { start: number; end: number };

export type MultitrackTimelineProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  tracks: readonly TimelineTrack[];
  markers?: readonly TimelineMarker[];
  duration: number;
  position: number;
  selection: TimelineSelection;
  onPositionChange: (position: number) => void;
  onSelectionChange: (selection: TimelineSelection) => void;
  formatTime?: (value: number) => string;
  labels?: Partial<
    Record<'position' | 'start' | 'end' | 'length' | 'audio' | 'video' | 'markers', string>
  >;
};

const defaults = {
  position: 'Playhead',
  start: 'In',
  end: 'Out',
  length: 'Selection',
  audio: 'Audio',
  video: 'Video',
  markers: 'Markers',
};

function ClipEdge({
  trim,
  length,
  time,
  end,
  duration,
}: {
  trim: NonNullable<TimelineClip['trim']>;
  length: number;
  time: string;
  end: number;
  duration: number;
}) {
  const drag = useRef<{ x: number; length: number; units: number } | null>(null);
  const { maxDuration, onDurationChange } = trim;
  const left = (100 * end) / duration + '%';

  function change(value: number) {
    const next = Math.max(1, Math.min(maxDuration, value));
    if (next !== length) onDurationChange(next);
  }

  return (
    <>
      <span
        data-trim=""
        role="slider"
        tabIndex={0}
        aria-label={trim.label}
        aria-valuemin={1}
        aria-valuemax={maxDuration}
        aria-valuenow={length}
        aria-valuetext={time}
        style={{ left }}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const values: Record<string, number> = {
            ArrowLeft: length - 1,
            ArrowDown: length - 1,
            ArrowRight: length + 1,
            ArrowUp: length + 1,
            Home: 1,
            End: maxDuration,
          };
          if (!Object.hasOwn(values, event.key)) return;
          event.preventDefault();
          change(values[event.key]);
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          const edge = event.currentTarget;
          edge.setPointerCapture(event.pointerId);
          // Keep the original time scale while the sequence changes underneath the pointer.
          drag.current = {
            x: event.clientX,
            length,
            units: duration / edge.parentElement!.getBoundingClientRect().width,
          };
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const start = drag.current;
          change(start.length + Math.round((event.clientX - start.x) * start.units));
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      />
      <span
        data-duration=""
        aria-hidden="true"
        style={{ left: `clamp(0%, ${left} - 4em, 100% - 8em)` }}
      >
        {time}
      </span>
    </>
  );
}

function Track({
  track,
  duration,
  kind,
  formatTime,
}: {
  track: TimelineTrack;
  duration: number;
  kind: string;
  formatTime: (value: number) => string;
}) {
  return (
    <div data-track={track.kind} role="group" aria-label={kind + ' ' + track.label}>
      <span data-name="" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d={
              track.kind === 'video'
                ? 'M3 5h12v14H3zM15 10l6-4v12l-6-4'
                : 'M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4'
            }
          />
        </svg>
        <bdi>{track.label}</bdi>
      </span>
      {track.clips.map(({ id, label, start, end, preview, trim }) => (
        <Fragment key={id}>
          <span
            data-clip=""
            style={{
              left: (100 * start) / duration + '%',
              width: (100 * (end - start)) / duration + '%',
            }}
          >
            <bdi>{label}</bdi>
            <span data-time>
              {formatTime(start)} – {formatTime(end)}
            </span>
            {preview && (
              <span data-preview="" aria-hidden="true">
                {preview}
              </span>
            )}
          </span>
          {trim && (
            <ClipEdge
              trim={trim}
              length={end - start}
              time={formatTime(end - start)}
              end={end}
              duration={duration}
            />
          )}
        </Fragment>
      ))}
    </div>
  );
}

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

type TimelineControlsProps = Pick<
  MultitrackTimelineProps,
  'duration' | 'position' | 'selection' | 'onPositionChange' | 'onSelectionChange'
> & { formatTime: (value: number) => string; names: typeof defaults };

function TimelineControls({
  duration,
  position,
  selection: { start, end },
  onPositionChange,
  onSelectionChange,
  formatTime,
  names,
}: TimelineControlsProps) {
  return (
    <>
      <span data-selection="" />
      <span data-playhead="" />
      <input
        type="range"
        min={0}
        max={duration}
        value={position}
        aria-label={names.position}
        aria-valuetext={formatTime(position)}
        aria-keyshortcuts="I O"
        onChange={(event) => onPositionChange(event.currentTarget.valueAsNumber)}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const key = event.key.toLowerCase();
          if (key === 'i' && position < duration) {
            onSelectionChange({ start: position, end: Math.max(position + 1, end) });
          }
          if (key === 'o' && position > 0) {
            onSelectionChange({ start: Math.min(position - 1, start), end: position });
          }
        }}
      />
      <div data-range="">
        <input
          type="range"
          min={0}
          max={end - 1}
          value={start}
          aria-label={names.start}
          aria-valuetext={formatTime(start)}
          onChange={(event) => onSelectionChange({ start: event.currentTarget.valueAsNumber, end })}
        />
        <input
          type="range"
          min={start + 1}
          max={duration}
          value={end}
          aria-label={names.end}
          aria-valuetext={formatTime(end)}
          onChange={(event) => onSelectionChange({ start, end: event.currentTarget.valueAsNumber })}
        />
      </div>
    </>
  );
}

export const MultitrackTimeline = forwardRef<HTMLDivElement, MultitrackTimelineProps>(
  function MultitrackTimeline(
    {
      label,
      tracks,
      markers = [],
      formatTime = clock,
      labels,
      className,
      duration,
      position,
      selection,
      onPositionChange,
      onSelectionChange,
      ...root
    },
    ref,
  ) {
    const { start, end } = selection;
    const controls = { duration, position, selection, onPositionChange, onSelectionChange };
    const names = { ...defaults, ...labels };
    const divisions = Math.min(duration, 8);
    const interval = duration / divisions;
    const times = { position, start, end, length: end - start };
    const scale: ControlProps<'div'>['style'] = {
      '--s2g-timeline-position': position / duration,
      '--s2g-timeline-in': start / duration,
      '--s2g-timeline-out': end / duration,
      '--s2g-timeline-step': 1 / duration,
      '--s2g-timeline-grid': (100 * interval) / duration + '%',
      '--s2g-timeline-tick': (100 * (interval < 4 ? 1 : interval / 4)) / duration + '%',
    };
    return (
      <div
        role="group"
        aria-label={label}
        {...root}
        ref={ref}
        className={classes('s2g-multitrack-timeline', className)}
      >
        <dl>
          {(['position', 'start', 'end', 'length'] as const).map((key) => (
            <div key={key}>
              <dt>{names[key]}</dt>
              <dd dir="ltr">{formatTime(times[key])}</dd>
            </div>
          ))}
        </dl>
        <div data-scale="" dir="ltr" style={scale}>
          <div data-ruler="" aria-hidden="true">
            {Array.from({ length: divisions }, (_, i) => (
              <span key={i} style={{ left: (100 * i * interval) / duration + '%' }}>
                {formatTime(Math.round(i * interval))}
              </span>
            ))}
            <span style={{ left: '100%' }}>{formatTime(duration)}</span>
          </div>
          {markers.map((marker) => (
            <span
              key={marker.id}
              data-marker=""
              aria-hidden="true"
              style={{ left: (100 * marker.position) / duration + '%' }}
            />
          ))}
          {tracks.map((track) => (
            <Track
              key={track.id}
              track={track}
              duration={duration}
              kind={names[track.kind]}
              formatTime={formatTime}
            />
          ))}
          <TimelineControls {...controls} formatTime={formatTime} names={names} />
        </div>
        {markers.length > 0 && (
          <div data-markers="" role="group" aria-label={names.markers}>
            {markers.map((marker) => (
              <button
                key={marker.id}
                type="button"
                aria-current={marker.position === position ? 'time' : undefined}
                onClick={() => onPositionChange(marker.position)}
              >
                <span dir="ltr">{formatTime(marker.position)}</span>
                <bdi>{marker.label}</bdi>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  },
);
