import React from 'react';
import { CountUp, FadeContent } from '../../animations';

/**
 * 408 Request Timeout Animation:
 * Chronometer dial freezing and fading paired with CountUp & FadeContent.
 */
export function RequestTimeout408() {
  return (
    <div className="err-anim err-anim-408" data-animation="408" aria-hidden="true">
      <FadeContent duration={0.65} className="err-408-wrap">
        <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
          <g className="err-408-dial-group">
            <circle cx="120" cy="68" r="42" fill="none" stroke="var(--error-track)" strokeWidth="2.5" />
            <circle
              cx="120"
              cy="68"
              r="42"
              fill="none"
              stroke="var(--error-warn)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="264"
              transform="rotate(-90 120 68)"
              className="err-408-arc"
            />
            <line x1="112" y1="18" x2="128" y2="18" stroke="var(--error-muted)" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="120" y1="18" x2="120" y2="26" stroke="var(--error-muted)" strokeWidth="2" />
            <line x1="120" y1="31" x2="120" y2="36" stroke="var(--error-muted)" strokeWidth="2" />
            <line x1="157" y1="68" x2="152" y2="68" stroke="var(--error-muted)" strokeWidth="2" />
            <line x1="120" y1="105" x2="120" y2="100" stroke="var(--error-muted)" strokeWidth="2" />
            <line x1="83" y1="68" x2="88" y2="68" stroke="var(--error-muted)" strokeWidth="2" />

            <g className="err-408-hand">
              <line
                x1="120"
                y1="68"
                x2="120"
                y2="40"
                stroke="var(--error-accent)"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </g>
            <circle cx="120" cy="68" r="4" fill="var(--error-text)" />
          </g>

          <g className="err-408-freeze-badge">
            <rect x="158" y="24" width="38" height="20" rx="5" className="err-chip-bg err-chip-warn" />
            <rect x="172" y="29" width="3.5" height="10" rx="1" fill="var(--error-warn)" />
            <rect x="179" y="29" width="3.5" height="10" rx="1" fill="var(--error-warn)" />
          </g>
        </svg>

        <div className="err-rb-overlay-label err-rb-bottom-left">
          <CountUp from={0} to={8} duration={1.4} prefix="00:0" suffix="s" />
        </div>
      </FadeContent>
    </div>
  );
}

export default RequestTimeout408;
