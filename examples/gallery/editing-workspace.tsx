import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  Button,
  CaptionEditor,
  type CaptionCue,
  formatTimecode,
  FocalPointPicker,
  IconButton,
  KeyframeEditor,
  MediaBrowser,
  MultitrackTimeline,
  SegmentedControl,
  Stack,
  TimecodeField,
  Typography,
} from '@slop2gether/react';
import {
  ClipProperties,
  Monitor,
  sequence,
  frameRate,
  initialClips,
  insertClips,
  sources,
  splitClip,
  sliceScale,
  tracks,
  titleFrames,
  trimCaptions,
  type Clip,
} from './editing-clips';
import { CaptionDownloads, MixDownloads } from './editing-downloads';
import { usePlayback } from './editing-playback';
import { audioTracks } from './editing-soundtrack';
import { MarkerEditor } from './editing-markers';
import { moveClips, removeClips, useClipHistory } from './editing-history';

function timelineTime(frame: number) {
  const code = formatTimecode(frame, frameRate);
  if (frame >= 3600 * frameRate) return code;
  return frame % frameRate ? code.slice(3) : code.slice(3, 8);
}

function clipIndex(items: { end: number }[], position: number) {
  return items.findIndex((clip) => position < clip.end);
}

function removeShortcut(event: KeyboardEvent, remove: () => void) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'Delete' && event.key !== 'Backspace') return;
  event.preventDefault();
  if (!event.repeat) remove();
}

type TransportProps = {
  index: number;
  last: boolean;
  split: () => void;
  canSplit: boolean;
  remove: () => void;
  selectedCount: number;
  playing: boolean;
  navigate: (index: number) => void;
  toggle: () => void;
  playRange: () => void;
};

function Transport({
  index,
  last,
  playing,
  navigate,
  toggle,
  playRange,
  split,
  canSplit,
  remove,
  selectedCount,
}: TransportProps) {
  return (
    <Stack className="cut-transport" direction="row" justify="center" gap="small">
      <IconButton label="Previous clip" aria-disabled={!index} onClick={() => navigate(index - 1)}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 5h2v14H4zM20 5v14L8 12Z" />
        </svg>
      </IconButton>
      <IconButton variant="primary" label={playing ? 'Pause' : 'Play sequence'} onClick={toggle}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={playing ? 'M5 5h5v14H5zM14 5h5v14h-5z' : 'M6 4v16l13-8Z'} />
        </svg>
      </IconButton>
      <IconButton label="Next clip" aria-disabled={last} onClick={() => navigate(index + 1)}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M18 5h2v14h-2zM4 5v14l12-7Z" />
        </svg>
      </IconButton>
      <Button onClick={playRange}>
        <span>Play In–Out</span>
      </Button>
      <Stack direction="row" justify="center" gap="small">
        <Button aria-label="Split clip at playhead" aria-disabled={!canSplit} onClick={split}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="6" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <path d="M8 8l13 13M8 16 21 3" />
          </svg>
          <span>Split clip</span>
        </Button>
        <Button
          aria-disabled={!selectedCount}
          aria-keyshortcuts="Delete Backspace"
          onKeyDown={(event) => removeShortcut(event, remove)}
          onClick={remove}
        >
          <span>{selectedCount > 1 ? 'Remove ' + selectedCount + ' clips' : 'Remove clip'}</span>
        </Button>
      </Stack>
    </Stack>
  );
}

