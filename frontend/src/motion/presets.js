/**
 * Centralized Cinematic Luxury Motion System presets (Silver Empire × Black Sovereign).
 * Shares identical timing and easing curves with `--motion-*` tokens in variables.css.
 */

export const MOTION_DURATIONS = {
  fast: 0.18,
  normal: 0.35,
  cinematic: 0.7,
};

export const MOTION_EASINGS = {
  ease: [0.22, 1, 0.36, 1],
  easeInOut: [0.65, 0, 0.35, 1],
};

export const MOTION_SPRINGS = {
  pill: { type: 'spring', stiffness: 420, damping: 32 },
  taut: { type: 'spring', stiffness: 360, damping: 28 },
  cursor: { stiffness: 340, damping: 28, mass: 0.35 },
};

export const VIEWPORT_CONFIG = {
  once: true,
  threshold: 0.12,
};

export const PAGE_TRANSITION_VARIANTS = {
  initial: {
    opacity: 0,
    y: 10,
    filter: 'blur(5px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: MOTION_DURATIONS.normal,
      ease: MOTION_EASINGS.ease,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: 'blur(3px)',
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.easeInOut,
    },
  },
};

export const REDUCED_PAGE_VARIANTS = {
  initial: { opacity: 1 },
  animate: { opacity: 1 },
  exit: { opacity: 1 },
};

export function prefersReducedMotionNow() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
