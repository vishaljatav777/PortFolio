import React from 'react';
import { motion as Motion, useScroll, useSpring } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './ScrollProgressBar.css';

/**
 * Hairline silver-to-champagne-gold reading progress indicator fixed cleanly
 * along the top edge of the viewport using GPU `scaleX` transforms.
 */
export function ScrollProgressBar() {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const scaleX = reducedMotion ? scrollYProgress : smoothProgress;

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <Motion.div className="scroll-progress-fill" style={{ scaleX }} />
    </div>
  );
}

export default ScrollProgressBar;
