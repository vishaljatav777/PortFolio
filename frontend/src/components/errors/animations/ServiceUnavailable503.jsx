import React from 'react';
import { DarkVeil, FadeContent } from '../../animations';

/**
 * 503 Service Unavailable Animation:
 * System power-down arcs + DarkVeil & FadeContent offline transition.
 */
export function ServiceUnavailable503() {
  return (
    <div className="err-anim err-anim-503" data-animation="503" aria-hidden="true">
      <DarkVeil />

      <FadeContent duration={0.7} className="err-503-wrap">
        <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
          <path d="M78 44 A32 32 0 0 0 78 86" fill="none" className="err-503-wave err-503-wave-inner" />
          <path d="M64 34 A46 46 0 0 0 64 96" fill="none" className="err-503-wave err-503-wave-outer" />
          <path d="M162 44 A32 32 0 0 1 162 86" fill="none" className="err-503-wave err-503-wave-inner" />
          <path d="M176 34 A46 46 0 0 1 176 96" fill="none" className="err-503-wave err-503-wave-outer" />

          <circle cx="120" cy="65" r="30" className="err-surface-box err-503-core" />
          <path
            d="M107 49 A20 20 0 1 0 133 49"
            fill="none"
            className="err-503-power-arc"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line x1="120" y1="42" x2="120" y2="62" className="err-503-power-stem" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </FadeContent>
    </div>
  );
}

export default ServiceUnavailable503;