export function EditingWorkspace() {
  const markerName = useRef<HTMLInputElement>(null);
  const serial = useRef(initialClips.length);
  const nextId = () => 'clip-' + serial.current++;
  const [panel, setPanel] = useState('clip');
  const { recordings, playing, pause, play, render, controls: mixer } = usePlayback();
  const { present, setPresent, record, controls, focusUndo, events } = useClipHistory(pause);
  const { clips, position, selected, range, pending = [], insertIds } = present;
  const cut = useMemo(() => sequence(clips), [clips]);
  const audio = useMemo(() => audioTracks(cut, recordings), [cut, recordings]);
  const { items, duration, remaining } = cut;
  const index = clipIndex(items, position);
  const current = items[index];
  const available = sources.filter((source) => !items.some((clip) => clip.source === source));
  const selectedClips = selected.map((id) => items.find((item) => item.id === id)!);

  function seek(frame: number) {
    const time = Math.min(frame, duration - 1);
    pause();
    setPresent({
      ...present,
      pending: [],
      position: time,
      selected: [items[clipIndex(items, time)].id],
    });
  }

  function select(sourceIds: string[]) {
    pause();
    if (insertIds) {
      setPresent({ ...present, insertIds: sourceIds });
      return;
    }
    const selection = sourceIds.flatMap((id) => {
      const matches = selectedClips.filter((clip) => clip.source.id === id);
      if (matches.length) return matches;
      const match =
        current?.source.id === id ? current : items.find((clip) => clip.source.id === id);
      return match ? [match] : [];
    });
    const latest = selection.at(-1);
    setPresent({
      ...present,
      selected: selection.map((clip) => clip.id),
      pending: initialClips.filter(
        ({ source }) => sourceIds.includes(source.id) && available.includes(source),
      ),
      position: latest && latest.id !== current.id ? latest.start : position,
    });
  }

  const additions = insertIds
    ? initialClips.filter(({ source }) => insertIds.includes(source.id))
    : pending;
  const addedFrames = additions.reduce((total, clip) => total + clip.frames, 0);

  function add() {
    const copies = additions.map((clip) => ({ ...clip, id: nextId() }));
    const subject = copies.length === 1 ? copies[0].source.name : copies.length + ' clips';
    const at = insertIds ? position : duration;
    record((insertIds ? 'Insert · ' : 'Add · ') + subject, () => ({
      clips:
        insertIds && current
          ? insertClips(clips, index, at - current.start, copies, nextId)
          : [...clips, ...copies],
      selected: insertIds ? [copies[0].id] : copies.map((clip) => clip.id),
      position: insertIds ? at : at + addedFrames - copies.at(-1)!.frames,
      range: {
        start: at < range.start ? range.start + addedFrames : range.start,
        end: at < range.end || range.end === duration ? range.end + addedFrames : range.end,
      },
    }));
    focusUndo();
  }

  function remove() {
    if (!selected.length) return;
    const subject = selected.length === 1 ? current.source.name : selected.length + ' clips';
    record('Remove · ' + subject, removeClips);
    if (selected.length === clips.length) focusUndo();
  }

  function split() {
    const next = splitClip(clips, index, position - current.start, nextId());
    if (!next) return;
    record('Split · ' + current.source.name, () => ({
      ...present,
      pending: [],
      clips: next.clips,
      selected: [next.selected],
    }));
  }

  function edit(label: string, patch: Partial<Clip>) {
    const title = patch.title !== undefined;
    const subject = selected.length > 1 ? selected.length + ' clips' : current.source.name;
    record(
      label + ' · ' + subject,
      () => ({
        ...present,
        position:
          title && current.hold !== 0 && position >= current.start + titleFrames(current)
            ? current.start
            : position,
        clips: clips.map((clip) => (selected.includes(clip.id) ? { ...clip, ...patch } : clip)),
      }),
      title ? 'title' : undefined,
    );
  }

  function changeCaption(cue: CaptionCue, field: 'add' | 'remove' | 'start' | 'end' | 'text') {
    const target = items[clipIndex(items, cue.start)];
    const captions = target.captions.filter((item) => item.id !== cue.id);
    if (field !== 'remove') {
      captions.push({ ...cue, start: cue.start - target.start, end: cue.end - target.start });
      captions.sort((a, b) => a.start - b.start);
    }
    const actions = {
      add: 'Add caption',
      remove: 'Remove caption',
      start: 'Caption start',
      end: 'Caption end',
      text: 'Edit caption',
    };
    const time = field === 'end' ? cue.end - 1 : cue.start;
    record(
      actions[field] + ' · ' + target.source.name,
      () => ({
        ...present,
        position: field === 'text' || field === 'remove' ? position : time,
        selected: target.id === current.id ? selected : [target.id],
        clips: clips.map((clip) => (clip.id === target.id ? { ...clip, captions } : clip)),
      }),
      field === 'text' ? 'caption' : undefined,
    );
  }

  function changeMarker(label?: string) {
    const offset = position - current.start;
    const existing = current.markers.find((marker) => marker.position === offset);
    const markers = current.markers.filter((marker) => marker !== existing);
    if (label) {
      markers.push({ id: existing?.id ?? 'marker-' + serial.current++, position: offset, label });
      markers.sort((a, b) => a.position - b.position);
    }
    const action = !label ? 'Remove marker' : existing ? 'Rename marker' : 'Add marker';
    record(action + ' · ' + (label ?? existing!.label), () => ({
      ...present,
      clips: clips.map((clip) => (clip.id === current.id ? { ...clip, markers } : clip)),
    }));
  }

  function trim(id: string, frames: number) {
    const clip = items.find((item) => item.id === id)!;
    const total = duration + frames - clip.frames;
    record(
      'Duration · ' + clip.source.name,
      (base) => {
        const original = sequence(base.clips);
        const offset = base.position - clip.start;
        const length = original.items.find((item) => item.id === id)!.frames;
        return {
          selected: [id],
          position:
            clip.start + (offset >= 0 && offset < length ? Math.min(offset, frames - 1) : 0),
          clips: base.clips.map((item) =>
            item.id === id
              ? {
                  ...item,
                  frames,
                  scale: sliceScale(item.scale, 0, frames),
                  captions: trimCaptions(item, frames),
                  markers: item.markers.filter((marker) => marker.position < frames),
                }
              : item,
          ),
          range: {
            start: Math.min(base.range.start, total - 1),
            end: base.range.end === original.duration ? total : Math.min(base.range.end, total),
          },
        };
      },
      'trim',
    );
  }

  function selectClips(ids: string[]) {
    pause();
    const latest = items.find((clip) => clip.id === ids.at(-1));
    setPresent({
      ...present,
      selected: ids,
      position: latest && latest.id !== current.id ? latest.start : position,
    });
  }

  function move(order: string[]) {
    const subject = selected.length > 1 ? selected.length + ' clips' : current.source.name;
    record('Move · ' + subject, (base) => moveClips(base, order));
  }

  function step(direction: -1 | 1) {
    const moving = clips.filter(({ id }) => selected.includes(id));
    const rest = clips.filter(({ id }) => !selected.includes(id));
    if (!moving.length || !rest.length) return;
    const index =
      direction < 0
        ? clips.indexOf(moving[0]) - 1
        : clips.indexOf(moving.at(-1)!) - moving.length + 2;
    if (index < 0 || index > rest.length) return;
    return () => {
      const order = [...rest];
      order.splice(index, 0, ...moving);
      move(order.map(({ id }) => id));
    };
  }

  function preview(start: number, end: number) {
    seek(start);
    play(cut, start, end, (frame) => {
      const id = items[clipIndex(items, frame)].id;
      setPresent((state) => ({ ...state, pending: [], position: frame, selected: [id] }));
    });
  }

  function toggle() {
    if (playing) pause();
    else preview(position === duration - 1 ? 0 : position, duration);
  }

  return (
    <Stack className="cut-project" {...events}>
      <style>{styles}</style>
      <Stack direction="row" justify="space-between">
        <Typography as="h3" variant="heading">
          Ink on Water · Exhibition trailer
        </Typography>
        <Typography variant="caption">
          {items.length} {items.length === 1 ? 'clip' : 'clips'} ·{' '}
          {formatTimecode(duration, frameRate)} · {frameRate} fps ·{' '}
          {current ? '2 audio tracks' : 'No audio'}
        </Typography>
      </Stack>
      <div className="cut-layout" data-empty={!current}>
        <Stack className="cut-media">
          <SegmentedControl
            label="Artwork selection"
            items={[
              { value: 'edit', label: 'Edit clips' },
              { value: 'insert', label: 'Insert clips' },
            ]}
            value={insertIds ? 'insert' : 'edit'}
            onValueChange={(mode) => {
              pause();
              setPresent({ ...present, insertIds: mode === 'insert' ? [] : undefined });
            }}
          />
          <MediaBrowser
            items={sources.map((source) =>
              available.includes(source) ? { ...source, duration: 'Unused' } : source,
            )}
            selectedIds={insertIds ?? [...selectedClips, ...pending].map((clip) => clip.source.id)}
            onSelectionChange={select}
            labels={{ search: 'Search artwork' }}
          />
          {insertIds ? (
            <Button
              variant="primary"
              aria-disabled={!addedFrames || addedFrames > remaining}
              onClick={add}
            >
              Insert at {formatTimecode(position, frameRate)}
            </Button>
          ) : (
            pending.length > 0 && (
              <Button aria-disabled={addedFrames > remaining} onClick={add}>
                Add{' '}
                {pending.length === 1 ? pending[0].source.name : pending.length + ' unused files'}{' '}
                to sequence
              </Button>
            )
          )}
        </Stack>
        {controls}
        {current ? (
          <>
            <Stack className="cut-viewer">
              <Monitor clip={current} elapsed={position - current.start} />
              <FocalPointPicker
                label="Zoom target"
                value={current.focus}
                onFocus={pause}
                onPointerDownCapture={pause}
                onChange={(focus) =>
                  record(
                    'Zoom target · ' + current.source.name,
                    (base) => ({
                      ...base,
                      clips: base.clips.map((clip) =>
                        clip.id === current.id ? { ...clip, focus } : clip,
                      ),
                    }),
                    'focus',
                  )
                }
              >
                <div className="cut-art">{current.source.thumbnail}</div>
              </FocalPointPicker>
              <KeyframeEditor
                label={'Zoom · ' + current.source.name}
                min={100}
                max={150}
                frame={position - current.start}
                duration={current.frames}
                track={current.scale}
                formatValue={(value) => Number(value.toFixed(2)) + '%'}
                formatFrame={(frame) => formatTimecode(frame, frameRate)}
                onFocus={pause}
                onPointerDownCapture={pause}
                onSeek={(frame) => seek(current.start + frame)}
                onChange={(scale, action) => {
                  const label =
                    action === 'remove'
                      ? 'Remove keyframe'
                      : action === 'add'
                        ? 'Add keyframe'
                        : 'Adjust zoom';
                  record(
                    label + ' · ' + current.source.name,
                    (base) => ({
                      ...base,
                      clips: base.clips.map((clip) =>
                        clip.id === current.id ? { ...clip, scale } : clip,
                      ),
                    }),
                    action === 'adjust' ? 'zoom' : undefined,
                  );
                }}
              />
              <TimecodeField
                label="Playhead timecode"
                frame={position}
                frameRate={frameRate}
                maxFrame={duration - 1}
                onFocus={pause}
                onFrameChange={seek}
              />
              <Transport
                index={index}
                last={index === items.length - 1}
                split={split}
                remove={remove}
                selectedCount={selected.length}
                canSplit={position > current.start}
                playing={playing}
                navigate={(next) => seek(items[next].start)}
                toggle={toggle}
                playRange={() => preview(range.start, range.end)}
              />
            </Stack>
            <Stack className="cut-mix" gap="small">
              {mixer(duration, position)}
              <MixDownloads
                duration={duration}
                range={range}
                render={(start, end) => render(cut, start, end)}
              />
            </Stack>
            <Stack className="cut-properties" gap="small">
              <SegmentedControl
                label="Inspector"
                value={panel}
                items={[
                  { value: 'clip', label: 'Clip' },
                  { value: 'captions', label: 'Captions' },
                ]}
                onValueChange={(value) => {
                  pause();
                  setPanel(value);
                }}
              />
              {panel === 'captions' ? (
                <>
                  <CaptionDownloads cues={cut.captions} />
                  <CaptionEditor
                    cues={cut.captions}
                    position={position}
                    duration={duration}
                    frameRate={frameRate}
                    cuts={items.map((item) => item.start)}
                    onFocus={pause}
                    onSeek={seek}
                    onAdd={(start, end) =>
                      changeCaption(
                        {
                          id: 'cue-' + serial.current++,
                          text: '',
                          start,
                          end,
                        },
                        'add',
                      )
                    }
                    onChange={changeCaption}
                    onRemove={(id) =>
                      changeCaption(
                        cut.captions.find((cue) => cue.id === id)!,
                        'remove',
                      )
                    }
                  />
                </>
              ) : (
                <ClipProperties
                  index={index}
                  count={items.length}
                  current={current}
                  remaining={remaining}
                  trim={trim}
                  pause={pause}
                  earlier={step(-1)}
                  later={step(1)}
                  clips={selectedClips}
                  edit={edit}
                />
              )}
            </Stack>
            <Stack className="cut-timeline" gap="small">
              <MultitrackTimeline
                zoomable
                markers={cut.markers}
                label="Ink on Water sequence"
                tracks={[
                  ...tracks(cut, trim, {
                    selectedIds: selected,
                    onSelectionChange: selectClips,
                    onMove: move,
                  }),
                  ...audio,
                ]}
                formatTime={timelineTime}
                position={position}
                selection={range}
                duration={duration}
                onPointerDownCapture={pause}
                onPositionChange={seek}
                onSelectionChange={(value) => {
                  pause();
                  setPresent({ ...present, range: value });
                }}
                onKeyDown={(event) => {
                  const target = event.target as HTMLElement;
                  if (target.closest('[data-reorder]')) return;
                  if (
                    event.key.toLowerCase() === 'm' &&
                    !event.altKey &&
                    !event.ctrlKey &&
                    !event.metaKey
                  ) {
                    event.preventDefault();
                    markerName.current?.focus();
                    markerName.current?.select();
                  }
                  if (target.closest('button, [data-zoom]')) return;
                  if (target.matches('input')) removeShortcut(event, remove);
                  if (event.key === ' ') {
                    event.preventDefault();
                    if (!event.repeat) toggle();
                  }
                }}
              />
              <MarkerEditor
                input={markerName}
                marker={cut.markers.find((marker) => marker.position === position)}
                position={position}
                pause={pause}
                change={changeMarker}
              />
            </Stack>
          </>
        ) : (
          <Stack className="cut-viewer" gap="small" role="status">
            <Typography variant="heading">Empty sequence</Typography>
            <Typography>Undo the removal or select artwork to add to the trailer.</Typography>
          </Stack>
        )}
      </div>
    </Stack>
  );
}

