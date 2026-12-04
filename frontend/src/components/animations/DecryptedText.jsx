import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*<>';

/**
 * React Bits-style DecryptedText component (Zero-dep React hooks + ARIA preservation).
 * Preserves semantic plain text via aria-label and falls back cleanly under reduced motion.
 */
export function DecryptedText({
  text = '',
  speed = 45,
  maxIterations = 12,
  characters = DEFAULT_CHARSET,
  className = '',
  animateOn = 'mount', // 'mount' | 'hover'
}) {
  const reducedMotion = useReducedMotion();
  const [renderedText, setRenderedText] = useState(text);
  const [isScrambling, setIsScrambling] = useState(() => !reducedMotion && animateOn === 'mount');

  useEffect(() => {
    if (reducedMotion || !isScrambling) {
      return undefined;
    }

    let iteration = 0;
    const intervalId = window.setInterval(() => {
      iteration += 1;
      const revealRatio = iteration / maxIterations;

      setRenderedText(
        Array.from(text)
          .map((char, idx) => {
            if (char === ' ') return ' ';
            if (idx / Math.max(text.length, 1) < revealRatio) {
              return char;
            }
            return characters[Math.floor(Math.random() * characters.length)];
          })
          .join('')
      );

      if (iteration >= maxIterations) {
        window.clearInterval(intervalId);
        setRenderedText(text);
        setIsScrambling(false);
      }
    }, speed);

    return () => window.clearInterval(intervalId);
  }, [text, speed, maxIterations, characters, isScrambling, reducedMotion]);

  const handleMouseEnter = () => {
    if (!reducedMotion && animateOn === 'hover') {
      setIsScrambling(true);
    }
  };

  return (
    <span
      className={className}
      aria-label={text}
      onMouseEnter={handleMouseEnter}
    >
      <span aria-hidden="true">{reducedMotion ? text : renderedText}</span>
    </span>
  );
}

export default DecryptedText;
