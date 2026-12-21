import { useState } from 'react';
import { Pagination, Switch } from '@slop2gether/react';

const issues = Array.from({ length: 72 }, (_, index) => {
  const date = new Date(2020, index, 1);
  return date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
});

const sizes = [3, 5, 10];

function initialSize() {
  const size = Number(new URLSearchParams(location.search).get('issueSize'));
  return sizes.includes(size) ? size : sizes[0];
}

function initialPage(pageCount: number) {
  const page = Number(new URLSearchParams(location.search).get('issuePage'));
  return Number.isInteger(page) && page >= 1 && page <= pageCount ? page : 6;
}

function pageHref(page: number, size: number) {
  const url = new URL(location.href);
  url.searchParams.set('issuePage', String(page));
  url.searchParams.set('issueSize', String(size));
  url.hash = 'example-pagination';
  return url.href;
}

export function PaginationDemo() {
  const [size, setSize] = useState(initialSize);
  const pageCount = Math.ceil(issues.length / size);
  const [page, setPage] = useState(() => initialPage(pageCount));
  const [numbered, setNumbered] = useState(true);
  const [locked, setLocked] = useState(false);
  const [links, setLinks] = useState(true);
  const start = (page - 1) * size;
  const items = issues.slice(start, start + size);

  function changeSize(next: number) {
    setSize(next);
    setPage(Math.floor(start / next) + 1);
  }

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
      <label className="row">
        Disable but keep focusable
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <Pagination
        aria-disabled={locked}
        aria-label="Issue archive"
        showPageNumbers={numbered}
        page={page}
        pageCount={pageCount}
        labels={{ pageSize: 'Issues per page' }}
        pageSize={{ value: size, options: sizes, onChange: changeSize }}
        pageHref={links ? (number) => pageHref(number, size) : undefined}
        onPageChange={setPage}
      />
      <p role="status">
        Page {page} · Issues {start + 1}–{start + items.length} of {issues.length}
      </p>
      <ol className="issues" aria-label="Monthly issues" start={start + 1}>
        {items.map((month) => (
          <li key={month}>{month}</li>
        ))}
      </ol>
      {locked && <p>Tab through the controls. The page and page size stay locked.</p>}
      {!locked && links && (
        <p>Right-click a page or arrow to copy its link or open it in a new tab.</p>
      )}
      {!locked && !numbered && <p>Type a page and press Enter. Try 0 to see the valid range.</p>}
    </div>
  );
}
