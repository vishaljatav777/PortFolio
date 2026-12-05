import React from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './LogoLoop.css';

/**
 * React Bits-style LogoLoop component (Zero-dep CSS seamless track).
 * Renders a static accessible wrap grid when prefers-reduced-motion is enabled.
 */
export function LogoLoop({
  logos = [],
  speed = 26,
  direction = 'left', // 'left' | 'right'
  pauseOnHover = true,
  className = '',
  ariaLabel = 'Technology stack',
}) {
  const reducedMotion = useReducedMotion();

  if (!logos.length) return null;

  if (reducedMotion) {
    return (
      <div className={`rb-logo-loop is-reduced ${className}`.trim()} aria-label={ariaLabel}>
        <ul className="rb-logo-static-list">
          {logos.map((item, idx) => (
            <li key={item.id || item.label || idx} className="rb-logo-item">
              {item.node}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      className={`rb-logo-loop ${pauseOnHover ? 'pause-on-hover' : ''} ${
        direction === 'right' ? 'is-reverse' : ''
      } ${className}`.trim()}
      aria-label={ariaLabel}
      style={{ '--rb-loop-duration': `${Math.max(speed, 6)}s` }}
    >
      <div className="rb-logo-track">
        <ul className="rb-logo-list">
          {logos.map((item, idx) => (
            <li key={`primary-${item.id || item.label || idx}`} className="rb-logo-item">
              {item.node}
            </li>
          ))}
        </ul>
        <ul className="rb-logo-list" aria-hidden="true">
          {logos.map((item, idx) => (
            <li key={`clone-${item.id || item.label || idx}`} className="rb-logo-item">
              {item.node}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default LogoLoop;
