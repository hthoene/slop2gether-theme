import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react';
import { highlightPattern } from '@slop2gether/theme/components/highlight.mjs';
import { Avatar, type AvatarProps } from './avatar.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Highlight } from './highlight.js';
import { SearchField } from './search-field.js';

type Person = Pick<AvatarProps, 'name' | 'initials' | 'src' | 'availability'> & { id: string };

export type AvatarGroupProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  people: readonly Person[];
  maxVisible?: number;
  searchLabel?: string;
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

function defaultLabel(count: number) {
  return `+${count} more ${count === 1 ? 'person' : 'people'}`;
}

function PeopleRows({ people, query }: { people: readonly Person[]; query?: string }) {
  return people.map(({ id, name, src, initials, availability }) => (
    <li key={id}>
      <Avatar
        name={name}
        src={src}
        initials={initials}
        availability={availability}
        aria-hidden="true"
      />
      <span>
        <bdi>{query ? <Highlight query={query}>{name}</Highlight> : name}</bdi>
        {availability && <small>{availability}</small>}
      </span>
    </li>
  ));
}

function resultMessage(count: number) {
  if (!count) return 'No matches. Try a different name.';
  return count === 1 ? '1 match' : `${count} matches`;
}

type PeopleSearchProps = Pick<
  AvatarGroupProps,
  'label' | 'people' | 'clearLabel' | 'formatResults'
> & {
  id: string;
  searchLabel: string;
};

function PeopleSearch({
  id,
  people,
  label,
  searchLabel,
  clearLabel,
  formatResults = resultMessage,
}: PeopleSearchProps) {
  const [value, setValue] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const query = value.trim();
  const pattern = query && highlightPattern(query);
  const results = pattern ? people.filter(({ name }) => pattern.test(name)) : people;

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
      <div role="status">{query && formatResults(results.length)}</div>
      {results.length > 0 && (
        <ul ref={list} tabIndex={0} aria-label={label}>
          <PeopleRows people={results} query={query} />
        </ul>
      )}
    </div>
  );
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  {
    label,
    people,
    maxVisible = 5,
    moreLabel = defaultLabel,
    searchLabel,
    clearLabel,
    formatResults,
    className,
    ...props
  },
  ref,
) {
  const id = useId();
  const limit = Math.max(0, Math.floor(maxVisible));
  const { stack, more, count } = useAvatarCount(people.length, limit);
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
          <Avatar key={id} name={name} src={src} initials={initials} availability={availability} />
        ))}
      </div>
      {remaining.length > 0 && (
        <>
          <Button ref={more} popoverTarget={id} aria-label={moreLabel(remaining.length)}>
            <bdi dir="ltr">+{remaining.length}</bdi>
          </Button>
          {searchLabel ? (
            <PeopleSearch
              id={id}
              people={remaining}
              label={label}
              searchLabel={searchLabel}
              clearLabel={clearLabel}
              formatResults={formatResults}
            />
          ) : (
            <ul id={id} popover="auto" tabIndex={0} aria-label={moreLabel(remaining.length)}>
              <PeopleRows people={remaining} />
            </ul>
          )}
        </>
      )}
    </div>
  );
});
