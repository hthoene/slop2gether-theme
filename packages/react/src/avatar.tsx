import { forwardRef, useState } from 'react';
import { classes, type ControlProps } from './control.js';

export type AvatarProps = Omit<ControlProps<'span'>, 'children' | 'role'> & {
  name: string;
  src?: string;
  initials?: string;
};

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : undefined;

function initialsFor(name: string) {
  const words = name.trim().split(/\s+/);
  const parts = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return parts
    .map((word) => graphemes?.segment(word).containing(0)?.segment ?? Array.from(word)[0])
    .join('')
    .toUpperCase();
}

function AvatarImage({ src, fallback }: { src: string; fallback: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && fallback}
      <img
        src={src}
        alt=""
        hidden={!loaded}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(false)}
      />
    </>
  );
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, initials, className, ...props },
  ref,
) {
  const fallback = initials?.trim() || initialsFor(name);
  return (
    <span
      role="img"
      aria-label={name}
      {...props}
      ref={ref}
      className={classes('s2g-avatar', className)}
    >
      {src?.trim() ? <AvatarImage key={src} src={src} fallback={fallback} /> : fallback}
    </span>
  );
});
