import { useEffect, useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';

// Paper uses Daylight in either mode. The print root replaces the rest of the page.
export function PrintCopy({ children }: { children: ReactNode }) {
  return createPortal(
    <div data-s2g-theme="daylight" data-s2g-print-root="">
      {children}
    </div>,
    document.body,
  );
}

export function usePrinting(everyPrint: boolean) {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const start = () => flushSync(() => setPrinting(true));
    const stop = () => setPrinting(false);
    if (everyPrint) window.addEventListener('beforeprint', start);
    window.addEventListener('afterprint', stop);
    return () => {
      window.removeEventListener('beforeprint', start);
      window.removeEventListener('afterprint', stop);
    };
  }, [everyPrint]);
  function print() {
    flushSync(() => setPrinting(true));
    window.print();
  }
  return { printing, print };
}
