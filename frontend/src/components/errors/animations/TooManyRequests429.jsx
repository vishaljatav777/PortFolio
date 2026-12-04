import React from 'react';
import { CountUp } from '../../animations';

/**
 * 429 Too Many Requests Animation:
 * Overloaded high-velocity incoming particles throttling at gate + CountUp spike readout.
 */
export function TooManyRequests429() {
  return (
    <div className="err-anim err-anim-429" data-animation="429" aria-hidden="true">
      <div className="err-rb-overlay-label err-rb-top-right">
        <CountUp from={0} to={429} duration={1.1} suffix=" req" />
      </div>

      <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
        <line x1="26" y1="38" x2="214" y2="38" stroke="var(--error-track)" strokeWidth="1.5" strokeDasharray="3 4" />
        <line x1="26" y1="65" x2="214" y2="65" stroke="var(--error-track)" strokeWidth="1.5" strokeDasharray="3 4" />
        <line x1="26" y1="92" x2="214" y2="92" stroke="var(--error-track)" strokeWidth="1.5" strokeDasharray="3 4" />

        <rect x="128" y="22" width="14" height="86" rx="4" className="err-429-gate" />
        <line x1="135" y1="30" x2="135" y2="100" stroke="var(--error-warn)" strokeWidth="2" strokeDasharray="6 4" />

        <circle cx="34" cy="38" r="4.5" className="err-429-particle err-429-p1" />
        <circle cx="34" cy="65" r="4.5" className="err-429-particle err-429-p2" />
        <circle cx="34" cy="92" r="4.5" className="err-429-particle err-429-p3" />
        <circle cx="34" cy="38" r="4" className="err-429-particle err-429-p4" />
        <circle cx="34" cy="65" r="4" className="err-429-particle err-429-p5" />
        <circle cx="34" cy="92" r="4" className="err-429-particle err-429-p6" />

        <g className="err-429-meter">
          <rect x="174" y="42" width="6" height="46" rx="3" fill="var(--error-track)" />
          <rect x="184" y="42" width="6" height="46" rx="3" fill="var(--error-track)" />
          <rect x="194" y="42" width="6" height="46" rx="3" fill="var(--error-track)" />

          <rect x="174" y="54" width="6" height="34" rx="3" className="err-429-bar err-429-b1" />
          <rect x="184" y="46" width="6" height="42" rx="3" className="err-429-bar err-429-b2" />
          <rect x="194" y="60" width="6" height="28" rx="3" className="err-429-bar err-429-b3" />
        </g>
      </svg>
    </div>
  );
}

export default TooManyRequests429;
