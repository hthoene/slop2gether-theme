import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react';
import { Avatar, type AvatarProps } from './avatar.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

type Person = Pick<AvatarProps, 'name' | 'initials' | 'src' | 'availability'> & { id: string };

export type AvatarGroupProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  people: readonly Person[];
  maxVisible?: number;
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

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { label, people, maxVisible = 5, moreLabel = defaultLabel, className, ...props },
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
          <ul id={id} popover="auto" tabIndex={0} aria-label={moreLabel(remaining.length)}>
            {remaining.map(({ id, name, src, initials, availability }) => (
              <li key={id}>
                <Avatar
                  name={name}
                  src={src}
                  initials={initials}
                  availability={availability}
                  aria-hidden="true"
                />
                <span>
                  <bdi>{name}</bdi>
                  {availability && <small>{availability}</small>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
});
