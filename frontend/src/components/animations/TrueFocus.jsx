import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './TrueFocus.css';

/**
 * React Bits-style TrueFocus component (Motion powered).
 * Sequentially shifts crisp focus across key terms with a clean accent bracket indicator.
 */
export function TrueFocus({
  sentence = '',
  blurAmount = 3,
  borderColor = 'var(--accent-primary, #A88952)',
  animationDuration = 0.5,
  pauseBetweenAnimations = 1.4,
  className = '',
}) {
  const words = String(sentence).trim().split(/\s+/).filter(Boolean);
  const [currentIndex, setCurrentIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || words.length <= 1) {
      return undefined;
    }

    const intervalMs = Math.max((animationDuration + pauseBetweenAnimations) * 1000, 600);
    const id = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [words.length, animationDuration, pauseBetweenAnimations, reducedMotion]);

  return (
    <div className={`rb-true-focus ${className}`.trim()} aria-label={sentence}>
      {words.map((word, index) => {
        const isActive = reducedMotion || index === currentIndex;
        return (
          <span
            key={`${word}-${index}`}
            className={`rb-true-focus-word ${isActive ? 'is-active' : ''}`}
            style={{
              filter: isActive ? 'blur(0px)' : `blur(${blurAmount}px)`,
              transitionDuration: `${animationDuration}s`,
            }}
            onMouseEnter={() => {
              if (!reducedMotion) setCurrentIndex(index);
            }}
          >
            {word}
            {!reducedMotion && isActive && (
              <Motion.span
                layoutId="true-focus-frame"
                className="rb-true-focus-frame"
                style={{ borderColor }}
                transition={{ duration: animationDuration * 0.7 }}
                aria-hidden="true"
              />
            )}
          </span>
        );
      })}
    </div>
  );
}

export default TrueFocus;
