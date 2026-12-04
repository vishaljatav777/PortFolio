import React, { useMemo, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './PixelTransition.css';

/**
 * React Bits-style PixelTransition wrapper (JS + CSS grid dissolve).
 * Toggles between firstContent and secondContent cleanly on hover/focus/click.
 */
export function PixelTransition({
  firstContent,
  secondContent,
  gridSize = 6,
  pixelColor = 'var(--accent-primary, #A88952)',
  animationDuration = 400,
  className = '',
}) {
  const [isActive, setIsActive] = useState(false);
  const reducedMotion = useReducedMotion();

  const pixels = useMemo(() => {
    const safeGrid = Math.min(Math.max(Number(gridSize) || 6, 3), 10);
    const items = [];
    for (let row = 0; row < safeGrid; row += 1) {
      for (let col = 0; col < safeGrid; col += 1) {
        const delay = ((row * 3 + col * 5) % (safeGrid * 2)) * (animationDuration / (safeGrid * 3));
        items.push({ id: `${row}-${col}`, delay });
      }
    }
    return items;
  }, [gridSize, animationDuration]);

  return (
    <div
      className={`rb-pixel-transition ${isActive ? 'is-active' : ''} ${className}`.trim()}
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
      onClick={() => setIsActive((prev) => !prev)}
      style={{ '--rb-pixel-color': pixelColor }}
    >
      <div className="rb-pixel-layer-default" aria-hidden={isActive}>
        {firstContent}
      </div>
      <div className="rb-pixel-layer-active" aria-hidden={!isActive}>
        {secondContent}
      </div>

      {!reducedMotion && (
        <div
          className="rb-pixel-grid"
          aria-hidden="true"
          style={{ gridTemplateColumns: `repeat(${Math.min(Math.max(Number(gridSize) || 6, 3), 10)}, 1fr)` }}
        >
          {pixels.map((pixel) => (
            <span
              key={pixel.id}
              className="rb-pixel-cell"
              style={{ transitionDelay: `${Math.round(pixel.delay)}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default PixelTransition;
