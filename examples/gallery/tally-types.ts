import type { ReactElement, ReactNode } from 'react';
import type { Desk, Writer } from './tally-people';

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5';

/** The heading levels below the page around the website. */
export type Levels = { title: HeadingTag; section: 'h2' | 'h4'; group: 'h3' | 'h5' };

export type Correction = {
  kind?: 'correction' | 'clarification' | 'update';
  date: string;
  time: string;
  text: ReactNode;
  /** The part of the story that was changed. */
  part?: string;
};

export type Story = {
  id: string;
  desk: Desk;
  title: string;
  summary: string;
  writer: Writer;
  date: string;
  short?: boolean;
  picture?: () => ReactElement;
  corrections?: Correction[];
  related?: string[];
  Body: (levels: Levels) => ReactNode;
};
