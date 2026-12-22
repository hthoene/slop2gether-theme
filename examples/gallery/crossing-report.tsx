import {
  ArticleHeader,
  Button,
  Footnotes,
  Prose,
  SiteFooter,
  SiteHeader,
  TableOfContents,
  TextLink,
} from '@slop2gether/react';
import { download } from './crossing-data';
import { Findings, notes, sections } from './crossing-findings';
import { crossingStyles } from './crossing-styles';
import { PrintCopy, usePrinting } from './print-copy';

function Opening({ as }: { as: 'h1' | 'h3' }) {
  return (
    <ArticleHeader
      className="crossing-opening"
      headingAs={as}
      heading="Why the barriers on Sallow Lane stay down"
      intro={
        'For one week in October we timed every closure of the level crossing in Thornmere. ' +
        'Three in ten lasted four minutes or more, and they account for half of the time the road ' +
        'was shut. In most of them, a single train was standing at the platform with the barriers ' +
        'already down.'
      }
      byline="By Una Prowse and Idris Falk, Sallow Lane Crossing Watch"
      dateTime="2026-11-22"
      dateLabel="22 November 2026"
    />
  );
}

function Report({ as }: { as: 'h2' | 'h4' }) {
  return (
    <Footnotes notes={notes} heading="Notes and sources" headingAs={as}>
      <Prose as="div" className="crossing-text">
        <Findings as={as} />
      </Prose>
    </Footnotes>
  );
}

export function CrossingReport({ embedded = false }: { embedded?: boolean }) {
  const { printing, print } = usePrinting(!embedded);
  const Content = embedded ? 'div' : 'main';
  return (
    <div className="crossing-report" id="crossing-report">
      <style>{crossingStyles}</style>
      <SiteHeader
        brand={{ label: 'Sallow Lane Crossing Watch', href: '#crossing-report' }}
        navigationLabel="Report"
        links={[
          { href: '#crossing-requests', label: 'What we are asking for' },
          { href: '#crossing-method', label: 'How we counted' },
          { href: '#crossing-data', label: 'Tables and data' },
        ]}
      />
      <Content>
        <article>
          <Opening as={embedded ? 'h3' : 'h1'} />
          <div className="crossing-actions">
            <Button onClick={print}>Print or save as PDF</Button>
            <TextLink download={download.download} href={download.href}>
              Download the closure log ({download.size})
            </TextLink>
          </div>
          <TableOfContents
            label="In this report"
            items={sections.map(({ id, label }) => ({ href: `#${id}` as const, label }))}
          >
            <Report as={embedded ? 'h4' : 'h2'} />
          </TableOfContents>
        </article>
      </Content>
      <SiteFooter
        navigationLabel="Contact"
        headingAs={embedded ? 'h4' : 'h2'}
        groups={[
          {
            heading: 'Questions about the count',
            links: [
              { href: 'mailto:count@sallowlane.example', children: 'count@sallowlane.example' },
            ],
          },
        ]}
      >
        Thornmere, its crossing, the railway and all figures in this report are invented.
      </SiteFooter>
      {printing && (
        <PrintCopy>
          <div className="crossing-report crossing-print">
            <Opening as="h1" />
            <Report as="h2" />
            <p>Thornmere, its crossing, the railway and all figures in this report are invented.</p>
          </div>
        </PrintCopy>
      )}
    </div>
  );
}
