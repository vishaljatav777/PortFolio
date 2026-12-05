import React, { useEffect, useRef, useState } from 'react';
import { useIsTouchDevice, useReducedMotion } from '../../hooks/useReducedMotion';
import './CustomCursor.css';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-magnetic]';

function isDesktopFinePointer() {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia !== 'function') return false;
  return Boolean(window.matchMedia('(pointer: fine)').matches);
}

/**
 * Optional desktop-only Silver Empire × Black Sovereign cursor overlay.
 * Leaves native OS cursor intact, preserves normal clicking and text selection,
 * and disables itself automatically on touch devices or reduced-motion setups.
 */
export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();
  const [finePointer, setFinePointer] = useState(isDesktopFinePointer);

  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq) return undefined;
    const onChange = (e) => setFinePointer(Boolean(e.matches));
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const enabled = !reducedMotion && !isTouch && finePointer;

  useEffect(() => {
    if (!enabled) return undefined;

    let visible = false;
    let hovering = false;
    let magnetic = false;
    let rafId = null;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;

    const applyStates = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) return;

      dot.style.opacity = visible ? '1' : '0';
      ring.style.opacity = visible ? (hovering ? '0.92' : '0.58') : '0';
      ring.classList.toggle('is-hovering', hovering);
      ring.classList.toggle('is-magnetic', magnetic);
      dot.classList.toggle('is-hovering', hovering);
    };

    const tick = () => {
      rafId = null;
      const dx = targetX - ringX;
      const dy = targetY - ringY;
      ringX += dx * 0.22;
      ringY += dy * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      }

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      } else if (ringRef.current) {
        ringX = targetX;
        ringY = targetY;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        visible = true;
        applyStates();
      }
      scheduleTick();
    };

    const handleMouseOver = (event) => {
      const targetEl = event.target instanceof Element ? event.target : null;
      const interactive = targetEl ? targetEl.closest(INTERACTIVE_SELECTOR) : null;
      const nextHovering = Boolean(interactive);
      const nextMagnetic = Boolean(targetEl?.closest('[data-magnetic]'));
      if (nextHovering !== hovering || nextMagnetic !== magnetic) {
        hovering = nextHovering;
        magnetic = nextMagnetic;
        applyStates();
      }
    };

    const handleMouseLeave = () => {
      visible = false;
      hovering = false;
      magnetic = false;
      applyStates();
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="luxury-cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="luxury-cursor-ring" />
      <div ref={dotRef} className="luxury-cursor-dot" />
    </div>
  );
}

export default CustomCursor;
