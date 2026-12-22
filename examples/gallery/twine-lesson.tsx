import { useRef, useState } from 'react';
import {
  ArticleHeader,
  DataTable,
  parseWebVtt,
  SegmentedControl,
  SiteFooter,
  SiteHeader,
  TableColumnHeader,
  Transcript,
} from '@slop2gether/react';
import { english, englishChapters, german, germanChapters } from './twine-captions';
import { TwineFilm } from './twine-film';
import { Steps, Troubles } from './twine-steps';
import { twineStyles } from './twine-styles';

const languages = {
  en: { cues: parseWebVtt(english), chapters: parseWebVtt(englishChapters) },
  de: { cues: parseWebVtt(german), chapters: parseWebVtt(germanChapters) },
};

const amounts = [
  ['Tie in one tomato plant', '40 cm', '1.1 m', 'One strip, folded in half'],
  ['Bundle a dozen canes', '1 m', '3 m', 'Three strips'],
  ['String a bean row, 3 m long', '7 m', '20 m', 'One and a half shirts'],
];

function useFilm() {
  const video = useRef<HTMLVideoElement>(null);
  function watch(start: number) {
    const film = video.current;
    if (!film) return;
    film.currentTime = start;
    film.play().catch(() => undefined);
    const player = film.parentElement!;
    const { top, bottom } = player.getBoundingClientRect();
    if (top >= 0 && bottom <= window.innerHeight) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' });
  }
  return { video, watch };
}

function Film({ video, as }: { video: ReturnType<typeof useFilm>['video']; as: 'h2' | 'h4' }) {
  const [language, setLanguage] = useState<keyof typeof languages>('en');
  return (
    <div className="twine-film" id="twine-film">
      <TwineFilm ref={video} />
      <div className="twine-reading">
        <SegmentedControl
          label="Transcript language"
          items={[
            { value: 'en', label: 'English' },
            { value: 'de', label: 'Deutsch' },
          ]}
          value={language}
          onValueChange={(value) => setLanguage(value as keyof typeof languages)}
        />
        <Transcript
          label="Transcript of the film"
          media={video}
          headingAs={as}
          textLang={language}
          {...languages[language]}
        />
      </div>
      <p>
        The film is drawn and nobody speaks in it. The captions tell you what to do. The sounds of
        cloth are made on a computer.
      </p>
    </div>
  );
}

function Amounts() {
  return (
    <DataTable
      className="twine-amounts"
      caption="Strips are 3 cm wide and as long as the shirt is around, about 1.1 m."
      compact
    >
      <thead>
        <tr>
          <TableColumnHeader>To</TableColumnHeader>
          <TableColumnHeader>Cord</TableColumnHeader>
          <TableColumnHeader>Strip in all</TableColumnHeader>
          <TableColumnHeader>Tear</TableColumnHeader>
        </tr>
      </thead>
      <tbody>
        {amounts.map(([use, cord, strip, tear]) => (
          <tr key={use}>
            <th scope="row">{use}</th>
            <td>{cord}</td>
            <td>{strip}</td>
            <td>{tear}</td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

export function TwineLesson({ embedded = false }: { embedded?: boolean }) {
  const { video, watch } = useFilm();
  const Content = embedded ? 'div' : 'main';
  const Heading = embedded ? 'h4' : 'h2';
  const sub = embedded ? 'h5' : 'h3';
  return (
    <div className="twine-lesson" id="twine-lesson">
      <style>{twineStyles}</style>
      <SiteHeader
        brand={{ label: 'Cobb Hill Allotments', href: '#twine-lesson' }}
        navigationLabel="On this page"
        links={[
          { href: '#twine-steps', label: 'Step by step' },
          { href: '#twine-amounts', label: 'How much to tear' },
          { href: '#twine-troubles', label: 'When it goes wrong' },
        ]}
      />
      <Content>
        <ArticleHeader
          className="twine-opening"
          headingAs={embedded ? 'h3' : 'h1'}
          heading="Twine from an old shirt"
          intro={
            'Our bean rows use up sixty metres of twine every spring. We twist it from shirts that ' +
            'nobody can mend any more. One shirt gives about five metres, and the first metre ' +
            'takes a quarter of an hour.'
          }
          byline="By Maud Ferrier, who looks after the tool shed"
          dateTime="2026-11-15"
          dateLabel="15 November 2026"
        />
        <div className="twine-columns">
          <Film video={video} as={Heading} />
          <div className="twine-text">
            <section aria-labelledby="twine-steps">
              <Heading id="twine-steps">Step by step</Heading>
              <p>
                You need a cotton shirt and scissors. Linen and bed sheets work as well. Stretchy
                cloth does not, because the twist slips out of it.
              </p>
              <Steps as={sub} watch={watch} />
            </section>
            <section aria-labelledby="twine-amounts">
              <Heading id="twine-amounts">How much to tear</Heading>
              <p>
                Twisting shortens the cloth by almost a third, and every cord needs two strips. So
                tear nearly three times the length you want.
              </p>
              <Amounts />
            </section>
            <section aria-labelledby="twine-troubles">
              <Heading id="twine-troubles">When it goes wrong</Heading>
              <Troubles as={sub} watch={watch} />
            </section>
          </div>
        </div>
      </Content>
      <SiteFooter
        navigationLabel="Contact"
        headingAs={Heading}
        groups={[
          {
            heading: 'Bring a shirt',
            links: [{ href: 'mailto:shed@cobbhill.example', children: 'shed@cobbhill.example' }],
          },
        ]}
      >
        We twist together on the first Saturday in March, from ten o’clock in the tool shed. The
        Cobb Hill Allotments are invented.
      </SiteFooter>
    </div>
  );
}
