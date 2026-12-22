export type VideoPlayerTexts = Record<
  | 'play'
  | 'pause'
  | 'replay'
  | 'position'
  | 'chapters'
  | 'mute'
  | 'unmute'
  | 'volume'
  | 'silent'
  | 'captions'
  | 'captionsOff'
  | 'speed'
  | 'pictureInPicture'
  | 'enterFullscreen'
  | 'exitFullscreen'
  | 'loading'
  | 'error'
  | 'retry',
  string
> & {
  progress: (time: string, duration: string) => string;
  currentChapter: (chapter: string) => string;
  currentCaptions: (track: string) => string;
  currentSpeed: (speed: string) => string;
};

export const videoPlayerTexts: VideoPlayerTexts;

/** Replaces the browser's controls on the video inside `root`. Call the result to restore them. */
export function connectVideoPlayer(
  root: HTMLElement,
  options?: { labels?: Partial<VideoPlayerTexts>; silent?: boolean },
): () => void;
