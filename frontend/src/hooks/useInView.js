import { useEffect, useRef, useState } from 'react';

/**
 * Observes whether a DOM element has entered the viewport.
 * Falls back to visible immediately if IntersectionObserver is unavailable.
 */
export function useInView({ threshold = 0.1, rootMargin = '0px', triggerOnce = true } = {}) {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(
    () => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsInView(true);
            if (triggerOnce) {
              observer.unobserve(entry.target);
            }
          } else if (!triggerOnce) {
            setIsInView(false);
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, isInView };
}

export default useInView;
