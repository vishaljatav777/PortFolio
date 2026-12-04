import React from 'react';
import { motion as Motion } from 'motion/react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './BlurText.css';

/**
 * React Bits-style BlurText component (JS + CSS, Motion powered).
 * Smoothly brings words or characters from soft blur into crisp readability.
 */
export function BlurText({
  text = '',
  delay = 80,
  className = '',
  animateBy = 'words', // 'words' | 'characters'
  direction = 'top', // 'top' | 'bottom'
  threshold = 0.1,
  as = 'p',
}) {
  const ComponentTag = as;
  const { ref, isInView } = useInView({ threshold, triggerOnce: true });
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <ComponentTag className={`blur-text ${className}`.trim()}>{text}</ComponentTag>;
  }

  const elements = animateBy === 'words' ? String(text).split(' ') : Array.from(String(text));
  const yOffset = direction === 'top' ? -14 : 14;

  return (
    <ComponentTag ref={ref} className={`blur-text ${className}`.trim()} aria-label={text}>
      <span className="blur-text-sr">{text}</span>
      {elements.map((segment, index) => (
        <Motion.span
          key={`${segment}-${index}`}
          className="blur-text-segment"
          aria-hidden="true"
          initial={{ filter: 'blur(8px)', opacity: 0, y: yOffset }}
          animate={
            isInView
              ? { filter: 'blur(0px)', opacity: 1, y: 0 }
              : { filter: 'blur(8px)', opacity: 0, y: yOffset }
          }
          transition={{
            duration: 0.45,
            delay: (index * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {segment === ' ' ? '\u00A0' : segment}
          {animateBy === 'words' && index < elements.length - 1 ? '\u00A0' : ''}
        </Motion.span>
      ))}
    </ComponentTag>
  );
}

export default BlurText;
