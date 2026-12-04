import React, { useEffect, useRef, useState } from 'react';
import { useIsTouchDevice, useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * React Bits-style Magnet wrapper (Zero-dependency JS + CSS).
 * Gently attracts interactive children toward the pointer; disabled on touch and reduced motion.
 */
export function Magnet({
  children,
  padding = 72,
  disabled = false,
  magnetStrength = 3,
  activeTransition = 'transform 0.2s ease-out',
  inactiveTransition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
  wrapperClassName = '',
  innerClassName = '',
  ...props
}) {
  const magnetRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const isEffectDisabled = disabled || reducedMotion || isTouch;

  useEffect(() => {
    if (isEffectDisabled) {
      return undefined;
    }

    const handleMouseMove = (event) => {
      const node = magnetRef.current;
      if (!node) return;

      const { left, top, width, height } = node.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;
      const distX = Math.abs(centerX - event.clientX);
      const distY = Math.abs(centerY - event.clientY);

      if (distX < width / 2 + padding && distY < height / 2 + padding) {
        setIsActive(true);
        const offsetX = (event.clientX - centerX) / Math.max(magnetStrength, 1);
        const offsetY = (event.clientY - centerY) / Math.max(magnetStrength, 1);
        setPosition({ x: offsetX, y: offsetY });
      } else {
        setIsActive(false);
        setPosition({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [padding, magnetStrength, isEffectDisabled]);

  const effectivePos = isEffectDisabled ? { x: 0, y: 0 } : position;
  const effectiveActive = !isEffectDisabled && isActive;

  return (
    <div
      ref={magnetRef}
      className={wrapperClassName}
      style={{ position: 'relative', display: 'inline-block' }}
      {...props}
    >
      <div
        className={innerClassName}
        style={{
          transform: `translate3d(${effectivePos.x}px, ${effectivePos.y}px, 0)`,
          transition: effectiveActive ? activeTransition : inactiveTransition,
          willChange: isEffectDisabled ? 'auto' : 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default Magnet;
