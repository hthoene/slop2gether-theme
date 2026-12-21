import { useState } from 'react';
import { Pagination, Switch } from '@slop2gether/react';

const issues = Array.from({ length: 72 }, (_, index) => {
  const date = new Date(2020, index, 1);
  return date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
});

const pageCount = issues.length / 3;

function initialPage() {
  const page = Number(new URLSearchParams(location.search).get('issuePage'));
  return Number.isInteger(page) && page >= 1 && page <= pageCount ? page : 6;
}

function pageHref(page: number) {
  const url = new URL(location.href);
  url.searchParams.set('issuePage', String(page));
  url.hash = 'example-pagination';
  return url.href;
}

export function PaginationDemo() {
  const [page, setPage] = useState(initialPage);
  const [numbered, setNumbered] = useState(true);
  const [links, setLinks] = useState(true);
  const start = (page - 1) * 3;

  return (
    <div className="field-demo">
      <label className="row">
        Numbers if space allows
        <Switch checked={numbered} onChange={(event) => setNumbered(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Use page links
        <Switch checked={links} onChange={(event) => setLinks(event.currentTarget.checked)} />
      </label>
      <ol className="issues" aria-label="Monthly issues" start={start + 1}>
        {issues.slice(start, start + 3).map((month) => (
          <li key={month}>{month}</li>
        ))}
      </ol>
      <Pagination
        aria-label="Issue archive"
        showPageNumbers={numbered}
        page={page}
        pageCount={pageCount}
        pageHref={links ? pageHref : undefined}
        onPageChange={setPage}
      />
      <p role="status">
        Page {page} · Issues {start + 1}–{start + 3} of {issues.length}
      </p>
      {links && <p>Right-click a page or arrow to copy its link or open it in a new tab.</p>}
      {!numbered && <p>Type a page and press Enter. Try 0 to see the valid range.</p>}
    </div>
  );
}
