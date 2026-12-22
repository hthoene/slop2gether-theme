import { createContext, useContext, type ReactNode } from 'react';
import { Figure } from '@slop2gether/react';
import { titles } from './sash-contents';

// The gallery nests the page below its own headings.
export const HeadingOffset = createContext(0);

export function Heading({ id, part = false }: { id: string; part?: boolean }) {
  const level = (part ? 3 : 2) + useContext(HeadingOffset);
  const Tag = `h${level}` as 'h2' | 'h3' | 'h4' | 'h5';
  return (
    <Tag id={id} tabIndex={-1} className={part ? undefined : 'sash-section'}>
      {titles.get(id)}
    </Tag>
  );
}

export function Drawing({ children, caption }: { children: ReactNode; caption: ReactNode }) {
  return (
    <Figure className="sash-figure" caption={caption}>
      <div>{children}</div>
    </Figure>
  );
}
