import { useCallback, useEffect, useRef, useState } from 'react';
import type { AssistantTurn } from './salt-script';
import {
  advance,
  course,
  isWorking,
  loadDesk,
  pause,
  resetDesk,
  saveDesk,
  type Desk,
} from './salt-state';

/** Plays the script and keeps the desk in this browser. A real project receives events instead. */
export function useSaltDesk() {
  const [desk, setDesk] = useState(loadDesk);
  const working = course(desk).find(
    (turn): turn is AssistantTurn => turn.who === 'assistant' && isWorking(turn),
  );

  useEffect(() => {
    if (!working) return;
    const timer = setTimeout(() => setDesk((current) => advance(current, working)), pause(working));
    return () => clearTimeout(timer);
  }, [working]);

  const latest = useRef(desk);
  useEffect(() => {
    latest.current = desk;
    const timer = setTimeout(() => saveDesk(desk), 250);
    return () => clearTimeout(timer);
  }, [desk]);
  useEffect(() => {
    const save = () => saveDesk(latest.current);
    addEventListener('pagehide', save);
    return () => removeEventListener('pagehide', save);
  }, []);

  const change = useCallback((next: (desk: Desk) => Desk) => setDesk(next), []);
  const reset = useCallback(() => setDesk(resetDesk()), []);
  return { desk, working, change, reset };
}

export type SaltDesk = ReturnType<typeof useSaltDesk>;
