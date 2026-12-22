import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import {
  Button,
  Footnotes,
  Prose,
  SiteFooter,
  SiteHeader,
  TableOfContents,
  TextLink,
} from '@slop2gether/react';
import { historyNotes, WeightTables, weightNotes, WindowHistory } from './sash-background';
import { chapterFor, chapters, type Chapter } from './sash-contents';
import { parts, WindowParts } from './sash-drawings';
import { BrokenCord, cordNotes, freeNotes, FreeSash } from './sash-repairs';
import { sashStyles } from './sash-styles';
import { HeadingOffset } from './sash-text';

const pages: Record<string, { Body: typeof FreeSash; notes: typeof freeNotes }> = {
  'sash-free': { Body: FreeSash, notes: freeNotes },
  'sash-cord': { Body: BrokenCord, notes: cordNotes },
  'sash-weights': { Body: WeightTables, notes: weightNotes },
  'sash-history': { Body: WindowHistory, notes: historyNotes },
};

const faults = [
  ['Neither sash will move', '#sash-free-paint', 'Cut the paint line'],
  ['It starts, then jams', '#sash-free-runs', 'Rub down the runs'],
  ['It rattles in the wind', '#sash-free-rattle', 'Reset the staff bead'],
  ['It drops when you let go', '#sash-cord', 'Replace the cord'],
  ['The top sinks or the bottom creeps up', '#sash-weights-balance', 'Correct the weights'],
  ['Thicker glass is going in', '#sash-weights-glass', 'Work out new weights'],
] as const;

