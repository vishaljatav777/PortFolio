import React from 'react';
import { motion as Motion } from 'motion/react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './SplitText.css';

/**
 * Splits headings into animated character or word spans using Motion,
 * keeping full accessible text for screen readers and respecting reduced motion.
 */
export function SplitText({
  text = '',
  className = '',
  delay = 40,
  duration = 0.55,
  splitType = 'chars', // 'chars' | 'words'
  from = { opacity: 0, y: 20 },
  to = { opacity: 1, y: 0 },
  threshold = 0.1,
  as = 'span',
}) {
  const ComponentTag = as;
  const { ref: inViewRef, isInView } = useInView({ threshold, triggerOnce: true });
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <ComponentTag className={`split-text ${className}`.trim()}>{text}</ComponentTag>;
  }

  const segments =
    splitType === 'words' ? String(text).split(/(\s+)/) : Array.from(String(text));

  return (
    <ComponentTag ref={inViewRef} className={`split-text ${className}`.trim()}>
      <span className="split-text-sr">{text}</span>
      {segments.map((unit, index) =>
        /^\s+$/.test(unit) ? (
          <span key={`ws-${index}`} aria-hidden="true">
            {unit}
          </span>
        ) : (
          <Motion.span
            key={`u-${index}`}
            className="split-text-unit"
            aria-hidden="true"
            initial={from}
            animate={isInView ? to : from}
            transition={{
              duration,
              delay: (index * delay) / 1000,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {unit === ' ' ? '\u00A0' : unit}
          </Motion.span>
        )
      )}
    </ComponentTag>
  );
}

export default SplitText;
