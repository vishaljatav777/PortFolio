import { useEffect, useState } from 'react';

function getMediaQueryMatches(query) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia(query)?.matches);
}

/**
 * React hook subscribing to `(prefers-reduced-motion: reduce)`.
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    getMediaQueryMatches('(prefers-reduced-motion: reduce)')
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mediaQuery) return undefined;

    const handleChange = (event) => {
      setReduced(Boolean(event.matches));
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }

    return undefined;
  }, []);

  return reduced;
}

/**
 * React hook detecting coarse pointer / touch-only devices so cursor-only
 * effects (tilts, magnets, trails) stay unobtrusive on mobile & tablet.
 */
export function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(() => getMediaQueryMatches('(pointer: coarse)'));

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(pointer: coarse)');
    if (!mediaQuery) return undefined;

    const handleChange = (event) => {
      setIsTouch(Boolean(event.matches));
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    return undefined;
  }, []);

  return isTouch;
}

export default useReducedMotion;
