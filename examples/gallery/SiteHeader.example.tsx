import { useState } from 'react';
import { SiteHeader, Typography, type SiteHeaderLink } from '@slop2gether/react';
import type { Example } from './gallery';

const home = {
  label: 'Folio Bindery',
  href: '#bindery',
  title: 'Inside the bindery',
  details: 'We repair old books, bind albums to order and teach small groups at the sewing frame.',
};

const pages = [
  {
    label: 'Book repairs',
    href: '#bindery-repairs',
    title: 'Bring in a worn binding',
    details:
      'Drop by on Friday with your book. We’ll check the sewing and give you a repair estimate.',
  },
  {
    label: 'Workshops',
    href: '#bindery-workshops',
    title: 'Sew a clothbound journal',
    details: 'Fold the paper, stitch the sections by hand and cover the boards in linen.',
  },
  {
    label: 'Custom albums',
    href: '#bindery-albums',
    title: 'Plan a wedding album',
    details: 'Bring a print from your photographer to size the pages and choose a cover cloth.',
  },
  {
    label: 'Visit',
    href: '#bindery-visit',
    title: 'Find the bindery',
    details:
      'Take the courtyard stairs above the print shop. Open Tuesday to Saturday, 10 am to 5 pm.',
  },
];

function SiteHeaderDemo() {
  const [page, setPage] = useState(pages[1]);

  function link(destination: typeof page): SiteHeaderLink {
    return {
      href: destination.href,
      label: destination.label,
      'aria-current': page === destination ? 'page' : undefined,
      onClick(event) {
        event.preventDefault();
        setPage(destination);
      },
    };
  }

  return (
    <div className="field-demo">
      <SiteHeader brand={link(home)} navigationLabel="Bindery" links={pages.map(link)} />
      <div className="field-demo" aria-live="polite">
        <Typography as="h3" variant="title">
          {page.title}
        </Typography>
        <Typography>{page.details}</Typography>
      </div>
    </div>
  );
}

export default {
  fullWidth: true,
  group: 'Navigation',
  render: SiteHeaderDemo,
  icon: 'M3 5h18v14H3z M3 11h18 M6 8h3 M14 8h1 M17 8h1',
} satisfies Example;
