'use client';

import { forwardRef, useState, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const editHistoryTexts = {
  undo: 'Undo',
  redo: 'Redo',
};

export type EditHistoryProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  'aria-label': string;
  steps: readonly { id: string; label: string }[];
  currentId: string;
  onChange: (id: string) => void;
  labels?: Partial<typeof editHistoryTexts>;
};

function HistoryArrow({ redo = false }: { redo?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        transform={redo ? 'translate(24 0) scale(-1 1)' : undefined}
        d="M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7v1"
      />
    </svg>
  );
}

function focusStep(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const item = event.currentTarget.parentElement!;
  const list = item.parentElement!;
  const targets = {
    ArrowUp: item.previousElementSibling,
    ArrowDown: item.nextElementSibling,
    Home: list.firstElementChild,
    End: list.lastElementChild,
  };
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  targets[event.key as keyof typeof targets]?.querySelector('button')?.focus();
}

function HistorySteps({
  steps,
  index,
  move,
}: {
  steps: EditHistoryProps['steps'];
  index: number;
  move: (target: number) => void;
}) {
  return (
    <ol role="list">
      {steps.map(({ id, label }, position) => (
        <li key={id}>
          <button
            type="button"
            aria-current={position === index ? 'step' : undefined}
            onClick={() => move(position)}
            onKeyDown={focusStep}
          >
            <span aria-hidden="true">{position + 1}</span>
            <span>{label}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export const EditHistory = forwardRef<HTMLDivElement, EditHistoryProps>(function EditHistory(
  { steps, currentId, onChange, labels: customLabels, className, onKeyDown, ...props },
  ref,
) {
  const labels = useTexts('EditHistory', editHistoryTexts, customLabels);
  const [restoredId, setRestoredId] = useState<string>();
  const index = steps.findIndex(({ id }) => id === currentId);
  const current = steps[index];
  if (!current) return null;

  function move(target: number) {
    const step = steps[target];
    if (!step || target === index) return;
    setRestoredId(step.id);
    onChange(step.id);
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || !(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && !(event.ctrlKey && !event.shiftKey && key === 'y')) return;
    event.preventDefault();
    move(index + (event.shiftKey || key === 'y' ? 1 : -1));
  }

  return (
    <div
      {...props}
      role="group"
      ref={ref}
      className={classes('s2g-edit-history', className)}
      onKeyDown={handleKey}
    >
      <div>
        <Button aria-disabled={index === 0} onClick={() => move(index - 1)}>
          <HistoryArrow />
          <span>{labels.undo}</span>
        </Button>
        <Button aria-disabled={index === steps.length - 1} onClick={() => move(index + 1)}>
          <HistoryArrow redo />
          <span>{labels.redo}</span>
        </Button>
      </div>
      <HistorySteps steps={steps} index={index} move={move} />
      {/* Controls announce their own new value, so only undo and redo speak here. */}
      <span role="status">{restoredId === currentId && `${index + 1}. ${current.label}`}</span>
    </div>
  );
});
