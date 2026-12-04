import React, { useRef, useState } from 'react';
import { useIsTouchDevice, useReducedMotion } from '../../hooks/useReducedMotion';
import './TiltedCard.css';

/**
 * React Bits-style TiltedCard wrapper (GPU perspective tilt on desktop pointer).
 * Automatically falls back to static flat rendering on touchscreens and reduced motion.
 */
export function TiltedCard({
  children,
  rotateAmplitude = 8,
  scaleOnHover = 1.02,
  className = '',
}) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const isDisabled = reducedMotion || isTouch;

  const handleMouseMove = (event) => {
    if (isDisabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const offsetX = event.clientX - rect.left - rect.width / 2;
    const offsetY = event.clientY - rect.top - rect.height / 2;

    const rotateX = (-offsetY / (rect.height / 2)) * rotateAmplitude;
    const rotateY = (offsetX / (rect.width / 2)) * rotateAmplitude;

    setTilt({ rotateX, rotateY, scale: scaleOnHover });
  };

  const handleMouseLeave = () => {
    if (isDisabled) return;
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
  };

  return (
    <div
      ref={cardRef}
      className={`rb-tilted-card ${className}`.trim()}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        isDisabled
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) scale3d(${tilt.scale}, ${tilt.scale}, 1)`,
            }
      }
    >
      {children}
    </div>
  );
}

export default TiltedCard;
