import { useEffect } from 'react';

let activeLocks = 0;
let previousRootOverflow;
let previousBodyOverflow;

// A preloader, menu and dialog can overlap and close in any order.
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return;

    const root = document.documentElement;
    const body = document.body;
    if (activeLocks === 0) {
      previousRootOverflow = root.style.overflow;
      previousBodyOverflow = body.style.overflow;
      root.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
    }
    activeLocks += 1;

    return () => {
      activeLocks -= 1;
      if (activeLocks === 0) {
        root.style.overflow = previousRootOverflow;
        body.style.overflow = previousBodyOverflow;
      }
    };
  }, [active]);
}
