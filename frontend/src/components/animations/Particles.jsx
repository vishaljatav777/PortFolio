import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * React Bits-style lightweight Particles backdrop (2D Canvas with ResizeObserver & reduced-motion fallback).
 */
export function Particles({
  particleCount = 36,
  particleColor = 'rgba(168, 137, 82, 0.35)',
  speed = 0.35,
  className = '',
}) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId;
    let observer;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = Math.max(parent?.clientWidth || 300, 1);
      canvas.height = Math.max(parent?.clientHeight || 200, 1);
    };

    resize();
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      observer = new ResizeObserver(resize);
      observer.observe(canvas.parentElement);
    }

    const nodes = Array.from({ length: particleCount }, (_, idx) => ({
      x: ((idx * 73) % 100) / 100,
      y: ((idx * 41) % 100) / 100,
      vx: (((idx % 5) - 2) * 0.00045) * speed,
      vy: ((((idx + 2) % 5) - 2) * 0.00045) * speed,
      r: 1.5 + (idx % 3) * 0.6,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = particleColor;

      for (const node of nodes) {
        node.x = (node.x + node.vx + 1) % 1;
        node.y = (node.y + node.vy + 1) % 1;
        ctx.beginPath();
        ctx.arc(node.x * canvas.width, node.y * canvas.height, node.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [particleCount, particleColor, speed, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
}

export default Particles;
