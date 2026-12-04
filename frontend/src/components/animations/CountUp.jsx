import React, { useEffect, useState } from 'react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * React Bits-style CountUp component (requestAnimationFrame + ease-out).
 * Snaps directly to target value under prefers-reduced-motion.
 */
export function CountUp({
  to,
  from = 0,
  direction = 'up',
  duration = 1.4,
  separator = '',
  prefix = '',
  suffix = '',
  className = '',
}) {
  const { ref, isInView } = useInView({ threshold: 0.2, triggerOnce: true });
  const reducedMotion = useReducedMotion();

  const startValue = direction === 'down' ? to : from;
  const endValue = direction === 'down' ? from : to;
  const [displayValue, setDisplayValue] = useState(() =>
    reducedMotion ? endValue : startValue
  );

  useEffect(() => {
    if (reducedMotion || !isInView) {
      return undefined;
    }

    let rafId;
    const totalMs = Math.max(duration * 1000, 100);
    let startTime = null;

    const tick = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / totalMs, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isInView, reducedMotion, startValue, endValue, duration]);

  const effectiveValue = reducedMotion ? endValue : displayValue;
  const formatted = separator
    ? String(effectiveValue).replace(/\B(?=(\d{3})+(?!\d))/g, separator)
    : String(effectiveValue);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export default CountUp;
