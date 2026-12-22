'use client';

import { forwardRef, useState } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const avatarTexts = {
  available: 'available',
  away: 'away',
  busy: 'busy',
};

type Availability = 'available' | 'away' | 'busy';

export type AvatarProps = Omit<ControlProps<'span'>, 'children' | 'role'> & {
  name: string;
  src?: string;
  initials?: string;
  availability?: Availability;
  availabilityLabels?: Partial<Record<Availability, string>>;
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
  { name, src, initials, availability, availabilityLabels, className, ...props },
  ref,
) {
  const texts = useTexts('Avatar', avatarTexts, availabilityLabels);
  const status = availability && texts[availability];
  const fallback = initials?.trim() || initialsFor(name);
  return (
    <span
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      data-availability={availability}
      {...props}
      ref={ref}
      className={classes('s2g-avatar', className)}
    >
      {src?.trim() ? <AvatarImage key={src} src={src} fallback={fallback} /> : fallback}
    </span>
  );
});
