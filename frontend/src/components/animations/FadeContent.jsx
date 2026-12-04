import React from 'react';
import { motion as Motion } from 'motion/react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * React Bits-style FadeContent wrapper (Motion powered).
 */
export function FadeContent({
  children,
  blur = false,
  duration = 0.5,
  delay = 0,
  threshold = 0.1,
  initialOpacity = 0,
  once = true,
  className = '',
}) {
  const { ref, isInView } = useInView({ threshold, triggerOnce: once });
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialFilter = blur ? 'blur(6px)' : 'blur(0px)';

  return (
    <Motion.div
      ref={ref}
      className={className}
      initial={{ opacity: initialOpacity, filter: initialFilter }}
      animate={
        isInView
          ? { opacity: 1, filter: 'blur(0px)' }
          : { opacity: initialOpacity, filter: initialFilter }
      }
      transition={{ duration, delay, ease: 'easeOut' }}
    >
      {children}
    </Motion.div>
  );
}

export default FadeContent;
