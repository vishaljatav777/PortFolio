import React from 'react';
import './ElectricBorder.css';

/**
 * React Bits-style ElectricBorder wrapper (Lightweight SVG/CSS energy perimeter).
 */
export function ElectricBorder({
  children,
  color = 'var(--accent-primary, #A88952)',
  secondaryColor = 'var(--silver-gunmetal, #565656)',
  speed = 4,
  borderRadius = 12,
  className = '',
}) {
  return (
    <div
      className={`rb-electric-border ${className}`.trim()}
      style={{
        '--rb-electric-primary': color,
        '--rb-electric-secondary': secondaryColor,
        '--rb-electric-speed': `${Math.max(speed, 1)}s`,
        '--rb-electric-radius': `${borderRadius}px`,
      }}
    >
      <div className="rb-electric-glow" aria-hidden="true" />
      <div className="rb-electric-inner">{children}</div>
    </div>
  );
}

export default ElectricBorder;
