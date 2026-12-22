import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import { Button } from '@slop2gether/react/button';
import { Notice } from '@slop2gether/react/notice';
import { Skeleton } from '@slop2gether/react/skeleton';
import { Stack } from '@slop2gether/react/stack';

export type Part<T> = { value?: T; load: () => Promise<T> };

/** Load a module once and keep it. A failed request is forgotten so that it can be repeated. */
export function part<T>(request: () => Promise<{ default: T }>): Part<T> {
  let pending: Promise<T> | undefined;
  const result: Part<T> = {
    load() {
      pending ??= request().then(
        (module) => (result.value = module.default),
        (error) => {
          pending = undefined;
          throw error;
        },
      );
      return pending;
    },
  };
  return result;
}

export function usePart<T>(source: Part<T>, wanted: boolean) {
  const [failed, setFailed] = useState(false);
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  const load = useCallback(() => {
    setFailed(false);
    source.load().then(refresh, () => setFailed(true));
  }, [source]);
  useEffect(() => {
    if (wanted && !source.value) load();
  }, [source, wanted, load]);
  return { value: source.value, failed, retry: load };
}

export function LoadFailure({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <Notice variant="error" role="alert" label={`Couldn’t load ${what}`}>
      <Stack gap="small" align="start">
        Check your connection. If it keeps failing, reload the page to get the current gallery.
        <Button onClick={onRetry}>Try again</Button>
      </Stack>
    </Notice>
  );
}

type Example = { render: ComponentType; onReset?: () => void };
export type LazyExample = Part<Example>;

type Request = { example: LazyExample; show: () => void };

const requests = new WeakMap<Element, Request>();

/** Keep a linked card at the top while its neighbors load, until the visitor takes over. */
export function holdPosition(card: HTMLElement, restore = () => card.scrollIntoView()) {
  restore();
  const resizes = new ResizeObserver(restore);
  if (card.parentElement) resizes.observe(card.parentElement);
  const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  function release() {
    clearTimeout(timer);
    resizes.disconnect();
    for (const input of inputs) removeEventListener(input, release, true);
  }
  const timer = setTimeout(release, 5000);
  for (const input of inputs) addEventListener(input, release, { capture: true, passive: true });
  return release;
}

/** Do the same for a card that has scrolled to one of its own sections. */
export function holdSection(card: HTMLElement) {
  const { top, bottom } = card.getBoundingClientRect();
  if (bottom <= 0 || top >= innerHeight) return;
  holdPosition(card, () => {
    const moved = card.getBoundingClientRect().top - top;
    if (moved) scrollBy({ top: moved, behavior: 'instant' });
  });
}

const edge = 24;

/**
 * Keep the visible card in place while cards above it load and grow.
 * Most browsers do this themselves. Older Safari versions have no scroll anchoring.
 */
export function keepPosition(cards: HTMLElement | null) {
  if (!cards || CSS.supports('overflow-anchor', 'auto')) return;
  let visible: { card: Element; top: number } | undefined;
  const { children } = cards;
  function remember() {
    const card = [...children].find((item) => item.getBoundingClientRect().bottom > edge);
    visible = card && scrollY > 0 ? { card, top: card.getBoundingClientRect().top } : undefined;
  }
  const resizes = new ResizeObserver(() => {
    if (visible?.card.checkVisibility()) {
      const moved = visible.card.getBoundingClientRect().top - visible.top;
      if (moved) scrollBy({ top: moved, behavior: 'instant' });
    }
    remember();
  });
  resizes.observe(cards);
  addEventListener('scroll', remember, { passive: true });
  return () => {
    resizes.disconnect();
    removeEventListener('scroll', remember);
  };
}

/** Settles once the card behind the address is on screen. Its neighbors wait for it. */
let linked: Promise<unknown> = Promise.resolve();

function nextPaint() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
}

// Cards that come close together appear together, so their neighbors move at most once.
const observer = new IntersectionObserver(
  async (entries) => {
    const near = entries.flatMap(({ isIntersecting, target }) => {
      const request = isIntersecting && requests.get(target);
      return request ? [request] : [];
    });
    if (!near.length) return;
    await linked;
    await Promise.allSettled(near.map(({ example }) => example.load()));
    near.forEach(({ show }) => show());
  },
  { root: document, rootMargin: '150% 0px' },
);

type ExampleViewProps = {
  name: string;
  example: LazyExample;
  reset: number;
  wanted: boolean;
  onShow: () => void;
  onReady: () => void;
};

/** Render an example once its card comes close. It stays mounted, so inputs are kept. */
export function ExampleView({ name, example, reset, wanted, onShow, onReady }: ExampleViewProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [state, setState] = useState(example.value ? 'ready' : 'waiting');
  const waiting = state === 'waiting';

  useEffect(() => {
    const element = frame.current;
    if (!waiting || !element) return;
    let active = true;
    function show() {
      if (!active) return;
      setState(example.value ? 'ready' : 'failed');
      onShow();
    }
    if (wanted) {
      linked = example.load().then(show, show).then(nextPaint);
    } else {
      requests.set(element, { example, show });
      observer.observe(element);
    }
    return () => {
      active = false;
      observer.unobserve(element);
    };
  }, [example, waiting, wanted, onShow]);

  const ready = useRef(onReady);
  useLayoutEffect(() => {
    ready.current = onReady;
  });
  useEffect(() => {
    if (state === 'ready') ready.current();
  }, [state]);

  function retry() {
    // The button disappears, so keep the focus on the card.
    frame.current?.closest('article')?.focus({ preventScroll: true });
    setState('waiting');
  }

  // Searching and filtering update every card. The examples inside stay as they are.
  const Demo = state === 'ready' && example.value?.render;
  const demo = useMemo(() => Demo && <Demo key={reset} />, [Demo, reset]);
  if (demo) return demo;
  if (!waiting) {
    return (
      <div ref={frame}>
        <LoadFailure what={name} onRetry={retry} />
      </div>
    );
  }
  return (
    <div
      ref={frame}
      className="example-placeholder"
      role="group"
      aria-busy="true"
      aria-label={`Loading ${name}`}
    >
      <Skeleton variant="image" />
    </div>
  );
}
