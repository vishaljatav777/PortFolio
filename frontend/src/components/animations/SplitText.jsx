import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './SplitText.css';

gsap.registerPlugin(useGSAP);

/**
 * React Bits-style SplitText component (JS + CSS, GSAP powered).
 * Keeps full accessible text via aria-label / sr-only fallback and respects prefers-reduced-motion.
 */
export function SplitText({
  text = '',
  className = '',
  delay = 40,
  duration = 0.55,
  ease = 'power3.out',
  splitType = 'chars', // 'chars' | 'words'
  from = { opacity: 0, y: 20 },
  to = { opacity: 1, y: 0 },
  threshold = 0.1,
  as = 'span',
}) {
  const ComponentTag = as;
  const containerRef = useRef(null);
  const { ref: inViewRef, isInView } = useInView({ threshold, triggerOnce: true });
  const reducedMotion = useReducedMotion();

  const segments =
    splitType === 'words' ? String(text).split(/(\s+)/) : Array.from(String(text));

  useGSAP(
    () => {
      if (reducedMotion || !isInView || !containerRef.current) return;
      const targets = containerRef.current.querySelectorAll('.split-text-unit');
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { ...from },
        {
          ...to,
          duration,
          ease,
          stagger: delay / 1000,
          clearProps: 'transform,opacity',
        }
      );
    },
    { scope: containerRef, dependencies: [isInView, reducedMotion, text] }
  );

  const setRefs = (node) => {
    containerRef.current = node;
    inViewRef.current = node;
  };

  if (reducedMotion) {
    return <ComponentTag className={`split-text ${className}`.trim()}>{text}</ComponentTag>;
  }

  return (
    <ComponentTag ref={setRefs} className={`split-text ${className}`.trim()}>
      <span className="split-text-sr">{text}</span>
      {segments.map((unit, index) =>
        /^\s+$/.test(unit) ? (
          <span key={`ws-${index}`} aria-hidden="true">
            {unit}
          </span>
        ) : (
          <span key={`u-${index}`} className="split-text-unit" aria-hidden="true">
            {unit === ' ' ? '\u00A0' : unit}
          </span>
        )
      )}
    </ComponentTag>
  );
}

export default SplitText;