function Start({ embedded }: { embedded: boolean }) {
  const Title = embedded ? 'h3' : 'h1';
  const Heading = embedded ? 'h4' : 'h2';
  return (
    <>
      <div className="sash-head">
        <div>
          <Title className="sash-title">What is the window doing?</Title>
          <p>
            The Pell Yard handbook for box sash windows, written at the bench. Start from the fault,
            or point at the part in your hand.
          </p>
        </div>
      </div>
      <div className="sash-start">
        <ul className="sash-faults">
          {faults.map(([fault, href, fix]) => (
            <li key={fault}>
              <span>{fault}</span>
              <TextLink href={href}>{fix}</TextLink>
            </li>
          ))}
        </ul>
        <div className="sash-window">
          <Heading>The left box, cut open</Heading>
          <WindowParts />
          <ol className="sash-parts">
            {parts.map(({ name, href }, index) => (
              <li key={name}>
                <span>{index + 1}</span>
                <TextLink href={href}>{name}</TextLink>
              </li>
            ))}
          </ol>
        </div>
        <nav className="sash-book" aria-label="All chapters">
          <Heading>All four chapters</Heading>
          <ol>
            {chapters.map(({ id, number, title, summary, sections }) => (
              <li key={id}>
                <strong>{number}</strong>
                <div>
                  <strong>
                    <TextLink href={`#${id}`}>{title}</TextLink>
                  </strong>
                  <p>{summary}</p>
                  <ol>
                    {sections.map((section) => (
                      <li key={section.id}>
                        <TextLink href={`#${section.id}`}>{section.title}</TextLink>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </>
  );
}

function ChapterText({ chapter, embedded }: { chapter: Chapter; embedded: boolean }) {
  const { Body, notes } = pages[chapter.id];
  return (
    <HeadingOffset.Provider value={embedded ? 2 : 0}>
      <Footnotes
        key={chapter.id}
        notes={notes}
        headingAs={embedded ? 'h4' : 'h2'}
        style={{ '--s2g-footnotes-max-width': '40rem' }}
      >
        <Prose as="div" className="sash-text">
          <Body />
        </Prose>
      </Footnotes>
    </HeadingOffset.Provider>
  );
}

function PrintedChapter({ chapter }: { chapter: Chapter }) {
  return createPortal(
    <div data-s2g-theme="daylight" data-s2g-print-root="">
      <div className="sash-handbook sash-print">
        <div className="sash-head">
          <div>
            <span>Cord &amp; Weight · Chapter {chapter.number}</span>
            <h1 className="sash-title">{chapter.title}</h1>
          </div>
        </div>
        <ChapterText chapter={chapter} embedded={false} />
      </div>
    </div>,
    document.body,
  );
}

function usePrinting(everyPrint: boolean) {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const start = () => flushSync(() => setPrinting(true));
    const stop = () => setPrinting(false);
    if (everyPrint) window.addEventListener('beforeprint', start);
    window.addEventListener('afterprint', stop);
    return () => {
      window.removeEventListener('beforeprint', start);
      window.removeEventListener('afterprint', stop);
    };
  }, [everyPrint]);
  function print() {
    flushSync(() => setPrinting(true));
    window.print();
  }
  return { printing, print };
}

function ChapterPage({ chapter, embedded }: { chapter: Chapter; embedded: boolean }) {
  const Title = embedded ? 'h3' : 'h1';
  const { printing, print } = usePrinting(!embedded);
  const index = chapters.indexOf(chapter);
  const previous = chapters[index - 1];
  const next = chapters[index + 1];

  return (
    <>
      <div className="sash-head">
        <div>
          <Title className="sash-title" id={chapter.id} tabIndex={-1}>
            {chapter.number}. {chapter.title}
          </Title>
          <p>{chapter.summary}</p>
        </div>
        <Button onClick={print}>Print this chapter</Button>
      </div>
      <TableOfContents
        label="In this chapter"
        items={chapter.sections.map(({ id, title, parts: nested }) => ({
          href: `#${id}`,
          label: title,
          items: nested?.map((part) => ({ href: `#${part.id}` as const, label: part.title })),
        }))}
      >
        <ChapterText chapter={chapter} embedded={embedded} />
      </TableOfContents>
      <nav className="sash-turn" aria-label="Previous and next chapter">
        <div>
          <span>{previous ? 'Previous chapter' : 'Start'}</span>
          <TextLink href={`#${previous?.id ?? 'sash-handbook'}`}>
            {previous?.title ?? 'What is the window doing?'}
          </TextLink>
        </div>
        {next && (
          <div>
            <span>Next chapter</span>
            <TextLink href={`#${next.id}`}>{next.title}</TextLink>
          </div>
        )}
      </nav>
      {printing && <PrintedChapter chapter={chapter} />}
    </>
  );
}

// Each chapter is a page. Replace the hash with your router and give every chapter its own URL.
function useChapter() {
  const [chapter, setChapter] = useState(() => chapterFor(location.hash));
  useLayoutEffect(() => {
    function follow() {
      const next = chapterFor(location.hash);
      if (!next && location.hash !== '#sash-handbook') return;
      if (next === chapter) return;
      flushSync(() => setChapter(next));
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView();
      target?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [chapter]);
  // The browser looks for the target before the first render.
  useEffect(() => {
    if (chapterFor(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }, []);
  return chapter;
}

export function SashHandbook({ embedded = false }: { embedded?: boolean }) {
  const chapter = useChapter();
  const Content = embedded ? 'div' : 'main';
  return (
    <div className="sash-handbook">
      <style>{sashStyles}</style>
      <SiteHeader
        id="sash-handbook"
        tabIndex={-1}
        brand={{ label: 'Cord & Weight', href: '#sash-handbook' }}
        navigationLabel="Chapters"
        menuLabel="Chapters"
        links={chapters.map(({ id, short }) => ({
          href: `#${id}`,
          label: short,
          'aria-current': id === chapter?.id ? 'page' : undefined,
        }))}
      />
      <Content>
        {chapter ? (
          <ChapterPage chapter={chapter} embedded={embedded} />
        ) : (
          <Start embedded={embedded} />
        )}
      </Content>
      <SiteFooter navigationLabel="Handbook" groups={[]}>
        Pell Yard is an invented workshop. Check the maker’s figures before you order cord or
        weights for a real window.
      </SiteFooter>
    </div>
  );
}
