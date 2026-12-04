import React from 'react';
import { motion as Motion } from 'motion/react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * React Bits-style ScrollReveal wrapper (Motion powered).
 * Smoothly reveals children when scrolled into view, bypassing motion under prefers-reduced-motion.
 */
export function ScrollReveal({
  children,
  className = '',
  baseOpacity = 0,
  enableBlur = false,
  blurStrength = 6,
  yOffset = 20,
  duration = 0.55,
  delay = 0,
  threshold = 0.1,
}) {
  const { ref, isInView } = useInView({ threshold, triggerOnce: true });
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <Motion.div
      ref={ref}
      className={className}
      initial={{
        opacity: baseOpacity,
        y: yOffset,
        filter: enableBlur ? `blur(${blurStrength}px)` : 'blur(0px)',
      }}
      animate={
        isInView
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : {
              opacity: baseOpacity,
              y: yOffset,
              filter: enableBlur ? `blur(${blurStrength}px)` : 'blur(0px)',
            }
      }
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Motion.div>
  );
}

export default ScrollReveal;
