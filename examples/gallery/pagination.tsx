import { useState } from 'react';
import { Pagination } from '@slop2gether/react';

const issues = Array.from({ length: 72 }, (_, index) => {
  const date = new Date(2020, index, 1);
  return date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
});

export function PaginationDemo() {
  const [page, setPage] = useState(6);
  const start = (page - 1) * 3;

  return (
    <>
      <ol className="issues" aria-label="Monthly issues" start={start + 1}>
        {issues.slice(start, start + 3).map((month) => (
          <li key={month}>{month}</li>
        ))}
      </ol>
      <Pagination
        aria-label="Issue archive"
        page={page}
        pageCount={issues.length / 3}
        onPageChange={setPage}
      />
      <p role="status">
        Issues {start + 1}–{start + 3} of {issues.length}
      </p>
    </>
  );
}
