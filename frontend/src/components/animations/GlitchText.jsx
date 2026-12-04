import React from 'react';
import './GlitchText.css';

/**
 * React Bits-style GlitchText component (Pure CSS).
 */
export function GlitchText({
  children,
  speed = 1,
  enableShadows = true,
  enableOnHover = false,
  className = '',
}) {
  const label = typeof children === 'string' ? children : '';

  return (
    <span
      className={`rb-glitch-text ${enableOnHover ? 'on-hover' : ''} ${
        enableShadows ? 'with-shadows' : ''
      } ${className}`.trim()}
      data-text={label}
      style={{ '--glitch-duration': `${Math.max(speed, 0.3)}s` }}
    >
      {children}
    </span>
  );
}

export default GlitchText;
