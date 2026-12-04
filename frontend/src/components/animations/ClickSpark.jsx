import React, { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * React Bits-style ClickSpark wrapper (Canvas2D, pointer-safe).
 * Emits sparks cleanly on pointer/click interactions without blocking links or form submission.
 */
export function ClickSpark({
  sparkColor = '#A88952',
  sparkSize = 9,
  sparkRadius = 18,
  sparkCount = 8,
  duration = 380,
  extraScale = 1,
  className = '',
  children,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const rafRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || reducedMotion) return undefined;

    const resizeCanvas = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width > 0 && height > 0) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    resizeCanvas();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null;
    if (observer) {
      observer.observe(container);
    }

    return () => {
      if (observer) observer.disconnect();
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const now = performance.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let resolvedColor = sparkColor;
    if (typeof sparkColor === 'string' && sparkColor.startsWith('var(')) {
      const varName = sparkColor.slice(4, -1).trim();
      const computed = window.getComputedStyle(canvas).getPropertyValue(varName).trim();
      if (computed) resolvedColor = computed;
    }

    sparksRef.current = sparksRef.current.filter((spark) => {
      const elapsed = now - spark.startTime;
      if (elapsed >= duration) return false;

      const progress = elapsed / duration;
      const eased = progress * (2 - progress);
      const distance = eased * sparkRadius * extraScale;
      const length = sparkSize * (1 - eased);

      const x1 = spark.x + distance * Math.cos(spark.angle);
      const y1 = spark.y + distance * Math.sin(spark.angle);
      const x2 = spark.x + (distance + length) * Math.cos(spark.angle);
      const y2 = spark.y + (distance + length) * Math.sin(spark.angle);

      ctx.strokeStyle = resolvedColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      return true;
    });

    if (sparksRef.current.length > 0) {
      rafRef.current = window.requestAnimationFrame(drawFrame);
    } else {
      rafRef.current = null;
    }
  }, [duration, extraScale, sparkColor, sparkRadius, sparkSize]);

  const handleClick = (event) => {
    if (reducedMotion || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
    const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
    const now = performance.now();

    for (let i = 0; i < sparkCount; i += 1) {
      sparksRef.current.push({
        x,
        y,
        angle: (2 * Math.PI * i) / sparkCount,
        startTime: now,
      });
    }

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(drawFrame);
    }
  };

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: 'relative' }}
      onClick={handleClick}
    >
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />
      )}
      {children}
    </div>
  );
}

export default ClickSpark;
