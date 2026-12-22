'use client';

import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { mediaClock } from '@slop2gether/theme/components/media-clock.mjs';
import {
  connectTranscript,
  transcriptTexts as defaultTexts,
} from '@slop2gether/theme/components/transcript.mjs';
import { parseWebVtt, type WebVttCue } from '@slop2gether/theme/components/web-vtt.mjs';
import { classes, type ControlProps } from './control.js';
import { textKey } from './text-key.js';
import { useTexts } from './language.js';

export { parseWebVtt };
export type { WebVttCue };

export const transcriptTexts = defaultTexts;

export type TranscriptProps = Omit<ControlProps<'section'>, 'children'> & {
  label: string;
  cues: readonly Pick<WebVttCue, 'start' | 'text' | 'speaker'>[];
  chapters?: readonly Pick<WebVttCue, 'start' | 'text'>[];
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  media?: RefObject<HTMLMediaElement | null>;
  textLang?: string;
  follow?: boolean;
  labels?: Partial<typeof transcriptTexts>;
};

type Group = { heading?: ReactNode; start: number; cues: TranscriptProps['cues'] };

function groupCues({ cues, chapters = [] }: Pick<TranscriptProps, 'cues' | 'chapters'>): Group[] {
  const starts = chapters[0]?.start ? [{ start: 0, text: undefined }, ...chapters] : chapters;
  if (!starts.length) return [{ start: 0, cues }];
  return starts
    .map(({ start, text }, index) => {
      const end = starts[index + 1]?.start ?? Infinity;
      return { heading: text, start, cues: cues.filter((c) => c.start >= start && c.start < end) };
    })
    .filter((group) => group.cues.length);
}

export const Transcript = forwardRef<HTMLElement, TranscriptProps>(function Transcript(
  {
    label,
    cues,
    chapters,
    headingAs: Heading = 'h3',
    media,
    textLang,
    follow,
    labels,
    className,
    ...props
  },
  ref,
) {
  const root = useRef<HTMLElement>(null);
  const connection = useRef<ReturnType<typeof connectTranscript>>(undefined);
  const texts = useTexts('Transcript', transcriptTexts, labels);
  const last = cues.at(-1)?.start ?? 0;
  useImperativeHandle(ref, () => root.current!, []);
  useEffect(() => {
    if (!media?.current) return;
    const options = { follow, labels: texts };
    connection.current = connectTranscript(root.current!, media.current, options);
    return () => connection.current?.disconnect();
  }, [media, follow, textKey(texts)]);
  useEffect(() => connection.current?.refresh(), [cues, chapters]);

  return (
    <section
      {...props}
      ref={root}
      aria-label={label}
      className={classes('s2g-transcript', className)}
    >
      <div data-cues="" tabIndex={0} role="group" aria-label={label} lang={textLang}>
        {groupCues({ cues, chapters }).map((group) => (
          <Fragment key={group.start}>
            {group.heading && <Heading>{group.heading}</Heading>}
            <ol>
              {group.cues.map(({ start, text, speaker }) => (
                <li key={start} data-start={start}>
                  <button type="button" disabled>
                    {mediaClock(start, last)}
                  </button>
                  <p>
                    {speaker && <b>{speaker}: </b>}
                    {text}
                  </p>
                </li>
              ))}
            </ol>
          </Fragment>
        ))}
      </div>
    </section>
  );
});
