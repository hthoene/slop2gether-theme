'use client';

import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  createHighlightMatcher,
  type HighlightQuery,
} from '@slop2gether/theme/components/highlight.mjs';
import { Avatar, avatarTexts, type AvatarProps } from './avatar.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Highlight } from './highlight.js';
import { SearchField } from './search-field.js';
import { useTexts } from './language.js';

export const avatarGroupTexts = {
  formatResults: (count: number) => {
    if (!count) return 'No matches. Try another search.';
    return count === 1 ? '1 match' : `${count} matches`;
  },
  moreLabel: (count: number) => (count === 1 ? '+1 more person' : `+${count} more people`),
};

type Person = Pick<AvatarProps, 'name' | 'initials' | 'src' | 'availability'> & {
  id: string;
  detail?: string;
};

export type AvatarGroupProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  people: readonly Person[];
  availabilityLabels?: AvatarProps['availabilityLabels'];
  maxVisible?: number;
  searchLabel?: string;
  searchMode?: 'phrase' | 'words';
  ignoreAccents?: boolean;
  clearLabel?: string;
  formatResults?: (count: number) => string;
  moreLabel?: (count: number) => string;
};

function useAvatarCount(total: number, limit: number) {
  const stack = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const [capacity, setCapacity] = useState(limit);
  const count = Math.min(total, limit, capacity);

  useLayoutEffect(() => {
    const row = stack.current;
    if (!row) return;
    const group = row.parentElement!;
    const button = more.current;
    const resize = () => {
      const groupStyle = getComputedStyle(group);
      const width =
        group.clientWidth -
        parseFloat(groupStyle.paddingLeft) -
        parseFloat(groupStyle.paddingRight);
      if (width <= 0) return;
      const style = getComputedStyle(row);
      const step = parseFloat(style.gridAutoColumns);
      if (!step) return;
      const overlap = parseFloat(style.paddingInlineEnd);
      if (total <= limit && total * step + overlap <= width) {
        setCapacity(total);
        return;
      }
      const gap = parseFloat(groupStyle.columnGap);
      const space = width - (button?.offsetWidth ?? row.offsetHeight) - gap - overlap;
      setCapacity(Math.max(0, Math.floor(space / step)));
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(group);
    observer.observe(row);
    if (button) observer.observe(button);
    return () => observer.disconnect();
  }, [total, limit, count]);

  return { stack, more, count };
}

type PeopleRowsProps = Pick<AvatarGroupProps, 'people' | 'availabilityLabels' | 'ignoreAccents'> & {
  query?: HighlightQuery;
};

function PeopleRows({ people, query, ignoreAccents, availabilityLabels }: PeopleRowsProps) {
  const texts = useTexts('Avatar', avatarTexts);
  function highlight(text: string) {
    if (!query) return text;
    return (
      <Highlight query={query} ignoreAccents={ignoreAccents}>
        {text}
      </Highlight>
    );
  }

  return people.map(({ id, name, detail, src, initials, availability }) => (
    <li key={id}>
      <Avatar
        name={name}
        src={src}
        initials={initials}
        availability={availability}
        availabilityLabels={availabilityLabels}
        aria-hidden="true"
      />
      <span>
        <bdi>{highlight(name)}</bdi>
        {detail && <bdi data-detail="">{highlight(detail)}</bdi>}
        {availability && (
          <small data-custom-label={availabilityLabels?.[availability] != null || undefined}>
            {availabilityLabels?.[availability] ?? texts[availability]}
          </small>
        )}
      </span>
    </li>
  ));
}

function filterPeople(people: readonly Person[], query: HighlightQuery, ignoreAccents?: boolean) {
  if (!query) return people;
  const terms = typeof query === 'string' ? [query] : query;
  const matchers = terms.map((term) => createHighlightMatcher(term, { ignoreAccents }));
  return people.filter(({ name, detail }) =>
    matchers.every((matcher) => matcher.test(name) || matcher.test(detail ?? '')),
  );
}

type PeopleSearchProps = Pick<
  AvatarGroupProps,
  | 'label'
  | 'people'
  | 'availabilityLabels'
  | 'clearLabel'
  | 'formatResults'
  | 'ignoreAccents'
  | 'searchMode'
> & {
  id: string;
  searchLabel: string;
};

function PeopleSearch({
  id,
  people,
  availabilityLabels,
  label,
  searchLabel,
  searchMode,
  ignoreAccents,
  clearLabel,
  formatResults,
}: PeopleSearchProps) {
  const texts = useTexts('AvatarGroup', avatarGroupTexts, { formatResults });
  const [value, setValue] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const text = value.trim();
  const query = text && searchMode === 'words' ? text.split(/\s+/) : text;
  const results = filterPeople(people, query, ignoreAccents);

  return (
    <div id={id} popover="auto" className="s2g-avatar-group-search">
      <SearchField
        ref={(input) => {
          if (input) input.autofocus = true;
        }}
        aria-label={searchLabel}
        placeholder={searchLabel}
        clearLabel={clearLabel}
        value={value}
        onChange={(event) => {
          setValue(event.currentTarget.value);
          if (list.current) list.current.scrollTop = 0;
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault();
        }}
      />
      <div role="status">{query && texts.formatResults(results.length)}</div>
      {results.length > 0 && (
        <ul ref={list} tabIndex={0} aria-label={label}>
          <PeopleRows
            people={results}
            query={query}
            ignoreAccents={ignoreAccents}
            availabilityLabels={availabilityLabels}
          />
        </ul>
      )}
    </div>
  );
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  {
    label,
    people,
    availabilityLabels,
    maxVisible = 5,
    moreLabel,
    searchLabel,
    searchMode,
    ignoreAccents,
    clearLabel,
    formatResults,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('AvatarGroup', avatarGroupTexts, { moreLabel });
  const id = useId();
  const limit = Math.max(0, Math.floor(maxVisible));
  const { stack, more, count } = useAvatarCount(people.length, limit);
  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';

  useLayoutEffect(() => {
    const trigger = more.current;
    if (!locked || !trigger) return;
    const panel = trigger.popoverTargetElement;
    if (!(panel instanceof HTMLElement) || !panel.matches(':popover-open')) return;
    const restoreFocus = panel.contains(panel.ownerDocument.activeElement);
    panel.hidePopover();
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }, [locked, more]);

  if (!people.length) return null;
  const remaining = people.slice(count);

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-avatar-group', className)}
      role="group"
      aria-label={label}
    >
      <div className="s2g-avatar-group-stack" ref={stack}>
        {people.slice(0, count).map(({ id, name, src, initials, availability }) => (
          <Avatar
            key={id}
            name={name}
            src={src}
            initials={initials}
            availability={availability}
            availabilityLabels={availabilityLabels}
          />
        ))}
      </div>
      {remaining.length > 0 && (
        <>
          <Button
            ref={more}
            popoverTarget={id}
            aria-label={texts.moreLabel(remaining.length)}
            aria-disabled={props['aria-disabled']}
          >
            <bdi dir="ltr">+{remaining.length}</bdi>
          </Button>
          {searchLabel ? (
            <PeopleSearch
              id={id}
              people={remaining}
              availabilityLabels={availabilityLabels}
              label={label}
              searchLabel={searchLabel}
              searchMode={searchMode}
              ignoreAccents={ignoreAccents}
              clearLabel={clearLabel}
              formatResults={formatResults}
            />
          ) : (
            <ul id={id} popover="auto" tabIndex={0} aria-label={texts.moreLabel(remaining.length)}>
              <PeopleRows people={remaining} availabilityLabels={availabilityLabels} />
            </ul>
          )}
        </>
      )}
    </div>
  );
});
