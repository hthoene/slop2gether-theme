import { useEffect, type RefObject } from 'react';

export function useDialogViewport(ref: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const dialog = ref.current!;
    const viewport = window.visualViewport;
    if (!viewport) return;

    const update = () => {
      if (!dialog.open) return;
      const { height, offsetTop } = viewport;
      const bottom = Math.max(0, window.innerHeight - height - offsetTop);
      dialog.style.setProperty('--_s2g-dialog-viewport', height + 'px');
      dialog.style.setProperty('--_s2g-dialog-bottom', bottom + 'px');
      dialog.querySelector(':focus')?.scrollIntoView({ block: 'nearest' });
    };

    const detach = () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
    const sync = () => {
      if (!dialog.open) return detach();
      update();
      viewport.addEventListener('resize', update);
      viewport.addEventListener('scroll', update);
    };
    const observer = new MutationObserver(sync);
    observer.observe(dialog, { attributeFilter: ['open'] });
    sync();
    return () => {
      observer.disconnect();
      detach();
    };
  }, [ref]);
}
