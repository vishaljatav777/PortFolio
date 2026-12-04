import React from 'react';
import { GlitchText, LetterGlitch } from '../../animations';

/**
 * 500 Internal Server Error Animation:
 * Glitching module blocks + LetterGlitch backdrop & GlitchText fault indicator.
 */
export function ServerError500() {
  return (
    <div className="err-anim err-anim-500" data-animation="500" aria-hidden="true">
      <LetterGlitch />

      <div className="err-rb-overlay-label err-rb-top-left">
        <GlitchText speed={0.9}>RUNTIME</GlitchText>
      </div>

      <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
        <rect x="52" y="20" width="136" height="90" rx="10" className="err-surface-box" />

        <g className="err-500-slice err-500-slice-1">
          <rect x="70" y="34" width="54" height="11" rx="3" fill="var(--error-accent)" />
          <rect x="130" y="34" width="38" height="11" rx="3" fill="var(--error-track)" />
        </g>

        <g className="err-500-slice err-500-slice-2">
          <rect x="70" y="53" width="32" height="11" rx="3" fill="var(--error-danger)" />
          <rect x="108" y="53" width="60" height="11" rx="3" fill="var(--error-accent-secondary)" />
        </g>

        <g className="err-500-slice err-500-slice-3">
          <rect x="70" y="72" width="46" height="11" rx="3" fill="var(--error-track)" />
          <rect x="122" y="72" width="46" height="11" rx="3" fill="var(--error-accent)" />
        </g>

        <g className="err-500-slice err-500-slice-4">
          <rect x="70" y="91" width="98" height="7" rx="3" fill="var(--error-muted)" opacity="0.45" />
        </g>

        <path
          d="M126 24 L118 52 L128 66 L116 98"
          fill="none"
          stroke="var(--error-danger)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="err-500-crack"
        />
      </svg>
    </div>
  );
}

export default ServerError500;
