import React from 'react';
import { PixelTransition } from '../../animations';

/**
 * 404 Not Found Animation:
 * Fractured digital portal with dissolving shards + PixelTransition hover veil.
 */
export function NotFound404() {
  const portalSvg = (
    <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
      <circle
        cx="120"
        cy="65"
        r="42"
        fill="none"
        stroke="var(--error-track)"
        strokeDasharray="4 6"
        strokeWidth="1.5"
      />
      <path
        d="M116 21 A44 44 0 0 0 80 88"
        fill="none"
        stroke="var(--error-accent)"
        strokeWidth="3"
        strokeLinecap="round"
        className="err-404-portal-left"
      />
      <path
        d="M90 101 A44 44 0 0 0 116 109"
        fill="none"
        stroke="var(--error-accent-secondary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="err-404-portal-left"
      />
      <path
        d="M124 21 A44 44 0 0 1 162 56"
        fill="none"
        stroke="var(--error-accent-secondary)"
        strokeWidth="3"
        strokeLinecap="round"
        className="err-404-portal-right"
      />
      <path
        d="M161 74 A44 44 0 0 1 124 109"
        fill="none"
        stroke="var(--error-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="err-404-portal-right"
      />
      <circle cx="120" cy="65" r="10" fill="none" stroke="var(--error-muted)" strokeWidth="1.5" strokeDasharray="3 3" />

      <polygon points="72,34 78,38 74,44 68,40" className="err-404-shard err-404-shard-1" />
      <polygon points="168,32 175,35 171,42 164,39" className="err-404-shard err-404-shard-2" />
      <polygon points="64,90 71,92 68,99 61,96" className="err-404-shard err-404-shard-3" />
      <polygon points="172,88 179,91 175,98 168,95" className="err-404-shard err-404-shard-4" />
      <rect x="117" y="10" width="6" height="6" rx="1" className="err-404-shard err-404-shard-5" />
    </svg>
  );

  return (
    <div className="err-anim err-anim-404" data-animation="404" aria-hidden="true">
      <PixelTransition
        gridSize={6}
        pixelColor="var(--error-accent)"
        firstContent={portalSvg}
        secondContent={
          <div className="err-404-pixel-fallback">
            <span className="err-mono-token">SIGNAL // NULL</span>
          </div>
        }
      />
    </div>
  );
}

export default NotFound404;
