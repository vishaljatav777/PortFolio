import React, { useRef } from 'react';
import { useIsTouchDevice, useReducedMotion } from '../../hooks/useReducedMotion';
import './SpotlightCard.css';

/**
 * React Bits-style SpotlightCard wrapper (CSS radial spotlight tracking).
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(168, 137, 82, 0.14)',
}) {
  const cardRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const handleMouseMove = (event) => {
    if (reducedMotion || isTouch) return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
    node.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`rb-spotlight-card ${className}`.trim()}
      style={{ '--rb-spotlight-color': spotlightColor }}
    >
      {children}
    </div>
  );
}

export default SpotlightCard;
