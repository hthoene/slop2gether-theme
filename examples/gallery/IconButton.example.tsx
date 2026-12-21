import { useState } from 'react';
import { IconButton } from '@slop2gether/react';
import type { Example } from './gallery';

const star = 'M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z';

function Arrow({ path }: { path: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
    >
      <path d={path} />
    </svg>
  );
}

function IconButtonDemo() {
  const [issue, setIssue] = useState(2);
  const [stars, setStars] = useState([false, false, false]);
  const starred = stars[issue - 1];

  return (
    <>
      <div className="row">
        <IconButton
          label="Previous issue"
          disabled={issue === 1}
          onClick={() => setIssue(issue - 1)}
        >
          <Arrow path="m15 5-7 7 7 7" />
        </IconButton>
        <IconButton
          label="Star issue"
          aria-pressed={starred}
          variant={starred ? 'primary' : 'secondary'}
          onClick={() => setStars(stars.map((value, i) => (i === issue - 1 ? !value : value)))}
        >
          <svg
            viewBox="0 0 24 24"
            fill={starred ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          >
            <path d={star} />
          </svg>
        </IconButton>
        <IconButton
          label="Next issue"
          disabled={issue === stars.length}
          onClick={() => setIssue(issue + 1)}
        >
          <Arrow path="m9 5 7 7-7 7" />
        </IconButton>
      </div>
      <p role="status">
        Issue {issue} of {stars.length}
        {starred && ' · Starred'}
      </p>
    </>
  );
}

export default { group: 'Actions', render: IconButtonDemo, icon: star } satisfies Example;
