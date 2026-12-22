'use client';

import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { positionPopover } from '@slop2gether/theme/components/popover.mjs';
import { Button } from './button.js';
import { FormField } from './form-field.js';
import { linkAt } from './rich-text-commands.js';
import { completeHref, safeHref, schema } from './rich-text-schema.js';
import { TextField } from './text-field.js';
import { TextLink } from './text-link.js';

export type LinkLabels = {
  linkAddress: string;
  linkText: string;
  addLink: string;
  saveLink: string;
  openLink: string;
  removeLink: string;
  invalidLink: string;
};

type Range = { from: number; to: number };
type Draft = { href: string; current: string; text: string; insert: boolean; error?: string };

const rangeKey = new PluginKey<Range | null>('richTextLink');

// Focus moves to the address field. Keep the text it applies to marked in the meantime.
export function linkRangePlugin() {
  return new Plugin<Range | null>({
    key: rangeKey,
    state: {
      init: () => null,
      apply(tr, range) {
        const next = tr.getMeta(rangeKey) as Range | null | undefined;
        if (next !== undefined) return next;
        return range && { from: tr.mapping.map(range.from), to: tr.mapping.map(range.to, -1) };
      },
    },
    props: {
      decorations(state) {
        const range = rangeKey.getState(state);
        if (!range || range.from >= range.to) return null;
        const mark = Decoration.inline(range.from, range.to, { class: 's2g-rich-text-target' });
        return DecorationSet.create(state.doc, [mark]);
      },
    },
  });
}

function readTarget({ state }: EditorView): Range & { href: string } {
  const { from, to, empty, $from } = state.selection;
  const link = linkAt(empty ? $from : state.doc.resolve(from + 1));
  if (link && to <= link.to) return link;
  return { from, to, href: '' };
}

function selectionAnchor(view: EditorView) {
  return {
    getBoundingClientRect() {
      const { from, to } = rangeKey.getState(view.state) ?? view.state.selection;
      const start = view.coordsAtPos(from);
      const end = view.coordsAtPos(to, -1);
      const left = end.top > start.top ? view.dom.getBoundingClientRect().left : start.left;
      return new DOMRect(left, start.top, 0, end.bottom - start.top);
    },
  };
}

function applyLink(view: EditorView, href: string | null, draft: Draft) {
  const { state } = view;
  const range = rangeKey.getState(state);
  if (!range) return;
  const { tr } = state;
  const { link } = schema.marks;
  let { to } = range;
  if (draft.insert && href) {
    const text = draft.text.trim() || draft.href.trim();
    const kept = state.storedMarks ?? state.selection.$from.marks();
    tr.replaceWith(range.from, to, schema.text(text, link.create({ href }).addToSet(kept)));
    to = range.from + text.length;
  } else {
    tr.removeMark(range.from, to, link);
    if (href) tr.addMark(range.from, to, link.create({ href }));
  }
  tr.setSelection(TextSelection.create(tr.doc, to)).setMeta(rangeKey, null);
  view.dispatch(tr.scrollIntoView());
}

function usePopoverPosition(view: RefObject<EditorView | null>) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const popup = panel.current!;
    const viewport = window.visualViewport;
    let stop: (() => void) | undefined;
    function start(anchor: ReturnType<typeof selectionAnchor>) {
      const place = () => positionPopover(anchor, popup);
      const observer = new ResizeObserver(place);
      const leave = (event: FocusEvent) => {
        const target = event.target as Node;
        // Safari moves focus to a focusable ancestor when a button inside the panel is pressed.
        if (!popup.contains(target) && !target.contains(popup)) popup.hidePopover();
      };
      observer.observe(popup);
      document.addEventListener('focusin', leave);
      document.addEventListener('scroll', place, true);
      window.addEventListener('resize', place);
      viewport?.addEventListener('resize', place);
      viewport?.addEventListener('scroll', place);
      return () => {
        observer.disconnect();
        document.removeEventListener('focusin', leave);
        document.removeEventListener('scroll', place, true);
        window.removeEventListener('resize', place);
        viewport?.removeEventListener('resize', place);
        viewport?.removeEventListener('scroll', place);
      };
    }
    function toggle(event: Event) {
      stop?.();
      stop = undefined;
      if ((event as ToggleEvent).newState === 'open') stop = start(selectionAnchor(view.current!));
    }
    popup.addEventListener('beforetoggle', toggle);
    return () => {
      stop?.();
      popup.removeEventListener('beforetoggle', toggle);
    };
  }, [view]);
  return panel;
}

export function useLinkEditor(view: RefObject<EditorView | null>, labels: LinkLabels) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const panel = usePopoverPosition(view);
  const address = useRef<HTMLInputElement>(null);
  const open = draft !== null;

  useLayoutEffect(() => {
    if (!open) return;
    panel.current!.showPopover();
    address.current!.focus({ preventScroll: true });
    address.current!.select();
  }, [open, panel]);

  function edit() {
    if (!view.current?.editable) return;
    const { from, to, href } = readTarget(view.current);
    view.current.dispatch(view.current.state.tr.setMeta(rangeKey, { from, to }));
    setDraft({ href, current: href, text: '', insert: from === to });
  }

  function finish(href: string | null) {
    applyLink(view.current!, href, draft!);
    panel.current!.hidePopover();
    view.current!.focus();
  }

  function save() {
    const href = completeHref(draft!.href);
    if (href) return finish(href);
    setDraft({ ...draft!, error: labels.invalidLink });
    address.current!.focus();
  }

  return {
    edit,
    close: () => panel.current?.hidePopover(),
    panel: (
      <div
        ref={panel}
        className="s2g-popover"
        role="group"
        aria-label={labels.linkAddress}
        popover="auto"
        onToggle={(event) => {
          if (event.newState === 'open' || !view.current) return;
          setDraft(null);
          view.current.dispatch(view.current.state.tr.setMeta(rangeKey, null));
        }}
        onKeyDown={(event) => {
          const field = event.target instanceof HTMLInputElement;
          if (!field || event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          // The editor can sit inside a form that must not submit yet.
          event.preventDefault();
          save();
        }}
      >
        {draft && (
          <LinkFields
            draft={draft}
            labels={labels}
            address={address}
            onChange={setDraft}
            onSave={save}
            onRemove={() => finish(null)}
          />
        )}
      </div>
    ),
  };
}

type LinkFieldsProps = {
  draft: Draft;
  labels: LinkLabels;
  address: RefObject<HTMLInputElement | null>;
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onRemove: () => void;
};

function LinkFields({ draft, labels, address, onChange, onSave, onRemove }: LinkFieldsProps) {
  const current = safeHref(draft.current);
  return (
    <>
      <FormField label={labels.linkAddress} error={draft.error}>
        <TextField
          ref={address}
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          dir="ltr"
          placeholder="https://"
          value={draft.href}
          onChange={({ target }) => onChange({ ...draft, href: target.value, error: undefined })}
        />
      </FormField>
      {draft.insert && (
        <FormField label={labels.linkText}>
          <TextField
            value={draft.text}
            onChange={({ target }) => onChange({ ...draft, text: target.value })}
          />
        </FormField>
      )}
      <div className="s2g-rich-text-link-actions">
        <Button variant="primary" onClick={onSave}>
          {current ? labels.saveLink : labels.addLink}
        </Button>
        {current && <Button onClick={onRemove}>{labels.removeLink}</Button>}
        {current && (
          <TextLink href={current} target="_blank" rel="noopener noreferrer">
            {labels.openLink}
          </TextLink>
        )}
      </div>
    </>
  );
}
