'use client';

import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type KeyboardEvent,
} from 'react';
import { classes, type ControlProps } from './control.js';
import { MobileAppBar, type MobileAppBarProps } from './mobile-app-bar.js';
import { useTexts } from './language.js';

export const mobileNavigationStackTexts = {
  backLabel: (heading: string) => `Back to ${heading}`,
};

export type MobileStackScreen = {
  id: string;
  heading: string;
  actions?: ReactNode;
  children: ReactNode;
};

export type MobileNavigationStackProps = Omit<ControlProps<'div'>, 'children'> & {
  root: MobileStackScreen;
  path: readonly MobileStackScreen[];
  onBack: () => void;
  backLabel?: (heading: string) => string;
  headingAs?: MobileAppBarProps['headingAs'];
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useScreenNavigation(
  screens: MobileStackScreen[],
  onBack: () => void,
  onKeyDown: MobileNavigationStackProps['onKeyDown'],
) {
  const { id } = screens[screens.length - 1];
  const active = useRef<HTMLDivElement>(null);
  const previous = useRef(id);
  const targets = useRef(new WeakMap<HTMLDivElement, HTMLElement>());

  useClientLayoutEffect(() => {
    const screen = active.current;
    if (!screen || previous.current === id) return;
    previous.current = id;
    const target = targets.current.get(screen);
    if (target && screen.contains(target)) {
      target.focus({ preventScroll: true });
      if (target.ownerDocument.activeElement === target) return;
    }
    screen.focus({ preventScroll: true });
  }, [id]);

  function remember(target: Element | null) {
    if (target instanceof HTMLElement && active.current?.contains(target)) {
      targets.current.set(active.current, target);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (screens.length === 1 || event.key !== 'Escape') return;
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (!(event.target instanceof Node) || !active.current?.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) onBack();
  }

  return {
    active,
    handleKeyDown,
    onFocusCapture: (event: React.FocusEvent<HTMLDivElement>) => remember(event.target),
    onClickCapture: (event: React.MouseEvent<HTMLDivElement>) => {
      // Some touch browsers activate buttons without focusing them.
      if (event.target instanceof Element) {
        remember(event.target.closest('button, a[href], input, select, textarea, [tabindex]'));
      }
    },
  };
}

export const MobileNavigationStack = forwardRef<HTMLDivElement, MobileNavigationStackProps>(
  function MobileNavigationStack(
    { root, path, onBack, backLabel, headingAs, className, onKeyDown, ...props },
    ref,
  ) {
    const texts = useTexts('MobileNavigationStack', mobileNavigationStackTexts, { backLabel });
    const screens = [root, ...path];
    const { active, handleKeyDown, ...focus } = useScreenNavigation(screens, onBack, onKeyDown);

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-mobile-navigation-stack', className)}
        onKeyDown={handleKeyDown}
      >
        {screens.map(({ id, heading, actions, children }, index) => {
          const parent = screens[index - 1];
          const current = index === path.length;
          return (
            <div
              key={id}
              ref={current ? active : undefined}
              className="s2g-mobile-navigation-screen"
              hidden={!current}
              tabIndex={-1}
              role="group"
              aria-label={heading}
              {...focus}
            >
              <MobileAppBar
                heading={heading}
                headingAs={headingAs}
                actions={actions}
                back={
                  parent && {
                    label: texts.backLabel(parent.heading),
                    onClick: onBack,
                  }
                }
              />
              <div className="s2g-mobile-navigation-body" tabIndex={0}>
                {children}
              </div>
            </div>
          );
        })}
      </div>
    );
  },
);
