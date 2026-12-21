import { useState } from 'react';
import { Badge, Checkbox, LoadMore, type LoadMoreProps } from '@slop2gether/react';
import type { Example } from './gallery';

const workshops = [
  ['Sketching outdoors', '45 min'],
  ['Mixing watercolors', '60 min'],
  ['Linocut printing', '90 min'],
  ['Drawing portraits', '60 min'],
  ['Bookbinding', '90 min'],
  ['Paper marbling', '45 min'],
].map(([title, duration]) => ({
  id: title,
  content: (
    <div className="row">
      {title}
      <Badge>{duration}</Badge>
    </div>
  ),
}));

const batch = 2;

function LoadMoreDemo() {
  const [count, setCount] = useState(batch);
  const [fail, setFail] = useState(false);
  const [state, setState] = useState<LoadMoreProps['state']>('ready');
  const added = count > batch ? `${batch} added · ` : '';
  const messages = {
    ready: `${added}Showing ${count} of ${workshops.length} workshops`,
    loading: 'Loading workshops…',
    error: `Still showing ${count} workshops. Check your connection and try again.`,
    complete: `${added}All ${count} workshops shown`,
  };

  function loadMore() {
    setState('loading');
    setFail(false);
    window.setTimeout(() => {
      if (fail) return setState('error');
      const next = count + batch;
      setCount(next);
      setState(next === workshops.length ? 'complete' : 'ready');
    }, 900);
  }

  return (
    <div className="field-demo">
      <label className="s2g-choice">
        <Checkbox
          checked={fail}
          disabled={state === 'loading' || state === 'complete'}
          onChange={(event) => setFail(event.currentTarget.checked)}
        />
        Fail the next request
      </label>
      <LoadMore
        aria-label="Workshops"
        items={workshops.slice(0, count)}
        state={state}
        message={messages[state]}
        onLoadMore={loadMore}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: LoadMoreDemo,
  icon: 'M4 5h16M4 10h16M12 14v7M8 17l4 4 4-4',
} satisfies Example;
