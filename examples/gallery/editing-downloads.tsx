import { Button, type CaptionCue, formatTimecode, Stack, Typography } from '@slop2gether/react';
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

function download(cues: CaptionCue[], format: Format) {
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
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([data], { type }));
  link.download = vtt ? 'ink-on-water.vtt' : 'ink-on-water.srt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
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
            onClick={() => download(captions, format)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
            </svg>
            {format}
          </Button>
        ))}
      </Stack>
    </Stack>
  );
}
