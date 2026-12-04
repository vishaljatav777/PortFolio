import React from 'react';
import { GridScan, TrueFocus } from '../../animations';

/**
 * 401 Unauthorized Animation:
 * Identity credential laser scanning + GridScan & TrueFocus feedback.
 */
export function Unauthorized401() {
  return (
    <div className="err-anim err-anim-401" data-animation="401" aria-hidden="true">
      <GridScan />

      <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
        <path
          d="M58 24 H44 V38 M182 24 H196 V38 M58 96 H44 V82 M182 96 H196 V82"
          fill="none"
          stroke="var(--error-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="56" y="22" width="128" height="74" rx="10" className="err-surface-box" />
        <circle cx="92" cy="49" r="11" fill="none" stroke="var(--error-muted)" strokeWidth="2" />
        <path
          d="M74 79 C74 68 82 63 92 63 C102 63 110 68 110 79"
          fill="none"
          stroke="var(--error-muted)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line x1="122" y1="44" x2="168" y2="44" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <line x1="122" y1="56" x2="158" y2="56" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <line x1="122" y1="68" x2="148" y2="68" stroke="var(--error-track)" strokeWidth="3" strokeLinecap="round" />
        <line x1="62" y1="26" x2="62" y2="92" className="err-401-beam" />

        <g className="err-401-denied">
          <circle cx="164" cy="80" r="11" className="err-badge-danger-fill" />
          <path d="M159 75 L169 85 M169 75 L159 85" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>

      <div className="err-rb-bottom-strip">
        <TrueFocus sentence="ID SCAN DENIED" blurAmount={1.5} pauseBetweenAnimations={1.1} />
      </div>
    </div>
  );
}

export default Unauthorized401;
