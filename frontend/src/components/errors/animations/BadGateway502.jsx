import React from 'react';
import { PixelTransition } from '../../animations';

/**
 * 502 Bad Gateway Animation:
 * Two servers losing their conduit + PixelTransition upstream-link dissolve.
 */
export function BadGateway502() {
  const serversSvg = (
    <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
      <g className="err-502-server err-502-server-left">
        <rect x="28" y="34" width="46" height="62" rx="7" className="err-surface-box" />
        <line x1="36" y1="48" x2="66" y2="48" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <line x1="36" y1="62" x2="66" y2="62" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <line x1="36" y1="76" x2="58" y2="76" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="62" cy="84" r="3" className="err-502-led-left" />
      </g>

      <g className="err-502-server err-502-server-right">
        <rect x="166" y="34" width="46" height="62" rx="7" className="err-surface-box" />
        <line x1="174" y1="48" x2="204" y2="48" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <line x1="174" y1="62" x2="204" y2="62" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <line x1="174" y1="76" x2="196" y2="76" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="200" cy="84" r="3" className="err-502-led-right" />
      </g>

      <line
        x1="78"
        y1="65"
        x2="112"
        y2="65"
        stroke="var(--error-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="err-502-link-left"
      />
      <line
        x1="128"
        y1="65"
        x2="162"
        y2="65"
        stroke="var(--error-accent-secondary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="err-502-link-right"
      />

      <g className="err-502-rupture">
        <path
          d="M120 48 L120 56 M120 74 L120 82 M110 55 L115 60 M130 55 L125 60 M110 75 L115 70 M130 75 L125 70"
          stroke="var(--error-danger)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );

  return (
    <div className="err-anim err-anim-502" data-animation="502" aria-hidden="true">
      <PixelTransition
        gridSize={5}
        pixelColor="var(--error-danger)"
        firstContent={serversSvg}
        secondContent={
          <div className="err-404-pixel-fallback">
            <span className="err-mono-token">LINK // SEVERED</span>
          </div>
        }
      />
    </div>
  );
}

export default BadGateway502;
