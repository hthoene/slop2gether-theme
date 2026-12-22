'use client';

import { forwardRef, useId } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Radio } from './radio.js';
import { useTexts } from './language.js';

export type VersionHistoryItem = {
  id: string;
  label: string;
  detail?: string;
};

export const versionHistoryTexts = {
  current: 'Current',
  empty: 'No earlier versions',
  restore: 'Restore as new version',
};

export type VersionHistoryProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  versions: readonly VersionHistoryItem[];
  selectedId: string | null;
  onSelectionChange: (id: string) => void;
  onRestore?: (id: string) => void;
  labels?: Partial<typeof versionHistoryTexts>;
};

export const VersionHistory = forwardRef<HTMLDivElement, VersionHistoryProps>(
  function VersionHistory(
    { label, versions, selectedId, onSelectionChange, onRestore, labels, className, ...props },
    ref,
  ) {
    const name = useId();
    const [current, ...earlier] = versions;
    const selected = earlier.find(({ id }) => id === selectedId);
    const copy = useTexts('VersionHistory', versionHistoryTexts, labels);
    return (
      <div {...props} className={classes('s2g-version-history', className)} ref={ref}>
        <strong id={name}>{label}</strong>
        <div role="status" aria-atomic="true">
          {current && (
            <>
              <bdi>{current.label}</bdi> · {copy.current}
              {current.detail && <small dir="auto">{current.detail}</small>}
            </>
          )}
        </div>
        {earlier.length ? (
          <div role="radiogroup" aria-labelledby={name} key={current.id}>
            {earlier.map(({ id, label, detail }) => (
              <label className="s2g-choice" key={id}>
                <Radio
                  name={name}
                  value={id}
                  checked={id === selectedId}
                  onChange={() => onSelectionChange(id)}
                />
                <span>
                  <bdi>{label}</bdi>
                  {detail && <small dir="auto">{detail}</small>}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <small>{copy.empty}</small>
        )}
        {onRestore && earlier.length > 0 && (
          <Button
            variant="primary"
            disabled={!selected}
            onClick={() => selected && onRestore(selected.id)}
          >
            {copy.restore}
          </Button>
        )}
      </div>
    );
  },
);
