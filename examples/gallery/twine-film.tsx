import { forwardRef } from 'react';
import { VideoPlayer, type VideoPlayerProps } from '@slop2gether/react';
import { english, englishChapters, german, trackUrl } from './twine-captions';

const tracks = {
  english: trackUrl(english),
  german: trackUrl(german),
  chapters: trackUrl(englishChapters),
};

export const TwineFilm = forwardRef<HTMLVideoElement, Partial<VideoPlayerProps>>(
  function TwineFilm(props, ref) {
    return (
      <VideoPlayer
        label="Film: twine from an old shirt"
        poster="twine/poster.webp"
        width={1280}
        height={720}
        {...props}
        ref={ref}
      >
        <source src="twine/twine.webm" type="video/webm" />
        <source src="twine/twine.mp4" type="video/mp4" />
        <track kind="captions" src={tracks.english} srcLang="en" label="English" default />
        <track kind="captions" src={tracks.german} srcLang="de" label="Deutsch" />
        <track kind="chapters" src={tracks.chapters} srcLang="en" />
      </VideoPlayer>
    );
  },
);
