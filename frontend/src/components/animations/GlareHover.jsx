import React from 'react';
import './GlareHover.css';

/**
 * React Bits-style GlareHover wrapper (Pure CSS).
 * Sweeps a non-blocking glossy light sheen across cards on hover.
 */
export function GlareHover({
  children,
  glareColor = 'rgba(255, 255, 255, 0.25)',
  glareAngle = -30,
  glareSize = 220,
  transitionDuration = 650,
  className = '',
  style = {},
}) {
  const customVars = {
    '--rb-glare-color': glareColor,
    '--rb-glare-angle': `${glareAngle}deg`,
    '--rb-glare-size': `${glareSize}%`,
    '--rb-glare-duration': `${transitionDuration}ms`,
    ...style,
  };

  return (
    <div className={`rb-glare-hover ${className}`.trim()} style={customVars}>
      {children}
      <div className="rb-glare-sweep" aria-hidden="true" />
    </div>
  );
}

export default GlareHover;
