import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const GLITCH_CHARS = '01<>{}[]/\\*#@%&';

/**
 * React Bits-style LetterGlitch Canvas2D backdrop with unmount cleanup & reduced-motion guard.
 */
export function LetterGlitch({
  glitchColors = ['rgba(168, 137, 82, 0.24)', 'rgba(169, 169, 169, 0.2)'],
  glitchSpeed = 95,
  className = '',
}) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = Math.max(parent?.clientWidth || 300, 1);
      canvas.height = Math.max(parent?.clientHeight || 200, 1);
    };
    resize();

    const drawGrid = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
      const stepX = 28;
      const stepY = 26;
      const cols = Math.ceil(canvas.width / stepX);
      const rows = Math.ceil(canvas.height / stepY);

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          if (Math.random() > 0.25) continue;
          const char = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
          ctx.fillStyle = glitchColors[(r + c) % glitchColors.length];
          ctx.fillText(char, c * stepX + 6, r * stepY + 18);
        }
      }
    };

    drawGrid();
    const intervalId = window.setInterval(drawGrid, Math.max(glitchSpeed, 50));

    return () => window.clearInterval(intervalId);
  }, [glitchColors, glitchSpeed, reducedMotion]);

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

export default LetterGlitch;
