import { useId, useRef, useState } from 'react';
import { Button, Dialog, IconButton, ReadingSettings, readingTextStyle } from '@slop2gether/react';
import { useReadingPosition } from './reading-position';
import { chapters } from './the-bell-below';

const styles = `
  .wick {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    block-size: clamp(24rem, 92svh, 48rem);
    max-inline-size: 28rem;
    margin-inline: auto;
    background: var(--s2g-page);
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-lg);
    overflow: hidden;
    overflow-wrap: anywhere;
    --s2g-control-height: 2.75rem;
  }
  .wick-bar {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--s2g-space-2);
    text-align: center;
    padding: var(--s2g-space-1) var(--s2g-space-2);
  }
  .wick > .wick-bar:first-of-type {
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  .wick .s2g-icon-button, .wick-contents .s2g-button {
    background: transparent;
    border-color: transparent;
  }
  .wick .s2g-icon-button[aria-expanded=true], .wick-contents [aria-current=true] {
    background: var(--s2g-accent-soft);
    color: var(--s2g-accent-text);
  }
  .wick-page {
    overflow: auto;
    overflow-anchor: none;
    scrollbar-width: thin;
    padding: 0 5%;
  }
  .wick-page:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }
  .wick-page article {
    padding-block: var(--s2g-space-8);
  }
  .wick-page h3 {
    margin: var(--s2g-space-3) 0 var(--s2g-space-6);
    font: normal 2rem/1.15 Georgia, serif;
    text-align: center;
    text-wrap: balance;
  }
  .wick-page p {
    margin: 0;
    font-family: Georgia, serif;
    hyphens: auto;
  }
  .wick-page p + p { text-indent: 1.25em; }
  .wick-panel {
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
    padding-block-end: env(safe-area-inset-bottom);
  }
  .wick-panel > section {
    color: var(--s2g-text);
    max-block-size: min(42svh, 19rem);
    overflow: auto;
    padding: var(--s2g-space-2) var(--s2g-space-3);
  }
  .wick-panel section .wick-bar { padding-inline: 0; }
  .wick-contents .s2g-button {
    justify-content: start;
    text-align: start;
    min-block-size: 2.75rem;
    gap: var(--s2g-space-4);
  }
  .wick-contents .s2g-dialog-body {
    display: grid;
    gap: var(--s2g-space-1);
  }
`;

function Lake() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 144 54"
      width="144"
      fill="none"
      stroke="currentColor"
      style={{ display: 'block', marginInline: 'auto', maxWidth: '100%' }}
    >
      <circle cx="92" cy="18" r="11" />
      <path d="M5 33L29 21l8 3 12-6 28 15M64 33l26-8 9 2 14-7 26 13" fill="var(--s2g-page)" />
      <path d="M19 33l24-7 21 7m17 0 20-4 14-4 15 8M60 33V21l5-12 5 12v12" fill="currentColor" />
      <path d="M65 11V3m-3 3h6M3 33h138M24 37h49m10 0h41M40 41h24m4 0h30m-45 5h20m10 0h8M63 51h9" />
      <path d="M65 28v-5" stroke="var(--s2g-page)" strokeWidth="2" />
    </svg>
  );
}

function Mark({ path }: { path: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

const defaults = { fontSize: 120, lineHeight: 1.6, textWidth: 95 };

export function MobileReader({ settingsOpen = false } = {}) {
  const [chapter, setChapter] = useState(0);
  const [value, setValue] = useState(defaults);
  const [editing, setEditing] = useState(settingsOpen);
  const view = useReadingPosition(chapter);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useId();
  const current = chapters[chapter];

  function read(index: number) {
    dialog.current?.close();
    setChapter(index);
    view.current?.focus({ preventScroll: true });
  }

  function done() {
    setEditing(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="wick"
      onKeyDown={(event) => {
        if (editing && event.key === 'Escape' && !dialog.current?.open) done();
      }}
    >
      <style>{styles}</style>
      <div className="wick-bar">
        <IconButton
          label="Table of contents"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <Mark path="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11" />
        </IconButton>
        <strong>The Bell Below</strong>
        <IconButton
          label="Reading settings"
          ref={trigger}
          aria-expanded={editing}
          onClick={() => setEditing(!editing)}
        >
          <span style={{ font: 'normal 1.375rem Georgia, serif' }}>Aa</span>
        </IconButton>
      </div>
      <div className="wick-page" role="region" tabIndex={0} aria-labelledby={heading} ref={view}>
        <article lang="en">
          <Lake />
          <h3 id={heading}>{current.title}</h3>
          <div style={readingTextStyle(value)}>
            {current.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </article>
      </div>
      <div className="wick-panel">
        {editing ? (
          <section aria-label="Appearance">
            <ReadingSettings value={value} onChange={setValue} />
            <div className="wick-bar">
              <Button onClick={() => setValue(defaults)}>Reset</Button>
              <span />
              <Button variant="primary" onClick={done}>
                Done
              </Button>
            </div>
          </section>
        ) : (
          <div className="wick-bar">
            <IconButton
              label="Previous chapter"
              disabled={chapter === 0}
              onClick={() => read(chapter - 1)}
            >
              <Mark path="M15 5l-7 7 7 7" />
            </IconButton>
            <span role="status">
              Chapter {chapter + 1} of {chapters.length}
            </span>
            <IconButton
              label="Next chapter"
              disabled={chapter === chapters.length - 1}
              onClick={() => read(chapter + 1)}
            >
              <Mark path="M9 5l7 7-7 7" />
            </IconButton>
          </div>
        )}
      </div>
      <Dialog
        className="wick-contents"
        ref={dialog}
        aria-label="Table of contents"
        style={{ '--s2g-dialog-width': '24rem' }}
      >
        <div className="s2g-dialog-header">
          <h3 className="s2g-dialog-title">Table of contents</h3>
          <IconButton label="Close" onClick={() => dialog.current?.requestClose()}>
            <Mark path="M6 6l12 12M6 18 18 6" />
          </IconButton>
        </div>
        <div className="s2g-dialog-body">
          {chapters.map(({ title }, index) => (
            <Button key={title} aria-current={index === chapter} onClick={() => read(index)}>
              <span>{index + 1}</span>
              {title}
              {index === chapter && (
                <span aria-hidden="true" style={{ marginInlineStart: 'auto' }}>
                  ✓
                </span>
              )}
            </Button>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
