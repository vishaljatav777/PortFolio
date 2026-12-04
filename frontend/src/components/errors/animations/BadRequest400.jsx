import React from 'react';
import { DecryptedText, GlitchText } from '../../animations';

/**
 * 400 Bad Request Animation:
 * Malformed code fragments attempting to assemble + DecryptedText & GlitchText tokens.
 */
export function BadRequest400() {
  return (
    <div className="err-anim err-anim-400" data-animation="400" aria-hidden="true">
      <div className="err-rb-overlay-label err-rb-top-left">
        <GlitchText speed={1.2}>SYNTAX</GlitchText>
      </div>
      <div className="err-rb-overlay-label err-rb-bottom-right">
        <DecryptedText text="{ err }" speed={55} maxIterations={10} />
      </div>

      <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
        <rect
          x="36"
          y="22"
          width="168"
          height="86"
          rx="10"
          fill="none"
          stroke="var(--error-border)"
          strokeDasharray="5 5"
          strokeWidth="1.5"
        />
        <line x1="120" y1="22" x2="120" y2="108" stroke="var(--error-grid-line-strong)" strokeWidth="1" />

        <g className="err-400-frag err-400-frag-a">
          <rect x="48" y="34" width="44" height="24" rx="5" className="err-chip-bg" />
          <text x="70" y="50" textAnchor="middle" className="err-mono-token err-token-accent">
            {'{ ?'}
          </text>
        </g>

        <g className="err-400-frag err-400-frag-b">
          <rect x="134" y="36" width="52" height="24" rx="5" className="err-chip-bg err-chip-warn" />
          <text x="160" y="52" textAnchor="middle" className="err-mono-token err-token-warn">
            {'=>>'}
          </text>
        </g>

        <g className="err-400-frag err-400-frag-c">
          <rect x="58" y="70" width="52" height="24" rx="5" className="err-chip-bg err-chip-warn" />
          <text x="84" y="86" textAnchor="middle" className="err-mono-token err-token-warn">
            {'< /'}
          </text>
        </g>

        <g className="err-400-frag err-400-frag-d">
          <rect x="136" y="70" width="46" height="24" rx="5" className="err-chip-bg" />
          <text x="159" y="86" textAnchor="middle" className="err-mono-token err-token-secondary">
            {');'}
          </text>
        </g>

        <circle cx="120" cy="65" r="9" className="err-400-conflict-core" />
        <path d="M116 61 L124 69 M124 61 L116 69" stroke="var(--error-bg)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default BadRequest400;
