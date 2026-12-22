import { useRef, useState } from 'react';
import {
  Button,
  Dialog,
  Notice,
  PlaybackQueue,
  type PlaybackQueueItem,
  Slider,
  Stack,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';
import { Cover, scenes, sceneLength, time, useScore } from './night-tram';

const score: PlaybackQueueItem[] = scenes.map((label, index) => ({
  id: label,
  label,
  subtitle: `Cue ${index + 1} · ${time(sceneLength)}`,
}));

function PlaybackQueueDemo() {
  const [current, setCurrent] = useState(score[0]);
  const [upcoming, setUpcoming] = useState(score.slice(1));
  const [removed, setRemoved] = useState<{ track: typeof current; index: number }>();
  const dialog = useRef<HTMLDialogElement>(null);
  const start = score.indexOf(current) * sceneLength;
  const { media, playing, position, failed, seek, play, pause } = useScore({
    end: start + sceneLength,
    onEnd() {
      if (upcoming.length) playTrack(upcoming[0].id);
      else {
        pause();
        seek(start);
      }
    },
  });
  const elapsed = Math.max(0, Math.min(sceneLength, position - start));

  function playTrack(id: string) {
    const track = score.find((entry) => entry.id === id)!;
    setCurrent(track);
    setUpcoming(upcoming.filter((entry) => entry !== track));
    play(score.indexOf(track) * sceneLength);
  }

  function resume() {
    play(failed || elapsed === sceneLength ? start : undefined);
  }

  function remove(id: string) {
    const index = upcoming.findIndex((entry) => entry.id === id);
    setRemoved({ track: upcoming[index], index });
    setUpcoming(upcoming.filter((entry) => entry.id !== id));
  }

  function undo() {
    if (!removed) return;
    const restored = upcoming.slice();
    restored.splice(removed.index, 0, removed.track);
    setUpcoming(restored);
    setRemoved(undefined);
  }

  const error = failed && (
    <Notice variant="error" role="alert" label="Audio unavailable">
      Check your connection and press Play to retry.
    </Notice>
  );
  return (
    <div style={{ maxInlineSize: '25rem', marginInline: 'auto' }}>
      {media}
      <Stack>
        <PlaybackQueue
          aria-label="Night Tram score"
          current={{
            track: current.label,
            subtitle: 'Ida Bell · Night Tram',
            artwork: <Cover />,
            playing,
            progress: elapsed / sceneLength,
            onOpen: () => dialog.current?.showModal(),
            onPause: pause,
            onPlay: resume,
          }}
          upcoming={upcoming}
          onPlayTrack={playTrack}
          onRemove={remove}
          onReorder={setUpcoming}
        />
        {error}
        {removed && (
          <Stack direction="row" justify="space-between" align="center">
            <Typography variant="caption" role="status">
              {removed.track.label} removed
            </Typography>
            <Button onClick={undo}>Undo</Button>
          </Stack>
        )}
        {!upcoming.length && (
          <Button
            onClick={() => {
              setUpcoming(score.filter((track) => track !== current));
              setRemoved(undefined);
            }}
          >
            Queue the other cues
          </Button>
        )}
      </Stack>
      <Dialog ref={dialog} aria-label="Night Tram" style={{ '--s2g-dialog-width': '22rem' }}>
        <Stack>
          <div style={{ width: 'min(100%, 30dvh)', marginInline: 'auto' }}>
            <Cover />
          </div>
          <Typography as="h3" variant="title">
            {current.label}
          </Typography>
          <Typography>Ida Bell · Night Tram</Typography>
          <Slider
            label="Position"
            max={sceneLength}
            value={Math.floor(elapsed)}
            formatValue={(value) => time(value) + ' / ' + time(sceneLength)}
            onChange={(event) => seek(start + event.currentTarget.valueAsNumber)}
          />
          {error}
          <Button variant="primary" onClick={playing ? pause : resume}>
            {playing ? 'Pause' : 'Play'}
          </Button>
          <Button onClick={() => dialog.current?.close()}>Back to queue</Button>
        </Stack>
      </Dialog>
    </div>
  );
}

export default {
  group: 'Actions',
  render: PlaybackQueueDemo,
  icon: 'M3 5h18M3 12h9M3 19h9M16 10v10l6-5z',
} satisfies Example;
