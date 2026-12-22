import { useRef } from 'react';
import { parseWebVtt, Stack, Transcript } from '@slop2gether/react';
import type { Example } from './gallery';
import { english, englishChapters } from './twine-captions';
import { TwineFilm } from './twine-film';

const cues = parseWebVtt(english);
const chapters = parseWebVtt(englishChapters);

function TranscriptDemo() {
  const video = useRef<HTMLVideoElement>(null);

  return (
    <Stack>
      <TwineFilm ref={video} />
      <Transcript
        label="Transcript"
        cues={cues}
        chapters={chapters}
        headingAs="h4"
        media={video}
        style={{ '--s2g-transcript-height': '18rem' }}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: TranscriptDemo,
  icon: 'M3 5h3 M9 5h12 M3 10h3 M9 10h9 M3 15h3 M9 15h12 M3 20h3 M9 20h6',
} satisfies Example;
