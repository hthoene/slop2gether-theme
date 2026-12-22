'use client';

import { forwardRef, Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ClipMenus, useClipMove } from './timeline-reorder.js';
import { classes, type ControlProps } from './control.js';
import { useHeldFocus } from './held-focus.js';
import { useNumbers, useTexts } from './language.js';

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
  kind: 'audio' | 'video' | 'captions';
  clips: readonly TimelineClip[];
  reorder?: {
    selectedIds: readonly string[];
    onSelectionChange: (ids: string[]) => void;
    onMove: (orderedIds: string[]) => void;
    labels?: {
      select?: string;
      move?: (count: number) => string;
      before?: string;
      end?: string;
    };
  };
};

export type TimelineMarker = { id: string; label: string; position: number };

export type TimelineSelection = { start: number; end: number };

export type MultitrackTimelineProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  tracks: readonly TimelineTrack[];
  zoomable?: boolean;
  markers?: readonly TimelineMarker[];
  duration: number;
  position: number;
  selection: TimelineSelection;
  onPositionChange: (position: number) => void;
  onSelectionChange: (selection: TimelineSelection) => void;
  formatTime?: (value: number) => string;
  labels?: Partial<
    Record<
      | 'position'
      | 'start'
      | 'end'
      | 'length'
      | 'audio'
      | 'video'
      | 'captions'
      | 'markers'
      | 'zoomIn'
      | 'zoomOut'
      | 'fit'
      | 'pan',
      string
    >
  >;
};

export const multitrackTimelineTexts = {
  position: 'Playhead',
  start: 'In',
  end: 'Out',
  length: 'Selection',
  audio: 'Audio',
  video: 'Video',
  captions: 'Captions',
  markers: 'Markers',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit',
  pan: 'Visible time range',
};

function useTimelineView(duration: number, position: number, enabled: boolean) {
  const [viewport, setViewport] = useState({ offset: 0, size: 0 });
  const size = enabled && viewport.size ? Math.min(duration, viewport.size) : duration;
  const offset = Math.min(viewport.offset, duration - size);
  const limit = offset + size;
  const minimum = 4;
  const previous = useRef(position);
  const trimming = useRef(false);

  function move(value: number, span = size) {
    setViewport({
      offset: Math.max(0, Math.min(duration - span, Math.round(value))),
      size: span >= duration ? 0 : span,
    });
  }

  function reveal(value: number) {
    if (value < offset || value > limit) move(value - size / 2);
  }

  useLayoutEffect(() => {
    if (previous.current !== position && !trimming.current) {
      reveal(position);
    }
    previous.current = position;
    trimming.current = false;
  });

  function zoom(span: number) {
    move(position - span / 2, span);
  }

  return { size, offset, limit, minimum, reveal, move, zoom, trimming };
}

type TimelineView = ReturnType<typeof useTimelineView>;

function ZoomButton(props: ControlProps<'button'>) {
  return <button {...props} {...useHeldFocus(props)} type="button" />;
}

function ZoomControls({
  view: { offset, limit, size, minimum, move, zoom },
  duration,
  names,
  formatTime,
}: {
  view: TimelineView;
  duration: number;
  names: typeof multitrackTimelineTexts;
  formatTime: (value: number) => string;
}) {
  const { number } = useNumbers();
  const fit = size === duration;
  const style: ControlProps<'input'>['style'] = {
    '--s2g-timeline-window': (100 * size) / duration + '%',
  };
  return (
    <div data-zoom="" dir="ltr">
      <input
        type="range"
        min={0}
        max={duration - size}
        value={offset}
        disabled={fit}
        style={style}
        aria-label={names.pan}
        aria-valuetext={formatTime(offset) + ' – ' + formatTime(limit)}
        onChange={(event) => move(event.currentTarget.valueAsNumber)}
      />
      <ZoomButton aria-label={names.zoomOut} disabled={fit} onClick={() => zoom(size * 2)}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 8h12" />
        </svg>
      </ZoomButton>
      <span>{number(Number((duration / size).toFixed(1)))}×</span>
      <ZoomButton
        aria-label={names.zoomIn}
        disabled={size <= minimum}
        onClick={() => zoom(Math.max(minimum, Math.ceil(size / 2)))}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 8h12M8 2v12" />
        </svg>
      </ZoomButton>
      <ZoomButton disabled={fit} onClick={() => zoom(duration)}>
        {names.fit}
      </ZoomButton>
    </div>
  );
}

