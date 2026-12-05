import React, { useEffect, useRef, useState } from 'react';
import { useIsTouchDevice, useReducedMotion } from '../../hooks/useReducedMotion';

// Shared singleton mouse tracker across all active Magnet buttons to avoid multiple
// global window listeners and batch DOM bounding reads once per animation frame.
const subscribers = new Set();
let rafPending = false;
let latestPointerX = 0;
let latestPointerY = 0;
let listenerAttached = false;

function flushMagnetReads() {
  rafPending = false;
  const measurements = [];

  for (const entry of subscribers) {
    const node = entry.ref.current;
    if (!node) continue;
    measurements.push({ entry, rect: node.getBoundingClientRect() });
  }

  for (const { entry, rect } of measurements) {
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distX = Math.abs(centerX - latestPointerX);
    const distY = Math.abs(centerY - latestPointerY);

    if (distX < rect.width / 2 + entry.padding && distY < rect.height / 2 + entry.padding) {
      const maxShift = entry.maxDisplacement ?? 10;
      const rawX = (latestPointerX - centerX) / Math.max(entry.magnetStrength, 1);
      const rawY = (latestPointerY - centerY) / Math.max(entry.magnetStrength, 1);
      const clampedX = Math.max(-maxShift, Math.min(maxShift, rawX));
      const clampedY = Math.max(-maxShift, Math.min(maxShift, rawY));
      entry.onUpdate(true, clampedX, clampedY);
    } else if (entry.wasActive) {
      entry.onUpdate(false, 0, 0);
    }
  }
}

function handleSharedPointerMove(event) {
  latestPointerX = event.clientX;
  latestPointerY = event.clientY;
  if (!rafPending) {
    rafPending = true;
    window.requestAnimationFrame(flushMagnetReads);
  }
}

function subscribeMagnet(entry) {
  subscribers.add(entry);
  if (!listenerAttached && typeof window !== 'undefined') {
    window.addEventListener('mousemove', handleSharedPointerMove, { passive: true });
    listenerAttached = true;
  }
  return () => {
    subscribers.delete(entry);
    if (subscribers.size === 0 && listenerAttached && typeof window !== 'undefined') {
      window.removeEventListener('mousemove', handleSharedPointerMove);
      listenerAttached = false;
    }
  };
}

/**
 * React Bits-style Magnet wrapper powered by a single batched RAF listener.
 * Bounded displacement toward desktop pointer; disabled on touchscreens & reduced motion.
 */
export function Magnet({
  children,
  padding = 64,
  disabled = false,
  magnetStrength = 3.2,
  maxDisplacement = 10,
  activeTransition = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
  inactiveTransition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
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

    const entry = {
      ref: magnetRef,
      padding,
      magnetStrength,
      maxDisplacement,
      wasActive: false,
      onUpdate: (nextActive, x, y) => {
        entry.wasActive = nextActive;
        setIsActive(nextActive);
        setPosition({ x, y });
      },
    };

    return subscribeMagnet(entry);
  }, [padding, magnetStrength, maxDisplacement, isEffectDisabled]);

  const effectivePos = isEffectDisabled ? { x: 0, y: 0 } : position;
  const effectiveActive = !isEffectDisabled && isActive;

  return (
    <div
      ref={magnetRef}
      className={wrapperClassName}
      data-magnetic={!isEffectDisabled ? 'true' : undefined}
      style={{ position: 'relative', display: 'inline-block' }}
      {...props}
    >
      <div
        className={innerClassName}
        style={{
          transform: `translate3d(${effectivePos.x.toFixed(2)}px, ${effectivePos.y.toFixed(2)}px, 0)`,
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