const styles = `
  .cut-project {
    container: cut / inline-size;
    --s2g-inspector-padding: var(--s2g-space-3);
    --s2g-media-min: 7.5rem;
  }

  .cut-layout {
    display: grid;
    gap: var(--s2g-space-4);
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "viewer" "mix" "history" "timeline" "properties" "media";
    align-items: start;
  }

  .cut-layout > .s2g-edit-history { grid-area: history; }
  .cut-layout .s2g-edit-history ol {
    block-size: calc(2 * var(--s2g-control-height));
    overflow: auto;
  }
  .cut-media { grid-area: media; }
  .cut-properties { grid-area: properties; }
  .cut-properties .s2g-caption-editor {
    --s2g-caption-list-height: calc(3 * var(--s2g-control-height));
  }
  @container cut (width >= 40rem) {
    .cut-properties:has(.s2g-caption-editor) {
      min-block-size: calc(17rem + 8 * var(--s2g-control-height));
    }
  }
  .cut-mix { grid-area: mix; }
  .cut-downloads { font-variant-numeric: tabular-nums; }
  @container cut (width < 38rem) {
    .cut-downloads > .s2g-stack { flex-basis: 100%; }
    .cut-downloads .s2g-button { flex: 1 1 12rem; }
  }
  @container cut (width >= 72rem) {
    .cut-mix .s2g-audio-mixer {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--s2g-space-4);
    }
  }
  .cut-timeline { grid-area: timeline; }
  .cut-marker {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2);
  }
  .cut-marker label {
    display: flex;
    flex: 1 1 20rem;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2);
    font-variant-numeric: tabular-nums;
  }
  .cut-marker input { flex: 1 1 11rem; }
  .cut-marker .s2g-button { min-inline-size: 8rem; }
  @container cut (width < 38rem) {
    .cut-marker label { flex-basis: 100%; }
    .cut-marker .s2g-button { min-inline-size: 0; flex: 1; align-self: stretch; }
  }

  .cut-viewer { grid-area: viewer; }
  .cut-project .s2g-timecode-field { margin-inline: auto; }
  .cut-transport .s2g-button:not(.s2g-icon-button) > span {
    text-box: trim-both cap alphabetic;
    padding-block-end: 0.08em;
  }

  @container cut (width < 22rem) {
    .cut-viewer .cut-transport { column-gap: var(--s2g-space-1); }
    .cut-transport .s2g-button { padding-inline: var(--s2g-space-2); }
  }

  @container cut (width >= 40rem) {
    .cut-viewer { align-self: center; }
    .cut-layout {
      grid-template-columns: minmax(0, 1fr) 18rem;
      grid-template-areas: "viewer properties" "history properties" "mix mix" "timeline timeline" "media media";
    }
  }

  @container cut (width >= 62rem) {
    .cut-layout {
      grid-template-columns: 18.5rem minmax(0, 1fr) 17rem;
      grid-template-areas:
        "media viewer properties"
        "history viewer properties"
        "mix mix mix"
        "timeline timeline timeline";
      grid-template-rows: auto 1fr auto auto;
    }
    .cut-media:not(:has(> .s2g-button)) + .s2g-edit-history ol {
      block-size: calc(3 * var(--s2g-control-height) + var(--s2g-space-3));
    }
  }

  .cut-layout[data-empty=true] {
    grid-template-areas: "viewer" "history" "media";
    grid-template-rows: auto;
  }

  @container cut (width >= 40rem) {
    .cut-layout[data-empty=true] {
      grid-template-columns: 18.5rem minmax(0, 1fr);
      grid-template-areas: "media viewer" "media history";
      grid-template-rows: auto 1fr;
    }
  }

  .cut-monitor {
    position: relative;
    aspect-ratio: 3 / 2;
    display: grid;
    place-items: center;
    overflow: hidden;
    container-type: inline-size;
    background: var(--s2g-page);
  }

  .cut-art {
    position: relative;
    aspect-ratio: 3 / 2;
    width: 100%;
    overflow: hidden;
  }

  .cut-art svg {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: block;
    width: 100%;
  }

  .cut-monitor strong {
    position: absolute;
    inset: 6% auto auto 5%;
    max-width: 84%;
    padding: 1.2% 3%;
    background: #132e3c;
    color: #fff0cc;
    font-size: clamp(0.875rem, 5cqi, 2rem);
    line-height: var(--s2g-line-height-tight);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cut-monitor > span {
    position: absolute;
    inset-block-end: 6%;
    max-inline-size: 90%;
    max-block-size: 62%;
    overflow: auto;
    white-space: pre-line;
    overflow-wrap: anywhere;
    padding: 1% 2%;
    background: rgb(0 0 0 / 88%);
    color: white;
    font-size: clamp(0.875rem, 4cqi, 1.75rem);
    font-weight: var(--s2g-weight-medium);
    line-height: var(--s2g-line-height-tight);
    text-align: center;
  }

  .cut-thumbnail svg {
    display: block;
    height: 100%;
    margin-inline: var(--s2g-space-2);
  }
`;