function ClipEdge({
  trim,
  length,
  time,
  end,
  view,
}: {
  trim: NonNullable<TimelineClip['trim']>;
  length: number;
  time: string;
  end: number;
  view: TimelineView;
}) {
  const drag = useRef<{ x: number; length: number; units: number } | null>(null);
  const { maxDuration, onDurationChange } = trim;
  const { offset, limit, size, reveal } = view;
  const visible = end >= offset && end <= limit;
  const left = visible ? (100 * (end - offset)) / size + '%' : '0%';

  function change(value: number) {
    const next = Math.max(1, Math.min(maxDuration, value));
    if (next !== length) {
      view.trimming.current = true;
      onDurationChange(next);
    }
    return next;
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
        data-outside={visible ? undefined : ''}
        onFocus={() => reveal(end)}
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
          const next = change(values[event.key]);
          reveal(end - length + next);
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          const edge = event.currentTarget;
          edge.setPointerCapture(event.pointerId);
          // Keep the original time scale while the sequence changes underneath the pointer.
          drag.current = {
            x: event.clientX,
            length,
            units: size / edge.parentElement!.getBoundingClientRect().width,
          };
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const start = drag.current;
          change(start.length + Math.round((event.clientX - start.x) * start.units));
        }}
        onLostPointerCapture={() => {
          drag.current = null;
          reveal(end);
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

const trackIcons = {
  video: 'M3 5h12v14H3zM15 10l6-4v12l-6-4',
  audio: 'M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4',
  captions: 'M2 5h20v14H2zM5 11h4m2 0h8M5 15h8m2 0h4',
};

function Track({
  track,
  seek,
  view,
  kind,
  formatTime,
}: {
  track: TimelineTrack;
  seek: (time: number) => void;
  view: TimelineView;
  kind: string;
  formatTime: (value: number) => string;
}) {
  const { offset, limit, size } = view;

  const { handlers, target } = useClipMove(track, view, seek);
  const left = target && (100 * (target.time - offset)) / size + '%';

  function waveform(start: number, end: number) {
    if (track.kind !== 'audio' || (start >= offset && end <= limit)) return;
    const visible = Math.min(end, limit) - Math.max(start, offset);
    return {
      width: (100 * (end - start)) / visible + '%',
      marginLeft: (100 * Math.min(0, start - offset)) / visible + '%',
    };
  }

  return (
    <div data-track={track.kind} role="group" aria-label={kind + ' ' + track.label}>
      <span data-name="" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d={trackIcons[track.kind]} />
        </svg>
        <bdi>{track.label}</bdi>
      </span>
      {track.clips.map(({ id, label, start, end, preview, trim }) => (
        <Fragment key={id}>
          {end > offset && start < limit && (
            <span
              data-clip=""
              {...handlers(id)}
              style={{
                left: (100 * Math.max(0, start - offset)) / size + '%',
                width: (100 * (Math.min(end, limit) - Math.max(start, offset))) / size + '%',
              }}
            >
              <bdi>{label}</bdi>
              <span data-time>
                {formatTime(start)} – {formatTime(end)}
              </span>
              {preview && (
                <span data-preview="" aria-hidden="true" style={waveform(start, end)}>
                  {preview}
                </span>
              )}
            </span>
          )}
          {trim && (
            <ClipEdge
              trim={trim}
              length={end - start}
              time={formatTime(end - start)}
              end={end}
              view={view}
            />
          )}
        </Fragment>
      ))}
      {target && (
        <>
          <span data-cut="" style={{ left }} />
          <span data-destination="" style={{ left: `clamp(0%, ${left} - 4em, 100% - 8em)` }}>
            {formatTime(target.time)}
          </span>
        </>
      )}
    </div>
  );
}

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

type TimelineControlsProps = Pick<
  MultitrackTimelineProps,
  'duration' | 'position' | 'selection' | 'onPositionChange' | 'onSelectionChange'
> & {
  view: TimelineView;
  formatTime: (value: number) => string;
  names: typeof multitrackTimelineTexts;
};

function TimelineControls({
  duration,
  position,
  selection: { start, end },
  onPositionChange,
  onSelectionChange,
  formatTime,
  names,
  view: { offset, limit, size, reveal },
}: TimelineControlsProps) {
  const style: ControlProps<'div'>['style'] = {
    '--s2g-timeline-before': (100 * offset) / duration + '%',
    '--s2g-timeline-after': (100 * (duration - limit)) / duration + '%',
    left: (-100 * offset) / size + '%',
    width: (100 * duration) / size + '%',
  };
  return (
    <div
      data-window=""
      onFocus={(event) => {
        if (event.target.matches(':focus-visible') && event.target instanceof HTMLInputElement)
          reveal(event.target.valueAsNumber);
      }}
    >
      <div data-axis="" style={style}>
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
      </div>
      <div data-axis="" style={style}>
        <div data-range="">
          <input
            type="range"
            min={0}
            max={end - 1}
            value={start}
            data-outside={start < offset || start > limit ? '' : undefined}
            aria-label={names.start}
            aria-valuetext={formatTime(start)}
            onChange={(event) => {
              reveal(event.currentTarget.valueAsNumber);
              onSelectionChange({ start: event.currentTarget.valueAsNumber, end });
            }}
          />
          <input
            type="range"
            min={start + 1}
            max={duration}
            value={end}
            data-outside={end < offset || end > limit ? '' : undefined}
            aria-label={names.end}
            aria-valuetext={formatTime(end)}
            onChange={(event) => {
              reveal(event.currentTarget.valueAsNumber);
              onSelectionChange({ start, end: event.currentTarget.valueAsNumber });
            }}
          />
        </div>
      </div>
    </div>
  );
}

export const MultitrackTimeline = forwardRef<HTMLDivElement, MultitrackTimelineProps>(
  function MultitrackTimeline(
    {
      label,
      tracks,
      markers = [],
      zoomable = false,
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
    const view = useTimelineView(duration, position, zoomable);
    const { size, offset, limit } = view;
    const controls = { view, duration, position, selection, onPositionChange, onSelectionChange };
    const names = useTexts('MultitrackTimeline', multitrackTimelineTexts, labels);
    const tick = Math.max(1, Math.round(size / 32));
    const interval = tick * Math.ceil(size / (8 * tick));
    const times = { position, start, end, length: end - start };
    const scale: ControlProps<'div'>['style'] = {
      '--s2g-timeline-position': position / duration,
      '--s2g-timeline-in': start / duration,
      '--s2g-timeline-out': end / duration,
      '--s2g-timeline-step': 1 / duration,
      '--s2g-timeline-grid': (100 * interval) / size + '%',
      '--s2g-timeline-tick': (100 * tick) / size + '%',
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
        {(zoomable || tracks.some((track) => track.reorder)) && (
          <div data-tools="">
            {tracks.map((track) => track.reorder && <ClipMenus key={track.id} track={track} />)}
            {zoomable && (
              <ZoomControls view={view} duration={duration} names={names} formatTime={formatTime} />
            )}
          </div>
        )}
        <div data-scale="" dir="ltr" style={scale}>
          <div data-ruler="" aria-hidden="true">
            {Array.from({ length: Math.floor(size / interval) }, (_, i) => (
              <span key={i} style={{ left: (100 * i * interval) / size + '%' }}>
                {formatTime(offset + i * interval)}
              </span>
            ))}
            <span style={{ left: '100%' }}>{formatTime(limit)}</span>
          </div>
          {markers
            .filter(({ position }) => position >= offset && position <= limit)
            .map((marker) => (
              <span
                key={marker.id}
                data-marker=""
                aria-hidden="true"
                style={{ left: (100 * (marker.position - offset)) / size + '%' }}
              />
            ))}
          {tracks.map((track) => (
            <Track
              key={track.id}
              track={track}
              seek={onPositionChange}
              view={view}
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
                onClick={() => {
                  view.reveal(marker.position);
                  onPositionChange(marker.position);
                }}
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
