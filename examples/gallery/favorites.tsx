import { useRef, useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { IconButton } from '@slop2gether/react/icon-button';

const favoritesKey = 's2g-gallery-favorites';

function readFavorites(cards: { name: string }[]) {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(favoritesKey) ?? '[]');
    if (Array.isArray(saved)) {
      return new Set(cards.filter(({ name }) => saved.includes(name)).map(({ name }) => name));
    }
  } catch {
    // Storage can be blocked or contain invalid JSON.
  }
  return new Set<string>();
}

export function useFavorites<T extends { name: string }>(cards: T[]) {
  const [names, setNames] = useState(() => readFavorites(cards));
  const [only, setOnly] = useState(false);
  const filterButton = useRef<HTMLButtonElement>(null);

  function toggle(name: string) {
    const next = new Set(names);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setNames(next);
    if (only) filterButton.current?.focus();
    try {
      localStorage.setItem(favoritesKey, JSON.stringify([...next]));
    } catch {
      // Keep favorites available in memory when storage is unavailable.
    }
  }

  const selected = cards.filter(({ name }) => names.has(name));
  return { names, selected, toggle, only, setOnly, filterButton };
}

type Favorites = ReturnType<typeof useFavorites>;

const starIcon = 'M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z';

function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d={starIcon} />
    </svg>
  );
}

export function FavoriteButton({ name, state }: { name: string; state: Favorites }) {
  const favorite = state.names.has(name);
  return (
    <IconButton
      label={`Favorite ${name}`}
      title={favorite ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={favorite}
      variant={favorite ? 'primary' : 'secondary'}
      onClick={() => state.toggle(name)}
    >
      <Star filled={favorite} />
    </IconButton>
  );
}

export function FavoritesFilter({ state }: { state: Favorites }) {
  return (
    <Button
      ref={state.filterButton}
      aria-pressed={state.only}
      variant={state.only ? 'primary' : 'secondary'}
      onClick={() => state.setOnly(!state.only)}
    >
      <Star filled={state.only} />
      Favorites
      <span>{state.names.size}</span>
    </Button>
  );
}
