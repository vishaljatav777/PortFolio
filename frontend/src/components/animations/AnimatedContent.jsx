import React from 'react';
import { motion as Motion } from 'motion/react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * React Bits-style AnimatedContent container (Motion powered).
 */
export function AnimatedContent({
  children,
  distance = 28,
  direction = 'vertical', // 'vertical' | 'horizontal'
  reverse = false,
  duration = 0.55,
  delay = 0,
  initialOpacity = 0,
  scale = 1,
  threshold = 0.1,
  once = true,
  className = '',
}) {
  const { ref, isInView } = useInView({ threshold, triggerOnce: once });
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const signedDistance = reverse ? -distance : distance;
  const hiddenState = {
    opacity: initialOpacity,
    scale,
    x: direction === 'horizontal' ? signedDistance : 0,
    y: direction === 'vertical' ? signedDistance : 0,
  };

  return (
    <Motion.div
      ref={ref}
      className={className}
      initial={hiddenState}
      animate={isInView ? { opacity: 1, scale: 1, x: 0, y: 0 } : hiddenState}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Motion.div>
  );
}

export default AnimatedContent;
