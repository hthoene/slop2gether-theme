import { useState } from 'react';
import { Avatar, SettingRow, Skeleton, Stack, Switch, Typography } from '@slop2gether/react';
import type { Example } from './gallery';
import { portrait } from './portrait';

function LakeView() {
  return (
    <svg
      role="img"
      aria-label="Moon rising over a mountain lake"
      viewBox="0 0 320 180"
      style={{ width: '100%', borderRadius: 'var(--s2g-radius-md)' }}
    >
      <rect width="320" height="180" fill="var(--s2g-accent-soft)" />
      <circle cx="226" cy="58" r="28" fill="var(--s2g-text)" />
      <path d="M0 94 60 43 114 92 171 56 243 106 320 52V180H0Z" fill="var(--s2g-border-strong)" />
      <path d="M0 66 66 98 99 78 175 117 320 83V180H0Z" fill="var(--s2g-text-muted)" />
      <path d="M0 84 108 125H202L320 69V180H0Z" fill="var(--s2g-text)" />
      <path d="M0 125H320V180H0Z" fill="var(--s2g-accent-soft)" opacity=".8" />
      <path d="M209 136h34m-46 9h52m-35 10h26" stroke="var(--s2g-text)" strokeWidth="3" />
    </svg>
  );
}

function SkeletonDemo() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="field-demo">
      <div className="field-demo" aria-busy={!loaded}>
        <Stack direction="row" gap="small">
          {loaded ? (
            <Avatar name="Maya Chen" src={portrait} aria-hidden="true" />
          ) : (
            <Skeleton variant="avatar" />
          )}
          <div style={{ flex: 1 }}>
            <strong>Maya Chen</strong>
            <Typography variant="caption">Photographer</Typography>
          </div>
        </Stack>
        {loaded ? <LakeView /> : <Skeleton variant="image" />}
        <div>
          <Typography as="h3" variant="heading">
            {loaded ? 'Moonrise' : <Skeleton style={{ '--s2g-skeleton-width': '6em' }} />}
          </Typography>
          <div style={{ color: 'var(--s2g-text-secondary)' }}>
            {loaded ? 'Lake Como, Italy' : <Skeleton style={{ '--s2g-skeleton-width': '10em' }} />}
          </div>
        </div>
      </div>
      <SettingRow label="Show content">
        <Switch checked={loaded} onChange={(event) => setLoaded(event.target.checked)} />
      </SettingRow>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: SkeletonDemo,
  icon: 'M3 3h18v10H3z M3 17h18 M3 21h10',
} satisfies Example;
