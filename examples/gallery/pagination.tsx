import { useState } from 'react';
import { Pagination, Switch } from '@slop2gether/react';

const issues = Array.from({ length: 72 }, (_, index) => {
  const date = new Date(2020, index, 1);
  return date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
});

export function PaginationDemo() {
  const [page, setPage] = useState(6);
  const [numbered, setNumbered] = useState(false);
  const start = (page - 1) * 3;

  return (
    <div className="field-demo">
      <label className="row">
        Numbers if space allows
        <Switch checked={numbered} onChange={(event) => setNumbered(event.currentTarget.checked)} />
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
        pageCount={issues.length / 3}
        onPageChange={setPage}
      />
      <p role="status">
        Page {page} · Issues {start + 1}–{start + 3} of {issues.length}
      </p>
      {!numbered && <p>Type a page and press Enter. Try 0 to see the valid range.</p>}
    </div>
  );
}
