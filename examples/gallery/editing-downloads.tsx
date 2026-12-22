import { useState } from 'react';
import {
  Button,
  type CaptionCue,
  formatTimecode,
  Notice,
  Stack,
  Typography,
} from '@slop2gether/react';
import { frameRate } from './editing-clips';

type Format = 'WebVTT' | 'SRT';

function timestamp(frame: number, format: Format) {
  const clock = formatTimecode(frame, frameRate).slice(0, 8);
  const milliseconds = Math.round(((frame % frameRate) * 1000) / frameRate);
  return clock + (format === 'WebVTT' ? '.' : ',') + String(milliseconds).padStart(3, '0');
}

function captionText(text: string, format: Format) {
  // A genuinely empty line would end the cue in either format.
  const lines = text
    .trim()
    .split(/\r\n?|\n/)
    .map((line) => (line.trim() ? line : '\u200b'));
  if (format === 'SRT') return lines.join('\r\n');
  return lines.join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function downloadCaptions(cues: CaptionCue[], format: Format) {
  const vtt = format === 'WebVTT';
  const newline = vtt ? '\n' : '\r\n';
  const blocks = cues.map(({ start, end, text }, index) => {
    const number = vtt ? '' : index + 1 + newline;
    const time = timestamp(start, format) + ' --> ' + timestamp(end, format);
    return number + time + newline + captionText(text, format);
  });
  if (vtt) blocks.unshift('WEBVTT');
  const data = [...blocks, ''].join(newline + newline);
  const type = vtt ? 'text/vtt;charset=utf-8' : 'application/x-subrip;charset=utf-8';
  download(vtt ? 'ink-on-water.vtt' : 'ink-on-water.srt', new Blob([data], { type }));
}

function download(filename: string, file: Blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
    </svg>
  );
}

export function CaptionDownloads({ cues }: { cues: CaptionCue[] }) {
  const captions = cues.filter((cue) => cue.text.trim());
  const scope = captions.length === cues.length ? 'Full sequence' : 'Empty captions skipped';
  return (
    <Stack gap="small">
      <Typography variant="caption">
        {captions.length ? 'Download C1 · ' + scope : 'Add caption text to download C1'}
      </Typography>
      <Stack direction="row" gap="small">
        {(['WebVTT', 'SRT'] as const).map((format) => (
          <Button
            key={format}
            style={{ flex: 1 }}
            aria-label={'Download all captions as ' + format}
            disabled={!captions.length}
            onClick={() => downloadCaptions(captions, format)}
          >
            <DownloadIcon />
            {format}
          </Button>
        ))}
      </Stack>
    </Stack>
  );
}

type MixDownloadsProps = {
  duration: number;
  range: { start: number; end: number };
  render: (start: number, end: number) => Promise<Blob>;
};

export function MixDownloads({ duration, range, render }: MixDownloadsProps) {
  const [busy, setBusy] = useState<string>();
  const [failed, setFailed] = useState(false);

  async function save(name: string, start: number, end: number) {
    setFailed(false);
    setBusy(name);
    try {
      download('ink-on-water-' + name + '.wav', await render(start, end));
    } catch {
      setFailed(true);
    } finally {
      setBusy(undefined);
    }
  }

  function action(name: string, title: string, start: number, end: number) {
    const label = title + ' · ' + ((end - start) / frameRate).toFixed(2) + ' s';
    return (
      <Button
        aria-label={'Download WAV · ' + label}
        aria-disabled={!!busy}
        aria-busy={busy === name}
        onClick={() => save(name, start, end)}
      >
        <DownloadIcon />
        {label}
      </Button>
    );
  }

  return (
    <>
      <Stack className="cut-downloads" direction="row" justify="space-between" gap="small">
        <Typography variant="caption">Download WAV · 16-bit mono</Typography>
        <Stack direction="row" gap="small">
          {action('mix', 'Full mix', 0, duration)}
          {action('in-out', 'In–Out', range.start, range.end)}
        </Stack>
      </Stack>
      {failed && (
        <Notice role="alert" variant="error" label="WAV export failed">
          Try again or select a shorter In–Out range.
        </Notice>
      )}
    </>
  );
}
