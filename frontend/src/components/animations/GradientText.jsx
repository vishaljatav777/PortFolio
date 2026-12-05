import React from 'react';
import './GradientText.css';

/**
 * React Bits-style GradientText component (Zero-dependency JS + CSS).
 * Uses theme accent colors by default for dark & light theme consistency.
 */
export function GradientText({
  children,
  className = '',
  colors = ['var(--text-primary, #E1DDD5)', 'var(--accent-hover, #D0B77C)', 'var(--accent-primary, #A88952)'],
  animationSpeed = 6,
  showBorder = false,
}) {
  const gradientStyle = {
    backgroundImage: `linear-gradient(90deg, ${colors.join(', ')})`,
    animationDuration: `${animationSpeed}s`,
  };

  return (
    <span className={`rb-gradient-text-wrap ${showBorder ? 'has-border' : ''} ${className}`.trim()}>
      {showBorder && <span className="rb-gradient-overlay" style={gradientStyle} aria-hidden="true" />}
      <span className="rb-gradient-text-content" style={gradientStyle}>
        {children}
      </span>
    </span>
  );
}

export default GradientText;
