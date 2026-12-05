import React from 'react';
import { LightRays, ScrollReveal } from '../../animations';

/**
 * 504 Gateway Timeout Animation:
 * Attenuating relay wave fading before destination + LightRays & ScrollReveal.
 */
export function GatewayTimeout504() {
  return (
    <div className="err-anim err-anim-504" data-animation="504" aria-hidden="true">
      <LightRays />

      <ScrollReveal yOffset={10} duration={0.6} className="err-504-wrap">
        <svg className="err-svg" viewBox="0 0 240 130" width="240" height="130">
          <circle cx="42" cy="65" r="14" className="err-surface-box" />
          <circle cx="42" cy="65" r="5" fill="var(--error-accent)" />

          <line x1="60" y1="65" x2="180" y2="65" stroke="var(--error-track)" strokeWidth="2.5" strokeDasharray="5 5" />

          <g className="err-504-signal">
            <circle cx="62" cy="65" r="6" fill="var(--error-accent)" />
            <circle cx="62" cy="65" r="12" fill="none" stroke="var(--error-accent)" strokeWidth="1.5" opacity="0.55" />
          </g>

          <g className="err-504-target">
            <circle cx="198" cy="65" r="14" className="err-surface-box err-504-target-ring" />
            <circle cx="198" cy="65" r="5" fill="none" stroke="var(--error-muted)" strokeWidth="1.8" />
          </g>

          <line
            x1="158"
            y1="52"
            x2="158"
            y2="78"
            stroke="var(--error-warn)"
            strokeWidth="1.8"
            strokeDasharray="3 3"
            className="err-504-cutoff"
          />
        </svg>
      </ScrollReveal>
    </div>
  );
}

export default GatewayTimeout504;
